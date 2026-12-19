"""İçerik servisi: Kişi 1 ile Kişi 2 arasındaki TEK sınır.

Kişi 1 (API) yalnızca `get_content` fonksiyonunu çağırır. Kişi 2 bu paketin içini doldurur
(LLM ile üretim, önbellek, kuyruk), ama fonksiyonun İMZASINI ve DÖNÜŞ ŞEKLİNİ değiştirmez.
Dönüş şekli: contracts/curriculum.schema.json → $defs.icerik + "durum" alanı (contracts/api.md).

Şu anki hâli bir STUB'dır: data/icerik/<node_id>.json varsa onu döner, yoksa kazanım metninden
basit bir "yedek" içerik kurar. Böylece Kişi 1 ve Kişi 3, Kişi 2'yi beklemeden çalışabilir.
"""
from __future__ import annotations

import json
from pathlib import Path

ICERIK_DIR = Path(__file__).resolve().parents[3] / "data" / "icerik"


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
    path = ICERIK_DIR / f"{node['id']}.json"
    if path.exists():
        return {"durum": "hazir", **json.loads(path.read_text(encoding="utf-8"))}
    return fallback_content(node, ders, unite)


def fallback_content(node: dict, ders: dict, unite: dict) -> dict:
    """LLM yokken bile demo boş ekran göstermesin diye kazanım metninden basit içerik."""
    kod = set(node.get("kazanim_kodlari") or [])
    kazanimlar = [k["metin"] for k in unite.get("kazanimlar", []) if not kod or k.get("kod") in kod]
    ozet = (f"{ders['sinif']}. sınıf {ders['ders_adi']} dersi, {unite['ad']} ünitesi: {node['ad']}. "
            + (" ".join(kazanimlar[:2]) if kazanimlar else "Bu konunun içeriği hazırlanıyor."))

    def q(i: str, text: str, kolay: bool) -> dict:
        return {"id": f"{node['id']}.yedek.{i}", "soru": text, "zorluk": "kolay" if kolay else "orta",
                "secenekler": {"a": "Evet, anladım", "b": "Biraz anladım", "c": "Anlamadım"}, "dogru": "a",
                "median_time_s": 15 if kolay else 25, "kaynak": "Yedek içerik (otomatik)"}

    return {
        "durum": "yedek", "node_id": node["id"], "ozet": ozet, "ozet_kaynak": "Kazanım metninden otomatik",
        "video": None,
        "sorular": [q("1", f"'{node['ad']}' konusunun ana fikrini açıklayabilir misin?", False),
                    q("2", f"'{node['ad']}' konusunu günlük hayattan bir örnekle ilişkilendirebilir misin?", False)],
        "kolay_sorular": [q("3", f"'{node['ad']}' konusunun özetini okudun mu?", True),
                          q("4", "Özette geçen ana kavramı hatırlıyor musun?", True)],
        "uretim": "elle", "model": None, "dogrulandi": False, "olusturma": None,
    }
