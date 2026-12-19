"""Katalogdaki kazanımları program PDF'leriyle karşılaştırır. Gemini gerekmez."""

import argparse
import sys
from collections import defaultdict
from pathlib import Path
from urllib.parse import unquote, urlsplit

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "backend"))
from app.content.storage import read
from katalog import BASE
from mufredat_aktar import extract, normalized, source_codes


def audit(folder, local=None):
    sources = defaultdict(list)
    for path in sorted(folder.glob("s*/*.json")):
        lesson = read(path)
        sources[lesson["program"]["kaynak_url"]].append(lesson)
    total = missing = 0
    for url, lessons in sources.items():
        file = local / Path(unquote(urlsplit(url).path)).name if local else None
        raw = extract(url, file)
        text = normalized(raw)
        codes = source_codes(raw)
        for lesson in lessons:
            for unit in lesson["uniteler"]:
                for row in unit["kazanimlar"]:
                    total += 1
                    code = row.get("kod")
                    if (code and code not in codes) or normalized(
                        row["metin"]
                    ) not in text:
                        missing += 1
                        print(unit["id"], code, row["metin"], file=sys.stderr)
    print(f"{len(sources)} PDF, {total} kazanım kaydı, {missing} uyuşmazlık")
    return missing


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--yerel",
        type=Path,
        help="Kaynak URL'lerindeki özgün dosya adlarını içeren PDF dizini",
    )
    args = parser.parse_args()
    raise SystemExit(bool(audit(BASE, args.yerel)))
