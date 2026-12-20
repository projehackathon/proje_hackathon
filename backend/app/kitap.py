"""MEB ders kitabı metni (SQLite + FTS5). Üretilen sorular bu metne dayandırılır ve kaynağı sayfa numarasıyla yazılır.

Veritabanı: data/kitabim.db (git'e girmez). Kitap PDF'leri data/kitaplar/ altında durur (git'e girmez).
"""

from __future__ import annotations

import re
import sqlite3
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DB_PATH = ROOT / "data" / "kitabim.db"
_FOLD = str.maketrans("ığüşöçâîû", "igusocaiu")


def fold(text: str) -> str:
    """Türkçe küçük harf + ASCII katlama: 'Işık' ile 'ışık' ve 'isik' aynı aranır."""
    return text.replace("İ", "i").replace("I", "ı").lower().translate(_FOLD)


def connect(path: Path | None = None) -> sqlite3.Connection:
    p = path or DB_PATH
    p.parent.mkdir(parents=True, exist_ok=True)
    con = sqlite3.connect(p)
    con.executescript(
        """
        CREATE TABLE IF NOT EXISTS kitap_sayfa (
            id INTEGER PRIMARY KEY,
            sinif INTEGER NOT NULL, ders_id TEXT NOT NULL, kitap TEXT NOT NULL,
            sayfa INTEGER NOT NULL, metin TEXT NOT NULL,
            UNIQUE (sinif, ders_id, kitap, sayfa)
        );
        CREATE VIRTUAL TABLE IF NOT EXISTS kitap_fts USING fts5(katlanmis, content='', tokenize='unicode61');
        """
    )
    return con


def ingest_pdf(pdf: Path, sinif: int, ders_id: str, kitap: str | None = None, db: Path | None = None) -> int:
    """PDF sayfalarını okuyup veritabanına yazar. Eklenen sayfa sayısını döner (aynı kitap yeniden içe aktarılırsa güncellenir)."""
    import pymupdf

    kitap = kitap or pdf.stem
    con = connect(db)
    n = 0
    with pymupdf.open(pdf) as doc:
        for i, page in enumerate(doc, 1):
            text = " ".join(page.get_text().split())
            if len(text) < 40:  # boş / yalnızca görsel sayfa
                continue
            row = con.execute(
                "SELECT id FROM kitap_sayfa WHERE sinif=? AND ders_id=? AND kitap=? AND sayfa=?", (sinif, ders_id, kitap, i)
            ).fetchone()
            if row:
                con.execute("UPDATE kitap_sayfa SET metin=? WHERE id=?", (text, row[0]))
                rid = row[0]
            else:
                rid = con.execute(
                    "INSERT INTO kitap_sayfa (sinif, ders_id, kitap, sayfa, metin) VALUES (?,?,?,?,?)",
                    (sinif, ders_id, kitap, i, text),
                ).lastrowid
            con.execute("INSERT OR REPLACE INTO kitap_fts (rowid, katlanmis) VALUES (?, ?)", (rid, fold(text)))
            n += 1
    con.commit()
    con.close()
    return n


def _terms(query: str) -> list[str]:
    words = re.findall(r"[a-z0-9]{4,}", fold(query))
    stems = {w[:6] for w in words}  # kaba kök: ek farklarını tolere et
    return sorted(stems)


def search(sinif: int, ders_id: str, query: str, k: int = 3, db: Path | None = None) -> list[dict]:
    """Konu adı/kazanım metnine en yakın k kitap sayfası: [{kitap, sayfa, metin}]. Kitap yoksa boş liste."""
    if not (db or DB_PATH).exists():
        return []
    terms = _terms(query)
    if not terms:
        return []
    con = connect(db)
    try:
        match = " OR ".join(f'"{t}"*' for t in terms)
        rows = con.execute(
            """SELECT s.kitap, s.sayfa, s.metin FROM kitap_fts f JOIN kitap_sayfa s ON s.id = f.rowid
               WHERE kitap_fts MATCH ? AND s.sinif=? AND s.ders_id=? ORDER BY bm25(kitap_fts) LIMIT ?""",
            (match, sinif, ders_id, k),
        ).fetchall()
    finally:
        con.close()
    return [{"kitap": r[0], "sayfa": r[1], "metin": r[2]} for r in rows]
