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
