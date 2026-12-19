import json
from pathlib import Path

import pytest

from app.engine import emotion, profile
from app.curriculum import Curriculum
from app.engine.pipeline import Engine

ROOT = Path(__file__).resolve().parents[2]


def load(name):
    return json.loads((ROOT / "data" / name).read_text(encoding="utf-8"))


@pytest.fixture
def engine():
    return Engine(Curriculum(ROOT / "data" / "mufredat"), lambda sinif, ders_id=None: load("ontest.json")["items"])


def ev(t, payload=None, sid="ayse"):
    return {"event_type": t, "student_id": sid, "payload": payload or {}}


def of(events, t):
    return [e for e in events if e["event_type"] == t]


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
    for q in ("q_k06_1", "q_k06_2", "q_k06_3"):
        out = engine.process(ev("ANSWER_SUBMITTED", {"node_id": "s08.fen.u03.k06", "question_id": q, "correct": False, "time_s": 4}))
    assert engine.state("ayse").mastery["s08.fen.u03.k06"] == 0.5  # hızlı yanlış = tahmin, hâkimiyet düşmez

    out = engine.process(ev("CHAT_MESSAGE_SENT", {"text": "Bunu zaten yapamıyorum", "message_id": "m1"}))
    emo = of(out, "EMOTION_DETECTED")[0]["payload"]
    assert emo["label"] == "kaygı" and emo["ask_self_report"]
    r = of(out, "DROPOUT_RISK_UPDATED")[0]["payload"]
    assert r["level"] == "red"
    rec = of(out, "CONTENT_RECOMMENDED")[0]["payload"]
    assert rec["backstep"] and rec["node_id"] == "s08.fen.u03.k03"
    assert rec["package"] == ["ozet", "kolay_soru", "kolay_soru"]

    # Öz-rapor uyuşuyor → mismatch yok
    out = engine.process(ev("SELF_REPORT_SUBMITTED", {"label": "kaygı"}))
    assert not of(out, "SELF_REPORT_MISMATCH")

    # Önkoşulda özet + 2 kolay soru doğru
    out = engine.process(ev("CONTENT_VIEWED", {"node_id": "s08.fen.u03.k03", "content_type": "ozet", "progress": 1.0}))
    rec = of(out, "CONTENT_RECOMMENDED")[0]["payload"]
    assert (rec["node_id"], rec["content_type"]) == ("s08.fen.u03.k03", "kolay_soru")  # paket sürüyor, daha geri gitmiyor
    out = engine.process(ev("ANSWER_SUBMITTED", {"node_id": "s08.fen.u03.k03", "question_id": "e_k03_1", "correct": True, "time_s": 9}))
    rec = of(out, "CONTENT_RECOMMENDED")[0]["payload"]
    assert (rec["node_id"], rec["content_type"]) == ("s08.fen.u03.k03", "kolay_soru")  # risk düştü ama paket bitmedi
    out = engine.process(ev("ANSWER_SUBMITTED", {"node_id": "s08.fen.u03.k03", "question_id": "e_k03_2", "correct": True, "time_s": 8}))
    rec = of(out, "CONTENT_RECOMMENDED")[0]["payload"]
    assert rec["node_id"] == "s08.fen.u03.k06" and rec["content_type"] == "lab" and rec["lab_id"] == "lab_tank"

    # Deney başarılı → risk yeşile döner
    out = engine.process(ev("LAB_COMPLETED", {"lab_id": "lab_tank", "node_id": "s08.fen.u03.k06", "trials": 3, "controlled_ratio": 1,
                                              "prediction_correct": False, "time_to_correct_s": 40,
                                              "misconception_resolved": True, "success": True}))
    assert of(out, "DROPOUT_RISK_UPDATED")[0]["payload"]["level"] == "green"
    assert engine.overview()[0]["explanation"] is None  # yeşile dönünce eski uyarı gösterilmez


def test_teacher_alert_after_two_red_updates(engine):
    for i, q in enumerate(("q_k06_1", "q_k06_2", "q_k06_3")):
        engine.process(ev("ANSWER_SUBMITTED", {"node_id": "s08.fen.u03.k06", "question_id": q, "correct": False, "time_s": 4}))
    out = engine.process(ev("CHAT_MESSAGE_SENT", {"text": "Bunu zaten yapamıyorum"}))
    assert not of(out, "TEACHER_ALERT_RAISED")  # ilk kırmızı: henüz uyarı yok
    out = engine.process(ev("SELF_REPORT_SUBMITTED", {"label": "kaygı"}))  # ikinci kırmızı
    alerts = of(out, "TEACHER_ALERT_RAISED")
    assert alerts, "kırmızı 2. güncellemede uyarı bekleniyordu"
    assert alerts[0]["payload"]["primary_cause"] == "affect"
    assert "bilgi eksiği değil" in alerts[0]["payload"]["explanation"]
    assert engine.overview()[0]["level"] == "red"
    out = engine.process(ev("CONTENT_VIEWED", {"node_id": "s08.fen.u03.k03", "content_type": "ozet", "progress": 1.0}))
    assert not of(out, "TEACHER_ALERT_RAISED")  # aynı kırmızı dönem için tekrar uyarı yok


def test_self_report_mismatch(engine):
    engine.process(ev("CHAT_MESSAGE_SENT", {"text": "Bunu zaten yapamıyorum"}))
    out = engine.process(ev("SELF_REPORT_SUBMITTED", {"label": "bıkkınlık"}))
    m = of(out, "SELF_REPORT_MISMATCH")[0]["payload"]
    assert m == {"detected": "kaygı", "reported": "bıkkınlık", "confidence": 0.85}
    assert engine.state("ayse").emotion_label == "bıkkınlık"  # S1: öz-rapor kazanır


def test_behavior_alone_stays_below_red(engine):
    for q in ("q_k06_1", "q_k06_2", "q_k06_3"):
        out = engine.process(ev("ANSWER_SUBMITTED", {"node_id": "s08.fen.u03.k06", "question_id": q, "correct": False, "time_s": 4}))
    assert of(out, "DROPOUT_RISK_UPDATED")[0]["payload"]["level"] == "yellow"


def test_calm_student_gets_normal_content(engine):
    out = engine.process(ev("ANSWER_SUBMITTED", {"node_id": "s08.fen.u03.k06", "question_id": "q_k06_1", "correct": True, "time_s": 28}))
    rec = of(out, "CONTENT_RECOMMENDED")[0]["payload"]
    assert not rec["backstep"] and rec["content_type"] != "lab"


def test_misconception_triggers_lab(engine):
    for q in ("q_k06_1", "q_k06_2"):  # normal sürede iki yanlış = kavram yanılgısı
        out = engine.process(ev("ANSWER_SUBMITTED", {"node_id": "s08.fen.u03.k06", "question_id": q, "correct": False, "time_s": 35}))
    rec = of(out, "CONTENT_RECOMMENDED")[0]["payload"]
    assert rec["content_type"] == "lab"



def test_median_time_comes_from_content_service(engine):
    # q_k06_1'in medyanı içerikte 30 sn → 8 sn "hızlı" (8 < 9): tahmin sayılır, hâkimiyet düşmez
    engine.process(ev("ANSWER_SUBMITTED", {"node_id": "s08.fen.u03.k06", "question_id": "q_k06_1", "correct": False, "time_s": 8}))
    assert engine.state("ayse").mastery["s08.fen.u03.k06"] == 0.5
    # Bilinmeyen soru → varsayılan 25 sn → 8 sn hızlı değil (8 > 7.5): hâkimiyet düşer
    engine.process(ev("ANSWER_SUBMITTED", {"node_id": "s08.fen.u03.k06", "question_id": "yok", "correct": False, "time_s": 8}, sid="b"))
    assert engine.state("b").mastery["s08.fen.u03.k06"] < 0.5


def test_mastery_only_stores_touched_nodes(engine):
    engine.process(ev("ANSWER_SUBMITTED", {"node_id": "s08.fen.u03.k06", "question_id": "q_k06_1", "correct": True, "time_s": 28}))
    assert set(engine.state("ayse").mastery) == {"s08.fen.u03.k06"}


def test_backstep_can_drop_to_previous_grade(tmp_path):
    """9. sınıf Fizik konusu, 8. sınıf Fen konusuna dayanıyor; zorlanan öğrenci 8. sınıfa iner."""
    from test_curriculum import ders, write_curriculum
    s08 = ders(8, "fen", ["k01", "k02"], ic_kenar=[("k01", "k02")])
    s09 = ders(9, "fizik", ["k01"], dis=[("s08.fen.u01.k02", "s09.fizik.u01.k01")])
    eng = Engine(Curriculum(write_curriculum(tmp_path, [s08, s09])), lambda s, d=None: load("ontest.json")["items"])
    eng.process(ev("SESSION_STARTED", {"sinif": 9, "ders_id": "fizik"}))
    for i in range(3):
        eng.process(ev("ANSWER_SUBMITTED", {"node_id": "s09.fizik.u01.k01", "question_id": f"x{i}", "correct": False, "time_s": 3}))
    out = eng.process(ev("CHAT_MESSAGE_SENT", {"text": "Bunu zaten yapamıyorum"}))
    rec = of(out, "CONTENT_RECOMMENDED")[0]["payload"]
    assert rec["backstep"] and rec["node_id"] == "s08.fen.u01.k02"
    assert "8. sınıf konusu" in rec["reason"]
    st = eng.state("ayse")
    assert (st.sinif, st.ders_id, st.returning_to) == (9, "fizik", "s09.fizik.u01.k01")  # oturum 9. sınıfta kalır


def test_same_grade_backstep_reason_has_no_grade_prefix(engine):
    for q in ("q_k06_1", "q_k06_2", "q_k06_3"):
        engine.process(ev("ANSWER_SUBMITTED", {"node_id": "s08.fen.u03.k06", "question_id": q, "correct": False, "time_s": 4}))
    out = engine.process(ev("CHAT_MESSAGE_SENT", {"text": "Bunu zaten yapamıyorum"}))
    assert "sınıf konusu" not in of(out, "CONTENT_RECOMMENDED")[0]["payload"]["reason"]


def test_diagnostic_uses_students_grade_band():
    seen = []
    eng = Engine(Curriculum(ROOT / "data" / "mufredat"), lambda sinif, ders_id=None: seen.append(sinif) or load("ontest.json")["items"])
    eng.process(ev("SESSION_STARTED", {"sinif": 8, "ders_id": "fen"}))
    eng.process(ev("DIAGNOSTIC_COMPLETED", {"responses": {}}))
    eng.process(ev("DIAGNOSTIC_COMPLETED", {"sinif": 3, "responses": {}}, sid="kucuk"))
    assert seen == [8, 3]


@pytest.mark.parametrize("name,expected", [
    ("Ayşe", "Ayşe'nin"), ("Elif", "Elif'in"), ("Can", "Can'ın"), ("Mehmet", "Mehmet'in"),
    ("Umut", "Umut'un"), ("Gönül", "Gönül'ün"), ("Deniz", "Deniz'in"), ("Kerem", "Kerem'in"),
    ("Bora", "Bora'nın"), ("Duygu", "Duygu'nun"), ("Ali", "Ali'nin"), ("İLKAY", "İLKAY'ın"),
])
def test_turkish_genitive_in_teacher_alert(name, expected):
    from app.engine.risk import genitive
    assert genitive(name) == expected


def test_recommendation_uses_short_title(engine):
    out = engine.process(ev("SESSION_STARTED", {"sinif": 8, "ders_id": "fen"}))
    rec = of(out, "CONTENT_RECOMMENDED")[0]["payload"]
    node = engine.g.nodes[rec["node_id"]]
    assert rec["node_name"] == (node.get("baslik") or node["ad"])
    assert len(rec["node_name"]) <= 48
