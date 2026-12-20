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


def test_kv_roundtrip_and_message_merge():
    c = TestClient(main.app)
    assert c.put("/kv/mg.grade.ayse", json={"value": "8"}).status_code == 200
    a = {"id": "m1", "convId": "x", "text": "a", "at": "2026-01-01T00:00:00", "readAt": "2026-01-01T00:05:00"}
    b = {"id": "m2", "convId": "x", "text": "b", "at": "2026-01-01T00:01:00", "readAt": None}
    c.put("/kv/mg.messages", json={"value": [a]})
    c.put("/kv/mg.messages", json={"value": [{**a, "readAt": None}, b]})  # başka sekme eski kopyayla yazdı
    items = c.get("/kv").json()["items"]
    assert items["mg.grade.ayse"] == "8"
    msgs = items["mg.messages"]
    mm = [m for m in msgs if m["id"] in ("m1", "m2")]
    assert [m["id"] for m in mm] == ["m1", "m2"] and mm[0]["readAt"]
    assert c.put("/kv/mg.session", json={"value": "x"}).status_code == 422
    assert c.put("/kv/baska", json={"value": 1}).status_code == 422
