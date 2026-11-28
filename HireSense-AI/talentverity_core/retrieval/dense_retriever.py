"""Dense semantic vector retrieval using CPU-friendly embeddings or TF-IDF vectors."""

from __future__ import annotations

import re
from typing import Sequence
from talentverity_core.models import DocumentChunk


def _simple_cosine_token_overlap(query_tokens: set[str], doc_tokens: set[str]) -> float:
    if not query_tokens or not doc_tokens:
        return 0.0
    common = query_tokens.intersection(doc_tokens)
    return len(common) / (len(query_tokens) ** 0.5 * len(doc_tokens) ** 0.5)


class DenseRetriever:
    """
    Dense semantic retriever supporting lightweight TF-IDF n-gram vectors or
    Sentence Transformers with cosine similarity.
    """

    def __init__(
        self,
        chunks: Sequence[DocumentChunk] | None = None,
        use_sentence_transformers: bool = False,
        model_name: str = "sentence-transformers/all-MiniLM-L6-v2",
    ) -> None:
        self.chunks: list[DocumentChunk] = []
        self.use_sentence_transformers = use_sentence_transformers
        self.model_name = model_name
        self._st_model = None
        self._tfidf = None
        self._matrix = None
        self._token_sets: list[set[str]] = []

        if use_sentence_transformers:
            self._load_transformer()

        if chunks:
            self.index_chunks(chunks)

    def _load_transformer(self) -> None:
        try:
            from sentence_transformers import SentenceTransformer

            self._st_model = SentenceTransformer(self.model_name)
        except Exception:
            self._st_model = None

    def index_chunks(self, chunks: Sequence[DocumentChunk]) -> None:
        """Index chunks into dense matrix with robust fallback."""
        self.chunks = list(chunks)
        if not self.chunks:
            self._matrix = None
            self._token_sets = []
            return

        texts = [c.text for c in self.chunks]
        self._token_sets = [set(re.findall(r"\b[a-zA-Z0-9_-]{2,}\b", t.lower())) for t in texts]

        if self._st_model is not None:
            try:
                self._matrix = self._st_model.encode(texts, normalize_embeddings=True)
                return
            except Exception:
                pass

        try:
            from sklearn.feature_extraction.text import TfidfVectorizer

            self._tfidf = TfidfVectorizer(
                stop_words="english",
                ngram_range=(1, 2),
                sublinear_tf=True,
            )
            self._matrix = self._tfidf.fit_transform(texts)
        except Exception:
            self._tfidf = None
            self._matrix = "token_fallback"

    def search(
        self,
        query: str,
        top_k: int = 10,
        workspace_id: str | None = None,
        document_id: str | None = None,
        section_name: str | None = None,
    ) -> list[tuple[DocumentChunk, float]]:
        """
        Search indexed chunks by dense cosine similarity.
        """
        if not self.chunks or self._matrix is None or not query.strip():
            return []

        similarities: list[float] = []

        if self._st_model is not None and not isinstance(self._matrix, str):
            try:
                import numpy as np
                q_emb = self._st_model.encode([query], normalize_embeddings=True)
                similarities = list(np.dot(self._matrix, q_emb.T).flatten())
            except Exception:
                pass

        if not similarities and self._tfidf is not None and not isinstance(self._matrix, str):
            try:
                from sklearn.metrics.pairwise import cosine_similarity
                q_vec = self._tfidf.transform([query])
                sim_matrix = cosine_similarity(self._matrix, q_vec)
                similarities = [float(s) for s in sim_matrix.flatten()]
            except Exception:
                pass

        if not similarities:
            q_tokens = set(re.findall(r"\b[a-zA-Z0-9_-]{2,}\b", query.lower()))
            similarities = [_simple_cosine_token_overlap(q_tokens, d_tokens) for d_tokens in self._token_sets]

        results: list[tuple[DocumentChunk, float]] = []
        for chunk, sim_float in zip(self.chunks, similarities):
            if sim_float <= 0.001:
                continue
            if workspace_id and chunk.workspace_id != workspace_id:
                continue
            if document_id and chunk.document_id != document_id:
                continue
            if section_name and chunk.section_name.lower() != section_name.lower():
                continue
            results.append((chunk, float(sim_float)))

        results.sort(key=lambda x: x[1], reverse=True)
        return results[:top_k]
