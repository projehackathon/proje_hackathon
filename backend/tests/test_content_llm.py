from unittest.mock import Mock

import httpx
import pytest
from app.content import llm


def test_missing(monkeypatch):
    monkeypatch.delenv("LLM_API_KEY", raising=False)
    with pytest.raises(llm.LLMError, match="LLM_API_KEY"):
        llm.generate("test", {})


def test_request_retry(monkeypatch):
    monkeypatch.setenv("LLM_API_KEY", "fake")
    monkeypatch.setenv("LLM_PROVIDER", "gemini")
    monkeypatch.setenv("LLM_MODEL", "test-model")
    monkeypatch.setenv("LLM_FALLBACK_MODELS", "")  # tek model davranışı sınanıyor
    monkeypatch.setattr(llm, "throttle", Mock())
    monkeypatch.setattr(llm.time, "sleep", Mock())
    answer = {"candidates": [{"content": {"parts": [{"text": '{"ok":true}'}]}}]}
    post = Mock(side_effect=[httpx.ReadTimeout(""), httpx.Response(200, json=answer)])
    monkeypatch.setattr(httpx, "post", post)
    assert llm.generate("test", {"type": "object"}) == {"ok": True}
    assert post.call_count == 2
    assert post.call_args.kwargs["json"]["generationConfig"]["responseJsonSchema"] == {
        "type": "object"
    }
    assert "fake" not in post.call_args.args[0]
    post.side_effect = [httpx.Response(429)] * 2
    with pytest.raises(llm.LLMError, match="429"):
        llm.generate("test", {})
    assert post.call_count == 4


def test_minute_limit(monkeypatch):
    monkeypatch.setattr(llm, "_calls", llm.deque([1.0]))
    monkeypatch.setattr(llm.time, "monotonic", Mock(side_effect=[5, 61]))
    monkeypatch.setattr(llm.time, "sleep", Mock())
    llm.throttle(1)
    llm.time.sleep.assert_called_once_with(56)


def test_daily_quota_falls_back_to_next_model(monkeypatch):
    from app.content import llm as L
    monkeypatch.setenv("LLM_MODEL", "m1")
    monkeypatch.setenv("LLM_FALLBACK_MODELS", "m2")
    L._exhausted.clear()
    calls = []

    def fake(prompt, schema, name):
        calls.append(name)
        if name == "m1":
            raise L.QuotaExhausted("m1 dolu")
        return {"ok": name}

    monkeypatch.setattr(L, "_generate", fake)
    assert L.generate("p", {}) == {"ok": "m2"}
    assert L.model() == "m2" and L.generate("p", {}) == {"ok": "m2"}
    assert calls == ["m1", "m2", "m2"]
    L._exhausted.clear()
