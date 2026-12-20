from fastapi.testclient import TestClient

from app import db, main
from app.content import llm


def test_events_persist_and_replay_restores_state(monkeypatch):
    monkeypatch.setattr(llm, "configured", lambda: False)
    c = TestClient(main.app)
    sid = "kalici"
    c.post(f"/students/{sid}/reset")
    nid = main.engine.cur.first_node(8, "fen")
    c.post("/events", json={"event_type": "SESSION_STARTED", "student_id": sid, "payload": {"sinif": 8, "ders_id": "fen", "node_id": nid}})
    for _ in range(3):
        c.post("/events", json={"event_type": "ANSWER_SUBMITTED", "student_id": sid,
                                "payload": {"node_id": nid, "correct": False, "time_s": 2, "question_id": None}})
    c.post("/events", json={"event_type": "CHAT_MESSAGE_SENT", "student_id": sid, "payload": {"text": "çok korkuyorum", "message_id": "1"}})
    before = c.get(f"/students/{sid}").json()

    fresh = main.build_engine()  # sunucu yeniden başlamış gibi
    fresh.replay([e for e in db.ui_events() if e["student_id"] == sid])
    st = fresh.state(sid)
    assert st.risk == before["risk"] and st.emotion_label == before["emotion"]["label"] == "kaygı"
    assert st.current_node == nid


def test_chat_history_and_reset(monkeypatch):
    monkeypatch.setattr(llm, "configured", lambda: False)
    c = TestClient(main.app)
    sid = "gecmis"
    c.post(f"/students/{sid}/reset")
    c.post("/events", json={"event_type": "CHAT_MESSAGE_SENT", "student_id": sid, "payload": {"text": "sıkıldım", "message_id": "1"}})
    c.post("/coach", json={"message": "sıkıldım", "student_id": sid, "konu": "Basınç"})
    h = c.get(f"/students/{sid}/history").json()
    assert h["sohbet"][0]["mesaj"] == "sıkıldım" and h["sohbet"][0]["duygu"] == "bıkkınlık"
    assert any(s["tur"] == "EMOTION_DETECTED" for s in h["sinyaller"])
    c.post(f"/students/{sid}/reset")
    assert c.get(f"/students/{sid}/history").json()["olay_sayisi"] == 0
