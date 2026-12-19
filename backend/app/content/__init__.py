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
    """LLM yokken bile demo boş ekran göstermesin diye kazanım metninden basit içerik."""
    kazanimlar = generator.outcomes(node, unite)
    ozet = (
        f"{ders['sinif']}. sınıf {ders['ders_adi']} dersi, {unite['ad']} ünitesi: {node['ad']}. "
        + (
            " ".join(kazanimlar[:2])
            if kazanimlar
            else "Bu konunun içeriği hazırlanıyor."
        )
    )

    def q(i: str, text: str, kolay: bool) -> dict:
        return {
            "id": f"{node['id']}.yedek.{i}",
            "soru": text,
            "zorluk": "kolay" if kolay else "orta",
            "secenekler": {
                "a": "Evet, anladım",
                "b": "Biraz anladım",
                "c": "Anlamadım",
            },
            "dogru": "a",
            "median_time_s": 15 if kolay else 25,
            "kaynak": "Yedek içerik (otomatik)",
        }

    return {
        "durum": "yedek",
        "node_id": node["id"],
        "ozet": ozet,
        "ozet_kaynak": "Kazanım metninden otomatik",
        "video": None,
        "sorular": [
            q("1", f"'{node['ad']}' konusunun ana fikrini açıklayabilir misin?", False),
            q(
                "2",
                f"'{node['ad']}' konusunu günlük hayattan bir örnekle ilişkilendirebilir misin?",
                False,
            ),
        ],
        "kolay_sorular": [
            q("3", f"'{node['ad']}' konusunun özetini okudun mu?", True),
            q("4", "Özette geçen ana kavramı hatırlıyor musun?", True),
        ],
        "uretim": "elle",
        "model": None,
        "dogrulandi": False,
    }
