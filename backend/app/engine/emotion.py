"""K3 Duygu (S1, S2, S3). Bkz. docs/TASARIM.md §4.2.

Sağlayıcı EMOTION_PROVIDER ortam değişkeniyle seçilir:
  mock (varsayılan): Türkçe anahtar kelime kuralları, internet/anahtar gerekmez, demo güvenli.
  llm: Kişi A, `_detect_llm` fonksiyonunu doldurur (Gemini/Claude vb.). Hata olursa mock'a düşer.
Her iki yol da aynı çıktıyı döner: {"label", "confidence", "evidence"}.
"""
from __future__ import annotations

import os

LABELS = ("kaygı", "bıkkınlık", "kafa_karışıklığı", "motivasyonlu", "nötr")
CONF_THRESHOLD = 0.6

_RULES: list[tuple[str, tuple[str, ...]]] = [
    ("kaygı", ("yapamıyorum", "yapamam", "yapamayacağım", "başaramam", "başaramayacağım", "korkuyorum",
               "stres", "gergin", "endişe", "kötüyüm", "beceremiyorum")),
    ("bıkkınlık", ("sıkıldım", "sıkıcı", "bıktım", "bırakacağım", "bırakıyorum", "yeter", "uğraşamam",
                   "canım istemiyor", "of ya")),
    ("kafa_karışıklığı", ("anlamıyorum", "anlamadım", "karıştı", "nasıl yani", "neden böyle", "kafam karıştı",
                          "hiçbir şey anlamadım")),
    ("motivasyonlu", ("anladım", "kolaymış", "süper", "harika", "yaptım", "devam", "eğlenceli", "başardım")),
]


def _turkish_lower(text: str) -> str:
    return text.replace("İ", "i").replace("I", "ı").lower()


def _detect_mock(text: str) -> dict:
    t = _turkish_lower(text)
    hits = [(label, kw) for label, kws in _RULES for kw in kws if kw in t]
    if not hits:
        return {"label": "nötr", "confidence": 0.5, "evidence": ""}
    label = hits[0][0]
    n = sum(1 for lb, _ in hits if lb == label)
    conf = 0.85 if n >= 1 and ("zaten" in t or "hiç" in t or n >= 2) else 0.7
    return {"label": label, "confidence": conf, "evidence": hits[0][1]}


def _detect_llm(text: str) -> dict:  # pragma: no cover - Kişi A dolduracak
    """TODO(Kişi A): LLM çağrısı. Prompt: mesajı LABELS'tan birine sınıfla, 0-1 güven ve
    kanıt olarak mesajdan kısa alıntı döndür; yalnızca JSON. Çıktıyı LABELS'a karşı doğrula."""
    raise NotImplementedError


def detect(text: str) -> dict:
    if os.getenv("EMOTION_PROVIDER", "mock") == "llm":
        try:
            out = _detect_llm(text)
            if out.get("label") in LABELS:
                return out
        except Exception:
            pass  # Demo düşmesin: mock'a geri dön
    return _detect_mock(text)
