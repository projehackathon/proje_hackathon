"""Konu çizgesi (S4, S8). Tüm sınıf ve derslerin konuları tek bir küresel çizgede.

Düğüm alanları (contracts/curriculum.schema.json → konu): id, ad, zorluk, icerik_turleri, kazanim_kodlari, lab_id.
5.000+ düğüm / 7.000+ kenar için komşuluk listeleri önceden hesaplanır; döngü kontrolü iteratiftir (Kahn).
"""
from __future__ import annotations

from collections import deque


class ConceptGraph:
    def __init__(self, nodes: dict[str, dict], edges: list[dict]):
        self.nodes = nodes
        self.edges = edges
        self._succ: dict[str, list[str]] = {n: [] for n in nodes}
        self._prereq: dict[str, list[tuple[str, float]]] = {n: [] for n in nodes}
        for e in edges:
            a, b = e["from"], e["to"]
            if a not in nodes or b not in nodes:
                raise ValueError(f"Kenar bilinmeyen düğüme bağlı: {e}")
            self._succ[a].append(b)
            self._prereq[b].append((a, float(e["weight"])))
        self._assert_acyclic()

    @classmethod
    def load(cls, path) -> "ConceptGraph":  # GEÇİCİ: eski basinc_cizge.json biçimi; görev 3'te silinecek
        import json
        data = json.loads(path.read_text(encoding="utf-8"))
        g = cls({n["id"]: n for n in data["nodes"]}, data["edges"])
        g.data = data
        return g

    def prerequisites(self, node_id: str) -> list[tuple[str, float]]:
        return self._prereq[node_id]

    def successors(self, node_id: str) -> list[str]:
        return self._succ[node_id]

    def _assert_acyclic(self) -> None:
        indeg = {n: len(p) for n, p in self._prereq.items()}
        queue = deque(n for n, d in indeg.items() if d == 0)
        seen = 0
        while queue:
            u = queue.popleft()
            seen += 1
            for v in self._succ[u]:
                indeg[v] -= 1
                if indeg[v] == 0:
                    queue.append(v)
        if seen != len(self.nodes):
            stuck = sorted(n for n, d in indeg.items() if d > 0)[:5]
            raise ValueError(f"Çizgede döngü var; ilgili düğümler: {stuck}")


def sinif_of(node_id: str) -> int:
    """'s08.fen.u03.k01' -> 8"""
    return int(node_id[1:3])
