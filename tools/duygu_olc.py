"""python tools/duygu_olc.py [--mock]"""

import argparse
import json
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "backend"))
from app.engine import emotion  # noqa: E402


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--mock", action="store_true")
    args = parser.parse_args()
    detect = emotion._detect_mock if args.mock else emotion._detect_llm
    samples = json.loads((ROOT / "data/duygu_test.json").read_text(encoding="utf-8"))
    correct = sum(detect(s["text"])["label"] == s["label"] for s in samples)
    print(f"{correct}/{len(samples)} ({correct / len(samples):.1%})")


if __name__ == "__main__":
    main()
