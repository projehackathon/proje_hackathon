"""POST /demo/seed: öğretmen paneli sunumda dolu görünsün diye hazır öğrenciler.

Durum ELLE YAZILMAZ: her öğrenci için motora gerçek olaylar gönderilir; panelde görünen risk,
duygu ve açıklama motorun gerçekten hesapladığı değerlerdir. Canlı demo öğrencisi (Ayşe) etkilenmez.
"""
from __future__ import annotations

from .content import get_content
from .engine.pipeline import Engine

# (ad, senaryo)
SEED = [("Elif", "kirmizi"), ("Mehmet", "sari"), ("Zeynep", "yesil"), ("Can", "yesil_okuyan"), ("Deniz", "kavram_yanilgisi")]


def _pick_node(engine: Engine, sinif: int, ders_id: str, want_prereq: bool) -> str:
    """Senaryoya uygun konu: kırmızı/sarı için önkoşulu olan (geri adım görünsün diye)."""
    ders = engine.cur.ders(sinif, ders_id)
    konular = [k["id"] for u in sorted(ders["uniteler"], key=lambda u: u["sira"]) for k in u["konular"]]
    if want_prereq:
        with_prereq = [k for k in konular if engine.g.prerequisites(k)]
        if with_prereq:
            return with_prereq[min(len(with_prereq) - 1, 3)]
    return konular[0]


def _questions(engine: Engine, node_id: str) -> list[tuple[str, float]]:
    info = engine.cur.info[node_id]
    c = get_content(info.node, info.ders, info.unite)
    qs = [(q["id"], float(q["median_time_s"])) for q in c.get("sorular", [])]
    return qs or [("seed", 25.0)]


# Sunumda anlamlı görünsün diye önce çekirdek dersler; katalogda olmayanlar atlanır.
PREFERRED = [(8, "fen"), (8, "matematik"), (7, "matematik"), (9, "fizik"), (6, "turkce"),
             (8, "turkce"), (7, "fen"), (10, "matematik")]


def _available(engine: Engine) -> list[tuple[int, str]]:
    all_ = [(s["sinif"], d["ders_id"]) for s in engine.cur.katalog["siniflar"] for d in s["dersler"]
            if engine.cur.first_node(s["sinif"], d["ders_id"])]
    preferred = [k for k in PREFERRED if k in all_]
    return preferred + [k for k in all_ if k not in preferred]


def seed(engine: Engine) -> list[str]:
    available = _available(engine)
    names = []
    for i, (name, scenario) in enumerate(SEED):
        sinif, ders_id = available[i % len(available)]
        node = _pick_node(engine, sinif, ders_id, want_prereq=scenario in ("kirmizi", "sari"))
        qs = _questions(engine, node)

        def send(t: str, payload: dict, _name: str = name) -> None:
            engine.process({"event_type": t, "student_id": _name, "payload": payload})

        def answer(correct: bool, fast: bool, k: int) -> None:
            qid, median = qs[k % len(qs)]
            send("ANSWER_SUBMITTED", {"node_id": node, "question_id": qid, "correct": correct,
                                      "time_s": round(median * (0.1 if fast else 1.1), 1)})

        engine.reset(name)
        send("SESSION_STARTED", {"sinif": sinif, "ders_id": ders_id, "node_id": node})
        if scenario == "kirmizi":  # hızlı yanlışlar + kaygı mesajı + öz-rapor → 2 kırmızı → öğretmen uyarısı
            for k in range(3):
                answer(False, True, k)
            send("CHAT_MESSAGE_SENT", {"text": "Bunu zaten yapamıyorum", "message_id": f"seed-{name}"})
            send("SELF_REPORT_SUBMITTED", {"label": "kaygı"})
        elif scenario == "sari":  # yalnızca davranış: sarıda kalır
            for k in range(3):
                answer(False, True, k)
        elif scenario == "yesil":
            answer(True, False, 0)
            answer(True, False, 1)
        elif scenario == "yesil_okuyan":
            send("CONTENT_VIEWED", {"node_id": node, "content_type": "ozet", "progress": 1.0})
            answer(True, False, 0)
        elif scenario == "kavram_yanilgisi":  # normal sürede yanlış → laboratuvar önerilir
            answer(False, False, 0)
            answer(False, False, 1)
        names.append(name)
    return names
