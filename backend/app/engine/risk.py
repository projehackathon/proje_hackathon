"""K2 Kopma riski (S5, S6, S7, S9). Bkz. docs/TASARIM.md §4.1."""
from __future__ import annotations

from .state import StudentState

# Davranış tek başına en fazla sarıya çıkarır; kırmızı için davranış + olumsuz duygu birlikte gerekir (S1).
WEIGHTS = {"fast_wrong": 0.25, "streak": 0.20, "abandon": 0.20, "hint": 0.05, "idle": 0.10, "emotion": 0.20}
NEGATIVE = {"kaygı", "bıkkınlık", "kafa_karışıklığı"}
YELLOW, RED = 0.4, 0.6


def features(st: StudentState) -> dict[str, float]:
    ans = list(st.answers)
    fast_wrong = sum(1 for a in ans if a.fast and not a.correct) / len(ans) if ans else 0.0
    abandon = (sum(1 for p in st.content_progress if p < 0.5) / len(st.content_progress)
               if st.content_progress else 0.0)
    emo = st.emotion_conf if (st.emotion_label in NEGATIVE and st.emotion_conf >= 0.6) else 0.0
    return {
        "fast_wrong": round(fast_wrong, 3),
        "streak": min(1.0, st.consecutive_wrong / 3),
        "abandon": round(abandon, 3),
        "hint": min(1.0, st.hints / max(1, st.items_seen)),
        "idle": min(1.0, st.idle_minutes / 5),
        "emotion": round(emo, 3),
    }


def level(r: float) -> str:
    return "red" if r >= RED else "yellow" if r >= YELLOW else "green"


def update_risk(st: StudentState) -> dict:
    """Riski günceller, DROPOUT_RISK_UPDATED payload'ını döner."""
    f = features(st)
    w = dict(WEIGHTS)
    missing: list[str] = []
    if not st.had_chat:  # S3: eksik kipte ağırlığı orantılı dağıt
        missing.append("emotion")
        e = w.pop("emotion")
        rest = sum(w.values())
        w = {k: v / rest * (rest + e) for k, v in w.items()}
    raw = min(1.0, sum(w[k] * f[k] for k in w))
    # Hızlı yüksel, yavaş düş: kopma işaretini kaçırma.
    st.risk = round(raw if raw > st.risk else 0.5 * raw + 0.5 * st.risk, 3)
    st.red_streak = st.red_streak + 1 if st.risk >= RED else 0
    return {"risk": st.risk, "raw": round(raw, 3), "level": level(st.risk), "features": f, "modality_missing": missing}


_VOWELS = "aıoueiöüâîû"
_GENITIVE = {"a": "ın", "ı": "ın", "â": "ın", "o": "un", "u": "un", "û": "un",
             "e": "in", "i": "in", "î": "in", "ö": "ün", "ü": "ün"}


def genitive(name: str) -> str:
    """Türkçe ilgi hâli eki, ünlü uyumuyla: Ayşe'nin, Elif'in, Can'ın, Mehmet'in, Umut'un, Gönül'ün."""
    low = name.replace("İ", "i").replace("I", "ı").lower()
    last_vowel = next((ch for ch in reversed(low) if ch in _VOWELS), "e")
    suffix = _GENITIVE[last_vowel]
    if low and low[-1] in _VOWELS:
        suffix = "n" + suffix  # ünlüyle biten isimde kaynaştırma n'si
    return f"{name}'{suffix}"


def teacher_alert(st: StudentState, f: dict) -> dict | None:
    """Kırmızı 2 güncelleme sürünce bir kez açıklanabilir uyarı (her güncellemede tekrar etmez)."""
    if st.red_streak != 2:
        return None
    sid = st.student_id
    if f["emotion"] > 0:
        cause = "affect"
        why = {"kaygı": "kaygısı yüksek", "bıkkınlık": "sıkılmış görünüyor",
               "kafa_karışıklığı": "kafası karışmış"}.get(st.emotion_label, "duygusal zorlanıyor")
        text = f"{genitive(sid)} sorunu bilgi eksiği değil, {why}"
    elif f["fast_wrong"] >= 0.4 or f["abandon"] >= 0.5:
        cause, text = "engagement", f"{sid} içerikten kopuyor"
    else:
        cause, text = "knowledge", f"{sid} bu konuda bilgi eksiği yaşıyor"
    if f["fast_wrong"] >= 0.4:
        n = sum(1 for a in st.answers if a.fast and not a.correct)
        text += f"; son {n} soruyu çok hızlı ve yanlış geçti"
    return {"risk": st.risk, "primary_cause": cause, "explanation": text + "."}
