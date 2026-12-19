"""Müfredat yükleyici: data/mufredat/katalog.json + sNN/<ders>.json → tek küresel çizge.

- Ünite içi önkoşullar (`onkosullar`) bilinmeyen konuya giderse bu bir VERİ HATASIDIR → ValueError.
- Dış önkoşullar (`dis_onkosullar`) başka bir dersten gelir; o ders henüz aktarılmamışsa kenar
  atlanır ve loglanır (Kişi 2 dersleri adım adım ekler, sistem ara durumda da açılmalı).
"""
from __future__ import annotations

import json
import logging
from dataclasses import dataclass
from pathlib import Path

from .engine.graph import ConceptGraph

log = logging.getLogger("mindgraph.curriculum")


@dataclass(frozen=True)
class NodeInfo:
    node: dict
    ders: dict
    unite: dict


class Curriculum:
    def __init__(self, mufredat_dir: Path):
        self.dir = mufredat_dir
        self.katalog: dict = json.loads((mufredat_dir / "katalog.json").read_text(encoding="utf-8"))
        self.dersler: dict[tuple[int, str], dict] = {}
        self.info: dict[str, NodeInfo] = {}
        self.skipped_edges: list[dict] = []

        for s in self.katalog["siniflar"]:
            for d in s["dersler"]:
                ders = json.loads((mufredat_dir / d["dosya"]).read_text(encoding="utf-8"))
                self.dersler[(ders["sinif"], ders["ders_id"])] = ders
                for u in ders["uniteler"]:
                    for k in u["konular"]:
                        if k["id"] in self.info:
                            raise ValueError(f"Tekrarlanan konu kimliği: {k['id']}")
                        self.info[k["id"]] = NodeInfo(k, ders, u)

        edges: list[dict] = []
        for ders in self.dersler.values():
            for u in ders["uniteler"]:
                for e in u["onkosullar"]:
                    if e["from"] not in self.info or e["to"] not in self.info:
                        raise ValueError(f"{ders['sinif']}/{ders['ders_id']}: ünite içi kenar bilinmeyen konuya: {e}")
                    edges.append(e)
            for e in ders.get("dis_onkosullar", []):
                if e["from"] in self.info and e["to"] in self.info:
                    edges.append(e)
                else:
                    self.skipped_edges.append(e)
                    log.info("Dış önkoşul atlandı (ders henüz yok): %s -> %s", e["from"], e["to"])

        self.graph = ConceptGraph({nid: i.node for nid, i in self.info.items()}, edges)

    # ----------------------------------------------------------------- sorgular
    def ders(self, sinif: int, ders_id: str) -> dict | None:
        return self.dersler.get((sinif, ders_id))

    def first_node(self, sinif: int, ders_id: str) -> str | None:
        ders = self.ders(sinif, ders_id)
        if not ders:
            return None
        for u in sorted(ders["uniteler"], key=lambda u: u["sira"]):
            if u["konular"]:
                return u["konular"][0]["id"]
        return None

    def catalog_summary(self) -> dict:
        out = []
        for s in self.katalog["siniflar"]:
            rows = []
            for d in s["dersler"]:
                ders = self.dersler[(s["sinif"], d["ders_id"])]
                rows.append({
                    "ders_id": d["ders_id"], "ders_adi": d["ders_adi"], "durum": d["durum"],
                    "zorunlu": d.get("zorunlu", True),
                    "unite_sayisi": len(ders["uniteler"]),
                    "konu_sayisi": sum(len(u["konular"]) for u in ders["uniteler"]),
                })
            out.append({"sinif": s["sinif"], "kademe": s.get("kademe"), "dersler": rows})
        return {"siniflar": out}
