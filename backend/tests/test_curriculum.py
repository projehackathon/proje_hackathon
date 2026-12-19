import json
import time
from pathlib import Path

import pytest

from app.curriculum import Curriculum
from app.engine.graph import ConceptGraph, sinif_of

ROOT = Path(__file__).resolve().parents[2]


def konu(kid, ad="Konu", zorluk=0.3, turler=("ozet", "soru", "kolay_soru")):
    return {"id": kid, "ad": ad, "zorluk": zorluk, "icerik_turleri": list(turler), "kazanim_kodlari": [], "lab_id": None}


def ders(sinif, ders_id, konu_ids, ic_kenar=(), dis=()):
    uid = f"s{sinif:02d}.{ders_id}.u01"
    return {"schema_version": "1.0.0", "sinif": sinif, "ders_id": ders_id, "ders_adi": ders_id.title(),
            "durum": "ornek", "uniteler": [{"id": uid, "sira": 1, "ad": "Ünite", "kazanimlar": [],
                                            "konular": [konu(f"{uid}.{k}") for k in konu_ids],
                                            "onkosullar": [{"from": f"{uid}.{a}", "to": f"{uid}.{b}", "weight": 0.8} for a, b in ic_kenar]}],
            "dis_onkosullar": [{"from": a, "to": b, "weight": 0.7} for a, b in dis]}


def write_curriculum(tmp: Path, dersler: list[dict], extra_katalog: list[tuple[int, str]] = ()) -> Path:
    mdir = tmp / "mufredat"
    siniflar = {s: [] for s in range(1, 13)}
    for d in dersler:
        f = mdir / f"s{d['sinif']:02d}" / f"{d['ders_id']}.json"
        f.parent.mkdir(parents=True, exist_ok=True)
        f.write_text(json.dumps(d, ensure_ascii=False), encoding="utf-8")
        siniflar[d["sinif"]].append({"ders_id": d["ders_id"], "ders_adi": d["ders_adi"],
                                     "dosya": f"s{d['sinif']:02d}/{d['ders_id']}.json", "durum": "ornek"})
    kat = {"schema_version": "1.0.0", "siniflar": [{"sinif": s, "dersler": v} for s, v in siniflar.items()]}
    (mdir / "katalog.json").write_text(json.dumps(kat, ensure_ascii=False), encoding="utf-8")
    return mdir


def test_real_data_loads():
    """Gerçek veriyle: sayılar sabit yazılmaz (Kişi 2 ders ekledikçe değişir); demo konuları sabittir."""
    c = Curriculum(ROOT / "data" / "mufredat")
    fen = c.ders(8, "fen")
    assert fen["ders_adi"] == "Fen Bilimleri"
    assert len(c.graph.nodes) >= 12
    first_unit = min(fen["uniteler"], key=lambda u: u["sira"])
    assert c.first_node(8, "fen") == first_unit["konular"][0]["id"]
    # Demo senaryosunun dayandığı konular ve laboratuvarlar (docs/TASARIM.md §7) yerinde olmalı
    assert c.info["s08.fen.u03.k06"].unite["ad"] == "Basınç"
    assert c.info["s08.fen.u03.k06"].node["lab_id"] == "lab_tank"
    assert ("s08.fen.u03.k03", 0.6) in c.graph.prerequisites("s08.fen.u03.k06")
    summary = c.catalog_summary()
    assert [s["sinif"] for s in summary["siniflar"]] == list(range(1, 13))
    row = next(d for d in summary["siniflar"][7]["dersler"] if d["ders_id"] == "fen")
    assert row["konu_sayisi"] == sum(len(u["konular"]) for u in fen["uniteler"])


def test_cross_grade_edges(tmp_path):
    s07 = ders(7, "fen", ["k01", "k02"], ic_kenar=[("k01", "k02")])
    s08 = ders(8, "fen", ["k01", "k02"], ic_kenar=[("k01", "k02")], dis=[("s07.fen.u01.k02", "s08.fen.u01.k01")])
    c = Curriculum(write_curriculum(tmp_path, [s07, s08]))
    assert ("s07.fen.u01.k02", 0.7) in c.graph.prerequisites("s08.fen.u01.k01")
    assert sinif_of("s07.fen.u01.k02") == 7


def test_missing_external_source_is_skipped_not_fatal(tmp_path):
    s08 = ders(8, "fen", ["k01"], dis=[("s07.fen.u01.k09", "s08.fen.u01.k01")])
    c = Curriculum(write_curriculum(tmp_path, [s08]))
    assert c.graph.prerequisites("s08.fen.u01.k01") == []
    assert c.skipped_edges and c.skipped_edges[0]["from"] == "s07.fen.u01.k09"


def test_bad_internal_edge_is_a_data_error(tmp_path):
    bad = ders(8, "fen", ["k01"], ic_kenar=[("k01", "k99")])
    with pytest.raises(ValueError, match="ünite içi kenar"):
        Curriculum(write_curriculum(tmp_path, [bad]))


def test_cycle_detected():
    nodes = {k: konu(k) for k in ("a", "b", "c")}
    edges = [{"from": "a", "to": "b", "weight": 1}, {"from": "b", "to": "c", "weight": 1}, {"from": "c", "to": "a", "weight": 1}]
    with pytest.raises(ValueError, match="döngü"):
        ConceptGraph(nodes, edges)


def test_scales_to_full_curriculum():
    """~6.000 konu, ~12.000 kenar (12 sınıf × 10 ders × 50 konu): 1 sn altında kurulmalı."""
    nodes, edges = {}, []
    for s in range(1, 13):
        for d in range(10):
            ids = [f"s{s:02d}.d{d}.u01.k{k:02d}" for k in range(50)]
            nodes.update({i: konu(i) for i in ids})
            edges += [{"from": a, "to": b, "weight": 0.8} for a, b in zip(ids, ids[1:])]
            if s > 1:  # önceki sınıftan dış kenar
                edges.append({"from": f"s{s - 1:02d}.d{d}.u01.k49", "to": ids[0], "weight": 0.6})
    edges += [{"from": f"s01.d0.u01.k{k:02d}", "to": f"s12.d9.u01.k{k:02d}", "weight": 0.1} for k in range(50)] * 100
    t = time.perf_counter()
    g = ConceptGraph(nodes, edges)
    assert time.perf_counter() - t < 1.0
    assert len(g.nodes) == 6000
