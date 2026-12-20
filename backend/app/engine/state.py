"""Öğrenci başına bellek içi durum. Hackathon için veritabanı yok; sunucu yeniden başlarsa sıfırlanır."""
from __future__ import annotations

from collections import Counter, deque
from dataclasses import dataclass, field
from datetime import datetime


@dataclass
class Answer:
    node_id: str
    correct: bool
    time_s: float
    median_s: float

    @property
    def fast(self) -> bool:
        """Hızlı cevap: süre < medyan süre × 0.3 (tahmin işareti, S7 örüntüsü)."""
        return self.time_s < 0.3 * self.median_s


class Mastery(dict):
    """Konu hâkimiyeti. Görülmemiş konu 0.5 sayılır ama SAKLANMAZ: 6.000 konuluk müfredatta
    öğrenci başına yalnızca dokunduğu konular bellekte tutulur."""

    def __missing__(self, key: str) -> float:
        return 0.5


@dataclass
class StudentState:
    student_id: str
    mastery: Mastery = field(default_factory=Mastery)
    sinif: int | None = None
    ders_id: str | None = None
    w_visual: float = 0.5
    w_verbal: float = 0.5
    w_affective: float = 0.5
    profile_mixed: bool = True
    dominant: str = "dengeli"  # Öğrenme Profili testinin baskın kanalı: visual | audio | verbal | dengeli
    calibration_steps: int = 0
    perf_by_presentation: dict[str, list[bool]] = field(default_factory=lambda: {"visual": [], "verbal": []})

    answers: deque[Answer] = field(default_factory=lambda: deque(maxlen=5))
    wrong_normal_time: Counter = field(default_factory=Counter)  # düğüm -> normal sürede yanlış sayısı
    content_progress: deque[float] = field(default_factory=lambda: deque(maxlen=3))
    hints: int = 0
    items_seen: int = 0
    last_ts: datetime | None = None
    idle_minutes: float = 0.0

    emotion_label: str = "nötr"
    emotion_conf: float = 0.0
    had_chat: bool = False
    emotion_history: deque[tuple[str, float]] = field(default_factory=lambda: deque(maxlen=5))  # son sohbet mesajlarının duyguları
    pending_self_report: str | None = None  # son tespit edilen etiket, öz-rapor bekleniyor

    risk: float = 0.0
    red_streak: int = 0
    current_node: str | None = None  # SESSION_STARTED ya da ilk cevapla belirlenir
    returning_to: str | None = None  # geri adımdan sonra dönülecek düğüm

    @property
    def consecutive_wrong(self) -> int:
        n = 0
        for a in reversed(self.answers):
            if a.correct:
                break
            n += 1
        return n


def new_state(student_id: str) -> StudentState:
    return StudentState(student_id=student_id)
