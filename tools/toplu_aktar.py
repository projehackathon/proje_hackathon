"""python tools/toplu_aktar.py [--sinif 8] [--hedef data/.cache/yenileme]

Tamamlanan dersler yeniden çalıştırıldığında atlanır. Aynı PDF bir kez indirilir.
Üretim çıktısını önce ayrı dizinde inceleyin. Demo kimliklerini değiştirmeyin.
"""

import argparse
import sys
from pathlib import Path

import httpx
from jsonschema import ValidationError

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "backend"))
from app.content.storage import read, write
from katalog import rebuild
from mufredat_aktar import BASE, build, extract, structure, verified


def batch(rows, folder):
    texts = {}
    failed = []
    try:
        for row in rows:
            grade, slug, name, url = (
                row["sinif"],
                row["ders_id"],
                row["ders_adi"],
                row["pdf"],
            )
            path = folder / f"s{grade:02}" / f"{slug}.json"
            if path.exists():
                continue
            try:
                if url not in texts:
                    texts[url] = extract(url)
                text = texts[url]
                units = verified(structure(text, grade, name), text)
                lesson = build(grade, slug, name, url, units)
                lesson["zorunlu"] = row["zorunlu"]
                write(path, lesson)
                print(path, flush=True)
            except (
                OSError,
                ValueError,
                RuntimeError,
                httpx.HTTPError,
                ValidationError,
            ) as exc:
                print(f"{grade}/{slug}: {type(exc).__name__}", file=sys.stderr)
                failed.append(path)
    finally:
        rebuild(folder)
    return failed


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--sinif", type=int, choices=range(1, 13))
    parser.add_argument("--hedef", type=Path, default=BASE)
    args = parser.parse_args()
    rows = read(Path(__file__).with_name("programlar.json"))
    if batch(
        [r for r in rows if not args.sinif or args.sinif == r["sinif"]], args.hedef
    ):
        raise SystemExit(1)
