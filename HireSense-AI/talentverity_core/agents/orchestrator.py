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

        # Stage 1: Classify intent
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

        # ---------------------------------------------------------------------
        # Non-Retrieval Intent 1: General Conversational Greeting
        # ---------------------------------------------------------------------
        if plan.intent == UserIntent.CONVERSATION:
            stages.append("Classified user intent as general conversation")
            stages.append("Synthesized conversational response without document retrieval")
            state.final_response = (
                "Hello! I am **TalentVerity AI**, an evidence-grounded talent intelligence assistant.\n\n"
                "I can assist you with:\n"
                "- **Resume Intelligence**: Auditing candidate qualifications against target job requirements.\n"
                "- **Evidence Citations**: Pinpointing exact document offsets for claimed skills and projects.\n"
                "- **Interview Preparation**: Generating targeted technical questions grounded in documented experience.\n\n"
                "How can I help you today? You can ask a question about your uploaded documents or explore system capabilities."
            )
            state.execution_stages = stages
            return state

        # ---------------------------------------------------------------------
        # Non-Retrieval Intent 2: System Capabilities
        # ---------------------------------------------------------------------
        if plan.intent == UserIntent.CAPABILITIES:
            stages.append("Classified user intent as application guidance")
            stages.append("Retrieved system architecture and feature specification")
            state.final_response = (
                "### TalentVerity AI — Implemented Capabilities\n\n"
                "TalentVerity AI is a production Agentic RAG platform engineered for deterministic talent verification:\n\n"
                "1. **Verifiable Source Grounding**: Every skill, requirement status, and interview question is cross-referenced with exact document offsets, page numbers, and SHA-256 hashes.\n"
                "2. **Hybrid RAG Retrieval**: Combines BM25 lexical precision (preserving technical acronyms like C++, AWS, SQL) with dense semantic vector search via Reciprocal Rank Fusion (RRF).\n"
                "3. **Three-Stage Requirement Matrix**: Analyzes qualifications across *Explicitly Documented*, *Related Evidence*, *Partially Documented*, and *Not Found* states.\n"
                "4. **Human-in-the-Loop Ethics**: Designed strictly for human decision support. Never autonomously rejects candidates or fabricates resume achievements.\n"
                "5. **Multi-Tenant Isolation**: Private workspaces ensure strict separation of candidate resumes, job profiles, and conversations."
            )
            state.execution_stages = stages
            return state

        # ---------------------------------------------------------------------
        # Non-Retrieval Intent 3: General Technical Concept Explanation
        # ---------------------------------------------------------------------
        if plan.intent == UserIntent.CONCEPT_EXPLANATION:
            stages.append("Classified user intent as general technical concept inquiry")
            stages.append("Generated technical reference knowledge without workspace retrieval")
            q_lower = query.lower()

            if "rag" in q_lower or "retrieval augmented" in q_lower:
                concept_body = (
                    "**Retrieval-Augmented Generation (RAG)** is an AI framework that augments language models by retrieving relevant factual documents from an external corpus before generating an answer. "
                    "This grounds model responses in authoritative source data, dramatically reducing hallucinations and enabling verifiable citations."
                )
            elif "rrf" in q_lower or "reciprocal rank" in q_lower:
                concept_body = (
                    "**Reciprocal Rank Fusion (RRF)** is an algorithm that combines ranked lists from multiple search algorithms (e.g. BM25 keyword search and dense semantic vector search). "
                    "The RRF score is calculated as `RRF_Score(d) = sum(1 / (k + rank_i(d)))`, where `k` (typically 60) prevents high-ranking outliers from dominating the fused ranking."
                )
            elif "bm25" in q_lower:
                concept_body = (
                    "**BM25 (Best Matching 25)** is a probabilistic ranking function used in information retrieval. "
                    "It scores document relevance based on term frequency (TF) and inverse document frequency (IDF) while normalizing for document length, making it ideal for technical tokens and exact skill matches."
                )
            elif "ats" in q_lower:
                concept_body = (
                    "An **Applicant Tracking System (ATS)** is software used by employers to collect, sort, and rank job applications. "
                    "TalentVerity AI enhances traditional ATS workflows by replacing black-box keyword matching with deterministic, evidence-backed qualification verification."
                )
            else:
                concept_body = (
                    f"Here is a technical overview related to *{query}*:\n\n"
                    "In modern AI and talent systems, rigorous evaluation relies on grounded evidence rather than statistical guesswork. "
                    "By combining domain-aware document chunking, sparse lexical indexing, and dense embeddings, systems achieve superior precision on technical queries."
                )

            state.final_response = (
                f"### Technical Reference Explanation\n\n"
                f"{concept_body}\n\n"
                f"> [!NOTE]\n"
                f"> This explanation is provided as foundational reference knowledge and is distinct from workspace document evidence."
            )
            state.execution_stages = stages
            return state

        # ---------------------------------------------------------------------
        # Document-Grounded Intents: Execute Hybrid Retrieval
        # ---------------------------------------------------------------------
        stages.append("Parsing query requirements and decomposing sub-queries")
        has_corpus = len(self.retriever.chunks) > 0

        if not has_corpus:
            stages.append("Evaluated workspace document repository")
            stages.append("Identified missing source documents for requested query")
            if plan.intent in (UserIntent.RESUME_AUDIT, UserIntent.CAREER_ROADMAP):
                state.final_response = (
                    "**No active resume or job description was found in this workspace.**\n\n"
                    "To evaluate qualifications, identify skill gaps, or compare against target criteria:\n"
                    "1. Upload your resume in the **Resume Intelligence** or **Knowledge Base** tab.\n"
                    "2. Provide or paste the target job requirements.\n\n"
                    "Once documents are uploaded, every qualification will be cross-referenced with exact source excerpts and confidence scores."
                )
            elif plan.intent == UserIntent.INTERVIEW_PREP:
                state.final_response = (
                    "**No resume projects found to generate grounded interview questions.**\n\n"
                    "Please upload a candidate resume. TalentVerity will analyze documented project architectures and generate targeted technical questions based on verifiable experience."
                )
            else:
                state.final_response = (
                    f"**No supporting document evidence found.**\n"
                    f"No documents are currently indexed in workspace '{workspace_id}'. "
                    f"Per system policy, no speculative claims or fabricated credentials are generated."
                )
            state.limitations.append("Abstained from generating ungrounded claims due to zero matching evidence.")
            state.execution_stages = stages
            return state

        # Execute retrieval for decomposed sub-queries
        stages.append(f"Executing Hybrid RRF retrieval across {len(self.retriever.chunks)} indexed chunks")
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

        # Corrective retrieval if sparse
        if len(retrieved_chunks) == 0 and state.retry_count < state.max_retries:
            stages.append("Initial retrieval returned 0 results; applying query reformulation")
            state.retry_count += 1
            simplified = " ".join([w for w in query.split() if len(w) > 3])
            hits = self.retriever.search(query=simplified, top_k=5, workspace_id=workspace_id)
            for chunk, score, _ in hits:
                if chunk.chunk_id not in seen_cids:
                    seen_cids.add(chunk.chunk_id)
                    deduped_hits.append((chunk, score))
            state.retrieved_chunks = [c for c, _ in deduped_hits]

        if not state.retrieved_chunks:
            stages.append("Retrieval completed with zero matching evidence chunks")
            state.final_response = (
                f"**No supporting document evidence found.**\n"
                f"The indexed documents in this workspace were searched across all sections, but no verifiable evidence was found matching: '{query}'. "
                f"Per system policy, no speculative claims or fabricated credentials are generated."
            )
            state.execution_stages = stages
            state.limitations.append("Abstained from generating ungrounded claims due to zero matching evidence.")
            return state

        stages.append(f"Retrieved {len(state.retrieved_chunks)} relevant chunks via Hybrid RRF")

        # Analyze requirement evidence if job & resume provided
        if plan.intent in (UserIntent.RESUME_AUDIT, UserIntent.RECRUITMENT_MATRIX) and job_profile and resume_profile:
            stages.append("Evaluating requirement-to-evidence matrix")
            evidence_matrix = self.analyzer.analyze_resume_against_job(
                resume=resume_profile,
                job=job_profile,
                document_id=document_id or "doc_1",
                workspace_id=workspace_id,
            )
            state.requirement_evidence = evidence_matrix

        # Context Assembly & Citation Verification
        stages.append("Assembling grounded context and validating citation offsets")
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

        stages.append("Synthesizing evidence-grounded response with verified citations")
        response_lines: list[str] = [f"### Evidence-Grounded Analysis for: '{query}'\n"]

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

        response_lines.append("#### Document Provenance & Evidence:")
        for cite in state.citations[:4]:
            response_lines.append(
                f"- **[{cite.citation_id}]** *Section: {cite.section_name}* (Doc: `{cite.filename}`, Page: {cite.page_number}, Confidence: {cite.confidence*100:.0f}%)\n"
                f"  > \"{cite.excerpt}\""
            )

        state.final_response = "\n".join(response_lines)
        state.execution_stages = stages
        state.limitations.extend(limitations)
        return state
