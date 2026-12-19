"""Kişi 1 API katmanının içerik servisi."""

import re

from . import cache, generator, llm
from .storage import DATA, DEFS

ICERIK_DIR = DATA / "icerik"


def get_content(node: dict, ders: dict, unite: dict) -> dict:
    """Bir konunun içeriğini döner.

    node:  ders dosyasındaki konu nesnesi ({"id", "ad", "zorluk", "icerik_turleri", "kazanim_kodlari", ...})
    ders:  ders nesnesi ({"sinif", "ders_id", "ders_adi", ...}); ünite listesi gerekmez
    unite: konunun ünitesi ({"id", "ad", "kazanimlar", ...})

    Dönüş "durum" alanı:
      "hazir"      → içerik var (elle ya da önbellekten)
      "uretiliyor" → arka planda üretim başladı; API 202 döner, istemci tekrar dener
      "yedek"      → üretim yok/başarısız; asla boş dönmez
    """
    nid = node["id"]
    if not re.fullmatch(DEFS["konu_id"]["pattern"], nid):
        raise ValueError("Geçersiz konu kimliği")
    path = cache.CACHE_DIR / f"{nid}.json"
    doc = cache.load(ICERIK_DIR / path.name, nid) or cache.load(path, nid)
    if doc:
        return {**doc, "durum": "hazir"}
    if llm.configured() and cache.schedule(path, node, ders, unite):
        return {"durum": "uretiliyor", "tekrar_dene_ms": 1500}
    return fallback_content(node, ders, unite)


def fallback_content(node: dict, ders: dict, unite: dict) -> dict:
    """LLM yokken/başarısızken dürüst yedek: kazanım metninden özet, SAHTE SORU YOK.

    Eskiden 'Evet, anladım / Biraz anladım' şıklı öz-değerlendirme soruları dönüyordu; bunlar bilgi
    ölçmediği için kaldırıldı. Arayüz soru listesi boşsa 'sorular hazırlanıyor' gösterir.
    """
    kazanimlar = generator.outcomes(node, unite)
    baslik = node.get("baslik") or node["ad"]
    ozet = (
        f"{ders['sinif']}. sınıf {ders['ders_adi']} · {unite['ad']} · {baslik}. "
        + (f"Bu konuda öğreneceklerin: {' '.join(kazanimlar[:2])}" if kazanimlar
           else "Bu konunun anlatımı hazırlanıyor.")
    )
    return {
        "durum": "yedek",
        "node_id": node["id"],
        "ozet": ozet,
        "ozet_kaynak": "Kazanım metninden otomatik (MEB)",
        "video": None,
        "sorular": [],
        "kolay_sorular": [],
        "uretim": "elle",
        "model": None,
        "dogrulandi": False,
    }
