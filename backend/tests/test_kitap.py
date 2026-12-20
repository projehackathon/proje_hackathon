import pymupdf

from app import kitap


def make_pdf(path):
    doc = pymupdf.open()
    for text in (
        "Isik kaynaklarindan yayilan isik duz bir dogru boyunca yayilir. Golge olusumu isigin bu ozelligine baglidir.",
        "Elektrik devresinde pil, tel ve ampul bulunur. Devre kapali olursa ampul yanar ve akim gecer.",
    ):
        doc.new_page().insert_text((72, 72), text)
    doc.save(path)


def test_ingest_and_search_turkish_folding(tmp_path):
    pdf, db = tmp_path / "fen.pdf", tmp_path / "t.db"
    make_pdf(pdf)
    assert kitap.ingest_pdf(pdf, 8, "fen", "Fen 8", db) == 2
    assert kitap.ingest_pdf(pdf, 8, "fen", "Fen 8", db) == 2  # tekrar aktarım çoğaltmaz
    hit = kitap.search(8, "fen", "Işık ve gölge oluşumu", db=db)
    assert hit and hit[0]["sayfa"] == 1 and hit[0]["kitap"] == "Fen 8"
    assert kitap.search(8, "matematik", "ışık", db=db) == []  # ders ayrımı
    assert kitap.search(7, "fen", "ışık", db=db) == []  # sınıf ayrımı


def test_search_without_db_is_empty(tmp_path):
    assert kitap.search(8, "fen", "ışık", db=tmp_path / "yok.db") == []


def test_source_cites_pages():
    from app.content import generator

    raw = {
        "ozet": "Işık doğrusal yayılır ve gölge oluşturur.",
        "sorular": [
            {"soru": f"Soru {i}?", "secenekler": {"a": f"a{i}", "b": f"b{i}", "c": f"c{i}"}, "dogru": "a", "median_time_s": 20, "ipucu": "ipucu", "aciklama": "çünkü böyle"}
            for i in range(3)
        ],
        "kolay_sorular": [
            {"soru": f"Kolay {i}?", "secenekler": {"a": f"x{i}", "b": f"y{i}", "c": f"z{i}"}, "dogru": "b", "median_time_s": 10, "ipucu": "ipucu", "aciklama": "çünkü böyle"}
            for i in range(2)
        ],
    }
    from tests.test_content_generation import CHANNELS

    raw.update(CHANNELS)
    node = {"id": "s08.fen.u01.k01", "ad": "Işık", "kazanim_kodlari": ["F.8.1.1"]}
    doc = generator.package(raw, node, "m", [{"kitap": "Fen 8", "sayfa": 12, "metin": "x"}])
    assert "Fen 8 s.12" in doc["sorular"][0]["kaynak"]
