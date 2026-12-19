from fastapi.testclient import TestClient

from app.main import app, engine

client = TestClient(app)


def setup_function():
    engine.students.clear()
    engine.alerts.clear()


def test_health_and_static_endpoints():
    assert client.get("/health").json() == {"ok": True}
    assert len(client.get("/graph").json()["nodes"]) == 12
    items = client.get("/pretest").json()["items"]
    assert len(items) == 9 and all("dogru" not in i for i in items)  # cevap sızmıyor
    assert client.get("/content/n03").json()["ozet"]
    assert client.get("/content/yok").status_code == 404


def test_rejects_derived_event_from_ui():
    r = client.post("/events", json={"event_type": "DROPOUT_RISK_UPDATED", "student_id": "x", "payload": {}})
    assert r.status_code == 422


def test_rejects_bad_node():
    r = client.post("/events", json={"event_type": "ANSWER_SUBMITTED", "student_id": "x",
                                     "payload": {"node_id": "n99", "correct": True, "time_s": 3}})
    assert r.status_code == 422


def test_pretest_flow_and_teacher_overview():
    r = client.post("/events", json={"event_type": "DIAGNOSTIC_COMPLETED", "student_id": "ayse",
                                     "payload": {"responses": {"v1": "c", "s1": "b", "a1": 4}}})
    types = [e["event_type"] for e in r.json()["derived"]]
    assert types == ["PROFILE_ASSIGNED", "CONTENT_RECOMMENDED"]
    assert all(e["schema_version"] == "1.0.0" and e["event_id"] for e in r.json()["derived"])
    rows = client.get("/teacher/overview").json()["students"]
    assert rows[0]["student_id"] == "ayse"
