import sys
from pathlib import Path

import pymupdf

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "tools"))
import mufredat_aktar as m
from app.content.storage import read


def test_local_pdf(tmp_path, monkeypatch):
    pdf = tmp_path / "demo.pdf"
    with pymupdf.open() as doc:
        doc.new_page().insert_text(
            (30, 40), "MAT.1.1.1. Rakam bilir. MAT.1.1.2. Onluk yapar."
        )
        doc.save(pdf)
    rows = [
        {"kod": f"MAT.1.1.{i}", "metin": t, "konu": t}
        for i, t in enumerate(["Rakam bilir.", "Onluk yapar."], 1)
    ]
    monkeypatch.setattr(
        m.llm,
        "generate",
        lambda *args: {"uniteler": [{"ad": "Sayılar", "kazanimlar": rows}]},
    )
    path = m.transfer(
        1, "matematik", "Matematik", "https://tymm.meb.gov.tr/demo.pdf", pdf, tmp_path
    )
    assert (
        read(tmp_path / "katalog.json")["siniflar"][0]["dersler"][0]["dosya"]
        == "s01/matematik.json"
    )
    assert read(path)["uniteler"][0]["onkosullar"] == [
        {"from": "s01.matematik.u01.k01", "to": "s01.matematik.u01.k02", "weight": 0.6}
    ]


def test_reject_fabrications(capsys):
    rows = [
        m.Outcome(kod=code, metin=text, konu="Örnek")
        for code, text in [
            ("F.8.1.1", "İklimi açıklar."),
            ("F.8.1.2", "Kuşları sayar."),
            ("F.8.1.3", "Ayı inceler."),
        ]
    ]
    source = "F.8.1.1. İKLİMİ   açıklar. F.8.1.30. Ayı in-\nceler."
    (unit,) = m.verified([m.Unit(ad="Test", kazanimlar=rows)], source)
    assert [r.kod for r in unit.kazanimlar] == ["F.8.1.1", None]
    assert "Kuşları" in capsys.readouterr().err


def test_batch_resumes_without_network(tmp_path, monkeypatch):
    from unittest.mock import Mock

    import toplu_aktar as batch

    rows = [
        {"sinif": g, "ders_id": "fen", "ders_adi": "Fen", "pdf": "url", "zorunlu": True}
        for g in (5, 6)
    ]
    fetch = Mock(return_value="Kaynak metin.")
    monkeypatch.setattr(batch, "extract", fetch)
    unit = m.Unit(
        ad="Test", kazanimlar=[m.Outcome(kod=None, metin="Kaynak metin.", konu="Test")]
    )
    monkeypatch.setattr(batch, "structure", lambda *args: [unit])
    assert not batch.batch(rows, tmp_path)
    assert not batch.batch(rows, tmp_path)
    fetch.assert_called_once()


def test_prerequisites():
    from onkosul import BASE, connect

    for g in range(2, 13):
        count = 0
        for path in (BASE / f"s{g:02}").glob("*.json"):
            lesson = read(path)
            edges = lesson.get("dis_onkosullar", [])
            if edges:
                prev = read(BASE / f"s{g - 1:02}" / path.name)
                assert edges == connect(prev, lesson, edges, 10)
                count += len(edges)
        assert 0 < count <= 10


def test_pretest_bands():
    from collections import Counter

    from app.content.storage import DATA
    from app.engine.profile import score_pretest

    for band, answer in [
        ("1-4", "Rafta hemen bulurum"),
        ("5-8", "Görev paylaşımı zaman kazandırır"),
        ("9-12", "Yanlış bilgi için kaynak kontrolü yaparım"),
    ]:
        items = read(DATA / "ontest" / f"{band}.json")["items"]
        assert len({x["id"] for x in items}) == 9
        assert Counter(x["channel"] for x in items) == {
            "visual": 3,
            "verbal": 3,
            "affective": 3,
        }
        responses = {x["id"]: x.get("dogru") for x in items}
        for x in items:
            if x["type"] == "secim":
                assert x["dogru"] in x["secenekler"]
            if x["type"] == "sira":
                assert set(x["dogru"]) == set(x["adimlar"])
        responses.update(s2=answer, a1=5, a2=1, a3="b")
        assert set(score_pretest(items, responses)["raw"].values()) == {1}
