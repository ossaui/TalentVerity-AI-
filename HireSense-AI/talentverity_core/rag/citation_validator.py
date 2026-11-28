"""Deterministic citation and factual grounding verification."""

from __future__ import annotations

from typing import Sequence
from pydantic import BaseModel, Field

from talentverity_core.models import Citation, DocumentChunk


class CitationVerificationResult(BaseModel):
    is_valid: bool
    verified_citations: list[Citation] = Field(default_factory=list)
    invalid_citations: list[str] = Field(default_factory=list)
    unsupported_claims: list[str] = Field(default_factory=list)
    faithfulness_score: float = 100.0
    verification_notes: list[str] = Field(default_factory=list)


class CitationValidator:
    """
    Validates that:
    1. Every cited chunk_id exists in authorized documents.
    2. Quoted excerpts exist as true substrings or close matches in source chunks.
    3. Flags unsupported claims and invalid citations deterministically.
    """

    def __init__(self, authorized_chunks: Sequence[DocumentChunk]) -> None:
        self.chunk_map: dict[str, DocumentChunk] = {c.chunk_id: c for c in authorized_chunks}

    def verify_citations(self, citations: Sequence[Citation]) -> CitationVerificationResult:
        verified: list[Citation] = []
        invalid: list[str] = []
        unsupported: list[str] = []
        notes: list[str] = []

        if not citations:
            return CitationVerificationResult(
                is_valid=True,
                verified_citations=[],
                invalid_citations=[],
                unsupported_claims=[],
                faithfulness_score=100.0,
                verification_notes=["No citations to verify."],
            )

        for cite in citations:
            # 1. Check if chunk_id is in authorized documents
            chunk = self.chunk_map.get(cite.chunk_id)
            if not chunk:
                invalid.append(cite.citation_id)
                notes.append(f"Citation '{cite.citation_id}' references unknown chunk '{cite.chunk_id}'.")
                continue

            # 2. Check if excerpt appears in chunk text
            clean_excerpt = " ".join(cite.excerpt.lower().split()[:10])
            clean_chunk = " ".join(chunk.text.lower().split())

            if clean_excerpt and clean_excerpt in clean_chunk:
                verified.append(cite)
            else:
                unsupported.append(cite.citation_id)
                notes.append(
                    f"Citation '{cite.citation_id}' excerpt could not be verified in chunk '{cite.chunk_id}'."
                )

        total = len(citations)
        valid_count = len(verified)
        faithfulness = round((valid_count / total) * 100.0, 2) if total > 0 else 100.0
        is_all_valid = (len(invalid) == 0 and len(unsupported) == 0)

        return CitationVerificationResult(
            is_valid=is_all_valid,
            verified_citations=verified,
            invalid_citations=invalid,
            unsupported_claims=unsupported,
            faithfulness_score=faithfulness,
            verification_notes=notes,
        )
