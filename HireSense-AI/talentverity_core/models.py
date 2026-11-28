"""Data models and schemas for TalentVerity AI."""

from __future__ import annotations

from datetime import datetime, timezone
from enum import Enum
from typing import Any
from pydantic import BaseModel, Field


class DocumentType(str, Enum):
    RESUME = "resume"
    JOB_DESCRIPTION = "job_description"
    COMPETENCY_FRAMEWORK = "competency_framework"
    INTERVIEW_GUIDE = "interview_guide"
    RECRUITMENT_GUIDELINE = "recruitment_guideline"
    GENERAL_KNOWLEDGE = "general_knowledge"


class EvidenceStatus(str, Enum):
    EXPLICITLY_DOCUMENTED = "explicitly_documented"
    RELATED_EVIDENCE = "related_evidence"
    PARTIALLY_DOCUMENTED = "partially_documented"
    CONTRADICTORY_EVIDENCE = "contradictory_evidence"
    NOT_FOUND = "not_found"
    REQUIRES_CLARIFICATION = "requires_clarification"


class MatchingMethod(str, Enum):
    HYBRID_RRF = "hybrid_rrf"
    DENSE_EMBEDDING = "dense_embedding"
    SPARSE_BM25 = "sparse_bm25"
    TFIDF_FALLBACK = "tfidf_fallback"


class DocumentMetadata(BaseModel):
    document_id: str
    workspace_id: str = "default"
    document_type: DocumentType = DocumentType.GENERAL_KNOWLEDGE
    filename: str
    file_type: str
    content_hash: str
    char_count: int = 0
    page_count: int = 1
    mime_type: str = "text/plain"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    is_scanned: bool = False
    warning_message: str | None = None


class DocumentChunk(BaseModel):
    chunk_id: str
    document_id: str
    workspace_id: str = "default"
    section_name: str = "Content"
    text: str
    start_offset: int = 0
    end_offset: int = 0
    page_number: int = 1
    chunk_type: str = "paragraph"
    content_hash: str
    metadata: dict[str, Any] = Field(default_factory=dict)


class Citation(BaseModel):
    citation_id: str
    document_id: str
    chunk_id: str
    filename: str
    section_name: str
    excerpt: str
    start_offset: int = 0
    end_offset: int = 0
    page_number: int = 1
    confidence: float = 1.0


class RequirementEvidence(BaseModel):
    requirement: str
    importance: str = "required"  # "required" | "preferred" | "optional"
    status: EvidenceStatus
    citations: list[Citation] = Field(default_factory=list)
    supporting_excerpts: list[str] = Field(default_factory=list)
    matching_method: MatchingMethod = MatchingMethod.HYBRID_RRF
    limitations: list[str] = Field(default_factory=list)
    evaluator_notes: str = ""


class ResumeProfile(BaseModel):
    name: str = "Unknown Candidate"
    email: str | None = None
    phone: str | None = None
    education: list[str] = Field(default_factory=list)
    skills: list[str] = Field(default_factory=list)
    experience: list[str] = Field(default_factory=list)
    projects: list[str] = Field(default_factory=list)
    certifications: list[str] = Field(default_factory=list)
    raw_text: str = ""
    metadata: dict[str, Any] = Field(default_factory=dict)


class JobProfile(BaseModel):
    title: str = "Untitled Role"
    required_skills: list[str] = Field(default_factory=list)
    preferred_skills: list[str] = Field(default_factory=list)
    education: list[str] = Field(default_factory=list)
    min_years_experience: int = 0
    raw_text: str = ""
    responsibilities: list[str] = Field(default_factory=list)
    metadata: dict[str, Any] = Field(default_factory=dict)


class ATSScoreBreakdown(BaseModel):
    skills_match: float = 0.0
    experience: float = 0.0
    education: float = 0.0
    projects: float = 0.0
    formatting: float = 0.0
    certifications: float = 0.0
    weighted_total: float = 0.0
    semantic_score: float = 0.0
    final_score: float = 0.0
    matching_method: MatchingMethod = MatchingMethod.TFIDF_FALLBACK
    disclaimer: str = "Heuristic compatibility score; not a probabilistic hiring verdict."


class CandidateAnalysisResult(BaseModel):
    rank: int = 1
    filename: str
    candidate: ResumeProfile
    matched_skills: list[str] = Field(default_factory=list)
    missing_skills: list[str] = Field(default_factory=list)
    skill_coverage: float = 0.0
    score: ATSScoreBreakdown
    requirement_evidence: list[RequirementEvidence] = Field(default_factory=list)
    explanation: list[str] = Field(default_factory=list)
    interview_questions: list[str] = Field(default_factory=list)
    recruiter_report: str = ""


class EvidenceAnalysisResult(BaseModel):
    job: JobProfile
    candidates: list[CandidateAnalysisResult]
    top_missing_skills: list[str] = Field(default_factory=list)
    average_score: float = 0.0
    generated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
