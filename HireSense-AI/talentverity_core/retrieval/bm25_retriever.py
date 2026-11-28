"""Sparse lexical retrieval using BM25 with technical identifier preservation."""

from __future__ import annotations

import math
import re
from collections import Counter
from typing import Sequence

try:
    from rank_bm25 import BM25Okapi
except ImportError:
    class BM25Okapi:  # type: ignore[no-redef]
        """Lightweight pure-Python Okapi BM25 fallback when rank_bm25 is not installed."""

        def __init__(self, corpus: list[list[str]], k1: float = 1.5, b: float = 0.75) -> None:
            self.corpus_size = len(corpus)
            self.avgdl = sum(len(doc) for doc in corpus) / self.corpus_size if self.corpus_size > 0 else 0.0
            self.corpus = corpus
            self.k1 = k1
            self.b = b
            self.doc_freqs: list[Counter[str]] = []
            self.idf: dict[str, float] = {}
            self.doc_len = [len(doc) for doc in corpus]
            nd: dict[str, int] = {}
            for doc in corpus:
                frequencies = Counter(doc)
                self.doc_freqs.append(frequencies)
                for word in frequencies.keys():
                    nd[word] = nd.get(word, 0) + 1
            for word, freq in nd.items():
                self.idf[word] = math.log((self.corpus_size - freq + 0.5) / (freq + 0.5) + 1.0)

        def get_scores(self, query: list[str]) -> list[float]:
            scores = [0.0] * self.corpus_size
            for q in query:
                q_idf = self.idf.get(q, 0.0)
                for i, doc_freq in enumerate(self.doc_freqs):
                    freq = doc_freq.get(q, 0)
                    if freq > 0:
                        numerator = freq * (self.k1 + 1.0)
                        denominator = freq + self.k1 * (1.0 - self.b + self.b * (self.doc_len[i] / (self.avgdl or 1.0)))
                        scores[i] += q_idf * (numerator / denominator)
            return scores

from talentverity_core.models import DocumentChunk


def tokenize_for_bm25(text: str) -> list[str]:
    """
    Tokenize text into lowercase terms while strictly preserving technical identifiers
    such as C++, C#, .NET, CI/CD, Scikit-learn, PyTorch, SQL, AWS.
    """
    if not text:
        return []

    # Preserve special technical tokens first
    special_tokens = {
        "c++": "cplusplus",
        "c#": "csharp",
        ".net": "dotnet",
        "ci/cd": "cicd",
        "scikit-learn": "scikitlearn",
        "node.js": "nodejs",
        "vue.js": "vuejs",
        "react.js": "reactjs",
    }
    lowered = text.lower()
    for spec, rep in special_tokens.items():
        lowered = lowered.replace(spec, f" {rep} ")

    # Tokenize words, digits, and underscores
    raw_tokens = re.findall(r"\b[a-zA-Z0-9_-]{2,}\b", lowered)
    return raw_tokens


class BM25Retriever:
    """
    In-memory BM25 lexical retriever for indexed DocumentChunk objects.
    """

    def __init__(self, chunks: Sequence[DocumentChunk] | None = None) -> None:
        self.chunks: list[DocumentChunk] = []
        self.corpus_tokens: list[list[str]] = []
        self._bm25: BM25Okapi | None = None
        if chunks:
            self.index_chunks(chunks)

    def index_chunks(self, chunks: Sequence[DocumentChunk]) -> None:
        """Index a collection of chunks into the BM25 model."""
        self.chunks = list(chunks)
        self.corpus_tokens = [tokenize_for_bm25(c.text) for c in self.chunks]
        if self.corpus_tokens:
            self._bm25 = BM25Okapi(self.corpus_tokens)
        else:
            self._bm25 = None

    def search(
        self,
        query: str,
        top_k: int = 10,
        workspace_id: str | None = None,
        document_id: str | None = None,
        section_name: str | None = None,
    ) -> list[tuple[DocumentChunk, float]]:
        """
        Search indexed chunks by BM25 relevance with metadata filtering.
        """
        if not self._bm25 or not self.chunks or not query.strip():
            return []

        query_tokens = tokenize_for_bm25(query)
        if not query_tokens:
            return []

        scores = self._bm25.get_scores(query_tokens)

        results: list[tuple[DocumentChunk, float]] = []
        for chunk, score in zip(self.chunks, scores):
            if score <= 0.0:
                continue
            if workspace_id and chunk.workspace_id != workspace_id:
                continue
            if document_id and chunk.document_id != document_id:
                continue
            if section_name and chunk.section_name.lower() != section_name.lower():
                continue
            results.append((chunk, float(score)))

        results.sort(key=lambda x: x[1], reverse=True)
        return results[:top_k]
