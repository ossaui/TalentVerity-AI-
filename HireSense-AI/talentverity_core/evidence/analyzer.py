"""Evidence analyzer mapping candidate resume evidence against job requirements."""

from __future__ import annotations

from talentverity_core.models import (
    Citation,
    DocumentChunk,
    EvidenceStatus,
    JobProfile,
    MatchingMethod,
    RequirementEvidence,
    ResumeProfile,
)
from talentverity_core.retrieval.hybrid_fusion import HybridRetriever


class EvidenceAnalyzer:
    """
    Evaluates individual job requirements against candidate document chunks using
    hybrid evidence retrieval, producing a transparent evidence status matrix.
    """

    def __init__(self, hybrid_retriever: HybridRetriever) -> None:
        self.retriever = hybrid_retriever

    def analyze_requirement(
        self,
        requirement: str,
        importance: str = "required",
        workspace_id: str | None = None,
        document_id: str | None = None,
    ) -> RequirementEvidence:
        """
        Retrieve evidence for a single requirement and classify its evidentiary status.
        """
        hits = self.retriever.search(
            query=requirement,
            top_k=3,
            workspace_id=workspace_id,
            document_id=document_id,
        )

        if not hits:
            return RequirementEvidence(
                requirement=requirement,
                importance=importance,
                status=EvidenceStatus.NOT_FOUND,
                citations=[],
                supporting_excerpts=[],
                matching_method=MatchingMethod.HYBRID_RRF,
                limitations=["No supporting evidence or mention found in the authorized document."],
                evaluator_notes=f"The candidate's resume does not explicitly document '{requirement}'.",
            )

        top_chunk, top_score, method = hits[0]
        citations: list[Citation] = []
        excerpts: list[str] = []

        for chunk, score, m in hits:
            excerpt = chunk.text.strip()[:200]
            excerpts.append(excerpt)
            citations.append(
                Citation(
                    citation_id=f"cite_{chunk.chunk_id}",
                    document_id=chunk.document_id,
                    chunk_id=chunk.chunk_id,
                    filename=chunk.metadata.get("filename", chunk.document_id),
                    section_name=chunk.section_name,
                    excerpt=excerpt,
                    start_offset=chunk.start_offset,
                    end_offset=chunk.end_offset,
                    page_number=chunk.page_number,
                    confidence=score / 100.0,
                )
            )

        # Classify status based on score and token presence
        req_lower = requirement.lower()
        chunk_lower = top_chunk.text.lower()

        if req_lower in chunk_lower or top_score >= 80.0:
            status = EvidenceStatus.EXPLICITLY_DOCUMENTED
            notes = f"Explicitly verified in section '{top_chunk.section_name}'."
        elif top_score >= 45.0:
            status = EvidenceStatus.RELATED_EVIDENCE
            notes = f"Related experience identified in section '{top_chunk.section_name}', but specific keyword '{requirement}' was not explicitly stated."
        else:
            status = EvidenceStatus.PARTIALLY_DOCUMENTED
            notes = f"Weak contextual alignment found in section '{top_chunk.section_name}'."

        return RequirementEvidence(
            requirement=requirement,
            importance=importance,
            status=status,
            citations=citations,
            supporting_excerpts=excerpts,
            matching_method=method,
            limitations=[],
            evaluator_notes=notes,
        )

    def analyze_resume_against_job(
        self,
        resume: ResumeProfile,
        job: JobProfile,
        document_id: str,
        workspace_id: str = "default",
    ) -> list[RequirementEvidence]:
        """
        Analyze all required and preferred requirements against the candidate's resume.
        """
        evidence_list: list[RequirementEvidence] = []

        # Analyze required skills
        for req in job.required_skills:
            ev = self.analyze_requirement(
                requirement=req,
                importance="required",
                workspace_id=workspace_id,
                document_id=document_id,
            )
            evidence_list.append(ev)

        # Analyze preferred skills
        for pref in job.preferred_skills:
            ev = self.analyze_requirement(
                requirement=pref,
                importance="preferred",
                workspace_id=workspace_id,
                document_id=document_id,
            )
            evidence_list.append(ev)

        # Analyze experience requirement if > 0
        if job.min_years_experience > 0:
            exp_query = f"{job.min_years_experience} years of experience"
            ev = self.analyze_requirement(
                requirement=exp_query,
                importance="required",
                workspace_id=workspace_id,
                document_id=document_id,
            )
            evidence_list.append(ev)

        return evidence_list
