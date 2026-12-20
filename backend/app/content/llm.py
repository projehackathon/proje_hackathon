"""Gemini REST istemcisi. İstek gövdesi ve anahtar günlüğe yazılmaz."""

import json
import os
import re
import time
from collections import deque
from pathlib import Path
from threading import Lock

import httpx
from dotenv import load_dotenv

ROOT = Path(__file__).resolve().parents[3]
load_dotenv(ROOT / ".env", interpolate=False)
_lock = Lock()
_calls = deque()


class LLMError(RuntimeError):
    pass


class InvalidResponse(LLMError):
    """Biçim hatasında üretici tek bir yeni taslak isteyebilir."""


_exhausted: set[str] = set()  # günlük kotası bu süreçte dolan modeller


class QuotaExhausted(LLMError):
    """Modelin günlük ücretsiz kotası doldu; sıradaki modele geçilir."""


def models():
    """Birincil model + LLM_FALLBACK_MODELS (virgüllü). Her modelin kendi kotası vardır."""
    names = [os.getenv("LLM_MODEL", "gemini-3.5-flash-lite").split()[0]]
    names += [m.strip() for m in os.getenv("LLM_FALLBACK_MODELS", "").split(",") if m.strip()]
    return list(dict.fromkeys(names))


def model():
    """Şu an kullanılacak model: kotası dolmamış ilk model."""
    for m in models():
        if m not in _exhausted:
            return m
    return models()[0]


def configured():
    return bool(os.getenv("LLM_API_KEY", "").strip())


def throttle(rpm):
    while True:
        with _lock:
            now = time.monotonic()
            while _calls and now - _calls[0] >= 60:
                _calls.popleft()
            if len(_calls) < rpm:
                _calls.append(now)
                return
            delay = 60 - (now - _calls[0])
        time.sleep(delay)


def generate(prompt: str, schema: dict) -> dict:
    """Kotası dolan modeli atlayıp sıradakini dener."""
    last = None
    for m in models():
        if m in _exhausted:
            continue
        try:
            return _generate(prompt, schema, m)
        except QuotaExhausted as exc:
            _exhausted.add(m)
            last = exc
        except InvalidResponse:
            raise  # biçim hatası: üretici yeniden ister
        except LLMError as exc:  # 503 yoğunluk / bağlantı: aynı istekte sıradaki modeli dene
            last = exc
    raise last or LLMError("Tüm modellerin günlük kotası doldu")


def _generate(prompt: str, schema: dict, name: str) -> dict:
    if not configured():
        raise LLMError("LLM_API_KEY eksik. Proje kökünde .env ayarlayın.")
    if os.getenv("LLM_PROVIDER", "gemini").lower() != "gemini":
        raise LLMError("Desteklenen sağlayıcı: gemini")
    if not re.fullmatch(r"[a-zA-Z0-9._-]+", name):
        raise LLMError("Geçersiz LLM_MODEL")
    try:
        rpm = int(os.getenv("LLM_RPM", "10"))
        timeout = float(os.getenv("LLM_TIMEOUT_S", "30"))
        if rpm < 1 or not 0 < timeout <= 600:
            raise ValueError
    except ValueError:
        raise LLMError("Geçersiz LLM_RPM veya LLM_TIMEOUT_S") from None
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{name}:generateContent"
    if name.startswith("gemma"):
        # Gemma karmaşık şemayla kısıtlı üretimi desteklemiyor: şemayı metin olarak ver, çıktıyı biz doğrularız.
        body = {
            "contents": [{"parts": [{"text": prompt + "\n\nYanıtı YALNIZCA aşağıdaki JSON şemasına uyan tek bir JSON "
                                      "nesnesi olarak ver; açıklama ya da kod bloğu ekleme.\nŞEMA: "
                                      + json.dumps(schema, ensure_ascii=False, separators=(",", ":"))}]}],
            "generationConfig": {"responseMimeType": "application/json"},
        }
    else:
        body = {
            "contents": [{"parts": [{"text": prompt}]}],
            "generationConfig": {
                "responseMimeType": "application/json",
                "responseJsonSchema": schema,
            },
        }
    for attempt in range(2):
        throttle(rpm)
        try:
            response = httpx.post(
                url,
                headers={"x-goog-api-key": os.environ["LLM_API_KEY"]},
                json=body,
                timeout=timeout,
            )
        except httpx.TransportError:
            message = "Gemini bağlantı hatası"
        else:
            if response.is_success:
                try:
                    parts = response.json()["candidates"][0]["content"]["parts"]
                    text = "".join(p["text"] for p in parts if not p.get("thought")).strip()
                    if text.startswith("```"):
                        text = text.strip("`").removeprefix("json").strip()
                    if not text.startswith("{") and "{" in text:
                        text = text[text.index("{"): text.rindex("}") + 1]
                    result = json.loads(text)
                    if isinstance(result, dict):
                        return result
                except (ValueError, KeyError, IndexError, TypeError, AttributeError):
                    pass
                raise InvalidResponse("Gemini geçerli JSON nesnesi döndürmedi")
            message = f"Gemini HTTP {response.status_code}"
            if response.status_code == 429 and "PerDay" in response.text:
                raise QuotaExhausted(f"{name}: günlük kota doldu")
            if response.status_code not in (408, 429) and response.status_code < 500:
                break
        if not attempt:
            time.sleep(1)
    raise LLMError(message)
