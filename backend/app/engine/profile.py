"""K1 Ön-test puanlama ve profil kalibrasyonu (S1, S9). Bkz. docs/TASARIM.md §2."""
from __future__ import annotations

import math

from .state import StudentState


def _turkish_lower(text: str) -> str:
    return text.replace("İ", "i").replace("I", "ı").lower()


def score_item(item: dict, response) -> float:
    """Tek maddeyi 0–1 arası puanlar."""
    t = item["type"]
    if response is None:
        return 0.0
    if t == "secim":
        return 1.0 if response == item["dogru"] else 0.0
    if t == "sira":
        if list(response) == item["dogru"]:
            return 1.0
        # Kısmi: doğru konumdaki adım oranı
        hits = sum(1 for a, b in zip(response, item["dogru"]) if a == b)
        return hits / len(item["dogru"]) * 0.5
    if t == "acik_uclu":
        # MVP: anahtar kelime rubriği. Kişi A isterse LLM rubriğiyle değiştirir (aynı 0/1/2 ölçeği).
        text = _turkish_lower(str(response))
        has = {g: any(k in text for k in words) for g, words in item["rubrik"].items()}
        if has["yuzey"] and (has["kuvvet"] or has["basinc"]):
            return 1.0
        if has["yuzey"]:
            return 0.5
        return 0.0
    if t == "likert":
        x = (float(response) - 1) / 4
        return 1 - x if item.get("ters") else x
    if t == "senaryo":
        return float(item["puan"].get(response, 0))
    raise ValueError(f"Bilinmeyen madde tipi: {t}")


def score_pretest(items: list[dict], responses: dict) -> dict:
    by_channel: dict[str, list[float]] = {"visual": [], "verbal": [], "affective": []}
    for it in items:
        by_channel[it["channel"]].append(score_item(it, responses.get(it["id"])))
    s_v = sum(by_channel["visual"]) / max(1, len(by_channel["visual"]))
    s_s = sum(by_channel["verbal"]) / max(1, len(by_channel["verbal"]))
    a = sum(by_channel["affective"]) / max(1, len(by_channel["affective"]))

    w_visual = 0.5 if s_v + s_s == 0 else 0.3 + 0.4 * s_v / (s_v + s_s)
    w_verbal = 1 - w_visual

    def half_width(p: float, n: int) -> float:
        return max(0.15, 1.96 * math.sqrt(p * (1 - p) / max(1, n)))

    hv = half_width(s_v, len(by_channel["visual"]))
    hs = half_width(s_s, len(by_channel["verbal"]))
    overlap = (s_v - hv) <= (s_s + hs) and (s_s - hs) <= (s_v + hv)
    mixed = abs(w_visual - w_verbal) < 0.1 or overlap
    return {
        "w_visual": round(w_visual, 3),
        "w_verbal": round(w_verbal, 3),
        "w_affective": round(1 - a, 3),
        "mixed": mixed,
        "confidence": round(max(hv, hs), 3),
        "raw": {"visual": round(s_v, 3), "verbal": round(s_s, 3), "affective": round(a, 3)},
    }


def profile_from_channels(ch: dict, dominant: str | None = None) -> dict:
    """Arayüzdeki 3 kanallı Öğrenme Profili testinden (görsel/işitsel/sözel yüzdeleri) motor ağırlıkları.
    İşitsel kanal sözel sunumla birlikte (özet + sesli okuma) değerlendirilir."""
    v, a, s = (max(0.0, float(ch.get(k, 0))) / 100 for k in ("visual", "audio", "verbal"))
    verbalish = (s + a) / 2
    w_visual = 0.5 if v + verbalish == 0 else 0.3 + 0.4 * v / (v + verbalish)
    return {
        "w_visual": round(w_visual, 3),
        "w_verbal": round(1 - w_visual, 3),
        "w_affective": 0.5,
        "mixed": dominant in (None, "dengeli"),
        "confidence": 0.15,
        "raw": {"visual": round(v, 3), "verbal": round(s, 3), "affective": 0.5, "audio": round(a, 3)},
        "dominant": dominant or "dengeli",
    }


def apply_profile(st: StudentState, profile: dict) -> None:
    st.w_visual, st.w_verbal = profile["w_visual"], profile["w_verbal"]
    st.w_affective, st.profile_mixed = profile["w_affective"], profile["mixed"]
    st.calibration_steps = 0
    st.dominant = profile.get("dominant", st.dominant)


def recalibrate(st: StudentState, presentation: str | None, correct: bool) -> dict | None:
    """İlk 3 adımda gerçek performansla güncelle; performans profile karşı kazanır.
    METHOD_ADAPTED payload'ı ya da None döner."""
    if presentation not in ("visual", "verbal") or st.calibration_steps >= 3:
        return None
    st.perf_by_presentation[presentation].append(correct)
    st.calibration_steps += 1
    pv, ps = st.perf_by_presentation["visual"], st.perf_by_presentation["verbal"]
    if not pv or not ps:
        return None
    acc_v, acc_s = sum(pv) / len(pv), sum(ps) / len(ps)
    if acc_v + acc_s == 0:
        return None
    observed = 0.3 + 0.4 * acc_v / (acc_v + acc_s)
    old = st.w_visual
    st.w_visual = round(0.7 * st.w_visual + 0.3 * observed, 3)
    st.w_verbal = round(1 - st.w_visual, 3)
    reason = "performance_override" if abs(observed - old) > 0.2 else "calibration"
    return {"w_visual": st.w_visual, "w_verbal": st.w_verbal, "reason": reason}
