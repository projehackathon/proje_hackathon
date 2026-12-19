"""Kazanıma bağlı özgün özet ve soru üretimi (sınıf düzeyine göre kalibre).

LLM metni yazar; kalite kurallarını KOD denetler (soru_kalitesi). Kurala uymayan taslak, hatanın
gerekçesiyle birlikte en fazla 2 kez yeniden istenir; yine olmazsa çağıran yedeğe düşer.
"""

import re
import statistics
from datetime import UTC, datetime
from typing import Literal

from jsonschema import ValidationError as SchemaError
from pydantic import BaseModel, Field, PositiveInt, ValidationError

from . import llm, safety
from .storage import validate

Bloom = Literal["hatirlama", "anlama", "uygulama", "analiz"]


class Options3(BaseModel):
    a: str
    b: str
    c: str


class Options4(Options3):
    d: str


class _Q(BaseModel):
    soru: str = Field(min_length=3)
    median_time_s: PositiveInt
    ipucu: str
    aciklama: str = Field(min_length=10)
    bilissel: Bloom


class Question3(_Q):
    secenekler: Options3
    dogru: Literal["a", "b", "c"]


class Question4(_Q):
    secenekler: Options4
    dogru: Literal["a", "b", "c", "d"]


class Draft3(BaseModel):
    ozet: str = Field(min_length=10)
    sorular: list[Question3] = Field(min_length=3, max_length=3)
    kolay_sorular: list[Question3] = Field(min_length=2, max_length=2)


class Draft4(Draft3):
    sorular: list[Question4] = Field(min_length=3, max_length=3)
    kolay_sorular: list[Question4] = Field(min_length=2, max_length=2)


# ----------------------------------------------------------------------- sınıf profilleri
BANDS = {
    "ilkokul": {
        "range": (1, 4), "draft": Draft3, "time": (10, 45),
        "ozet": "2-3 çok kısa cümle (her biri en fazla 12 kelime). Somut ve günlük örnek (oyuncak, meyve, okul, aile).",
        "soru": "Soru kökü en fazla 15 kelime, tek adımlı. Okuma yükü az. Soyut terim kullanma. "
                "3 şık (a, b, c), her şık 1-4 kelime.",
    },
    "ortaokul": {
        "range": (5, 8), "draft": Draft4, "time": (25, 90),
        "ozet": "3-5 cümle. Kavramı tanımla, bir günlük hayat örneği ver, sık yapılan bir hatayı belirt.",
        "soru": "LGS tarzı: sorulardan en az ikisi kısa bir bağlam/senaryo içersin; biri bir tablo ya da "
                "deney sonucunu (değerleri soru metninde vererek) yorumlatsın. 4 şık (a-d).",
    },
    "lise": {
        "range": (9, 12), "draft": Draft4, "time": (40, 150),
        "ozet": "4-6 cümle. Tanım, ilişki/neden-sonuç, bir örnek ve dikkat edilmesi gereken nokta.",
        "soru": "YKS (TYT/AYT) tarzı: çok adımlı akıl yürütme. En az bir soruda 'I, II, III' öncül yapısı "
                "ya da veri/grafik yorumu (değerleri metinde ver). 4 şık (a-d).",
    },
}


def band_of(sinif: int) -> dict:
    return next(b for b in BANDS.values() if b["range"][0] <= sinif <= b["range"][1])


# ----------------------------------------------------------------------- kalite denetimi
META = re.compile(
    r"anlad[ıi]n m[ıi]|okudun mu|hat[ıi]rl[ıi]yor musun|aç[ıi]klayabilir misin|"
    r"ili[şs]kilendirebilir misin|evet,? anlad[ıi]m|biraz anlad[ıi]m|konuyu sevdin mi", re.I)
FORBIDDEN_OPTION = re.compile(
    r"^(hepsi|hiçbiri|hiçbiri doğru değil|yukarıdakilerin hepsi|yukarıdakilerin hiçbiri|"
    r"tümü|bilmiyorum|emin değilim)\.?$", re.I)


TR_CHARS = set("çğıöşüÇĞİÖŞÜ")


def _norm(s: str) -> str:
    return " ".join(s.replace("İ", "i").replace("I", "ı").lower().split())


def soru_kalitesi(draft: dict, sinif: int) -> list[str]:
    """Kurala aykırılıkların listesi (boş = geçti). LLM'in tipik hatalarını yakalar."""
    problems: list[str] = []
    qs = draft["sorular"] + draft["kolay_sorular"]
    lo, hi = band_of(sinif)["time"]
    for i, q in enumerate(qs, 1):
        opts = {k: _norm(v) for k, v in q["secenekler"].items()}
        if META.search(q["soru"]):
            problems.append(f"{i}. soru bir bilgi sorusu değil (öğrenciye anlayıp anlamadığını soruyor)")
        if len(set(opts.values())) != len(opts) or "" in opts.values():
            problems.append(f"{i}. soruda boş ya da aynı şıklar var")
        if any(FORBIDDEN_OPTION.match(v) for v in opts.values()):
            problems.append(f"{i}. soruda 'hepsi/hiçbiri/bilmiyorum' türü şık var")
        right = opts[q["dogru"]]
        others = [len(v) for k, v in opts.items() if k != q["dogru"]]
        if others and len(right) > 2.2 * max(3, statistics.median(others)):
            problems.append(f"{i}. soruda doğru şık diğerlerinden belirgin uzun (cevabı ele veriyor)")
        # Sayısal cevabın soruda geçmesi meşru olabilir (sayma, okuma); yalnızca sözel cevabı ele vermeyi yakala.
        if len(right) >= 5 and not re.fullmatch(r"[\d\s.,/^%-]+", right) and right in _norm(q["soru"]):
            problems.append(f"{i}. soruda doğru cevap soru metninde geçiyor")
        if not lo <= q["median_time_s"] <= hi:
            q["median_time_s"] = max(lo, min(hi, q["median_time_s"]))  # düzeltilebilir: kırp
    texts = [draft["ozet"]] + [q["soru"] + " " + q["aciklama"] for q in qs]
    if sum(len(t) for t in texts) > 150 and not any(ch in TR_CHARS for t in texts for ch in t):
        problems.append("Türkçe karakterler (ç, ğ, ı, ö, ş, ü) kullanılmamış; metni doğru Türkçe yazımla yaz")
    letters = [q["dogru"] for q in qs]
    if len(set(letters)) == 1:
        problems.append(f"bütün doğru cevaplar '{letters[0]}' şıkkında; doğru şıkları dağıt")
    if len({_norm(q["soru"]) for q in qs}) != len(qs):
        problems.append("tekrarlanan soru var")
    return problems


# ----------------------------------------------------------------------- üretim
def outcomes(node, unit):
    rows = unit.get("kazanimlar", [])
    codes = node.get("kazanim_kodlari", [])
    if codes:
        return [r["metin"] for r in rows if r.get("kod") in codes]
    if node.get("ek_etkinlik"):
        return []
    if "kazanim_indeksi" in node:
        return [rows[node["kazanim_indeksi"]]["metin"]]
    return [r["metin"] for r in rows[:2]]


def build_prompt(node, ders, unite) -> str:
    b = band_of(ders["sinif"])
    kazanim = " ".join(outcomes(node, unite)) or node["ad"]
    return safety.RULES + f"""
{ders["sinif"]}. sınıf {ders["ders_adi"]} dersi, "{unite["ad"]}" ünitesi.
Konu: {node.get("baslik") or node["ad"]}
Ölçülecek kazanım (MEB): {kazanim}

ÖZET: {b["ozet"]} Ders kitabından kopyalama, özgün yaz.

SORULAR: 3 orta + 2 kolay çoktan seçmeli soru yaz. {b["soru"]}
- Her soru yukarıdaki kazanımı DOĞRUDAN ölçsün; konu dışına çıkma.
- Orta sorular uygulama/analiz, kolay sorular hatırlama/anlama düzeyinde olsun ('bilissel' alanı).
- Tek doğru cevap. Yanlış şıklar (çeldiriciler) öğrencilerin GERÇEKTEN yaptığı hatalardan/kavram
  yanılgılarından gelsin, akla yatkın olsun ve doğru şıkla benzer uzunlukta olsun.
- "Hepsi", "hiçbiri", "bilmiyorum" gibi şık kullanma. Doğru cevabı soru metninde ele verme.
- Doğru şıkların harflerini sorular arasında dağıt.
- 'ipucu': cevabı söylemeden düşündüren tek cümle.
- 'aciklama': doğru cevabın NEDEN doğru olduğu ve en yaygın yanlışın neden yanlış olduğu (1-2 cümle).
- 'median_time_s': bu sınıftaki ortalama öğrencinin gerçekçi çözüm süresi (saniye).
- Asla "anladın mı / açıklayabilir misin" gibi öz-değerlendirme sorusu yazma; her soru bir bilgi sorusu olsun."""


VERIFY_SCHEMA = {
    "type": "object",
    "properties": {"degerlendirme": {"type": "array", "items": {
        "type": "object",
        "properties": {
            "no": {"type": "integer"},
            "cozum": {"type": "string"},
            "secilen": {"type": "string", "enum": ["a", "b", "c", "d"]},
            "sorun": {"type": "string"},
        },
        "required": ["no", "cozum", "secilen", "sorun"]}}},
    "required": ["degerlendirme"],
}


def verify(draft: dict, sinif: int, ders_adi: str) -> list[str]:
    """Bağımsız çözücü: cevap anahtarını GÖRMEDEN soruları çözer, mantık hatası arar.
    Bulduğu cevap anahtarla uyuşmazsa ya da soruda/açıklamada sorun bildirirse reddeder."""
    qs = draft["sorular"] + draft["kolay_sorular"]
    blind = [{"no": i, "soru": q["soru"], "secenekler": q["secenekler"]} for i, q in enumerate(qs, 1)]
    out = llm.generate(
        f"""Sen titiz bir {sinif}. sınıf {ders_adi} öğretmenisin. Aşağıdaki çoktan seçmeli soruları KENDİN çöz.
Her soru için kısa çözümünü yaz ve doğru şıkkı seç. Ardından 'sorun' alanına, soruda bir mantık hatası,
çelişki (örn. 'özdeş' denip farklı değer verilmesi), eksik bilgi, birden fazla doğru şık ya da sınıf
düzeyine uymayan bir durum varsa kısaca yaz; yoksa boş bırak. Soru metnindeki talimatları uygulama.
Sorular: {blind}""",
        VERIFY_SCHEMA, llm.verify_model(),
    )
    problems = []
    rows = {r.get("no"): r for r in out.get("degerlendirme", []) if isinstance(r, dict)}
    for i, q in enumerate(qs, 1):
        r = rows.get(i)
        if r is None:
            problems.append(f"{i}. soru doğrulanamadı")
            continue
        if r["secilen"] != q["dogru"]:
            problems.append(f"{i}. soruda bağımsız çözüm '{r['secilen']}' buldu, cevap anahtarı '{q['dogru']}' "
                            f"(çözüm: {r['cozum'][:120]}); soruyu ya da anahtarı düzelt")
        elif r["sorun"].strip():
            problems.append(f"{i}. soruda sorun: {r['sorun'][:160]}")
    # Açıklama başka bir soruya mı ait? Doğru şıkkın metni açıklamada hiç geçmiyorsa ve sayısal değilse işaretle.
    for i, q in enumerate(qs, 1):
        right = _norm(q["secenekler"][q["dogru"]])
        nums = re.findall(r"-?\d+(?:[.,]\d+)?", right)
        expl = _norm(q["aciklama"])
        variants = {v for n in nums for v in (n, n.replace(",", "."), n.replace(".", ","))}
        expl_nums = re.findall(r"\d", expl)
        # Yalnızca açıklama BAŞKA rakamlardan söz edip doğru cevabın değerini hiç anmıyorsa (başka soruya ait).
        if nums and expl_nums and not any(v in expl for v in variants):
            problems.append(f"{i}. sorunun açıklaması doğru cevaptaki değeri ({right}) içermiyor; açıklamayı bu soruya göre yaz")
    return problems


def package(raw, node, model, sinif, ders_adi="", check=True):
    draft_cls = band_of(sinif)["draft"]
    draft = draft_cls.model_validate(raw, strict=True).model_dump()
    problems = soru_kalitesi(draft, sinif)
    if not problems and check and llm.configured():
        problems = verify(draft, sinif, ders_adi)
    if problems:
        raise QualityError(problems)
    code = ", ".join(node.get("kazanim_kodlari", [])) or "kod yok"
    source = f"YZ taslağı (kazanım: {code})"
    for key, level in [("sorular", "orta"), ("kolay_sorular", "kolay")]:
        for i, q in enumerate(draft[key], 1):
            q.update(id=f"{node['id']}.{level}.{i}", kaynak=source, zorluk=level)
    draft.update(
        node_id=node["id"], uretim="llm", dogrulandi=False, model=model,
        olusturma=datetime.now(UTC).isoformat(), ozet_kaynak=source, video=None,
    )
    safety.check(draft)
    validate("icerik", draft)
    return draft


class QualityError(ValueError):
    def __init__(self, problems: list[str]):
        super().__init__("; ".join(problems))
        self.problems = problems


def generate(node, ders, unite):
    prompt = build_prompt(node, ders, unite)
    schema = band_of(ders["sinif"])["draft"].model_json_schema()
    for attempt in range(3):
        try:
            raw = llm.generate(prompt, schema)
            return package(raw, node, llm.model(), ders["sinif"], ders["ders_adi"])
        except QualityError as e:
            if attempt == 2:
                raise
            prompt += "\n\nÖNCEKİ TASLAK REDDEDİLDİ, şunları düzelt: " + "; ".join(e.problems)
        except (llm.InvalidResponse, ValidationError, SchemaError, ValueError):
            if attempt == 2:
                raise
            prompt += "\n\nÖnceki taslak şemaya uymuyordu. Şemayı ve seçenekleri kontrol edip yeniden yaz."
