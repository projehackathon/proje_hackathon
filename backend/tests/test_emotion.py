import json
from collections import Counter
from unittest.mock import Mock

from app.engine import emotion as e


def test_samples():
    data = json.loads((e.llm.ROOT / "data/duygu_test.json").read_text(encoding="utf-8"))
    assert Counter(d["label"] for d in data) == dict.fromkeys(e.LABELS, 4)
    for d in data:
        assert e._detect_mock(d["text"])["label"] == d["label"]


def test_validation_and_privacy(monkeypatch):
    monkeypatch.setenv("EMOTION_PROVIDER", "llm")
    answer = {"label": "kaygı", "confidence": 0.8, "evidence": "zor"}
    client = Mock(return_value=answer)
    monkeypatch.setattr(e.llm, "generate", client)
    assert e.detect("Çok zor") == answer
    e.detect("Adım Elif, çok zor")
    e.detect("123456 çok zor")
    assert client.call_count == 1
    for invalid in [{"label": "yok"}, {"confidence": 2}, {"evidence": "başka"}]:
        client.return_value = answer | invalid
        assert e.detect("Çok zor") == e._detect_mock("Çok zor")


def test_heldout_accuracy():
    data = json.loads((e.llm.ROOT / "data/duygu_dogrulama.json").read_text(encoding="utf-8"))
    ok = sum(e._detect_mock(d["text"])["label"] == d["label"] for d in data)
    assert ok / len(data) >= 0.9


def test_ascii_negation_and_emoji():
    assert e._detect_mock("anlamiyorum")["label"] == "kafa_karışıklığı"
    assert e._detect_mock("anladım")["label"] == "motivasyonlu"
    assert e._detect_mock("sıkılmadım")["label"] != "bıkkınlık"
    assert e._detect_mock("😴")["label"] == "bıkkınlık"
