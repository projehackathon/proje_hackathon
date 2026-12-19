"""Derse ve sınıfa özel ön-test ("öğretmeden önce yokla", IXL tanı testi yaklaşımı).

9 madde:
- 3 görsel (tablo / şekil / veri yorumu; değerler METİNDE verilir) + 3 sözel bilgi maddesi.
  Dersin baş, orta ve son ünitelerinin kazanımlarından alınır; kolaydan zora sıralanır.
- 3 duyuşsal madde: sınıf bandının dosyasından (data/ontest/<bant>.json), derse bağlı değildir.
Puanlama kural tabanlıdır (engine/profile.py); LLM yalnızca madde METNİNİ yazar.

Önbellek: data/ontest/sNN.<ders>.json (repoda, elle onaylı) → data/.cache/ontest/ (çalışma anında).
Böylece öğrencinin gördüğü maddeler ile puanlanan maddeler HER ZAMAN aynıdır.
"""
from __future__ import annotations

import json
import re
import threading
from pathlib import Path

from . import generator, llm, safety
from .storage import DATA, read, write

ONTEST_DIR = DATA / "ontest"
CACHE_DIR = DATA / ".cache" / "ontest"
_lock = threading.Lock()
_active: set[str] = set()


def band_name(sinif: int) -> str:
    return "1-4" if sinif <= 4 else "5-8" if sinif <= 8 else "9-12"


def band_items(sinif: int) -> list[dict]:
    path = ONTEST_DIR / f"{band_name(sinif)}.json"
    if not path.exists():
        path = DATA / "ontest.json"
    return read(path)["items"]


def has_inline_data(text: str) -> bool:
    """Görsel madde gerçekten veri içeriyor mu? (en az 2 sayı, ok/akış, tablo satırı ya da sıralama)"""
    nums = re.findall(r"\d+(?:[.,]\d+)?", text)
    return (len(nums) >= 2 or "→" in text or "->" in text or "|" in text
            or len([ln for ln in text.splitlines() if ln.strip()]) >= 3
            or len(re.findall(r"[A-ZÇĞİÖŞÜ]\s*[:=]", text)) >= 2)


def _key(sinif: int, ders_id: str) -> str:
    return f"s{sinif:02d}.{ders_id}"


def _sample_units(ders: dict) -> list[dict]:
    units = sorted(ders["uniteler"], key=lambda u: u["sira"])
    if len(units) <= 3:
        return units
    return [units[0], units[len(units) // 2], units[-1]]


SCHEMA = {
    "type": "object",
    "properties": {"maddeler": {"type": "array", "minItems": 6, "maxItems": 6, "items": {
        "type": "object",
        "properties": {
            "channel": {"type": "string", "enum": ["visual", "verbal"]},
            "veri": {"type": "array", "items": {"type": "string"},
                     "description": "Yalnızca visual: tablo/şema satırları (2-6 satır). verbal: boş liste."},
            "soru": {"type": "string"},
            "secenekler": {"type": "object", "properties": {k: {"type": "string"} for k in "abcd"},
                           "required": ["a", "b", "c"]},
            "dogru": {"type": "string", "enum": ["a", "b", "c", "d"]},
            "zorluk": {"type": "string", "enum": ["kolay", "orta", "zor"]},
            "aciklama": {"type": "string"},
        },
        "required": ["channel", "veri", "soru", "secenekler", "dogru", "zorluk", "aciklama"]}}},
    "required": ["maddeler"],
}


def _prompt(sinif: int, ders: dict) -> str:
    b = generator.band_of(sinif)
    kazanim = []
    for u in _sample_units(ders):
        for k in u["konular"][:3]:
            kazanim.append(f"- [{u['ad']}] {k.get('baslik') or ''}: {k['ad']}")
    n_opts = "3 şık (a-c)" if b["draft"] is generator.Draft3 else "4 şık (a-d)"
    return safety.RULES + f"""
{sinif}. sınıf {ders['ders_adi']} dersi için kısa bir TANI (ön-test) hazırla. Amaç öğrencinin bu dersteki
mevcut seviyesini ölçmek. Aşağıdaki kazanımlardan seç:
{chr(10).join(kazanim)}

Tam 6 çoktan seçmeli madde yaz ({n_opts}):
- 3 madde "visual": bir tabloyu, şemayı, sıralamayı ya da deney verisini yorumlatır. Veriyi 'veri' alanına
  2-6 SATIR olarak yaz; her satır somut bir değer içersin. Örnek:
    veri: ["Gün | Okunan kitap", "Pazartesi | 3", "Salı | 5", "Çarşamba | 4"]
    veri: ["Kap A: 2 m derinlikte delik", "Kap B: 5 m derinlikte delik"]
    veri: ["Hidrojen → Grup 1A", "Helyum → Grup 8A"]
  'soru' alanı yalnızca soruyu sorsun ("Tabloya göre hangisi doğrudur?"); veriyi soruda tekrarlama. Resim varsayma.
- 3 madde "verbal": 'veri' boş liste olsun.
- "verbal" maddeler: kavram, tanım, neden-sonuç ya da metin yorumu.
- Zorluk sırası: 2 kolay, 2 orta, 2 zor (her kanaldan birer kolay/orta/zor). {b['soru']}
- Sınıf düzeyine uygun dil. Tek doğru cevap; çeldiriciler gerçek kavram yanılgılarından.
- "Hepsi/hiçbiri/bilmiyorum" şıkkı yok. Doğru şıkların harflerini dağıt.
- 'aciklama': doğru cevabın neden doğru olduğu (1 cümle)."""


def _package(raw: dict, sinif: int, ders: dict) -> list[dict]:
    items = raw.get("maddeler", [])
    if len(items) != 6 or {i.get("channel") for i in items} != {"visual", "verbal"}:
        raise generator.QualityError(["tam 6 madde (3 visual + 3 verbal) gerekli"])
    four = generator.band_of(sinif)["draft"] is not generator.Draft3
    for it in items:  # görsel verisi soru metnine kodla eklenir: model veriyi "unutamaz"
        rows = [r.strip() for r in it.get("veri") or [] if isinstance(r, str) and r.strip()]
        if it.get("channel") == "visual" and len(rows) >= 2:
            it["soru"] = "\n".join(rows) + "\n\n" + it["soru"].strip()
    problems = [f"görsel madde '{it['soru'][:50]}…' tabloyu/veriyi METİNDE vermiyor; değerleri yaz "
                f"(örn. 'Tablo: Pazartesi 3, Salı 5' ya da 'A → B → C')"
                for it in items if it.get("channel") == "visual" and not has_inline_data(it["soru"])]
    if problems:
        raise generator.QualityError(problems)
    # Kalite kurallarını içerik üreticisiyle aynı denetimden geçir (3+2 biçimine sararak).
    qs = []
    for it in items:
        opts = {k: it["secenekler"][k] for k in ("abcd" if four else "abc") if k in it["secenekler"]}
        if len(opts) != (4 if four else 3) or it["dogru"] not in opts:
            raise generator.QualityError([f"'{it['soru'][:40]}' maddesinde şık sayısı/doğru cevap hatalı"])
        qs.append({"soru": it["soru"], "secenekler": opts, "dogru": it["dogru"],
                   "aciklama": it["aciklama"], "median_time_s": generator.band_of(sinif)["time"][0],
                   "ipucu": "", "bilissel": "anlama"})
    wrapped = {"ozet": "x" * 20, "sorular": qs[:3], "kolay_sorular": qs[3:]}
    problems = generator.soru_kalitesi(wrapped, sinif)
    if not problems and llm.configured():
        problems = generator.verify(wrapped, sinif, ders["ders_adi"])
    if problems:
        raise generator.QualityError(problems)
    order = {"kolay": 0, "orta": 1, "zor": 2}
    items = sorted(items, key=lambda i: (order[i["zorluk"]], i["channel"]))
    out = []
    for n, it in enumerate(items, 1):
        out.append({"id": f"{_key(sinif, ders['ders_id'])}.t{n}", "channel": it["channel"], "type": "secim",
                    "soru": it["soru"], "secenekler": {k: it["secenekler"][k] for k in ("abcd" if four else "abc")},
                    "dogru": it["dogru"], "zorluk": it["zorluk"], "aciklama": it["aciklama"]})
    affective = [i for i in band_items(sinif) if i["channel"] == "affective"][:3]
    doc = {"sinif": sinif, "ders_id": ders["ders_id"], "ders_adi": ders["ders_adi"],
           "uretim": "llm", "model": llm.model(), "dogrulandi": False, "items": out + affective}
    safety_doc = {"ozet": "", "sorular": [{"soru": i["soru"], "secenekler": i["secenekler"]} for i in out],
                  "kolay_sorular": []}
    safety.check(safety_doc)
    return doc


def generate(sinif: int, ders: dict) -> dict:
    prompt = _prompt(sinif, ders)
    for attempt in range(3):
        try:
            return _package(llm.generate(prompt, SCHEMA), sinif, ders)
        except generator.QualityError as e:
            if attempt == 2:
                raise
            prompt += "\n\nÖNCEKİ TASLAK REDDEDİLDİ, şunları düzelt: " + "; ".join(e.problems)
        except (llm.InvalidResponse, KeyError, TypeError, ValueError):
            if attempt == 2:
                raise
            prompt += "\n\nÖnceki taslak şemaya uymuyordu; şemayı kontrol edip yeniden yaz."


def _run(key: str, path: Path, sinif: int, ders: dict) -> None:
    try:
        write(path, generate(sinif, ders))
    except Exception:  # yedek bant testi kullanılır
        pass
    finally:
        with _lock:
            _active.discard(key)


def get_pretest(sinif: int, ders: dict | None) -> dict:
    """{"durum": "hazir"|"uretiliyor"|"yedek", "items": [...]}"""
    if ders is None:
        return {"durum": "yedek", "kapsam": "bant", "items": band_items(sinif)}
    key = _key(sinif, ders["ders_id"])
    for path in (ONTEST_DIR / f"{key}.json", CACHE_DIR / f"{key}.json"):
        if path.exists():
            return {"durum": "hazir", "kapsam": "ders", **read(path)}
    if llm.configured():
        with _lock:
            if key not in _active:
                _active.add(key)
                threading.Thread(target=_run, args=(key, CACHE_DIR / f"{key}.json", sinif, ders), daemon=True).start()
        return {"durum": "uretiliyor", "tekrar_dene_ms": 1500}
    return {"durum": "yedek", "kapsam": "bant", "items": band_items(sinif)}


def items_for_scoring(sinif: int, ders: dict | None) -> list[dict]:
    """DIAGNOSTIC_COMPLETED puanlaması: öğrencinin gördüğü maddeler (yalnızca önbellekten OKUR,
    üretim başlatmaz) ya da bant yedeği."""
    if ders:
        key = _key(sinif, ders["ders_id"])
        for path in (ONTEST_DIR / f"{key}.json", CACHE_DIR / f"{key}.json"):
            if path.exists():
                return read(path)["items"]
    return band_items(sinif)


def dump(doc: dict) -> str:  # tools için
    return json.dumps(doc, ensure_ascii=False, indent=2)
