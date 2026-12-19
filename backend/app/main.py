"""MindGraph API. Sözleşme: contracts/api.md. Çalıştırma: backend klasöründe `uvicorn app.main:app --reload`."""
from __future__ import annotations

import json
import re
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

from . import demo
from .content import get_content
from .content import pretest as pretest_service
from .curriculum import Curriculum
from .engine.pipeline import Engine

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / "data"
CONTRACT = ROOT / "contracts" / "events.schema.json"
UI_EVENTS = {
    "SESSION_STARTED", "DIAGNOSTIC_STARTED", "DIAGNOSTIC_COMPLETED", "ANSWER_SUBMITTED", "CONTENT_VIEWED",
    "HINT_REQUESTED", "CHAT_MESSAGE_SENT", "SELF_REPORT_SUBMITTED", "LAB_STARTED", "LAB_COMPLETED",
}
NODE_EVENTS = {"ANSWER_SUBMITTED", "CONTENT_VIEWED", "LAB_COMPLETED", "HINT_REQUESTED", "LAB_STARTED"}
PRETEST_HIDDEN = {"dogru", "rubrik", "puan", "puanlama"}


def load_pretest(sinif: int, ders_id: str | None = None) -> list[dict]:
    """Puanlanacak ön-test maddeleri: derse özel (önbellekte varsa), yoksa sınıf bandı.
    Bant: data/ontest/<1-4|5-8|9-12>.json; o da yoksa eski data/ontest.json."""
    if ders_id:
        ders = engine.cur.ders(sinif, ders_id) if "engine" in globals() else None
        if ders:
            return pretest_service.items_for_scoring(sinif, ders)
    band = "1-4" if sinif <= 4 else "5-8" if sinif <= 8 else "9-12"
    path = DATA / "ontest" / f"{band}.json"
    if not path.exists():
        path = DATA / "ontest.json"
    return json.loads(path.read_text(encoding="utf-8"))["items"]


def build_engine() -> Engine:
    return Engine(Curriculum(DATA / "mufredat"), load_pretest)


engine = build_engine()
app = FastAPI(title="MindGraph", version="1.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# GEÇİCİ uyumluluk: frontend'in DevPanel'i hâlâ eski 'n06' kimliklerini gönderiyor.
# Kişi 3'ün 12. görevi (yeni kimliklere geçiş) main'e girince bu eşleme silinecek.
_LEGACY = re.compile(r"^n(\d\d)$")


def resolve_node_id(node_id: str | None) -> str | None:
    if node_id and (m := _LEGACY.match(node_id)):
        return f"s08.fen.u03.k{m.group(1)}"
    return node_id


class EventIn(BaseModel):
    event_type: str
    student_id: str
    payload: dict = Field(default_factory=dict)
    event_id: str | None = None
    session_id: str | None = None
    timestamp: str | None = None
    producer: str = "ui"
    schema_version: str = "1.0.0"


# ----------------------------------------------------------------------- genel
@app.get("/health")
def health() -> dict:
    return {"ok": True}


@app.get("/contract")
def contract() -> dict:
    return json.loads(CONTRACT.read_text(encoding="utf-8"))


# ----------------------------------------------------------------------- müfredat
@app.get("/catalog")
def catalog() -> dict:
    return engine.cur.catalog_summary()


@app.get("/curriculum/{sinif}/{ders_id}")
def curriculum(sinif: int, ders_id: str) -> dict:
    ders = engine.cur.ders(sinif, ders_id)
    if ders is None:
        raise HTTPException(404, f"Ders yok: {sinif}. sınıf / {ders_id}")
    return ders


@app.get("/content/{node_id}")
def content(node_id: str):
    info = engine.cur.info.get(resolve_node_id(node_id))
    if info is None:
        raise HTTPException(404, "Bilinmeyen düğüm")
    body = {"node": info.node, **get_content(info.node, info.ders, info.unite)}
    if body.get("durum") == "uretiliyor":
        return JSONResponse(status_code=202, content={"tekrar_dene_ms": 1500, **body})
    return body


@app.get("/pretest")
def pretest(sinif: int = 8, ders_id: str | None = None):
    """Ön-test. ders_id verilirse o derse ve sınıfa özel 9 madde (yoksa üretilir: 202), verilmezse
    sınıf bandının genel testi. Doğru cevaplar istemciye gönderilmez."""
    if not 1 <= sinif <= 12:
        raise HTTPException(422, "sinif 1-12 arası olmalı")
    ders = engine.cur.ders(sinif, ders_id) if ders_id else None
    if ders_id and ders is None:
        raise HTTPException(404, f"Ders yok: {sinif}. sınıf / {ders_id}")
    doc = pretest_service.get_pretest(sinif, ders)
    if doc["durum"] == "uretiliyor":
        return JSONResponse(status_code=202, content={"sinif": sinif, "ders_id": ders_id, **doc})
    hidden = PRETEST_HIDDEN | {"aciklama"}
    return {"sinif": sinif, "ders_id": ders_id, "durum": doc["durum"], "kapsam": doc.get("kapsam"),
            "items": [{k: v for k, v in it.items() if k not in hidden} for it in doc["items"]]}


# ----------------------------------------------------------------------- olaylar
@app.post("/events")
def post_event(ev: EventIn) -> dict:
    """Arayüz olayını işler; türetilmiş olayları ('derived') döner."""
    if ev.event_type not in UI_EVENTS:
        raise HTTPException(422, f"Arayüz bu olayı gönderemez: {ev.event_type}")
    p = ev.payload
    if "node_id" in p:
        p["node_id"] = resolve_node_id(p["node_id"])
    if ev.event_type in NODE_EVENTS and p.get("node_id") not in engine.g.nodes:
        raise HTTPException(422, f"Geçersiz node_id: {p.get('node_id')}")
    if ev.event_type == "SESSION_STARTED":
        try:
            sinif = int(p.get("sinif"))
        except (TypeError, ValueError):
            raise HTTPException(422, "SESSION_STARTED: sinif gerekli (1-12)") from None
        if engine.cur.ders(sinif, p.get("ders_id", "")) is None:
            raise HTTPException(422, f"Ders yok: {sinif}. sınıf / {p.get('ders_id')}")
        if p.get("node_id") and p["node_id"] not in engine.g.nodes:
            raise HTTPException(422, f"Geçersiz node_id: {p['node_id']}")
    return {"derived": engine.process(ev.model_dump())}


# ----------------------------------------------------------------------- öğrenci / öğretmen
@app.get("/students/{student_id}")
def student(student_id: str) -> dict:
    st = engine.state(student_id)
    return {
        "student_id": st.student_id, "sinif": st.sinif, "ders_id": st.ders_id,
        "risk": st.risk, "current_node": st.current_node,
        "mastery": dict(st.mastery),  # yalnızca dokunulan konular; diğerleri 0.5 sayılır
        "emotion": {"label": st.emotion_label, "confidence": st.emotion_conf},
        "profile": {"w_visual": st.w_visual, "w_verbal": st.w_verbal, "w_affective": st.w_affective,
                    "mixed": st.profile_mixed},
    }


@app.post("/students/{student_id}/reset")
def reset(student_id: str) -> dict:
    engine.reset(student_id)
    return {"ok": True}


@app.get("/teacher/overview")
def teacher_overview(sinif: int | None = None, ders_id: str | None = None) -> dict:
    return {"students": engine.overview(sinif, ders_id)}


@app.post("/demo/seed")
def demo_seed() -> dict:
    """Öğretmen paneli için 4-5 hazır öğrenci (gerçek olaylarla üretilir). Canlı demo öğrencisi etkilenmez."""
    names = set(demo.seed(engine))
    return {"students": [r for r in engine.overview() if r["student_id"] in names]}
