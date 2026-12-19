"""Derse/sınıfa özel ön-test (app/content/pretest.py)."""
import time

import pytest
from fastapi.testclient import TestClient

import app.main as main
from app.content import generator, llm
from app.content import pretest as pt

DERS8 = main.engine.cur.ders(8, "fen")


def items6(four=True, letters="abcdab"):
    out = []
    for i, (ch, z) in enumerate([("visual", "kolay"), ("verbal", "kolay"), ("visual", "orta"),
                                 ("verbal", "orta"), ("visual", "zor"), ("verbal", "zor")]):
        keys = "abcd" if four else "abc"
        right = letters[i] if letters[i] in keys else "a"
        opts = {k: f"Seçenek {k} {i}" for k in keys}
        opts[right] = f"Doğru yanıt {i}"
        out.append({"channel": ch, "zorluk": z, "veri": [], "soru": f"Tablo: A 3, B 5. Soru {i} hangisi?",
                    "secenekler": opts, "dogru": right, "aciklama": "Çünkü değer en büyüktür."})
    return {"maddeler": out}


@pytest.fixture
def iso(tmp_path, monkeypatch):
    monkeypatch.setattr(pt, "ONTEST_DIR", tmp_path / "ontest")
    monkeypatch.setattr(pt, "CACHE_DIR", tmp_path / "cache")
    (tmp_path / "ontest").mkdir()
    import shutil
    shutil.copy(main.DATA / "ontest" / "5-8.json", tmp_path / "ontest" / "5-8.json")
    monkeypatch.setattr(generator, "verify", lambda d, s, a: [])
    return tmp_path


def test_package_orders_easy_to_hard_and_adds_affective(iso, monkeypatch):
    monkeypatch.setenv("LLM_API_KEY", "fake")
    doc = pt._package(items6(), 8, DERS8)
    kinds = [i["channel"] for i in doc["items"]]
    assert kinds.count("visual") == 3 and kinds.count("verbal") == 3 and kinds.count("affective") == 3
    assert [i["zorluk"] for i in doc["items"][:6]] == ["kolay", "kolay", "orta", "orta", "zor", "zor"]
    assert all(i["type"] == "secim" and i["id"].startswith("s08.fen.t") for i in doc["items"][:6])
    assert doc["dogrulandi"] is False


def test_package_rejects_bad_drafts(iso):
    bad = items6()
    bad["maddeler"][1]["soru"] = "Konuyu anladın mı?"  # sözel madde (0. madde görsel)
    with pytest.raises(generator.QualityError, match="bilgi sorusu değil"):
        pt._package(bad, 8, DERS8)
    with pytest.raises(generator.QualityError, match="6 madde"):
        pt._package({"maddeler": items6()["maddeler"][:5]}, 8, DERS8)


def test_primary_band_uses_three_options(iso):
    ders = main.engine.cur.ders(2, "matematik")
    doc = pt._package(items6(four=False, letters="abcabc"), 2, ders)
    assert all(len(i["secenekler"]) == 3 for i in doc["items"][:6])


def test_no_llm_falls_back_to_band(iso, monkeypatch):
    monkeypatch.delenv("LLM_API_KEY", raising=False)
    doc = pt.get_pretest(8, DERS8)
    assert doc["durum"] == "yedek" and doc["kapsam"] == "bant" and len(doc["items"]) == 9


def test_generating_then_ready_and_scored_on_same_items(iso, monkeypatch):
    monkeypatch.setenv("LLM_API_KEY", "fake")
    calls = []
    monkeypatch.setattr(llm, "generate", lambda p, s, m=None: calls.append(p) or items6())
    assert pt.get_pretest(8, DERS8)["durum"] == "uretiliyor"
    for _ in range(200):
        if (iso / "cache" / "s08.fen.json").exists():
            break
        time.sleep(0.01)
    doc = pt.get_pretest(8, DERS8)
    assert doc["durum"] == "hazir" and doc["kapsam"] == "ders" and len(calls) == 1
    assert "8. sınıf Fen Bilimleri" in calls[0]
    assert [i["id"] for i in pt.items_for_scoring(8, DERS8)] == [i["id"] for i in doc["items"]]


def test_api_hides_answers_and_returns_202(iso, monkeypatch):
    client = TestClient(main.app)
    monkeypatch.setattr(pt, "get_pretest", lambda s, d: {"durum": "uretiliyor", "tekrar_dene_ms": 1500})
    assert client.get("/pretest?sinif=8&ders_id=fen").status_code == 202
    doc = pt._package(items6(), 8, DERS8)
    monkeypatch.setattr(pt, "get_pretest", lambda s, d: {"durum": "hazir", "kapsam": "ders", **doc})
    r = client.get("/pretest?sinif=8&ders_id=fen").json()
    assert r["kapsam"] == "ders" and len(r["items"]) == 9
    assert all("dogru" not in i and "aciklama" not in i for i in r["items"])
    assert client.get("/pretest?sinif=8&ders_id=yok").status_code == 404


@pytest.mark.parametrize("text,ok", [
    ("Tablo: Pazartesi 3, Salı 5, Çarşamba 4. En çok hangi gün?", True),
    ("A → B → D ve A → C → D. Hangi nokta ortaktır?", True),
    ("K: pozitif, L: negatif yüklü. Hangisi doğrudur?", True),
    ("Tablo: 21 Haziran'da güneş ışınlarının açısı verilmiştir. Hangisi doğrudur?", False),
    ("Renkli kartlarla elementler sınıflandırılmıştır. X hangisidir?", False),
])
def test_visual_item_must_carry_its_data(text, ok):
    assert pt.has_inline_data(text) is ok


def test_visual_item_without_data_is_rejected(iso):
    bad = items6()
    bad["maddeler"][0]["soru"] = "Tablo: Güneş ışınlarının açısı verilmiştir. Hangisi doğrudur?"
    with pytest.raises(generator.QualityError, match="METİNDE"):
        pt._package(bad, 8, DERS8)


def test_visual_rows_are_composed_into_question(iso):
    d = items6()
    d["maddeler"][0]["soru"] = "Tabloya göre en çok kitap hangi gün okunmuştur?"
    d["maddeler"][0]["veri"] = ["Gün | Kitap", "Pazartesi | 3", "Salı | 5"]
    doc = pt._package(d, 8, DERS8)
    q = next(i for i in doc["items"] if "Tabloya göre" in i["soru"])
    assert q["soru"].startswith("Gün | Kitap\nPazartesi | 3\nSalı | 5\n\n")
