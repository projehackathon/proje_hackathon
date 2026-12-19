"""Ders, katalog ve öğrenci içeriği için ortak sözleşme ve atomik JSON kaydı."""

import json
from pathlib import Path
from tempfile import NamedTemporaryFile

from jsonschema import Draft202012Validator

ROOT = Path(__file__).resolve().parents[3]
DATA = ROOT / "data"


def read(path: Path):
    return json.loads(path.read_text(encoding="utf-8"))


DEFS = read(ROOT / "contracts/curriculum.schema.json")["$defs"]


def validate(kind, obj):
    Draft202012Validator({"$defs": DEFS, "$ref": f"#/$defs/{kind}"}).validate(obj)


def write(path: Path, obj):
    payload = json.dumps(obj, indent=2, ensure_ascii=False, allow_nan=False) + "\n"
    path.parent.mkdir(parents=True, exist_ok=True)
    with NamedTemporaryFile(
        dir=path.parent, delete=False, mode="w", encoding="utf-8"
    ) as file:
        temp = Path(file.name)
        try:
            file.write(payload)
            file.close()
            temp.replace(path)
        finally:
            temp.unlink(missing_ok=True)
