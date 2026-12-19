"""Aynı dersin ardışık sınıfları arasında önkoşul önerir. python tools/onkosul.py [--llm]"""

import argparse
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "backend"))
from app.content import llm
from app.content.storage import read, validate, write
from katalog import BASE


def nodes(course):
    return {n["id"]: n["ad"] for u in course["uniteler"] for n in u["konular"]}


def propose(before, after):
    fields = {k: {"type": "string"} for k in ["from", "to"]}
    schema = {
        "type": "object",
        "properties": {
            "edges": {
                "type": "array",
                "items": {
                    "type": "object",
                    "properties": fields,
                    "required": list(fields),
                },
            }
        },
        "required": ["edges"],
    }
    return llm.generate(
        f"Önceki sınıftan yeni sınıfa en fazla iki doğrudan önkoşul seç. "
        f"Yalnız verilen kimlikleri kullan. Önceki: {before}. Yeni: {after}",
        schema,
    )["edges"]


def connect(previous, current, suggestions, limit):
    before, after = nodes(previous), nodes(current)
    if (
        current["sinif"] != previous["sinif"] + 1
        or current["ders_id"] != previous["ders_id"]
    ):
        return []
    edges = []
    for e in suggestions:
        if len(edges) >= limit:
            break
        src, dst = e.get("from"), e.get("to")
        if src in before and dst in after and not any(x["to"] == dst for x in edges):
            edges.append({"from": src, "to": dst, "weight": 0.65})
    return edges


def main(use_llm):
    for grade in range(2, 13):
        remaining = 10
        paths = sorted((BASE / f"s{grade:02}").glob("*.json"))
        for path in paths:
            current = read(path)
            previous = BASE / f"s{grade - 1:02}" / path.name
            if not previous.exists():
                continue
            prev = read(previous)
            if use_llm and remaining:
                suggestions = propose(nodes(prev), nodes(current))
            else:
                suggestions = current.get("dis_onkosullar", [])
            edges = connect(prev, current, suggestions, remaining)
            remaining -= len(edges)
            if current.get("dis_onkosullar") != edges:
                current["dis_onkosullar"] = edges
                validate("ders", current)
                write(path, current)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--llm", action="store_true", help="Mevcut önerileri Gemini ile yenile"
    )
    main(parser.parse_args().llm)
