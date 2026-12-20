"""Tüm müfredat için içerik ön üretimi (arka planda uzun sürer; kaldığı yerden devam eder).

python tools/toplu_icerik.py --siniflar 8,7,3,10        # sırayla bu sınıflar, sonra kalanlar (--hepsi)
Hazır konuyu atlar. Tek konu hatası işi durdurmaz. Art arda kota/bağlantı hatasında bekler, sonra durur.
İlerleme: data/.cache/toplu_icerik.log
"""

import argparse
import sys
import threading
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "backend"))
from app.content import ICERIK_DIR, cache, generator, llm
from app.content.storage import DATA, read, write

LOG = DATA / ".cache" / "toplu_icerik.log"


def log(msg: str) -> None:
    LOG.parent.mkdir(parents=True, exist_ok=True)
    line = f"{time.strftime('%H:%M:%S')} {msg}"
    print(line, flush=True)
    with LOG.open("a", encoding="utf-8") as f:
        f.write(line + "\n")


FIRST: list[str] = []  # önce üretilecek dersler (--once fen,matematik)


def lessons(order: list[int], all_rest: bool):
    grades = order + ([g for g in range(1, 13) if g not in order] if all_rest else [])
    for g in grades:
        files = sorted((DATA / "mufredat" / f"s{g:02}").glob("*.json"))
        files.sort(key=lambda f: (FIRST.index(f.stem) if f.stem in FIRST else len(FIRST)))
        for f in files:
            yield read(f)


def todo(order, all_rest, renew=False):
    for lesson in lessons(order, all_rest):
        for unit in lesson["uniteler"]:
            for node in unit["konular"]:
                doc = cache.load(ICERIK_DIR / f"{node['id']}.json", node["id"])
                if not doc or (renew and "kavram_haritasi" not in doc):
                    yield lesson, unit, node


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--siniflar", default="8")
    ap.add_argument("--hepsi", action="store_true")
    ap.add_argument("--bekle", action="store_true", help="kota dolunca durma; 30 dk bekleyip tekrar dene (en çok 12 saat)")
    ap.add_argument("--yenile", action="store_true", help="görsel/işitsel/sözel katmanı olmayan içerikleri yeniden üret")
    ap.add_argument("--once", default="", help="önce üretilecek dersler, virgüllü (ör. fen,matematik)")
    ap.add_argument("--isci", type=int, default=4, help="eşzamanlı istek (LLM_RPM sınırı yine geçerli)")
    a = ap.parse_args()
    order = [int(x) for x in a.siniflar.split(",") if x]
    FIRST[:] = [d for d in a.once.split(",") if d]
    lock = threading.Lock()
    st = {"made": 0, "failed": 0, "streak": 0, "stop": False}

    def work(job):
        lesson, unit, node = job
        if st["stop"]:
            return
        nid = node["id"]
        target = ICERIK_DIR / f"{nid}.json"
        try:
            old = None if a.yenile else cache.load(cache.CACHE_DIR / target.name, nid)
            if old is not None and "kavram_haritasi" not in old:
                old = None
            write(target, old or generator.generate(node, lesson, unit))
            with lock:
                st["made"] += 1
                st["streak"] = 0
                if st["made"] % 25 == 0:
                    log(f"ilerleme: {st['made']} yeni, {st['failed']} hata (son: {nid})")
        except llm.LLMError as exc:
            with lock:
                st["failed"] += 1
                st["streak"] += 1
                log(f"HATA {nid}: {str(exc)[:120]}")
                if st["streak"] >= 12 and not st["stop"]:
                    if a.bekle and st.get("waited", 0) < 24:
                        st["waited"] = st.get("waited", 0) + 1
                        log(f"Kota/bağlantı: 30 dk bekleniyor ({st['waited']}/24). Yeni: {st['made']}")
                        time.sleep(1800)
                        llm._exhausted.clear()  # kota sıfırlanmış olabilir: modelleri yeniden dene
                        st["streak"] = 0
                    else:
                        st["stop"] = True
                        log(f"DURDU: art arda {st['streak']} hata (kota olabilir). Yeni: {st['made']}")
        except Exception as exc:  # noqa: BLE001 - tek konu işi durdurmasın
            with lock:
                st["failed"] += 1
                log(f"ATLANDI {nid}: {type(exc).__name__}: {str(exc)[:120]}")

    for round_ in range(1, 4):  # atlanan konular için en çok 3 tur
        before = st["made"]
        with ThreadPoolExecutor(a.isci) as pool:
            for _ in pool.map(work, todo(order, a.hepsi, a.yenile)):
                if st["stop"]:
                    break
        if st["stop"] or not any(True for _ in todo(order, a.hepsi, a.yenile)):
            break
        if st["made"] == before and not a.bekle:
            break
        log(f"Tur {round_} bitti, eksik konular için yeni tur")
    log(f"BİTTİ: {st['made']} yeni içerik, {st['failed']} hata")


if __name__ == "__main__":
    main()
