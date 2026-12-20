"""Olay işleme hattı: arayüz olayını alır, durumu günceller, türetilmiş olayları döner.

Sınırlar (docs/TASARIM.md §6): risk yalnızca risk.py'de, içerik seçimi yalnızca recommender.py'de.
Arayüz karar vermez; yalnızca olay gönderir ve dönen olayları gösterir.
"""
from __future__ import annotations

import uuid
from datetime import datetime, timezone

from collections.abc import Callable

from ..content import get_content
from ..curriculum import Curriculum
from . import emotion, profile, recommender, risk
from .state import Answer, StudentState, new_state

MASTERY_UP, MASTERY_DOWN, LAB_UP = 0.2, 0.85, 0.25
EMOTION_DECAY_ON_CORRECT = 0.6
DEFAULT_MEDIAN_S = 25.0


def _now() -> datetime:
    return datetime.now(timezone.utc)


def make_event(event_type: str, student_id: str, producer: str, payload: dict, session_id: str | None = None) -> dict:
    return {
        "event_id": str(uuid.uuid4()),
        "event_type": event_type,
        "schema_version": "1.0.0",
        "student_id": student_id,
        "session_id": session_id,
        "timestamp": _now().isoformat(),
        "producer": producer,
        "payload": payload,
    }


class Engine:
    def __init__(self, curriculum: Curriculum, pretest_loader: Callable[[int], list[dict]]):
        self.cur = curriculum
        self.g = curriculum.graph
        self.pretest_loader = pretest_loader  # sınıf -> ön-test maddeleri (bant dosyası)
        self.students: dict[str, StudentState] = {}
        self.alerts: list[dict] = []
        self.store = None  # callable(ev, kaynak): kalıcı kayıt (main.py bağlar); yeniden oynatmada None

    def state(self, student_id: str) -> StudentState:
        if student_id not in self.students:
            self.students[student_id] = new_state(student_id)
        return self.students[student_id]

    def reset(self, student_id: str) -> None:
        self.students.pop(student_id, None)
        self.alerts = [a for a in self.alerts if a["student_id"] != student_id]

    def _median_time(self, node_id: str, question_id: str | None) -> float:
        """Sorunun medyan çözme süresi içerik servisinden (Kişi 2) okunur; bulunamazsa 25 sn."""
        info = self.cur.info.get(node_id)
        if info is None or question_id is None:
            return DEFAULT_MEDIAN_S
        content = get_content(info.node, info.ders, info.unite)
        for q in content.get("sorular", []) + content.get("kolay_sorular", []):
            if q.get("id") == question_id:
                return float(q["median_time_s"])
        return DEFAULT_MEDIAN_S

    # ------------------------------------------------------------------ ana giriş
    def process(self, ev: dict) -> list[dict]:
        """Olayı işler; kayıt açıksa gelen olayı ve türetilenleri veritabanına yazar."""
        if self.store is None:
            return self._process(ev)
        ev = {**ev, "timestamp": ev.get("timestamp") or _now().isoformat()}
        self.store(ev, "ui")
        out = self._process(ev)
        for d in out:
            self.store(d, "turetilmis")
        return out

    def replay(self, events: list[dict]) -> int:
        """Kayıtlı arayüz olaylarını yeniden oynatıp bellek içi durumu kurar (kayıt yapmadan)."""
        store, self.store = self.store, None
        n = 0
        try:
            for ev in events:
                try:
                    self._process(ev)
                    n += 1
                except Exception:  # noqa: BLE001 - bozuk/eski bir olay açılışı engellemesin
                    continue
        finally:
            self.store = store
        return n

    def _process(self, ev: dict) -> list[dict]:
        sid, et, p = ev["student_id"], ev["event_type"], ev.get("payload", {})
        sess = ev.get("session_id")
        st = self.state(sid)
        out: list[dict] = []

        ts = _parse_ts(ev.get("timestamp")) or _now()
        # İlk 2 dakika normal okuma/düşünme sayılır; fazlası boşta kalma.
        gap = ((ts - st.last_ts).total_seconds() / 60) if st.last_ts else 0.0
        st.idle_minutes = max(0.0, gap - 2)
        st.last_ts = ts

        def emit(t: str, producer: str, payload: dict) -> None:
            out.append(make_event(t, sid, producer, payload, sess))

        if et == "SESSION_STARTED":
            sinif, ders_id = int(p["sinif"]), p["ders_id"]
            node = p.get("node_id") or self.cur.first_node(sinif, ders_id)
            if node is None:
                return out
            st.sinif, st.ders_id = sinif, ders_id
            st.current_node, st.returning_to = node, None
            emit("CONTENT_RECOMMENDED", "recommender", recommender.recommend(self.g, st))
            return out

        if et == "DIAGNOSTIC_COMPLETED":
            if "channels" in p:  # arayüzün 3 kanallı Öğrenme Profili testi (puanlanmış yüzdeler)
                prof = profile.profile_from_channels(p["channels"], p.get("dominant"))
            else:
                items = self.pretest_loader(int(p.get("sinif") or st.sinif or 8))
                prof = profile.score_pretest(items, p.get("responses", {}))
            profile.apply_profile(st, prof)
            emit("PROFILE_ASSIGNED", "diagnostic", prof)
            if st.current_node:
                emit("CONTENT_RECOMMENDED", "recommender", recommender.recommend(self.g, st))
            return out

        if et == "ANSWER_SUBMITTED":
            node = p["node_id"]
            st.current_node = node
            a = Answer(node, bool(p["correct"]), float(p["time_s"]), self._median_time(node, p.get("question_id")))
            st.answers.append(a)
            st.items_seen += 1
            m = st.mastery[node]
            if a.correct:
                st.mastery[node] = round(m + MASTERY_UP * (1 - m), 3)
                st.emotion_conf = round(st.emotion_conf * EMOTION_DECAY_ON_CORRECT, 3)
            elif not a.fast:  # hızlı yanlış = tahmin: hâkimiyeti düşürme, yalnızca riski artır
                st.mastery[node] = round(m * MASTERY_DOWN, 3)
                st.wrong_normal_time[node] += 1
            adapted = profile.recalibrate(st, p.get("presentation"), a.correct)
            if adapted:
                emit("METHOD_ADAPTED", "recommender", adapted)

        elif et == "CONTENT_VIEWED":
            st.current_node = p.get("node_id", st.current_node)
            st.content_progress.append(float(p.get("progress", 1.0)))

        elif et == "HINT_REQUESTED":
            st.hints += 1

        elif et == "CHAT_MESSAGE_SENT":
            if p.get("node_id") in self.g.nodes:  # öğrenci şu an bu konudaysa geri adım bu konuya göre verilir
                st.current_node = p["node_id"]
            st.had_chat = True
            det = emotion.detect(p.get("text", ""))
            st.emotion_label, st.emotion_conf = det["label"], det["confidence"]
            _smooth_emotion(st, det)
            ask = det["label"] != "nötr" and det["confidence"] >= emotion.CONF_THRESHOLD
            st.pending_self_report = det["label"] if ask else None
            emit("EMOTION_DETECTED", "emotion_engine", {**det, "message_id": p.get("message_id"), "ask_self_report": ask})

        elif et == "SELF_REPORT_SUBMITTED":
            reported = p["label"]
            if st.pending_self_report and reported != st.pending_self_report:
                emit("SELF_REPORT_MISMATCH", "emotion_engine",
                     {"detected": st.pending_self_report, "reported": reported, "confidence": st.emotion_conf})
            # S1: duygu için öz-rapor kazanır
            st.emotion_label, st.emotion_conf = reported, 0.9
            st.pending_self_report = None

        elif et == "LAB_COMPLETED":
            node = p["node_id"]
            st.current_node = node
            if p.get("success"):
                m = st.mastery[node]
                st.mastery[node] = round(m + LAB_UP * (1 - m), 3)
                st.answers.clear()  # başarılı deney art arda yanlış zincirini kırar
                st.wrong_normal_time[node] = 0
                st.emotion_conf = round(st.emotion_conf * EMOTION_DECAY_ON_CORRECT, 3)

        elif et in ("DIAGNOSTIC_STARTED", "LAB_STARTED"):
            return out  # yalnızca telemetri

        else:
            return out  # türetilmiş olaylar arayüzden gelmez; yok say

        rp = risk.update_risk(st)
        emit("DROPOUT_RISK_UPDATED", "behavior_engine", rp)
        alert = risk.teacher_alert(st, rp["features"])
        if alert:
            emit("TEACHER_ALERT_RAISED", "behavior_engine", alert)
            self.alerts.append(out[-1])
        if st.current_node and et in ("ANSWER_SUBMITTED", "CONTENT_VIEWED", "LAB_COMPLETED",
                                      "CHAT_MESSAGE_SENT", "SELF_REPORT_SUBMITTED"):
            emit("CONTENT_RECOMMENDED", "recommender", recommender.recommend(self.g, st))
        return out

    # ------------------------------------------------------------------ öğretmen paneli
    def overview(self, sinif: int | None = None, ders_id: str | None = None) -> list[dict]:
        rows = []
        for sid, st in self.students.items():
            if (sinif is not None and st.sinif != sinif) or (ders_id is not None and st.ders_id != ders_id):
                continue
            last = next((a for a in reversed(self.alerts) if a["student_id"] == sid), None)
            rows.append({
                "student_id": sid,
                "sinif": st.sinif,
                "ders_id": st.ders_id,
                "ders_adi": (self.cur.ders(st.sinif, st.ders_id) or {}).get("ders_adi") if st.sinif else None,
                "risk": st.risk,
                "level": risk.level(st.risk),
                "emotion": st.emotion_label if st.emotion_conf >= 0.6 else "nötr",
                "current_node": st.current_node,
                "current_node_name": self.g.nodes[st.current_node]["ad"] if st.current_node else None,
                # Öğrenci yeşile döndüyse eski uyarıyı gösterme
                "explanation": last["payload"]["explanation"] if last and st.risk >= risk.YELLOW else None,
            })
        return sorted(rows, key=lambda r: -r["risk"])


def _smooth_emotion(st: StudentState, det: dict) -> None:
    """Konuşma düzeyi duygu: tek mesaja değil, son mesajların gidişatına bakar.
    Üst üste olumsuz mesajlar güveni artırır; nötr bir mesaj yakın geçmişteki ısrarlı olumsuz duyguyu silmez."""
    st.emotion_history.append((det["label"], det["confidence"]))
    recent = [lb for lb, c in list(st.emotion_history)[-3:] if lb in risk.NEGATIVE and c >= 0.6]
    if len(recent) >= 2:
        top = max(set(recent), key=recent.count)
        if det["label"] == top:
            st.emotion_conf = round(min(0.95, st.emotion_conf + 0.1), 2)
        elif det["label"] == "nötr":
            st.emotion_label, st.emotion_conf = top, 0.65


def _parse_ts(value: str | None) -> datetime | None:
    if not value:
        return None
    try:
        dt = datetime.fromisoformat(value.replace("Z", "+00:00"))
        return dt if dt.tzinfo else dt.replace(tzinfo=timezone.utc)
    except ValueError:
        return None
