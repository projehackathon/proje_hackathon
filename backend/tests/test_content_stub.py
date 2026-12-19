"""İçerik servisinin SÖZLEŞMESİNİ korur. Kişi 2 içini değiştirince de geçmeli."""
import json
from pathlib import Path

from jsonschema import Draft202012Validator

from app.content import get_content

ROOT = Path(__file__).resolve().parents[2]
SCHEMA = json.loads((ROOT / "contracts" / "curriculum.schema.json").read_text(encoding="utf-8"))
ICERIK = Draft202012Validator({"$ref": "#/$defs/icerik", "$defs": SCHEMA["$defs"]})
DERS = json.loads((ROOT / "data" / "mufredat" / "s08" / "fen.json").read_text(encoding="utf-8"))
UNITE = next(u for u in DERS["uniteler"] if u["id"] == "s08.fen.u03")


def node(nid):
    return next(k for k in UNITE["konular"] if k["id"] == nid)


META = ("anladım", "anladın", "okudun mu", "hatırlıyor musun", "açıklayabilir misin")


def check(out):
    assert out["durum"] in ("hazir", "uretiliyor", "yedek")
    if out["durum"] == "yedek":  # dürüst yedek: özet var, sahte (öz-değerlendirme) soru yok
        assert out["ozet"] and out["sorular"] == [] and out["kolay_sorular"] == []
        return
    for q in out.get("sorular", []) + out.get("kolay_sorular", []):
        assert not any(m in q["soru"].lower() or m in " ".join(q["secenekler"].values()).lower() for m in META), q
    if out["durum"] != "uretiliyor":
        body = {k: v for k, v in out.items() if k != "durum"}
        errs = [e.message for e in ICERIK.iter_errors({**body, "olusturma": body.get("olusturma") or "2026-01-01T00:00:00Z"})]
        assert not errs, errs


def test_existing_content_is_ready():
    out = get_content(node("s08.fen.u03.k03"), DERS, UNITE)
    assert out["durum"] == "hazir" and out["node_id"] == "s08.fen.u03.k03"
    check(out)


def test_missing_content_never_empty(monkeypatch, tmp_path):
    # Demo büyüdükçe örnek konular da hazır olabilir. Boş bir dizinde yedeği sına.
    monkeypatch.setattr("app.content.ICERIK_DIR", tmp_path / "demo")
    monkeypatch.setattr("app.content.cache.CACHE_DIR", tmp_path / "cache")
    monkeypatch.delenv("LLM_API_KEY", raising=False)
    out = get_content(node("s08.fen.u03.k12"), DERS, UNITE)
    assert out["durum"] in ("yedek", "uretiliyor")
    check(out)
