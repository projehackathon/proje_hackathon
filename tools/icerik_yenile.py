"""Bir dersin hazır içeriğini YENİ üretici ve doğrulayıcıyla yeniden üretir (data/icerik/ altına yazar).

icerik_uret.py var olan dosyayı atlar; bu betik bilerek ÜZERİNE YAZAR (eski prompt'la üretilmiş, açıklamasız
içerikleri yenilemek için). Üretim başarısız olan konunun eski dosyası olduğu gibi kalır (atomik yazım).

Kullanım: python tools/icerik_yenile.py --sinif 8 --ders fen --koru s08.fen.u03.k03,s08.fen.u03.k06 [--paralel 2]
"""
from __future__ import annotations

import argparse
import sys
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "backend"))
from app.content import ICERIK_DIR, generator, llm  # noqa: E402
from app.content.storage import DATA, read, write  # noqa: E402


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--sinif", type=int, required=True)
    ap.add_argument("--ders", required=True)
    ap.add_argument("--koru", default="", help="virgülle ayrılmış, dokunulmayacak konu kimlikleri (demo)")
    ap.add_argument("--paralel", type=int, default=2)
    ap.add_argument("--eksikler", action="store_true",
                    help="yalnızca henüz yeni üreticiden geçmemiş konular (sorularında 'aciklama' olmayanlar)")
    a = ap.parse_args()
    if not llm.configured():
        sys.exit("LLM_API_KEY yok (.env).")
    keep = {x.strip() for x in a.koru.split(",") if x.strip()}
    ders = read(DATA / "mufredat" / f"s{a.sinif:02d}" / f"{a.ders}.json")
    jobs = [(k, u) for u in ders["uniteler"] for k in u["konular"] if k["id"] not in keep]
    if a.eksikler:
        def fresh(nid):
            p = ICERIK_DIR / f"{nid}.json"
            if not p.exists():
                return False
            qs = (d := read(p)).get("sorular", []) + d.get("kolay_sorular", [])
            return bool(qs) and all(q.get("aciklama") for q in qs)
        jobs = [(k, u) for k, u in jobs if not fresh(k["id"])]
        print(f"{len(jobs)} konu eksik", flush=True)

    def one(k, u):
        doc = generator.generate(k, ders, u)
        write(ICERIK_DIR / f"{k['id']}.json", doc)
        return k["id"]

    ok = fail = 0
    with ThreadPoolExecutor(a.paralel) as pool:  # llm.throttle dakikalık sınırı korur
        futures = {pool.submit(one, k, u): k["id"] for k, u in jobs}
        for fut in as_completed(futures):
            nid = futures[fut]
            try:
                fut.result()
                ok += 1
                print(f"OK   {nid}", flush=True)
            except Exception as e:  # noqa: BLE001 - tek konu düşerse diğerleri sürsün
                fail += 1
                print(f"HATA {nid}: {type(e).__name__}: {str(e)[:140]}", flush=True)
    print(f"BİTTİ: {ok} yenilendi, {fail} başarısız (eski dosyaları korundu), {len(keep)} korundu")


if __name__ == "__main__":
    main()
