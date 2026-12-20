import pytest
from fastapi.testclient import TestClient

from app import main


@pytest.fixture
def c(monkeypatch):
    monkeypatch.setenv("AUTH_REQUIRED", "1")
    return TestClient(main.app)


def login(c, uid, pw):
    r = c.post("/auth/login", json={"kullanici": uid, "parola": pw})
    assert r.status_code == 200, r.text
    return {"Authorization": f"Bearer {r.json()['token']}"}


def test_login_and_protection(c):
    assert c.post("/auth/login", json={"kullanici": "ayse", "parola": "yanlis"}).status_code == 401
    assert c.get("/students/Ayşe").status_code == 401  # giriş yok
    assert c.get("/catalog").status_code == 200  # herkese açık
    h = login(c, "ayse", "ayse2026")
    assert c.get("/auth/me", headers=h).json()["account"]["rol"] == "student"


def test_student_only_own_data(c):
    h = login(c, "ayse", "ayse2026")
    assert c.get("/students/Ayşe", headers=h).status_code == 200
    assert c.get("/students/Elif", headers=h).status_code == 403
    ok = c.post("/events", headers=h, json={"event_type": "CHAT_MESSAGE_SENT", "student_id": "Ayşe", "payload": {"text": "merhaba"}})
    assert ok.status_code == 200
    bad = c.post("/events", headers=h, json={"event_type": "CHAT_MESSAGE_SENT", "student_id": "Elif", "payload": {"text": "x"}})
    assert bad.status_code == 403
    assert c.get("/teacher/overview", headers=h).status_code == 403


def test_parent_and_teacher_scopes(c):
    hp = login(c, "fatma", "fatma2026")
    assert c.get("/students/Ayşe", headers=hp).status_code == 200
    assert c.post("/events", headers=hp, json={"event_type": "CHAT_MESSAGE_SENT", "student_id": "Ayşe", "payload": {"text": "x"}}).status_code == 403
    ht = login(c, "mehmet-ogr", "mehmet2026")
    assert c.get("/students/Ayşe", headers=ht).status_code == 200
    ids = {r["student_id"] for r in c.get("/teacher/overview", headers=ht).json()["students"]}
    assert ids <= {"Ayşe"} | main.DEMO_NAMES


def test_kv_rules_and_messages(c):
    hs = login(c, "ayse", "ayse2026")
    hp = login(c, "fatma", "fatma2026")
    ht = login(c, "mehmet-ogr", "mehmet2026")
    assert c.put("/kv/mg.grade.ayse", headers=hs, json={"value": "8"}).status_code == 200
    assert c.put("/kv/mg.grade.ayse", headers=hp, json={"value": "5"}).status_code == 403  # veli değiştiremez
    assert c.get("/kv", headers=hp).json()["items"]["mg.grade.ayse"] == "8"  # ama görür
    conv = "fatma:mehmet-ogr:ayse"
    mine = {"id": "k1", "convId": conv, "from": {"id": "fatma", "role": "parent"}, "text": "a", "at": "2026-01-01T00:00:00"}
    forged = {"id": "k2", "convId": conv, "from": {"id": "mehmet-ogr", "role": "teacher"}, "text": "sahte", "at": "2026-01-01T00:01:00"}
    other = {"id": "k3", "convId": "baska:ogr:x", "from": {"id": "fatma", "role": "parent"}, "text": "x", "at": "2026-01-01T00:02:00"}
    saved = c.put("/kv/mg.messages", headers=hp, json={"value": [mine, forged, other]}).json()["value"]
    assert [m["id"] for m in saved if m["id"].startswith("k")] == ["k1"]
    assert any(m["id"] == "k1" for m in c.get("/kv", headers=ht).json()["items"]["mg.messages"])
    assert "mg.messages" not in c.get("/kv", headers=hs).json()["items"]  # öğrenci veli-öğretmen yazışmasını görmez


def test_demo_login_without_password_keeps_role_rules(c, monkeypatch):
    r = c.post("/auth/demo", json={"kullanici": "fatma"})
    assert r.status_code == 200
    h = {"Authorization": f"Bearer {r.json()['token']}"}
    assert c.get("/students/Ayşe", headers=h).status_code == 200
    assert c.post("/events", headers=h, json={"event_type": "CHAT_MESSAGE_SENT", "student_id": "Ayşe", "payload": {"text": "x"}}).status_code == 403
    assert c.post("/auth/demo", json={"kullanici": "yok"}).status_code == 404
    monkeypatch.setenv("DEMO_GIRIS", "0")
    assert c.post("/auth/demo", json={"kullanici": "fatma"}).status_code == 403
