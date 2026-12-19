"""Sözleşme testleri: data/ altındaki her dosya contracts/curriculum.schema.json'a uymalı.
Kişi 2'nin içe aktardığı/ürettiği her dosya burada denetlenir. Hata mesajı dosya adını söyler."""
import json
from pathlib import Path

import pytest
from jsonschema import Draft202012Validator

ROOT = Path(__file__).resolve().parents[2]
SCHEMA = json.loads((ROOT / "contracts" / "curriculum.schema.json").read_text(encoding="utf-8"))
MUFREDAT = ROOT / "data" / "mufredat"
ICERIK = ROOT / "data" / "icerik"


def validator(defname):
    return Draft202012Validator({"$ref": f"#/$defs/{defname}", "$defs": SCHEMA["$defs"]})


def errors(defname, obj):
    return [f"{'/'.join(map(str, e.path))}: {e.message}" for e in validator(defname).iter_errors(obj)]


def read(p):
    return json.loads(p.read_text(encoding="utf-8"))


def ders_files():
    return sorted(MUFREDAT.glob("s*/*.json"))


def test_katalog_valid_and_points_to_existing_files():
    kat = read(MUFREDAT / "katalog.json")
    assert not errors("katalog", kat)
    assert [s["sinif"] for s in kat["siniflar"]] == list(range(1, 13)), "katalog 1-12 tüm sınıfları içermeli"
    for s in kat["siniflar"]:
        for d in s["dersler"]:
            f = MUFREDAT / d["dosya"]
            assert f.exists(), f"katalogdaki dosya yok: {d['dosya']}"
            ders = read(f)
            assert (ders["sinif"], ders["ders_id"]) == (s["sinif"], d["ders_id"]), f"{d['dosya']}: sınıf/ders uyuşmuyor"


@pytest.mark.parametrize("path", ders_files(), ids=lambda p: f"{p.parent.name}/{p.name}")
def test_ders_file(path):
    ders = read(path)
    errs = errors("ders", ders)
    assert not errs, f"{path.name}: " + "; ".join(errs[:5])
    prefix = f"s{ders['sinif']:02d}.{ders['ders_id']}."
    ids = set()
    for u in ders["uniteler"]:
        assert u["id"].startswith(prefix), f"{u['id']} kimliği {prefix} ile başlamalı"
        for k in u["konular"]:
            assert k["id"].startswith(u["id"] + "."), f"{k['id']} ünitesine ait değil"
            assert k["id"] not in ids, f"tekrarlanan konu: {k['id']}"
            ids.add(k["id"])
            if "lab" in k["icerik_turleri"]:
                assert k.get("lab_id"), f"{k['id']}: 'lab' türü var ama lab_id yok"
    for u in ders["uniteler"]:  # tüm konular toplandıktan sonra kenarları denetle
        for e in u["onkosullar"]:
            assert e["from"] in ids and e["to"] in ids, f"{path.name}: ünite içi kenar bilinmeyen konuya: {e}"


def test_dis_onkosullar_point_to_real_nodes():
    all_ids = {k["id"] for p in ders_files() for u in read(p)["uniteler"] for k in u["konular"]}
    for p in ders_files():
        for e in read(p).get("dis_onkosullar", []):
            assert e["to"] in all_ids, f"{p.name}: dış önkoşul hedefi yok: {e['to']}"
            # 'from' henüz içe aktarılmamış bir dersteyse uyarı değil, hata: önce o ders eklenmeli
            assert e["from"] in all_ids, f"{p.name}: dış önkoşul kaynağı yok: {e['from']}"


@pytest.mark.parametrize("path", sorted(ICERIK.glob("*.json")), ids=lambda p: p.name)
def test_icerik_file(path):
    ic = read(path)
    errs = errors("icerik", ic)
    assert not errs, f"{path.name}: " + "; ".join(errs[:5])
    assert path.stem == ic["node_id"], f"dosya adı node_id ile aynı olmalı: {path.name}"
    for q in ic["sorular"] + ic["kolay_sorular"]:
        assert q["dogru"] in q["secenekler"], f"{path.name}/{q['id']}: doğru cevap şıklarda yok"


def test_schema_rejects_bad_data():
    good = read(MUFREDAT / "s08" / "fen.json")
    bad_id = json.loads(json.dumps(good))
    bad_id["uniteler"][0]["konular"][0]["id"] = "n01"
    assert errors("ders", bad_id)
    bad_grade = {**good, "sinif": 13}
    assert errors("ders", bad_grade)
    ic = read(ICERIK / "s08.fen.u03.k03.json")
    assert errors("icerik", {**ic, "kolay_sorular": ic["kolay_sorular"][:1]})  # en az 2 kolay soru
    q = {**ic["sorular"][0]}
    del q["kaynak"]
    assert errors("icerik", {**ic, "sorular": [q, ic["sorular"][1]]})  # kaynak zorunlu
