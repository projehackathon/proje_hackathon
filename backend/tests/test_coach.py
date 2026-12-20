from fastapi.testclient import TestClient

from app import main
from app.content import llm


def test_coach_falls_back_without_llm(monkeypatch):
    monkeypatch.setattr(llm, "configured", lambda: False)
    r = TestClient(main.app).post("/coach", json={"message": "anlamadım", "konu": "Tutulmalar"})
    assert r.status_code == 200
    assert r.json()["source"] == "local" and r.json()["reply"]


def test_coach_falls_back_on_llm_error(monkeypatch):
    monkeypatch.setattr(llm, "configured", lambda: True)
    def boom(*a, **k):
        raise llm.LLMError("x")
    monkeypatch.setattr(llm, "generate", boom)
    r = TestClient(main.app).post("/coach", json={"message": "sıkıldım"})
    assert r.json()["source"] == "local"


def test_coach_rejects_empty():
    assert TestClient(main.app).post("/coach", json={"message": ""}).status_code == 422


def test_coach_adapts_to_emotion_and_trend(monkeypatch):
    monkeypatch.setattr(llm, "configured", lambda: False)
    c = TestClient(main.app)
    main.engine.reset("kocTest")
    for text in ("anlamıyorum hiç", "yine anlamadım"):
        c.post("/events", json={"event_type": "CHAT_MESSAGE_SENT", "student_id": "kocTest", "payload": {"text": text, "message_id": text}})
    # nötr mesaj bile ısrarlı kafa karışıklığını silmez
    c.post("/events", json={"event_type": "CHAT_MESSAGE_SENT", "student_id": "kocTest", "payload": {"text": "peki", "message_id": "n"}})
    r = c.post("/coach", json={"message": "peki", "student_id": "kocTest", "konu": "Tutulmalar"}).json()
    assert r["emotion"] == "kafa_karışıklığı"
    assert "Tutulmalar" in r["reply"]


def test_three_wrong_in_a_row_recommends_easier_package():
    c = TestClient(main.app)
    sid = "uc_yanlis"
    main.engine.reset(sid)
    nid = main.engine.cur.first_node(8, "fen")
    def ev(t, p):
        return c.post("/events", json={"event_type": t, "student_id": sid, "payload": p}).json()["derived"]
    ev("SESSION_STARTED", {"sinif": 8, "ders_id": "fen", "node_id": nid})
    last = None
    for _ in range(3):
        last = ev("ANSWER_SUBMITTED", {"node_id": nid, "correct": False, "time_s": 40, "question_id": None})
    rec = [e for e in last if e["event_type"] == "CONTENT_RECOMMENDED"][-1]["payload"]
    assert "kolay_soru" in rec["package"]


def test_ui_profile_channels_drive_engine_weights():
    c = TestClient(main.app)
    main.engine.reset("profil")
    r = c.post("/events", json={"event_type": "DIAGNOSTIC_COMPLETED", "student_id": "profil",
                                "payload": {"channels": {"visual": 90, "audio": 40, "verbal": 30}, "dominant": "visual"}}).json()
    assert any(e["event_type"] == "PROFILE_ASSIGNED" for e in r["derived"])
    prof = c.get("/students/profil").json()["profile"]
    assert prof["dominant"] == "visual" and prof["w_visual"] > prof["w_verbal"]


def test_chat_with_node_id_backsteps_relative_to_open_topic():
    c = TestClient(main.app)
    sid = "konu_sohbet"
    main.engine.reset(sid)
    nid = "s08.fen.u03.k03"
    assert main.engine.g.prerequisites(nid)  # önkoşulu olan konu
    r = c.post("/events", json={"event_type": "CHAT_MESSAGE_SENT", "student_id": sid,
                                "payload": {"text": "hiç anlamıyorum, korkuyorum", "message_id": "1", "node_id": nid}}).json()
    assert main.engine.state(sid).current_node == nid
    rec = [e for e in r["derived"] if e["event_type"] == "CONTENT_RECOMMENDED"][-1]["payload"]
    assert rec["backstep"] and rec["node_id"] != nid
