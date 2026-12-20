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
    qs = [
        {
            "soru": f"Hangisi ışık kaynağıdır ({i})?",
            "secenekler": {"a": "Güneş", "b": "Taş", "c": "Ay"},
            "dogru": "a",
            "median_time_s": 15,
            "ipucu": "Kendi ışığını üretir.",
            "aciklama": "Güneş kendi ışığını üretir.",
        }
        for i in range(5)
    ]
    return {"ozet": "Güneş ışık verir.", "sorular": qs[:3], "kolay_sorular": qs[3:], **CHANNELS}


CHANNELS = {
    "kavram_haritasi": {"dugumler": ["Işık", "Güneş", "Göz"],
                        "baglar": [{"kaynak": "Güneş", "hedef": "Işık", "etiket": "yayar"},
                                   {"kaynak": "Işık", "hedef": "Göz", "etiket": "ulaşır"}]},
    "kartlar": [{"ikon": "☀️", "baslik": "Kaynak", "metin": "Güneş ışık verir."}] * 3,
    "sesli_anlatim": "Sen hiç düşündün mü, Güneş neden parlar? Çünkü ışık üretir.",
    "hatirlatici": "Güneş yanar, ışık saçar.",
    "terimler": [{"terim": "Işık", "tanim": "Görmemizi sağlar."}, {"terim": "Kaynak", "tanim": "Işık üreten."}],
    "neden": "Işık kaynağı ışık üretir, bu yüzden karanlıkta görürüz.",
}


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


@pytest.mark.parametrize("reply,count", [(llm.LLMError("429"), 1), ({}, 2)])
def test_failure(request_content, monkeypatch, reply, count):
    client = Mock(side_effect=[reply, reply])
    monkeypatch.setattr(llm, "generate", client)
    assert request_content()["durum"] == "uretiliyor"
    wait_done()
    out = request_content()
    assert out["durum"] == "yedek"
    validate("icerik", out)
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
    assert client.call_count == 2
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


def test_inconsistent_visual_is_dropped_valid_kept():
    good = {"tur": "cubuk", "baslik": "Satış", "etiketler": ["A", "B"], "degerler": [3, 5], "birim": "adet"}
    assert generator.clean_visual({**generator.Visual.model_validate(good).model_dump()})["degerler"] == [3, 5]
    bad = generator.Visual.model_validate({**good, "degerler": [3]}).model_dump()
    assert generator.clean_visual(bad) is None
    line = generator.Visual.model_validate({"tur": "sayi_dogrusu", "baslik": "x", "min": 0, "max": 10,
                                            "isaretler": [{"deger": 12, "etiket": "dışarıda"}]}).model_dump()
    assert generator.clean_visual(line) is None
