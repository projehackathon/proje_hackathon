from fastapi.testclient import TestClient

import app.main as main
from app.main import app, engine

client = TestClient(app)


def setup_function():
    engine.students.clear()
    engine.alerts.clear()


def post(t, payload, sid="ayse"):
    return client.post("/events", json={"event_type": t, "student_id": sid, "payload": payload})


def types(r):
    return [e["event_type"] for e in r.json()["derived"]]


def test_health():
    assert client.get("/health").json() == {"ok": True}


def test_catalog_has_all_grades_with_counts():
    """Sayılar veri dosyasından hesaplanır: Kişi 2 ders ekledikçe test kırılmaz."""
    siniflar = client.get("/catalog").json()["siniflar"]
    assert [s["sinif"] for s in siniflar] == list(range(1, 13))
    fen = next(d for d in siniflar[7]["dersler"] if d["ders_id"] == "fen")
    ders = engine.cur.ders(8, "fen")
    assert fen["unite_sayisi"] == len(ders["uniteler"])
    assert fen["konu_sayisi"] == sum(len(u["konular"]) for u in ders["uniteler"])
    assert fen["durum"] in ("resmi", "taslak_llm", "ornek")


def test_curriculum_endpoint():
    d = client.get("/curriculum/8/fen").json()
    assert d["ders_adi"] == "Fen Bilimleri" and "Basınç" in [u["ad"] for u in d["uniteler"]]
    assert client.get("/curriculum/8/yok").status_code == 404


def test_content_ready_and_404():
    r = client.get("/content/s08.fen.u03.k03")  # demo konusu: içeriği repoda
    assert r.status_code == 200 and r.json()["durum"] == "hazir" and r.json()["node"]["ad"]
    assert client.get("/content/yok").status_code == 404


def test_content_fallback_never_empty(monkeypatch):
    """İçeriği olmayan konu + LLM yok → 'yedek': özet var, sahte soru yok; HTTP 200."""
    monkeypatch.setattr(main, "get_content", lambda node, ders, unite: {"durum": "yedek", "ozet": "Kazanım", "sorular": [], "kolay_sorular": []})
    r = client.get("/content/s08.fen.u03.k12")
    assert r.status_code == 200 and r.json()["durum"] == "yedek" and r.json()["ozet"] and r.json()["sorular"] == []


def test_content_generating_returns_202(monkeypatch):
    monkeypatch.setattr(main, "get_content", lambda node, ders, unite: {"durum": "uretiliyor"})
    r = client.get("/content/s08.fen.u03.k12")
    assert r.status_code == 202 and r.json()["durum"] == "uretiliyor" and r.json()["tekrar_dene_ms"] == 1500


def test_pretest_by_grade_hides_answers():
    for sinif in (2, 8, 11):
        items = client.get(f"/pretest?sinif={sinif}").json()["items"]
        assert len(items) == 9 and all("dogru" not in i and "rubrik" not in i for i in items)
    assert client.get("/pretest?sinif=13").status_code == 422


def test_session_started_recommends_first_topic():
    r = post("SESSION_STARTED", {"sinif": 8, "ders_id": "fen", "node_id": None})
    assert types(r) == ["CONTENT_RECOMMENDED"]
    first = engine.cur.first_node(8, "fen")  # en küçük sıralı ünitenin ilk konusu
    assert r.json()["derived"][0]["payload"]["node_id"] == first
    st = client.get("/students/ayse").json()
    assert (st["sinif"], st["ders_id"], st["current_node"]) == (8, "fen", first)


def test_session_started_validation():
    assert post("SESSION_STARTED", {"sinif": 8, "ders_id": "yok"}).status_code == 422
    assert post("SESSION_STARTED", {"ders_id": "fen"}).status_code == 422
    assert post("SESSION_STARTED", {"sinif": 8, "ders_id": "fen", "node_id": "s08.fen.u03.k99"}).status_code == 422


def test_pretest_after_session_recommends():
    post("SESSION_STARTED", {"sinif": 8, "ders_id": "fen"})
    r = post("DIAGNOSTIC_COMPLETED", {"responses": {"v1": "c", "s1": "b", "a1": 4}})
    assert types(r) == ["PROFILE_ASSIGNED", "CONTENT_RECOMMENDED"]
    assert all(e["schema_version"] == "1.0.0" and e["event_id"] for e in r.json()["derived"])


def test_pretest_without_session_only_profile():
    assert types(post("DIAGNOSTIC_COMPLETED", {"responses": {}})) == ["PROFILE_ASSIGNED"]


def test_rejects_derived_event_and_bad_node():
    assert post("DROPOUT_RISK_UPDATED", {}).status_code == 422
    assert post("ANSWER_SUBMITTED", {"node_id": "s08.fen.u03.k99", "correct": True, "time_s": 3}).status_code == 422


def test_legacy_node_ids_still_accepted():
    """Kişi 3'ün DevPanel'i yeni kimliklere geçene kadar 'n06' kabul edilir."""
    r = post("ANSWER_SUBMITTED", {"node_id": "n06", "question_id": "q_n06_1", "correct": False, "time_s": 4})
    assert r.status_code == 200
    assert client.get("/students/ayse").json()["current_node"] == "s08.fen.u03.k06"
    assert client.get("/content/n03").json()["node"]["id"] == "s08.fen.u03.k03"


def test_teacher_overview_filters():
    post("SESSION_STARTED", {"sinif": 8, "ders_id": "fen"}, sid="a")
    post("ANSWER_SUBMITTED", {"node_id": "s08.fen.u03.k06", "correct": True, "time_s": 20}, sid="b")  # oturumsuz
    rows = client.get("/teacher/overview").json()["students"]
    assert {r["student_id"] for r in rows} == {"a", "b"}
    rows = client.get("/teacher/overview?sinif=8&ders_id=fen").json()["students"]
    assert [r["student_id"] for r in rows] == ["a"] and rows[0]["sinif"] == 8


def test_demo_seed_fills_teacher_panel_with_real_engine_values():
    post("SESSION_STARTED", {"sinif": 8, "ders_id": "fen"}, sid="Ayşe")  # canlı demo öğrencisi
    rows = client.post("/demo/seed").json()["students"]
    by = {r["student_id"]: r for r in rows}
    assert set(by) == {"Elif", "Mehmet", "Zeynep", "Can", "Deniz"}
    assert by["Elif"]["level"] == "red" and "bilgi eksiği değil" in by["Elif"]["explanation"]
    assert by["Mehmet"]["level"] == "yellow"
    assert by["Zeynep"]["level"] == "green" and by["Can"]["level"] == "green"
    assert rows[0]["student_id"] == "Elif"  # riske göre sıralı
    assert (by["Elif"]["sinif"], by["Elif"]["ders_id"], by["Elif"]["ders_adi"]) == (8, "fen", "Fen Bilimleri")
    assert "Ayşe" in {r["student_id"] for r in client.get("/teacher/overview").json()["students"]}
    again = client.post("/demo/seed").json()["students"]  # tekrar çağrılabilir, çoğalmaz
    assert len(again) == 5 and len(client.get("/teacher/overview").json()["students"]) == 6


def test_pretest_band_file_preferred(tmp_path, monkeypatch):
    import json
    (tmp_path / "ontest").mkdir()
    item = {"id": "b1", "channel": "visual", "type": "secim", "soru": "?", "secenekler": {"a": "x"}, "dogru": "a"}
    (tmp_path / "ontest" / "1-4.json").write_text(json.dumps({"items": [item]}), encoding="utf-8")
    (tmp_path / "ontest.json").write_text(json.dumps({"items": []}), encoding="utf-8")
    monkeypatch.setattr(main, "DATA", tmp_path)
    assert [i["id"] for i in main.load_pretest(3)] == ["b1"]   # bant dosyası var
    assert main.load_pretest(10) == []                          # bant yok → eski dosya
