"""Context construction with token budgeting, source tracking, and structured citations."""

from __future__ import annotations

from typing import Sequence
from talentverity_core.models import Citation, DocumentChunk


class ContextBuilder:
    """
    Assembles grounded context strings for LLM generation with strict token budgeting,
    source deduplication, and structured citation references.
    """

    def __init__(self, max_context_chars: int = 4000) -> None:
        self.max_context_chars = max_context_chars

    def build_context(
        self,
        query: str,
        ranked_chunks: Sequence[tuple[DocumentChunk, float]],
    ) -> tuple[str, list[Citation]]:
        """
        Builds a numbered evidence block and returns generated Citation objects.
        """
        if not ranked_chunks:
            return "No relevant source evidence found.", []

        evidence_blocks: list[str] = []
        citations: list[Citation] = []
        current_length = 0

        for idx, (chunk, score) in enumerate(ranked_chunks, start=1):
            excerpt = chunk.text.strip()
            # If single chunk is too long, trim cleanly
            if len(excerpt) > 1000:
                excerpt = excerpt[:997] + "..."

            block_text = (
                f"[Source #{idx}] (Doc ID: {chunk.document_id}, Section: {chunk.section_name}, "
                f"Page: {chunk.page_number}, Relevance: {score:.1f}%)\n"
                f"{excerpt}\n"
            )

            if current_length + len(block_text) > self.max_context_chars and evidence_blocks:
                break

            evidence_blocks.append(block_text)
            current_length += len(block_text)

            citations.append(
                Citation(
                    citation_id=f"cite_{idx}_{chunk.chunk_id}",
                    document_id=chunk.document_id,
                    chunk_id=chunk.chunk_id,
                    filename=chunk.metadata.get("filename", chunk.document_id),
                    section_name=chunk.section_name,
                    excerpt=excerpt[:250],
                    start_offset=chunk.start_offset,
                    end_offset=chunk.end_offset,
                    page_number=chunk.page_number,
                    confidence=score / 100.0,
                )
            )

        full_context = "\n---\n".join(evidence_blocks)
        return full_context, citations
