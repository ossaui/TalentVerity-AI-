"""Hybrid Retrieval Engine combining Sparse (BM25) and Dense retrieval using Reciprocal Rank Fusion."""

from __future__ import annotations

from typing import Sequence

from talentverity_core.models import DocumentChunk, MatchingMethod
from talentverity_core.retrieval.bm25_retriever import BM25Retriever
from talentverity_core.retrieval.dense_retriever import DenseRetriever


class HybridRetriever:
    """
    Hybrid RAG Retriever implementing Reciprocal Rank Fusion (RRF) over
    sparse BM25 and dense semantic embeddings.
    """

    def __init__(
        self,
        chunks: Sequence[DocumentChunk] | None = None,
        rrf_k: int = 60,
        use_sentence_transformers: bool = False,
    ) -> None:
        self.rrf_k = rrf_k
        self.bm25 = BM25Retriever()
        self.dense = DenseRetriever(use_sentence_transformers=use_sentence_transformers)
        self.chunks: list[DocumentChunk] = []
        if chunks:
            self.index_chunks(chunks)

    def index_chunks(self, chunks: Sequence[DocumentChunk]) -> None:
        """Index chunks into both sparse and dense retrieval systems."""
        self.chunks = list(chunks)
        self.bm25.index_chunks(self.chunks)
        self.dense.index_chunks(self.chunks)

    def search(
        self,
        query: str,
        top_k: int = 10,
        workspace_id: str | None = None,
        document_id: str | None = None,
        section_name: str | None = None,
        retrieve_depth: int = 30,
    ) -> list[tuple[DocumentChunk, float, MatchingMethod]]:
        """
        Execute hybrid search using Reciprocal Rank Fusion (RRF).

        Formula:
            RRF(d) = sum( 1 / (k + rank_i(d)) ) for each ranking system i.

        Returns:
            list of (chunk, normalized_score, method)
        """
        if not self.chunks or not query.strip():
            return []

        sparse_hits = self.bm25.search(
            query=query,
            top_k=retrieve_depth,
            workspace_id=workspace_id,
            document_id=document_id,
            section_name=section_name,
        )
        dense_hits = self.dense.search(
            query=query,
            top_k=retrieve_depth,
            workspace_id=workspace_id,
            document_id=document_id,
            section_name=section_name,
        )

        # Map chunk_id to DocumentChunk
        chunk_map: dict[str, DocumentChunk] = {}
        rrf_scores: dict[str, float] = {}

        # 1. Accumulate sparse ranks
        for rank, (chunk, _) in enumerate(sparse_hits, start=1):
            cid = chunk.chunk_id
            chunk_map[cid] = chunk
            rrf_scores[cid] = rrf_scores.get(cid, 0.0) + (1.0 / (self.rrf_k + rank))

        # 2. Accumulate dense ranks
        for rank, (chunk, _) in enumerate(dense_hits, start=1):
            cid = chunk.chunk_id
            chunk_map[cid] = chunk
            rrf_scores[cid] = rrf_scores.get(cid, 0.0) + (1.0 / (self.rrf_k + rank))

        if not rrf_scores:
            return []

        # Sort by accumulated RRF score descending
        sorted_cids = sorted(rrf_scores.items(), key=lambda x: x[1], reverse=True)

        # Theoretical max single-system RRF score is 1 / (k + 1)
        # For 2 systems, max is 2 / (k + 1)
        max_possible_rrf = 2.0 / (self.rrf_k + 1)

        fused_results: list[tuple[DocumentChunk, float, MatchingMethod]] = []
        for cid, raw_score in sorted_cids[:top_k]:
            normalized_score = min(round((raw_score / max_possible_rrf) * 100.0, 2), 100.0)
            fused_results.append((chunk_map[cid], normalized_score, MatchingMethod.HYBRID_RRF))

        return fused_results
