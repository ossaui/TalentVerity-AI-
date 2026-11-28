"""Dense semantic vector retrieval using CPU-friendly embeddings or TF-IDF vectors."""

from __future__ import annotations

from typing import Sequence
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

from talentverity_core.models import DocumentChunk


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
        self._tfidf: TfidfVectorizer | None = None
        self._matrix = None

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
        """Index chunks into dense matrix."""
        self.chunks = list(chunks)
        if not self.chunks:
            self._matrix = None
            return

        texts = [c.text for c in self.chunks]

        if self._st_model is not None:
            self._matrix = self._st_model.encode(texts, normalize_embeddings=True)
        else:
            self._tfidf = TfidfVectorizer(
                stop_words="english",
                ngram_range=(1, 2),
                sublinear_tf=True,
            )
            self._matrix = self._tfidf.fit_transform(texts)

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

        if self._st_model is not None:
            q_emb = self._st_model.encode([query], normalize_embeddings=True)
            similarities = np.dot(self._matrix, q_emb.T).flatten()
        else:
            assert self._tfidf is not None
            q_vec = self._tfidf.transform([query])
            sim_matrix = cosine_similarity(self._matrix, q_vec)
            similarities = sim_matrix.flatten()

        results: list[tuple[DocumentChunk, float]] = []
        for chunk, sim in zip(self.chunks, similarities):
            sim_float = float(sim)
            if sim_float <= 0.001:
                continue
            if workspace_id and chunk.workspace_id != workspace_id:
                continue
            if document_id and chunk.document_id != document_id:
                continue
            if section_name and chunk.section_name.lower() != section_name.lower():
                continue
            results.append((chunk, sim_float))

        results.sort(key=lambda x: x[1], reverse=True)
        return results[:top_k]
