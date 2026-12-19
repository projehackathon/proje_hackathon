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
