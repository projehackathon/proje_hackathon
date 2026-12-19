from collections import Counter
import json
from unittest.mock import Mock
from app.engine import emotion as e


def test_samples():
    data = json.loads((e.llm.ROOT / "data/duygu_test.json").read_text(encoding="utf-8"))
    assert Counter(d["label"] for d in data) == dict.fromkeys(e.LABELS, 4)
    for d in data:
        assert e._detect_mock(d["text"])["label"] == d["label"]


def test_validation_and_privacy(monkeypatch):
    monkeypatch.setenv("EMOTION_PROVIDER", "llm")
    answer = dict(label="kaygı", confidence=0.8, evidence="zor")
    client = Mock(return_value=answer)
    monkeypatch.setattr(e.llm, "generate", client)
    assert e.detect("Çok zor") == answer
    e.detect("Adım Elif, çok zor")
    e.detect("123456 çok zor")
    assert client.call_count == 1
    for invalid in [dict(label="yok"), dict(confidence=2), dict(evidence="başka")]:
        client.return_value = answer | invalid
        assert e.detect("Çok zor") == e._detect_mock("Çok zor")
