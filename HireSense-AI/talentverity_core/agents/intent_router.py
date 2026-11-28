"""Intent classification and query decomposition for Agentic Workflows."""

from __future__ import annotations

import re
from enum import Enum
from pydantic import BaseModel, Field


class UserIntent(str, Enum):
    CONVERSATION = "conversation"
    CAPABILITIES = "capabilities"
    CONCEPT_EXPLANATION = "concept_explanation"
    DOCUMENT_QUERY = "document_query"
    RESUME_AUDIT = "resume_audit"
    JOB_INTELLIGENCE = "job_intelligence"
    CAREER_ROADMAP = "career_roadmap"
    INTERVIEW_PREP = "interview_prep"
    RECRUITMENT_MATRIX = "recruitment_matrix"


class DecomposedQuery(BaseModel):
    original_query: str
    intent: UserIntent
    sub_queries: list[str] = Field(default_factory=list)
    target_sections: list[str] = Field(default_factory=list)
    requires_retrieval: bool = True


class IntentRouter:
    """
    Classifies user intentions and decomposes compound questions into focused sub-queries.
    Differentiates conversational and general knowledge queries from document-grounded queries.
    """

    def route_intent(self, query: str, has_resumes: bool = False, has_jobs: bool = False) -> DecomposedQuery:
        q_clean = query.strip()
        q_lower = q_clean.lower()

        # 1. Pure conversational greeting / pleasantry
        conversational_patterns = [
            r"^(hi|hello|hey|greetings|good morning|good afternoon|good evening)\b",
            r"^(thanks|thank you|bye|goodbye|who are you)\b",
        ]
        if any(re.match(p, q_lower) for p in conversational_patterns) and len(q_lower.split()) <= 4:
            return DecomposedQuery(
                original_query=query,
                intent=UserIntent.CONVERSATION,
                sub_queries=[],
                target_sections=[],
                requires_retrieval=False,
            )

        # 2. System capabilities and guidance
        capabilities_patterns = [
            "what can you do", "what can this app do", "what can this application do",
            "what can the application do", "what can talentverity do", "how does this work",
            "what are your capabilities", "help me", "how to use", "system features",
        ]
        if any(k in q_lower for k in capabilities_patterns):
            return DecomposedQuery(
                original_query=query,
                intent=UserIntent.CAPABILITIES,
                sub_queries=[],
                target_sections=[],
                requires_retrieval=False,
            )

        # 3. General technical concept explanation (not about user's documents or candidates)
        concept_patterns = [
            "what is machine learning", "what is rag", "what is rrf",
            "what is reciprocal rank fusion", "explain bm25", "what is an ats",
            "what is tf-idf", "explain vector embedding", "how does semantic search work",
            "what is data science", "what is deep learning",
        ]
        doc_candidate_keywords = ["candidate", "resume", "clearance", "applicant", "my ", "the job", "experience", "project", "work", "salary", "degree"]
        is_about_doc = any(k in q_lower for k in doc_candidate_keywords)

        if not is_about_doc and (any(k in q_lower for k in concept_patterns) or (q_lower.startswith("what is ") and len(q_lower.split()) <= 5 and not is_about_doc)):
            return DecomposedQuery(
                original_query=query,
                intent=UserIntent.CONCEPT_EXPLANATION,
                sub_queries=[],
                target_sections=[],
                requires_retrieval=False,
            )

        # 4. Interview Prep
        if any(k in q_lower for k in ["interview", "questions", "interview prep", "mock interview", "prepare me for"]):
            intent = UserIntent.INTERVIEW_PREP
            target_sections = ["Projects", "Experience", "Skills"]
            requires_retrieval = True

        # 5. Career Roadmap & Gap Analysis
        elif any(k in q_lower for k in ["roadmap", "learning plan", "skill gap", "missing", "lack", "how to become", "improve my resume", "weaknesses", "what should i learn"]):
            intent = UserIntent.CAREER_ROADMAP
            target_sections = ["Skills", "Experience", "Projects"]
            requires_retrieval = True

        # 6. Recruitment Matrix (HR/Recruiter evaluation)
        elif any(k in q_lower for k in ["compare candidates", "recruiter", "applicant matrix", "bulk evaluate", "rank applicants"]):
            intent = UserIntent.RECRUITMENT_MATRIX
            target_sections = ["Experience", "Skills", "Education"]
            requires_retrieval = True

        # 7. Job Intelligence
        elif any(k in q_lower for k in ["job description", "job requirements", "role summary", "what skills are needed", "responsibilities"]):
            intent = UserIntent.JOB_INTELLIGENCE
            target_sections = ["Required Qualifications", "Preferred Qualifications", "Responsibilities"]
            requires_retrieval = True

        # 8. Resume Audit (Candidate alignment against requirements)
        elif (has_resumes and has_jobs) or any(k in q_lower for k in ["match", "compatibility", "does my resume", "evaluate resume", "score"]):
            intent = UserIntent.RESUME_AUDIT
            target_sections = ["Skills", "Experience", "Projects", "Education"]
            requires_retrieval = True

        # 9. Document Specific Question
        else:
            intent = UserIntent.DOCUMENT_QUERY
            target_sections = ["Skills", "Experience", "Projects"]
            requires_retrieval = True

        sub_queries = self.decompose_query(query) if requires_retrieval else []

        return DecomposedQuery(
            original_query=query,
            intent=intent,
            sub_queries=sub_queries,
            target_sections=target_sections,
            requires_retrieval=requires_retrieval,
        )

    def decompose_query(self, query: str) -> list[str]:
        q = query.strip()
        if not any(c in q.lower() for c in [" and ", ", ", " as well as "]):
            return [q]

        parts = re.split(r",\s*|\s+and\s+|\s+as well as\s+", q, flags=re.IGNORECASE)
        clean_parts = [p.strip() for p in parts if len(p.strip()) > 3]

        if len(clean_parts) >= 2:
            return clean_parts
        return [q]
