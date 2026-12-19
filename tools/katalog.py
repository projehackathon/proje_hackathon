"""Yalnızca aktarılmış programları kataloğa al. python tools/katalog.py"""

from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "backend"))
from app.content.storage import DATA, read, validate, write  # noqa: E402

BASE = DATA / "mufredat"
SOURCE = "https://ttkb.meb.gov.tr/www/haftalik-ders-cizelgeleri/kategori/7"


def rebuild(folder=BASE):
    grades = []
    for g in range(1, 13):
        lessons = []
        for file in sorted((folder / f"s{g:02}").glob("*.json")):
            lesson = read(file)
            validate("ders", lesson)
            if (
                lesson["sinif"] != g
                or lesson["ders_id"] != file.stem
                or not lesson["uniteler"]
            ):
                raise ValueError(f"Ders dosyası ve içerik uyuşmuyor: {file}")
            row = {k: lesson[k] for k in ("ders_id", "ders_adi", "durum")}
            lessons.append(
                dict(
                    row,
                    dosya=file.relative_to(folder).as_posix(),
                    zorunlu=lesson.get("zorunlu", True),
                )
            )
        grades.append(
            dict(
                sinif=g,
                kademe="ilkokul" if g < 5 else "ortaokul" if g < 9 else "lise",
                dersler=lessons,
            )
        )
    catalog = dict(
        schema_version="1.0.0",
        kaynak=SOURCE,
        programlar="https://tymm.meb.gov.tr/ogretim-programlari",
        siniflar=grades,
    )
    validate("katalog", catalog)
    write(folder / "katalog.json", catalog)


if __name__ == "__main__":
    rebuild()
