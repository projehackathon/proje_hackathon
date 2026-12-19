import time
from threading import Event
from unittest.mock import Mock

import pytest
from app import content
from app.content import cache, generator, llm
from app.content.storage import validate

NODE = {"id": "s03.fen.u01.k01", "ad": "Işık", "kazanim_kodlari": ["FB.3.1.1"]}
DERS = {"sinif": 3, "ders_adi": "Fen"}
UNIT = {
    "ad": "Çevre",
    "kazanimlar": [{"kod": "FB.3.1.1", "metin": "Kaynakları ayırt eder."}],
}


def draft():
    """3. sınıf (ilkokul bandı: 3 şık) için kurallara uyan taslak. Doğru şıklar dağıtılmış."""
    letters = ["a", "b", "c", "a", "b"]
    qs = []
    for i, right in enumerate(letters):
        opts = {"a": "Taş", "b": "Ay", "c": "Kalem"}
        opts[right] = "Güneş"
        qs.append({
            "soru": f"Hangisi ışık kaynağıdır ({i})?",
            "secenekler": opts,
            "dogru": right,
            "median_time_s": 15,
            "ipucu": "Kendi ışığını üretir.",
            "aciklama": "Güneş kendi ışığını üretir; Ay yalnızca Güneş'in ışığını yansıtır.",
            "bilissel": "hatirlama",
        })
    return {"ozet": "Güneş ışık verir.", "sorular": qs[:3], "kolay_sorular": qs[3:]}


@pytest.fixture(autouse=True)
def no_verifier(monkeypatch, request):
    """Bağımsız çözücü ikinci bir LLM çağrısıdır; mock'lu testlerde varsayılan olarak kapalı."""
    if "real_verifier" not in request.keywords:
        monkeypatch.setattr(generator, "verify", lambda draft, sinif, ders_adi: [])


@pytest.fixture
def request_content(tmp_path, monkeypatch):
    monkeypatch.setattr(content, "ICERIK_DIR", tmp_path / "demo")
    monkeypatch.setattr(cache, "CACHE_DIR", tmp_path / "cache")
    monkeypatch.setenv("LLM_API_KEY", "fake")
    return lambda: content.get_content(NODE, DERS, UNIT)


def wait_done():
    for _ in range(200):
        with cache._lock:
            if not cache._active:
                return
        time.sleep(0.01)
    pytest.fail("Arka plan işi bitmedi")


def test_pending_to_ready(request_content, monkeypatch):
    release = Event()

    def reply(prompt, schema):
        assert "Kaynakları ayırt eder." in prompt
        assert release.wait(3)
        return draft()

    client = Mock(side_effect=reply)
    monkeypatch.setattr(llm, "generate", client)
    try:
        for _ in range(4):
            assert request_content() == {"durum": "uretiliyor", "tekrar_dene_ms": 1500}
    finally:
        release.set()
    wait_done()
    out = request_content()
    assert out["durum"] == "hazir" and out["dogrulandi"] is False
    assert all("FB.3.1.1" in q["kaynak"] for q in out["sorular"])
    validate("icerik", out)
    client.assert_called_once()


@pytest.mark.parametrize("reply,count", [(llm.LLMError("429"), 1), ({}, 3)])
def test_failure(request_content, monkeypatch, reply, count):
    client = Mock(side_effect=[reply, reply, reply])
    monkeypatch.setattr(llm, "generate", client)
    assert request_content()["durum"] == "uretiliyor"
    wait_done()
    out = request_content()
    assert out["durum"] == "yedek" and out["ozet"]
    assert out["sorular"] == [] and out["kolay_sorular"] == []  # sahte soru yok
    assert client.call_count == count


@pytest.mark.parametrize("invalid", [{}, llm.InvalidResponse("JSON")])
def test_retry(monkeypatch, invalid):
    client = Mock(side_effect=[invalid, draft()])
    monkeypatch.setattr(llm, "generate", client)
    assert generator.generate(NODE, DERS, UNIT)["node_id"] == NODE["id"]
    assert client.call_count == 2


def test_unsafe_option_is_not_cached(request_content, monkeypatch):
    bad = draft()
    bad["kolay_sorular"][1]["secenekler"]["c"] = "ŞİFRENİ   GÖNDER"
    client = Mock(return_value=bad)
    monkeypatch.setattr(llm, "generate", client)
    assert request_content()["durum"] == "uretiliyor"
    wait_done()
    assert "din ve tarihte" in client.call_args.args[0]
    assert client.call_count == 3
    assert request_content()["durum"] == "yedek"
    assert not list(cache.CACHE_DIR.glob("*.json"))


@pytest.mark.parametrize("course", ["s08/fen", "s04/trafik", "s04/insan_haklari"])
def test_demo_offline(course, monkeypatch):
    from app.content.storage import DATA, read

    monkeypatch.delenv("LLM_API_KEY", raising=False)
    lesson = read(DATA / "mufredat" / (course + ".json"))
    for unit in lesson["uniteler"]:
        for node in unit["konular"]:
            doc = content.get_content(node, lesson, unit)
            assert doc["durum"] == "hazir", node["id"]
            assert len(doc["sorular"]) == 3 and len(doc["kolay_sorular"]) == 2
            if doc["uretim"] == "llm":
                assert not doc["dogrulandi"]
            if "lab" in node["icerik_turleri"]:
                assert node["lab_id"] in ("lab_kum", "lab_tank")


# ---------------------------------------------------------------- kalite kuralları (generator.soru_kalitesi)
def problems_for(mutate, sinif=3):
    d = draft()
    mutate(d)
    return generator.soru_kalitesi(d, sinif)


def test_good_draft_passes():
    assert problems_for(lambda d: None) == []


@pytest.mark.parametrize("mutate,expected", [
    (lambda d: d["sorular"][0].update(soru="Konuyu anladın mı?"), "bilgi sorusu değil"),
    (lambda d: d["sorular"][0]["secenekler"].update(c="Hiçbiri"), "hepsi/hiçbiri"),
    (lambda d: d["sorular"][1]["secenekler"].update(c=d["sorular"][1]["secenekler"]["a"]), "aynı şıklar"),
    (lambda d: [q.update(dogru="a", secenekler={"a": "Güneş", "b": "Taş", "c": "Ay"})
                for q in d["sorular"] + d["kolay_sorular"]], "dağıt"),
    (lambda d: d["sorular"][0]["secenekler"].update(
        {d["sorular"][0]["dogru"]: "Gökyüzünde parlayan ve kendi ışığını üreten çok büyük sıcak gaz küresi"}),
     "belirgin uzun"),
    (lambda d: d["sorular"][0].update(soru="Güneş ışık verir mi, hangisi Güneş?"), "soru metninde"),
])
def test_quality_rules_catch_llm_tells(mutate, expected):
    assert any(expected in p for p in problems_for(mutate)), problems_for(mutate)


def test_rejected_draft_is_retried_with_reasons(monkeypatch):
    bad = draft()
    bad["sorular"][0]["soru"] = "Konuyu anladın mı?"
    client = Mock(side_effect=[bad, draft()])
    monkeypatch.setattr(llm, "generate", client)
    assert generator.generate(NODE, DERS, UNIT)["node_id"] == NODE["id"]
    assert "REDDEDİLDİ" in client.call_args_list[1].args[0] and "bilgi sorusu değil" in client.call_args_list[1].args[0]


def test_grade_bands_shape_prompt_and_options():
    assert generator.band_of(2)["draft"] is generator.Draft3
    assert generator.band_of(7)["draft"] is generator.Draft4 and generator.band_of(11)["draft"] is generator.Draft4
    p1 = generator.build_prompt(NODE, {"sinif": 2, "ders_adi": "Hayat Bilgisi"}, UNIT)
    p8 = generator.build_prompt(NODE, {"sinif": 8, "ders_adi": "Fen"}, UNIT)
    p11 = generator.build_prompt(NODE, {"sinif": 11, "ders_adi": "Fizik"}, UNIT)
    assert "15 kelime" in p1 and "LGS" in p8 and "YKS" in p11


def test_median_time_clamped_to_band():
    d = draft()
    d["sorular"][0]["median_time_s"] = 999
    generator.soru_kalitesi(d, 3)
    assert d["sorular"][0]["median_time_s"] == 45


@pytest.mark.real_verifier
def test_verifier_rejects_wrong_key_and_contradictions(monkeypatch):
    d = draft()
    monkeypatch.setenv("LLM_API_KEY", "fake")
    rows = [{"no": i, "cozum": "…", "secilen": q["dogru"], "sorun": ""}
            for i, q in enumerate(d["sorular"] + d["kolay_sorular"], 1)]
    rows[0]["secilen"] = "c" if d["sorular"][0]["dogru"] != "c" else "b"   # çözücü farklı cevap buldu
    rows[2]["sorun"] = "Cisimler özdeş deniyor ama kütleleri farklı verilmiş."
    seen = {}

    def fake(prompt, schema, model_name=None):
        seen["prompt"] = prompt
        return {"degerlendirme": rows}
    monkeypatch.setattr(llm, "generate", fake)
    problems = generator.verify(d, 3, "Fen")
    assert any("bağımsız çözüm" in p and p.startswith("1.") for p in problems)
    assert any("özdeş" in p and p.startswith("3.") for p in problems)
    assert '"dogru"' not in seen["prompt"] and "'dogru'" not in seen["prompt"]  # cevap anahtarı sızmıyor


@pytest.mark.real_verifier
def test_verifier_flags_explanation_from_another_question(monkeypatch):
    d = draft()
    q = d["sorular"][0]
    q["secenekler"][q["dogru"]] = "64"
    q["aciklama"] = "2 üzeri 3 sekiz eder, eksi iki üzeri üç negatiftir."
    monkeypatch.setenv("LLM_API_KEY", "fake")
    rows = [{"no": i, "cozum": "", "secilen": x["dogru"], "sorun": ""}
            for i, x in enumerate(d["sorular"] + d["kolay_sorular"], 1)]
    monkeypatch.setattr(llm, "generate", lambda p, s, m=None: {"degerlendirme": rows})
    assert any("açıklaması doğru cevaptaki değeri" in p for p in generator.verify(d, 8, "Matematik"))


def test_numeric_answer_in_question_is_allowed():
    """'Masadaki 45 kalemi hangi sayı gösterir?' → 45 meşru; sözel cevabı ele vermek ise yasak."""
    def numeric(d):
        q = d["sorular"][0]
        q["secenekler"] = {"a": "54", "b": "45", "c": "405"}
        q["dogru"] = "b"
        q["soru"] = "Masadaki 45 kalemi hangi sayı gösterir?"
    assert not any("soru metninde" in p for p in problems_for(numeric))


@pytest.mark.real_verifier
def test_explanation_with_number_in_words_is_allowed(monkeypatch):
    d = draft()
    q = d["sorular"][0]
    q["secenekler"][q["dogru"]] = "56"
    q["aciklama"] = "Beş onluk ve altı birlik elli altı sayısını oluşturur."
    monkeypatch.setenv("LLM_API_KEY", "fake")
    rows = [{"no": i, "cozum": "", "secilen": x["dogru"], "sorun": ""}
            for i, x in enumerate(d["sorular"] + d["kolay_sorular"], 1)]
    monkeypatch.setattr(llm, "generate", lambda p, s, m=None: {"degerlendirme": rows})
    assert generator.verify(d, 2, "Matematik") == []
