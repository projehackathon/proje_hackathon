"""K4 Öneri motoru (S4, S8). Bkz. docs/TASARIM.md §4.3."""
from __future__ import annotations

from .graph import ConceptGraph, sinif_of
from .risk import NEGATIVE, RED
from .state import StudentState

SHORT = {"ozet", "kolay_soru", "lab"}
BACKSTEP_PACKAGE = ["ozet", "kolay_soru", "kolay_soru"]


def readiness(g: ConceptGraph, st: StudentState, n: str) -> float:
    p = g.prerequisites(n)
    if not p:
        return 1.0
    return sum(w * st.mastery[q] for q, w in p) / sum(w for _, w in p)


def _fit(st: StudentState, content: str) -> float:
    if content in ("video", "kavram_haritasi"):
        return st.w_visual
    if content in ("ozet", "flashcard"):
        return st.w_verbal
    return 0.5


def recommend(g: ConceptGraph, st: StudentState) -> dict:
    # Geri adımdaki önkoşul toparlandıysa (hâkimiyet ≥ 0.7 ya da paketin 2 kolay sorusu doğru) asıl konuya dön.
    if st.returning_to and st.current_node != st.returning_to and st.risk < RED:
        last_two = list(st.answers)[-2:]
        package_done = len(last_two) == 2 and all(a.correct and a.node_id == st.current_node for a in last_two)
        if st.mastery[st.current_node] >= 0.7 or package_done:
            st.current_node = st.returning_to
    cur = st.current_node
    neg = st.emotion_label in NEGATIVE and st.emotion_conf >= 0.6
    backstep = st.risk >= RED or neg or st.consecutive_wrong >= 3  # art arda 3 yanlış: daha kolay önkoşul paketi
    returning = st.returning_to == cur

    in_backstep = bool(st.returning_to) and st.returning_to != cur
    if in_backstep:
        # Önkoşul paketindeyiz: daha geri gitme, başka konuya geçme; dönüş koşulu sağlanana kadar kolay soru.
        node = g.nodes[cur]
        content = "kolay_soru" if "kolay_soru" in node["icerik_turleri"] else node["icerik_turleri"][0]
        return {
            "node_id": cur, "node_name": node["ad"], "content_type": content, "package": [content],
            "score": 0.0, "backstep": True, "lab_id": None,
            "reason": f"Önkoşul paketi sürüyor; {g.nodes[st.returning_to]['ad']} konusuna dönmeden önce kolay soru.",
        }
    if backstep:
        cand = [q for q, _ in g.prerequisites(cur) if st.mastery[q] < 0.7] or [cur]
    else:
        cand = [cur] + g.successors(cur)

    wrong_normal = st.wrong_normal_time[cur]
    best: tuple[float, str, str] | None = None
    for n in cand:
        node = g.nodes[n]
        node_score = 0.5 * (1 - st.mastery[n]) + 0.3 * readiness(g, st, n) - 0.4 * st.risk * node["zorluk"]
        for c in node["icerik_turleri"]:
            bonus = 0.0
            if (neg or st.w_affective >= 0.6) and c in SHORT:
                bonus += 0.25
            if c == "video" and st.risk >= RED:
                bonus -= 0.30
            if c == "lab":
                lab_ok = (st.emotion_label == "bıkkınlık" and st.emotion_conf >= 0.6) or wrong_normal >= 2 or returning
                bonus += 0.35 if lab_ok else -0.5
            s = node_score + 0.2 * _fit(st, c) + bonus
            if best is None or s > best[0]:
                best = (s, n, c)

    assert best is not None
    score, node_id, content = best
    if backstep:
        st.returning_to = cur if node_id != cur else None
        package = [c for c in BACKSTEP_PACKAGE if c in g.nodes[node_id]["icerik_turleri"]] or [content]
        # Sıkılan öğrenciye önce baskısız bir deney (varsa), sonra özet ve kolay soru: hep soru değil, çeşitli adım.
        if st.emotion_label == "bıkkınlık" and st.emotion_conf >= 0.6 and g.nodes[node_id].get("lab_id"):
            package = ["lab", "ozet", "kolay_soru", "kolay_soru"]
        # Önkoşul başka bir sınıftaysa (dis_onkosullar) bunu açıkça söyle: "7. sınıf konusu: ..."
        where = f"{sinif_of(node_id)}. sınıf konusu " if sinif_of(node_id) != sinif_of(cur) else ""
        reason = (f"Risk {st.risk:.2f} / duygu '{st.emotion_label}': önce önkoşul "
                  f"{where}'{g.nodes[node_id]['ad']}' ile özgüven toparlanıyor.")
    else:
        package = [content]
        reason = ("Geri adımdan dönüş: düşük baskılı deneyle konuya giriş." if returning and content == "lab"
                  else f"Bilgi eksiği ve hazırlık durumuna göre en uygun içerik: {content}.")
        if returning:
            st.returning_to = None
    return {
        "node_id": node_id,
        "node_name": g.nodes[node_id]["ad"],
        "content_type": package[0],
        "package": package,
        "score": round(score, 3),
        "backstep": backstep and node_id != cur,
        "lab_id": g.nodes[node_id].get("lab_id") if "lab" in package else None,
        "reason": reason,
    }
