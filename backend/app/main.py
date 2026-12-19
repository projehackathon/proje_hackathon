"""MindGraph API. Çalıştırma: backend klasöründe `uvicorn app.main:app --reload`."""
from __future__ import annotations

import json
from pathlib import Path
from typing import Any

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from .content import get_content
from .curriculum import Curriculum
from .engine.pipeline import Engine

DATA = Path(__file__).resolve().parents[2] / "data"
CONTRACT = Path(__file__).resolve().parents[2] / "contracts" / "events.schema.json"
UI_EVENTS = {
    "DIAGNOSTIC_STARTED", "DIAGNOSTIC_COMPLETED", "ANSWER_SUBMITTED", "CONTENT_VIEWED", "HINT_REQUESTED",
    "CHAT_MESSAGE_SENT", "SELF_REPORT_SUBMITTED", "LAB_STARTED", "LAB_COMPLETED",
}


def _load(name: str) -> Any:
    return json.loads((DATA / name).read_text(encoding="utf-8"))


def load_pretest(sinif: int) -> list[dict]:
    """Sınıf bandının ön-testi (Kişi 2: data/ontest/<bant>.json); yoksa eski data/ontest.json."""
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


class EventIn(BaseModel):
    event_type: str
    student_id: str
    payload: dict = Field(default_factory=dict)
    event_id: str | None = None
    session_id: str | None = None
    timestamp: str | None = None
    producer: str = "ui"
    schema_version: str = "1.0.0"


@app.get("/health")
def health() -> dict:
    return {"ok": True}


@app.get("/contract")
def contract() -> dict:
    return json.loads(CONTRACT.read_text(encoding="utf-8"))


@app.get("/pretest")
def pretest() -> dict:
    """Doğru cevaplar istemciye gönderilmez."""
    hidden = {"dogru", "rubrik", "puan", "puanlama"}
    return {"items": [{k: v for k, v in it.items() if k not in hidden} for it in load_pretest(8)]}


@app.get("/content/{node_id}")
def content(node_id: str) -> dict:
    info = engine.cur.info.get(node_id)
    if info is None:
        raise HTTPException(404, "Bilinmeyen düğüm")
    return {"node": info.node, **get_content(info.node, info.ders, info.unite)}


@app.post("/events")
def post_event(ev: EventIn) -> dict:
    """Arayüz olayını işler; türetilmiş olayları ('derived') döner."""
    if ev.event_type not in UI_EVENTS:
        raise HTTPException(422, f"Arayüz bu olayı gönderemez: {ev.event_type}")
    if ev.event_type in ("ANSWER_SUBMITTED", "CONTENT_VIEWED", "LAB_COMPLETED", "HINT_REQUESTED", "LAB_STARTED"):
        node = ev.payload.get("node_id")
        if node not in engine.g.nodes:
            raise HTTPException(422, f"Geçersiz node_id: {node}")
    return {"derived": engine.process(ev.model_dump())}


@app.get("/students/{student_id}")
def student(student_id: str) -> dict:
    st = engine.state(student_id)
    return {
        "student_id": st.student_id, "risk": st.risk, "current_node": st.current_node,
        "mastery": st.mastery, "emotion": {"label": st.emotion_label, "confidence": st.emotion_conf},
        "profile": {"w_visual": st.w_visual, "w_verbal": st.w_verbal, "w_affective": st.w_affective,
                    "mixed": st.profile_mixed},
    }


@app.post("/students/{student_id}/reset")
def reset(student_id: str) -> dict:
    engine.reset(student_id)
    return {"ok": True}


@app.get("/teacher/overview")
def teacher_overview() -> dict:
    return {"students": engine.overview()}
