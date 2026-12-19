"""Tek süreçte her konu için en fazla bir iş, sınırlı kuyruk ve hata sonrası bekleme."""

from concurrent.futures import ThreadPoolExecutor
from threading import Lock
from time import monotonic

from jsonschema import ValidationError

from . import generator, safety
from .storage import DATA, read, validate, write

CACHE_DIR = DATA / ".cache" / "icerik"
_pool = ThreadPoolExecutor(max_workers=2, thread_name_prefix="icerik")
_lock = Lock()
_active = set()
_retry_at = {}


def load(path, nid):
    try:
        doc = read(path)
        validate("icerik", doc)
        safety.check(doc)
        if doc["node_id"] == nid and all(
            q["dogru"] in q["secenekler"] for q in doc["sorular"] + doc["kolay_sorular"]
        ):
            return doc
    except (OSError, ValueError, ValidationError):
        pass
    return None


def _worker(path, node, lesson, unit):
    failed = False
    try:
        doc = generator.generate(node, lesson, unit)
        write(path, doc)
    except Exception:
        failed = True
    finally:
        with _lock:
            _active.discard(path)
            if failed:
                _retry_at[path] = monotonic() + 60


def schedule(path, node, lesson, unit):
    with _lock:
        if path in _active:
            return True
        if len(_active) >= 12 or _retry_at.get(path, 0) > monotonic():
            return False
        _retry_at.pop(path, None)
        if path.is_file() and load(path, node["id"]):
            return True
        _active.add(path)
        try:
            _pool.submit(_worker, path, node, lesson, unit)
        except RuntimeError:
            _active.remove(path)
            return False
        return True
