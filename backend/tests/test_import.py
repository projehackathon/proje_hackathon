from pathlib import Path
import sys
import pymupdf

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "tools"))
import mufredat_aktar as m  # noqa: E402
from app.content.storage import read  # noqa: E402


def test_local_pdf(tmp_path, monkeypatch):
    pdf = tmp_path / "demo.pdf"
    with pymupdf.open() as doc:
        doc.new_page().insert_text(
            (30, 40), "MAT.1.1.1. Rakam bilir. MAT.1.1.2. Onluk yapar."
        )
        doc.save(pdf)
    rows = [
        dict(kod=f"MAT.1.1.{i}", metin=t, konu=t)
        for i, t in enumerate(["Rakam bilir.", "Onluk yapar."], 1)
    ]
    monkeypatch.setattr(
        m.llm,
        "generate",
        lambda *args: dict(uniteler=[dict(ad="Sayılar", kazanimlar=rows)]),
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
