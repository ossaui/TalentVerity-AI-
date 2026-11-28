"""Reranker module using lightweight Cross-Encoder or heuristic scoring."""

from __future__ import annotations

from typing import Sequence
from talentverity_core.models import DocumentChunk


class CrossEncoderReranker:
    """
    Lightweight Cross-Encoder reranker.
    Defaults to candidate model: cross-encoder/ms-marco-MiniLM-L-6-v2.
    Gracefully falls back to original ranking when model is disabled or unavailable.
    """

    def __init__(
        self,
        enabled: bool = False,
        model_name: str = "cross-encoder/ms-marco-MiniLM-L-6-v2",
    ) -> None:
        self.enabled = enabled
        self.model_name = model_name
        self._model = None
        if enabled:
            self._load_model()

    def _load_model(self) -> None:
        try:
            from sentence_transformers import CrossEncoder

            self._model = CrossEncoder(self.model_name)
        except Exception:
            self._model = None

    def rerank(
        self,
        query: str,
        candidates: Sequence[tuple[DocumentChunk, float]],
        top_k: int = 5,
    ) -> list[tuple[DocumentChunk, float]]:
        """
        Rerank retrieved candidates based on cross-encoder query-document score.
        If reranker is disabled or model is unavailable, returns top_k candidates as-is.
        """
        if not candidates:
            return []

        if not self.enabled or self._model is None:
            return list(candidates[:top_k])

        pairs = [[query, chunk.text] for chunk, _ in candidates]
        try:
            scores = self._model.predict(pairs)
            scored = list(zip([c[0] for c in candidates], [float(s) for s in scores]))
            scored.sort(key=lambda x: x[1], reverse=True)
            return scored[:top_k]
        except Exception:
            return list(candidates[:top_k])
