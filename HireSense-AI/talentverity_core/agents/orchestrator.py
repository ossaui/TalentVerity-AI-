"""Agentic Workflow Orchestrator implementing bounded, citation-verified execution loops."""

from __future__ import annotations

from typing import Any, Sequence
from pydantic import BaseModel, Field

from talentverity_core.agents.intent_router import DecomposedQuery, IntentRouter, UserIntent
from talentverity_core.evidence.analyzer import EvidenceAnalyzer
from talentverity_core.models import (
    Citation,
    DocumentChunk,
    EvidenceStatus,
    JobProfile,
    MatchingMethod,
    RequirementEvidence,
    ResumeProfile,
)
from talentverity_core.rag.citation_validator import CitationValidator
from talentverity_core.rag.context_builder import ContextBuilder
from talentverity_core.retrieval.hybrid_fusion import HybridRetriever


class AgentExecutionState(BaseModel):
    request_id: str
    workspace_id: str = "default"
    query: str
    decomposed_plan: DecomposedQuery
    retrieved_chunks: list[DocumentChunk] = Field(default_factory=list)
    citations: list[Citation] = Field(default_factory=list)
    requirement_evidence: list[RequirementEvidence] = Field(default_factory=list)
    final_response: str = ""
    is_verified: bool = True
    retry_count: int = 0
    max_retries: int = 2
    execution_stages: list[str] = Field(default_factory=list)
    limitations: list[str] = Field(default_factory=list)


class AgentOrchestrator:
    """
    Controlled, bounded agentic orchestrator that executes a predictable pipeline:
    Understand -> Validate -> Plan -> Retrieve -> Verify -> Generate.
    """

    def __init__(
        self,
        hybrid_retriever: HybridRetriever,
        max_retries: int = 2,
    ) -> None:
        self.retriever = hybrid_retriever
        self.router = IntentRouter()
        self.analyzer = EvidenceAnalyzer(hybrid_retriever)
        self.max_retries = max_retries

    def execute_workflow(
        self,
        query: str,
        request_id: str = "req_1",
        workspace_id: str = "default",
        document_id: str | None = None,
        job_profile: JobProfile | None = None,
        resume_profile: ResumeProfile | None = None,
    ) -> AgentExecutionState:
        stages: list[str] = []
        limitations: list[str] = []

        # Stage 1: Understand intent
        stages.append("Classifying user intent and parsing requirements")
        plan = self.router.route_intent(
            query=query,
            has_resumes=resume_profile is not None,
            has_jobs=job_profile is not None,
        )

        state = AgentExecutionState(
            request_id=request_id,
            workspace_id=workspace_id,
            query=query,
            decomposed_plan=plan,
            max_retries=self.max_retries,
            execution_stages=stages,
        )

        # Stage 2: Execute retrieval for decomposed sub-queries
        stages.append("Retrieving evidence using Hybrid RRF (BM25 + Semantic)")
        all_hits: list[tuple[DocumentChunk, float, MatchingMethod]] = []
        target_queries = plan.sub_queries if plan.sub_queries else [query]

        for sq in target_queries:
            hits = self.retriever.search(
                query=sq,
                top_k=4,
                workspace_id=workspace_id,
                document_id=document_id,
            )
            all_hits.extend(hits)

        # Deduplicate hits by chunk_id
        seen_cids: set[str] = set()
        deduped_hits: list[tuple[DocumentChunk, float]] = []
        for chunk, score, _ in all_hits:
            if chunk.chunk_id not in seen_cids:
                seen_cids.add(chunk.chunk_id)
                deduped_hits.append((chunk, score))

        # Sort descending by score
        deduped_hits.sort(key=lambda x: x[1], reverse=True)
        retrieved_chunks = [c for c, _ in deduped_hits]
        state.retrieved_chunks = retrieved_chunks

        # Stage 3: Corrective retrieval if sparse
        if len(retrieved_chunks) == 0 and state.retry_count < state.max_retries:
            stages.append("Initial retrieval returned 0 results; applying corrective query reformulation")
            state.retry_count += 1
            # Broaden query by taking alphanumeric words
            simplified = " ".join([w for w in query.split() if len(w) > 3])
            hits = self.retriever.search(query=simplified, top_k=5, workspace_id=workspace_id)
            for chunk, score, _ in hits:
                if chunk.chunk_id not in seen_cids:
                    seen_cids.add(chunk.chunk_id)
                    deduped_hits.append((chunk, score))
            state.retrieved_chunks = [c for c, _ in deduped_hits]

        # Stage 4: Analyze requirement evidence
        if plan.intent in (UserIntent.RESUME_AUDIT, UserIntent.RECRUITMENT_MATRIX) and job_profile and resume_profile:
            stages.append("Evaluating requirement-to-evidence matrix")
            evidence_matrix = self.analyzer.analyze_resume_against_job(
                resume=resume_profile,
                job=job_profile,
                document_id=document_id or "doc_1",
                workspace_id=workspace_id,
            )
            state.requirement_evidence = evidence_matrix

        # Stage 5: Context Assembly & Citation Verification
        stages.append("Assembling grounded context and validating citations")
        builder = ContextBuilder(max_context_chars=3500)
        context_str, citations = builder.build_context(query, deduped_hits)
        state.citations = citations

        validator = CitationValidator(state.retrieved_chunks)
        val_result = validator.verify_citations(citations)
        state.is_verified = val_result.is_valid

        if not val_result.is_valid:
            limitations.append(
                f"Flagged {len(val_result.invalid_citations)} unverified citation(s) and {len(val_result.unsupported_claims)} unsupported claim(s)."
            )

        # Stage 6: Build grounded response
        stages.append("Preparing final evidence-grounded response")
        response_lines: list[str] = []

        if not state.retrieved_chunks:
            response_lines.append(
                "**No supporting document evidence found.**\n"
                "The authorized knowledge base does not contain verified records answering your request. "
                "Per system policy, no speculative claims or fabricated credentials are generated."
            )
            state.limitations.append("Abstained from generating ungrounded claims due to zero matching evidence.")
        else:
            response_lines.append(f"### Evidence-Grounded Analysis for: '{query}'\n")

            if state.requirement_evidence:
                response_lines.append("#### Requirement Verification Matrix:")
                for item in state.requirement_evidence:
                    status_badge = {
                        EvidenceStatus.EXPLICITLY_DOCUMENTED: "Verified [Documented]",
                        EvidenceStatus.RELATED_EVIDENCE: "Related [Indirect Evidence]",
                        EvidenceStatus.PARTIALLY_DOCUMENTED: "Partial [Limited Evidence]",
                        EvidenceStatus.NOT_FOUND: "Not Found [Undocumented]",
                    }.get(item.status, str(item.status.value))

                    response_lines.append(f"- **{item.requirement}** ({item.importance.upper()}): {status_badge}")
                    if item.supporting_excerpts:
                        response_lines.append(f"  *Excerpt*: \"{item.supporting_excerpts[0]}\"")
                    response_lines.append(f"  *{item.evaluator_notes}*")

                response_lines.append("")

            response_lines.append("#### Retrieved Source Citations:")
            for cite in state.citations[:4]:
                response_lines.append(
                    f"- **[{cite.citation_id}]** *{cite.section_name}* (Doc: `{cite.filename}`, Page: {cite.page_number}, Confidence: {cite.confidence*100:.0f}%)\n"
                    f"  > \"{cite.excerpt}\""
                )

        state.final_response = "\n".join(response_lines)
        state.execution_stages = stages
        state.limitations.extend(limitations)
        return state
