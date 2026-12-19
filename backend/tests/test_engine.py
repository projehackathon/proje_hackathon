import json
from pathlib import Path

import pytest

from app.engine import emotion, profile
from app.engine.graph import ConceptGraph
from app.engine.pipeline import Engine

ROOT = Path(__file__).resolve().parents[2]


def load(name):
    return json.loads((ROOT / "data" / name).read_text(encoding="utf-8"))


@pytest.fixture
def engine():
    return Engine(ConceptGraph.load(ROOT / "data" / "basinc_cizge.json"), load("ontest.json")["items"], load("icerik.json"))


def ev(t, payload=None, sid="ayse"):
    return {"event_type": t, "student_id": sid, "payload": payload or {}}


def of(events, t):
    return [e for e in events if e["event_type"] == t]


# ---------------------------------------------------------------- çizge
def test_graph_valid():
    g = ConceptGraph.load(ROOT / "data" / "basinc_cizge.json")
    assert len(g.nodes) == 12
    for n in g.nodes.values():
        if "lab" in n["content"]:
            assert n.get("lab_id"), n["id"]


def test_graph_rejects_cycle():
    data = {"nodes": [{"id": "a", "difficulty": 0.1, "content": []}, {"id": "b", "difficulty": 0.1, "content": []}],
            "edges": [{"from": "a", "to": "b", "weight": 1}, {"from": "b", "to": "a", "weight": 1}]}
    with pytest.raises(ValueError):
        ConceptGraph(data)


def test_contract_lists_every_event_the_engine_emits():
    contract = json.loads((ROOT / "contracts" / "events.schema.json").read_text(encoding="utf-8"))
    types = set(contract["$defs"]["event_type"]["enum"])
    assert set(contract["x-events"]) == types
    labels = set(contract["$defs"]["emotion_label"]["enum"])
    assert labels == set(emotion.LABELS)


# ---------------------------------------------------------------- ön-test
def test_pretest_profile_never_locks_a_channel():
    items = load("ontest.json")["items"]
    all_visual = {"v1": "c", "v2": "a", "v3": "c", "s1": "a", "s2": "bilmiyorum", "s3": ["w", "z", "y", "x"],
                  "a1": 1, "a2": 5, "a3": "d"}
    p = profile.score_pretest(items, all_visual)
    assert p["w_visual"] == pytest.approx(0.7, abs=0.01)
    assert p["w_verbal"] == pytest.approx(0.3, abs=0.01)
    assert p["w_affective"] == pytest.approx(1.0)  # yüksek destek ihtiyacı


def test_open_ended_rubric():
    item = next(i for i in load("ontest.json")["items"] if i["id"] == "s2")
    assert profile.score_item(item, "Kayak geniş olduğu için basınç azalır") == 1.0
    assert profile.score_item(item, "Kayak geniş") == 0.5
    assert profile.score_item(item, "Bilmiyorum") == 0.0
    assert profile.score_item(item, "YÜZEY BÜYÜK, AĞIRLIK AYNI") == 1.0  # Türkçe büyük harf


# ---------------------------------------------------------------- duygu
@pytest.mark.parametrize("text,label", [
    ("Bunu zaten yapamıyorum", "kaygı"),
    ("çok sıkıcı ya bırakacağım", "bıkkınlık"),
    ("Hiç anlamıyorum bunu", "kafa_karışıklığı"),
    ("Anladım, kolaymış!", "motivasyonlu"),
    ("tamam", "nötr"),
])
def test_mock_emotion(text, label):
    assert emotion.detect(text)["label"] == label


# ---------------------------------------------------------------- demo senaryosu (docs/TASARIM.md §7)
def test_demo_scenario_end_to_end(engine):
    # 3 hızlı yanlış (medyan 30 sn, cevaplar 4 sn)
    for q in ("q_n06_1", "q_n06_2", "q_n06_3"):
        out = engine.process(ev("ANSWER_SUBMITTED", {"node_id": "n06", "question_id": q, "correct": False, "time_s": 4}))
    assert engine.state("ayse").mastery["n06"] == 0.5  # hızlı yanlış = tahmin, hâkimiyet düşmez

    out = engine.process(ev("CHAT_MESSAGE_SENT", {"text": "Bunu zaten yapamıyorum", "message_id": "m1"}))
    emo = of(out, "EMOTION_DETECTED")[0]["payload"]
    assert emo["label"] == "kaygı" and emo["ask_self_report"]
    r = of(out, "DROPOUT_RISK_UPDATED")[0]["payload"]
    assert r["level"] == "red"
    rec = of(out, "CONTENT_RECOMMENDED")[0]["payload"]
    assert rec["backstep"] and rec["node_id"] == "n03"
    assert rec["package"] == ["ozet", "kolay_soru", "kolay_soru"]

    # Öz-rapor uyuşuyor → mismatch yok
    out = engine.process(ev("SELF_REPORT_SUBMITTED", {"label": "kaygı"}))
    assert not of(out, "SELF_REPORT_MISMATCH")

    # Önkoşulda özet + 2 kolay soru doğru
    out = engine.process(ev("CONTENT_VIEWED", {"node_id": "n03", "content_type": "ozet", "progress": 1.0}))
    rec = of(out, "CONTENT_RECOMMENDED")[0]["payload"]
    assert (rec["node_id"], rec["content_type"]) == ("n03", "kolay_soru")  # paket sürüyor, daha geri gitmiyor
    out = engine.process(ev("ANSWER_SUBMITTED", {"node_id": "n03", "question_id": "e_n03_1", "correct": True, "time_s": 9}))
    rec = of(out, "CONTENT_RECOMMENDED")[0]["payload"]
    assert (rec["node_id"], rec["content_type"]) == ("n03", "kolay_soru")  # risk düştü ama paket bitmedi
    out = engine.process(ev("ANSWER_SUBMITTED", {"node_id": "n03", "question_id": "e_n03_2", "correct": True, "time_s": 8}))
    rec = of(out, "CONTENT_RECOMMENDED")[0]["payload"]
    assert rec["node_id"] == "n06" and rec["content_type"] == "lab" and rec["lab_id"] == "lab_tank"

    # Deney başarılı → risk yeşile döner
    out = engine.process(ev("LAB_COMPLETED", {"lab_id": "lab_tank", "node_id": "n06", "trials": 3, "controlled_ratio": 1,
                                              "prediction_correct": False, "time_to_correct_s": 40,
                                              "misconception_resolved": True, "success": True}))
    assert of(out, "DROPOUT_RISK_UPDATED")[0]["payload"]["level"] == "green"
    assert engine.overview()[0]["explanation"] is None  # yeşile dönünce eski uyarı gösterilmez


def test_teacher_alert_after_two_red_updates(engine):
    for i, q in enumerate(("q_n06_1", "q_n06_2", "q_n06_3")):
        engine.process(ev("ANSWER_SUBMITTED", {"node_id": "n06", "question_id": q, "correct": False, "time_s": 4}))
    out = engine.process(ev("CHAT_MESSAGE_SENT", {"text": "Bunu zaten yapamıyorum"}))
    assert not of(out, "TEACHER_ALERT_RAISED")  # ilk kırmızı: henüz uyarı yok
    out = engine.process(ev("SELF_REPORT_SUBMITTED", {"label": "kaygı"}))  # ikinci kırmızı
    alerts = of(out, "TEACHER_ALERT_RAISED")
    assert alerts, "kırmızı 2. güncellemede uyarı bekleniyordu"
    assert alerts[0]["payload"]["primary_cause"] == "affect"
    assert "bilgi eksiği değil" in alerts[0]["payload"]["explanation"]
    assert engine.overview()[0]["level"] == "red"
    out = engine.process(ev("CONTENT_VIEWED", {"node_id": "n03", "content_type": "ozet", "progress": 1.0}))
    assert not of(out, "TEACHER_ALERT_RAISED")  # aynı kırmızı dönem için tekrar uyarı yok


def test_self_report_mismatch(engine):
    engine.process(ev("CHAT_MESSAGE_SENT", {"text": "Bunu zaten yapamıyorum"}))
    out = engine.process(ev("SELF_REPORT_SUBMITTED", {"label": "bıkkınlık"}))
    m = of(out, "SELF_REPORT_MISMATCH")[0]["payload"]
    assert m == {"detected": "kaygı", "reported": "bıkkınlık", "confidence": 0.85}
    assert engine.state("ayse").emotion_label == "bıkkınlık"  # S1: öz-rapor kazanır


def test_behavior_alone_stays_below_red(engine):
    for q in ("q_n06_1", "q_n06_2", "q_n06_3"):
        out = engine.process(ev("ANSWER_SUBMITTED", {"node_id": "n06", "question_id": q, "correct": False, "time_s": 4}))
    assert of(out, "DROPOUT_RISK_UPDATED")[0]["payload"]["level"] == "yellow"


def test_calm_student_gets_normal_content(engine):
    out = engine.process(ev("ANSWER_SUBMITTED", {"node_id": "n06", "question_id": "q_n06_1", "correct": True, "time_s": 28}))
    rec = of(out, "CONTENT_RECOMMENDED")[0]["payload"]
    assert not rec["backstep"] and rec["content_type"] != "lab"


def test_misconception_triggers_lab(engine):
    for q in ("q_n06_1", "q_n06_2"):  # normal sürede iki yanlış = kavram yanılgısı
        out = engine.process(ev("ANSWER_SUBMITTED", {"node_id": "n06", "question_id": q, "correct": False, "time_s": 35}))
    rec = of(out, "CONTENT_RECOMMENDED")[0]["payload"]
    assert rec["content_type"] == "lab"


# ---------------------------------------------------------------- içerik (Kişi C her değişiklikten sonra çalıştırır)
def test_content_file_is_complete():
    g = ConceptGraph.load(ROOT / "data" / "basinc_cizge.json")
    content = load("icerik.json")["nodes"]
    seen = set()
    for node_id, node in content.items():
        assert node_id in g.nodes, f"icerik.json'da çizgede olmayan düğüm: {node_id}"
        assert node.get("ozet"), f"{node_id}: özet eksik"
        for q in node.get("sorular", []) + node.get("kolay_sorular", []):
            for field in ("id", "soru", "secenekler", "dogru", "median_time_s", "kaynak"):
                assert q.get(field) not in (None, ""), f"{node_id}/{q.get('id')}: '{field}' eksik"
            assert q["dogru"] in q["secenekler"], f"{q['id']}: doğru cevap şıklarda yok"
            assert q["id"] not in seen, f"tekrarlanan soru id: {q['id']}"
            seen.add(q["id"])
