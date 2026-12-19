"""Kazanıma bağlı özgün özet ve soru üretimi."""

from datetime import UTC, datetime
from typing import Literal

from jsonschema import ValidationError as SchemaError
from pydantic import BaseModel, Field, PositiveInt, ValidationError

from . import llm, safety
from .storage import validate


class Options(BaseModel):
    a: str
    b: str
    c: str


class Question(BaseModel):
    soru: str = Field(min_length=3)
    secenekler: Options
    dogru: Literal["a", "b", "c"]
    median_time_s: PositiveInt
    ipucu: str


class Draft(BaseModel):
    ozet: str = Field(min_length=10)
    sorular: list[Question] = Field(min_length=3, max_length=3)
    kolay_sorular: list[Question] = Field(min_length=2, max_length=2)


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


def package(raw, node, model):
    draft = Draft.model_validate(raw, strict=True).model_dump()
    code = ", ".join(node.get("kazanim_kodlari", [])) or "kod yok"
    source = f"YZ taslağı (kazanım: {code})"
    seen = set()
    for key, level in [("sorular", "orta"), ("kolay_sorular", "kolay")]:
        for i, q in enumerate(draft[key], 1):
            choices = {s.strip().casefold() for s in q["secenekler"].values()}
            text = q["soru"].strip().casefold()
            if not text or text in seen or len(choices) != 3 or "" in choices:
                raise ValueError("Boş veya tekrarlanan soru/seçenek")
            seen.add(text)
            q.update(id=f"{node['id']}.{level}.{i}", kaynak=source, zorluk=level)
    draft.update(
        node_id=node["id"],
        uretim="llm",
        dogrulandi=False,
        model=model,
        olusturma=datetime.now(UTC).isoformat(),
        ozet_kaynak=source,
        video=None,
    )
    safety.check(draft)
    validate("icerik", draft)
    return draft


def generate(node, ders, unite):
    prompt = (
        safety.RULES
        + f"""{ders["sinif"]}. sınıf {ders["ders_adi"]} dersi, {unite["ad"]} ünitesi.
    Konu: {node["ad"]}. Kazanım: {" ".join(outcomes(node, unite))}.
    Kazanıma bağlı Türkçe, özgün ve sınıf düzeyinde açıklama yaz. 1-4. sınıfta çok kısa cümleler kur.
    Ders kitabından kopyalama. Günlük örnek kullan. Birbirinden farklı 3 orta ve 2 kolay
    soru yaz. Tek doğru seçenek, kısa ipucu ve saniye cinsinden çözüm süresi ekle."""
    )
    for attempt in range(2):
        try:
            raw = llm.generate(prompt, Draft.model_json_schema())
            return package(raw, node, llm.model())
        except (llm.InvalidResponse, ValidationError, SchemaError, ValueError):
            if attempt:
                raise
            prompt += " Önceki taslak geçersizdi. Şemayı ve seçenekleri kontrol edip yeniden yaz."
