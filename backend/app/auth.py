"""Kimlik doğrulama ve rol yetkisi.

Hesaplar ve oturumlar SQLite'ta (db.py ile aynı dosya). Parolalar tuzlu PBKDF2-SHA256 ile saklanır.
Oturum: rastgele belirteç (Authorization: Bearer ...), 12 saat geçerli.
Yetki: öğrenci yalnızca kendi verisi; veli bağlı çocukları; öğretmen sınıfındaki öğrenciler (+ demo öğrencileri).
AUTH_REQUIRED=0 ortam değişkeni yetkiyi kapatır (yalnızca eski testler için).
"""

from __future__ import annotations

import hashlib
import hmac
import json
import os
import secrets
from datetime import datetime, timedelta, timezone
from pathlib import Path

from fastapi import Header, HTTPException

from . import db

ROOT = Path(__file__).resolve().parents[2]
SEED = ROOT / "data" / "hesaplar.json"
TTL = timedelta(hours=12)
ITER = 120_000
SYSTEM = {"id": "_sistem", "rol": "system"}


def enabled() -> bool:
    return os.getenv("AUTH_REQUIRED", "1") != "0"


def _hash(password: str, salt: bytes | None = None) -> str:
    salt = salt or secrets.token_bytes(16)
    dk = hashlib.pbkdf2_hmac("sha256", password.encode(), salt, ITER)
    return f"{salt.hex()}${dk.hex()}"


def _check(password: str, stored: str) -> bool:
    salt, _, dk = stored.partition("$")
    return hmac.compare_digest(_hash(password, bytes.fromhex(salt)).split("$")[1], dk)


def setup() -> None:
    """Tabloları kur, seed hesapları (yoksa) ekle."""
    with db._lock:
        c = db.con()
        c.executescript(
            """
            CREATE TABLE IF NOT EXISTS kullanici (id TEXT PRIMARY KEY, rol TEXT NOT NULL, veri TEXT NOT NULL, parola TEXT NOT NULL);
            CREATE TABLE IF NOT EXISTS oturum (belirtec TEXT PRIMARY KEY, kullanici TEXT NOT NULL, bitis TEXT NOT NULL);
            CREATE TABLE IF NOT EXISTS sinif (id TEXT PRIMARY KEY, veri TEXT NOT NULL);
            """
        )
        if SEED.exists():
            seed = json.loads(SEED.read_text(encoding="utf-8"))
            for s in seed.get("siniflar", []):
                c.execute("INSERT OR IGNORE INTO sinif (id, veri) VALUES (?, ?)", (s["id"], json.dumps(s, ensure_ascii=False)))
            for h in seed.get("hesaplar", []):
                public = {k: v for k, v in h.items() if k != "parola"}
                c.execute(
                    "INSERT OR IGNORE INTO kullanici (id, rol, veri, parola) VALUES (?,?,?,?)",
                    (h["id"], h["rol"], json.dumps(public, ensure_ascii=False), _hash(h["parola"])),
                )
        c.commit()


def user(uid: str) -> dict | None:
    with db._lock:
        row = db.con().execute("SELECT veri FROM kullanici WHERE id=?", (uid,)).fetchone()
    return json.loads(row[0]) if row else None


def users() -> list[dict]:
    with db._lock:
        rows = db.con().execute("SELECT veri FROM kullanici").fetchall()
    return [json.loads(r[0]) for r in rows]


def classes() -> list[dict]:
    with db._lock:
        rows = db.con().execute("SELECT veri FROM sinif").fetchall()
    return [json.loads(r[0]) for r in rows]


def login(uid: str, password: str) -> tuple[str, dict]:
    with db._lock:
        row = db.con().execute("SELECT parola, veri FROM kullanici WHERE id=?", (uid,)).fetchone()
    if not row or not _check(password, row[0]):
        raise HTTPException(401, "Kullanıcı adı ya da parola hatalı")
    token = secrets.token_urlsafe(32)
    until = (datetime.now(timezone.utc) + TTL).isoformat()
    with db._lock:
        c = db.con()
        c.execute("INSERT INTO oturum (belirtec, kullanici, bitis) VALUES (?,?,?)", (token, uid, until))
        c.commit()
    return token, json.loads(row[1])


def demo_enabled() -> bool:
    """Tanıtım modu: demo hesaplara parolasız tek tıkla giriş (DEMO_GIRIS=0 ile kapatılır)."""
    return os.getenv("DEMO_GIRIS", "1") != "0"


def demo_login(uid: str) -> tuple[str, dict]:
    if not demo_enabled():
        raise HTTPException(403, "Tanıtım girişi kapalı")
    seed = json.loads(SEED.read_text(encoding="utf-8")) if SEED.exists() else {}
    if uid not in {h["id"] for h in seed.get("hesaplar", [])}:
        raise HTTPException(404, "Demo hesabı bulunamadı")
    with db._lock:
        row = db.con().execute("SELECT veri FROM kullanici WHERE id=?", (uid,)).fetchone()
    if not row:
        raise HTTPException(404, "Demo hesabı bulunamadı")
    token = secrets.token_urlsafe(32)
    until = (datetime.now(timezone.utc) + TTL).isoformat()
    with db._lock:
        c = db.con()
        c.execute("INSERT INTO oturum (belirtec, kullanici, bitis) VALUES (?,?,?)", (token, uid, until))
        c.commit()
    return token, json.loads(row[0])


def logout(token: str) -> None:
    with db._lock:
        c = db.con()
        c.execute("DELETE FROM oturum WHERE belirtec=?", (token,))
        c.commit()


def from_token(token: str) -> dict | None:
    with db._lock:
        row = db.con().execute("SELECT kullanici, bitis FROM oturum WHERE belirtec=?", (token,)).fetchone()
    if not row or row[1] < datetime.now(timezone.utc).isoformat():
        return None
    return user(row[0])


def current(authorization: str | None = Header(default=None)) -> dict:
    """FastAPI bağımlılığı: geçerli kullanıcı ya da 401."""
    if not enabled():
        return SYSTEM
    token = (authorization or "").removeprefix("Bearer ").strip()
    u = from_token(token) if token else None
    if not u:
        raise HTTPException(401, "Giriş gerekli")
    return u


# ------------------------------------------------------------------ ilişkiler ve yetki
def _parent_links() -> dict:
    return db.kv_all("mg.parentLinks").get("mg.parentLinks", {}) or {}


def children(parent: dict) -> list[str]:
    """Velinin bağlı öğrenci hesapları (seed + eşleşme koduyla eklenenler)."""
    extra = _parent_links().get(parent["id"], []) if isinstance(_parent_links(), dict) else []
    return list(dict.fromkeys([*parent.get("cocuklar", []), *extra]))


def class_students(teacher: dict) -> list[str]:
    ids = set(teacher.get("siniflar", []))
    return [s for c in classes() if c["id"] in ids for s in c.get("ogrenciler", [])]


def visible_accounts(u: dict) -> set[str]:
    """Kullanıcının verisini görebildiği öğrenci HESAP kimlikleri."""
    if u["rol"] == "system":
        return {a["id"] for a in users() if a["rol"] == "student"}
    if u["rol"] == "student":
        return {u["id"]}
    if u["rol"] == "parent":
        return set(children(u))
    if u["rol"] == "teacher":
        return set(class_students(u))
    return set()


def engine_id(account_id: str) -> str | None:
    a = user(account_id)
    return a.get("ogrenci_kimligi") if a and a["rol"] == "student" else None


def can_see_student(u: dict, engine_sid: str, extra: set[str] | None = None) -> bool:
    """engine_sid: motordaki öğrenci kimliği (ör. 'Ayşe'). extra: öğretmene açık demo öğrencileri."""
    if u["rol"] == "system":
        return True
    if u["rol"] == "teacher" and extra and engine_sid in extra:
        return True
    return any(engine_id(a) == engine_sid for a in visible_accounts(u))


def require_student(u: dict, engine_sid: str, extra: set[str] | None = None) -> None:
    if not can_see_student(u, engine_sid, extra):
        raise HTTPException(403, "Bu öğrencinin verisine erişim yetkin yok")


def require_role(u: dict, *roles: str) -> None:
    if u["rol"] != "system" and u["rol"] not in roles:
        raise HTTPException(403, "Bu işlem için yetkin yok")
