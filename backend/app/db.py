"""Kalıcı kayıt (SQLite): tüm öğrenci olayları, türetilmiş olaylar (duygu, risk, öneri, uyarı) ve koç sohbeti.

Motor bellek içi çalışır; açılışta kayıtlı arayüz olayları sırayla yeniden oynatılarak durum geri kurulur
(olay kaynaklı / event sourcing). Dosya: KITABIM_DB ortam değişkeni ya da data/kitabim.db (git'e girmez).
"""

from __future__ import annotations

import json
import os
import sqlite3
import threading
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
_lock = threading.Lock()
_con: sqlite3.Connection | None = None


def path() -> Path:
    return Path(os.getenv("KITABIM_DB") or ROOT / "data" / "kitabim.db")


def con() -> sqlite3.Connection:
    global _con
    if _con is None:
        p = path()
        p.parent.mkdir(parents=True, exist_ok=True)
        _con = sqlite3.connect(p, check_same_thread=False)
        _con.executescript(
            """
            PRAGMA journal_mode=WAL;
            CREATE TABLE IF NOT EXISTS olay (
                id INTEGER PRIMARY KEY, zaman TEXT NOT NULL, ogrenci TEXT NOT NULL,
                tur TEXT NOT NULL, kaynak TEXT NOT NULL, veri TEXT NOT NULL
            );
            CREATE INDEX IF NOT EXISTS olay_ogrenci ON olay (ogrenci, id);
            CREATE TABLE IF NOT EXISTS sohbet (
                id INTEGER PRIMARY KEY, zaman TEXT NOT NULL, ogrenci TEXT NOT NULL,
                mesaj TEXT NOT NULL, yanit TEXT NOT NULL, duygu TEXT, risk TEXT, konu TEXT, yanit_kaynagi TEXT
            );
            CREATE INDEX IF NOT EXISTS sohbet_ogrenci ON sohbet (ogrenci, id);
            CREATE TABLE IF NOT EXISTS kayit (
                anahtar TEXT PRIMARY KEY, deger TEXT NOT NULL, guncelleme TEXT NOT NULL
            );
            """
        )
    return _con


def record_event(ev: dict, kaynak: str) -> None:
    """kaynak: 'ui' (arayüzden gelen, yeniden oynatılır) | 'turetilmis' (motorun ürettiği, yalnızca kayıt)."""
    with _lock:
        c = con()
        c.execute(
            "INSERT INTO olay (zaman, ogrenci, tur, kaynak, veri) VALUES (?,?,?,?,?)",
            (ev.get("timestamp") or "", ev["student_id"], ev["event_type"], kaynak, json.dumps(ev, ensure_ascii=False)),
        )
        c.commit()


def record_chat(ogrenci: str, mesaj: str, yanit: str, duygu: str, risk: str, konu: str | None, zaman: str, kaynak: str) -> None:
    with _lock:
        c = con()
        c.execute(
            "INSERT INTO sohbet (zaman, ogrenci, mesaj, yanit, duygu, risk, konu, yanit_kaynagi) VALUES (?,?,?,?,?,?,?,?)",
            (zaman, ogrenci, mesaj, yanit, duygu, risk, konu, kaynak),
        )
        c.commit()


def ui_events() -> list[dict]:
    with _lock:
        rows = con().execute("SELECT veri FROM olay WHERE kaynak='ui' ORDER BY id").fetchall()
    return [json.loads(r[0]) for r in rows]


def history(ogrenci: str, limit: int = 200) -> dict:
    with _lock:
        c = con()
        chats = c.execute(
            "SELECT zaman, mesaj, yanit, duygu, risk, konu, yanit_kaynagi FROM sohbet WHERE ogrenci=? ORDER BY id DESC LIMIT ?",
            (ogrenci, limit),
        ).fetchall()
        emos = c.execute(
            "SELECT veri FROM olay WHERE ogrenci=? AND tur IN ('EMOTION_DETECTED','DROPOUT_RISK_UPDATED','TEACHER_ALERT_RAISED') "
            "ORDER BY id DESC LIMIT ?",
            (ogrenci, limit),
        ).fetchall()
        total = c.execute("SELECT COUNT(*) FROM olay WHERE ogrenci=?", (ogrenci,)).fetchone()[0]
    keys = ("zaman", "mesaj", "yanit", "duygu", "risk", "konu", "yanit_kaynagi")
    sig = []
    for (raw,) in emos:
        e = json.loads(raw)
        sig.append({"zaman": e.get("timestamp"), "tur": e["event_type"], "veri": e.get("payload", {})})
    return {"olay_sayisi": total, "sohbet": [dict(zip(keys, r)) for r in chats], "sinyaller": sig}


def forget(ogrenci: str) -> None:
    with _lock:
        c = con()
        c.execute("DELETE FROM olay WHERE ogrenci=?", (ogrenci,))
        c.execute("DELETE FROM sohbet WHERE ogrenci=?", (ogrenci,))
        c.commit()


# ------------------------------------------------------------------ arayüz verileri (anahtar-değer)
# Veli-öğretmen mesajları, günlük check-in, Öğrenme Profili geçmişi, sınıf seçimi, veli eşleşmeleri.
MERGE_BY_ID = {"mg.messages"}  # aynı anda iki sekmeden yazılan mesajlar kaybolmasın


def _merge_messages(old: list, new: list) -> list:
    by = {m.get("id"): m for m in old if isinstance(m, dict)}
    for m in new:
        if not isinstance(m, dict):
            continue
        prev = by.get(m.get("id"))
        if prev and prev.get("readAt") and not m.get("readAt"):
            m = {**m, "readAt": prev["readAt"]}  # okundu bilgisi geri alınmaz
        by[m.get("id")] = m
    return sorted(by.values(), key=lambda m: m.get("at", ""))


def kv_put(key: str, value, zaman: str):
    with _lock:
        c = con()
        if key in MERGE_BY_ID and isinstance(value, list):
            row = c.execute("SELECT deger FROM kayit WHERE anahtar=?", (key,)).fetchone()
            if row:
                value = _merge_messages(json.loads(row[0]), value)
        c.execute(
            "INSERT INTO kayit (anahtar, deger, guncelleme) VALUES (?,?,?) "
            "ON CONFLICT(anahtar) DO UPDATE SET deger=excluded.deger, guncelleme=excluded.guncelleme",
            (key, json.dumps(value, ensure_ascii=False), zaman),
        )
        c.commit()
    return value


def kv_all(prefix: str = "mg.") -> dict:
    with _lock:
        rows = con().execute(
            "SELECT anahtar, deger FROM kayit WHERE substr(anahtar, 1, ?) = ?", (len(prefix), prefix)
        ).fetchall()
    return {k: json.loads(v) for k, v in rows}
