"""Örnek: python tools/icerik_uret.py --sinif 8 --ders fen"""

import argparse
from pathlib import Path
import sys
import re

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "backend"))
from app.content import cache, generator, ICERIK_DIR, llm  # noqa: E402
from app.content.storage import read, write, DATA  # noqa: E402


def produce(lesson, folder=ICERIK_DIR):
    count = 0
    for unit in lesson["uniteler"]:
        for node in unit["konular"]:
            nid = node["id"]
            if "lab" in node["icerik_turleri"] and node.get("lab_id") not in (
                "lab_kum",
                "lab_tank",
            ):
                raise ValueError(f"Bilinmeyen laboratuvar: {nid}")
            target = folder / f"{nid}.json"
            if cache.load(target, nid):
                continue
            doc = cache.load(cache.CACHE_DIR / target.name, nid) or generator.generate(
                node, lesson, unit
            )
            write(target, doc)
            count += 1
    return count


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--sinif", required=True, type=int, choices=range(1, 13))
    parser.add_argument("--ders", required=True)
    args = parser.parse_args()
    if not re.fullmatch("[a-z0-9_]+", args.ders):
        parser.error("Geçersiz ders kimliği")
    lesson = read(DATA / "mufredat" / f"s{args.sinif:02}" / f"{args.ders}.json")
    try:
        print(f"Yeni içerik: {produce(lesson)}")
    except llm.LLMError as exc:
        raise SystemExit(str(exc)) from None
