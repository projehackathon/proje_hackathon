"""Konu çizgesi (S4, S8): data/basinc_cizge.json yükler, önkoşul/ardıl sorguları sunar."""
from __future__ import annotations

import json
from functools import cached_property
from pathlib import Path


class ConceptGraph:
    def __init__(self, data: dict):
        self.data = data
        self.nodes: dict[str, dict] = {n["id"]: n for n in data["nodes"]}
        self.edges: list[dict] = data["edges"]
        for e in self.edges:
            if e["from"] not in self.nodes or e["to"] not in self.nodes:
                raise ValueError(f"Kenar bilinmeyen düğüme bağlı: {e}")
        self._assert_acyclic()

    @classmethod
    def load(cls, path: Path) -> "ConceptGraph":
        return cls(json.loads(path.read_text(encoding="utf-8")))

    @cached_property
    def _prereq(self) -> dict[str, list[tuple[str, float]]]:
        out: dict[str, list[tuple[str, float]]] = {n: [] for n in self.nodes}
        for e in self.edges:
            out[e["to"]].append((e["from"], e["weight"]))
        return out

    def prerequisites(self, node_id: str) -> list[tuple[str, float]]:
        return self._prereq[node_id]

    def successors(self, node_id: str) -> list[str]:
        return [e["to"] for e in self.edges if e["from"] == node_id]

    def _assert_acyclic(self) -> None:
        state: dict[str, int] = {}  # 1 = ziyarette, 2 = bitti

        def visit(u: str) -> None:
            state[u] = 1
            for v in self.successors(u):
                if state.get(v) == 1:
                    raise ValueError(f"Çizgede döngü var: {u} -> {v}")
                if v not in state:
                    visit(v)
            state[u] = 2

        for n in self.nodes:
            if n not in state:
                visit(n)
