"""MEB ders kitabı PDF'ini veritabanına aktar (data/kitabim.db).

Örnek: python tools/kitap_aktar.py data/kitaplar/8_fen.pdf --sinif 8 --ders fen
"""

import argparse
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "backend"))
from app import kitap


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("pdf", type=Path)
    ap.add_argument("--sinif", type=int, required=True)
    ap.add_argument("--ders", required=True, help="ders_id, örn. fen, matematik")
    ap.add_argument("--kitap", help="kitap adı (varsayılan: dosya adı)")
    a = ap.parse_args()
    n = kitap.ingest_pdf(a.pdf, a.sinif, a.ders, a.kitap)
    print(f"{a.pdf.name}: {n} sayfa aktarıldı → {kitap.DB_PATH}")


if __name__ == "__main__":
    main()
