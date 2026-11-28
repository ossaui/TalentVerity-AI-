"""Intent classification and query decomposition for Agentic Workflows."""

from __future__ import annotations

import re
from enum import Enum
from pydantic import BaseModel, Field


class UserIntent(str, Enum):
    DOCUMENT_QUERY = "document_query"
    RESUME_AUDIT = "resume_audit"
    JOB_INTELLIGENCE = "job_intelligence"
    CAREER_ROADMAP = "career_roadmap"
    INTERVIEW_PREP = "interview_prep"
    RECRUITMENT_MATRIX = "recruitment_matrix"
    GENERAL_INQUIRY = "general_inquiry"


class DecomposedQuery(BaseModel):
    original_query: str
    intent: UserIntent
    sub_queries: list[str] = Field(default_factory=list)
    target_sections: list[str] = Field(default_factory=list)
    requires_retrieval: bool = True


class IntentRouter:
    """
    Classifies user intentions and decomposes compound questions into focused sub-queries.
    """

    def route_intent(self, query: str, has_resumes: bool = False, has_jobs: bool = False) -> DecomposedQuery:
        q_lower = query.lower()

        # 1. Interview Prep
        if any(k in q_lower for k in ["interview", "questions", "interview prep", "mock interview", "prepare me for"]):
            intent = UserIntent.INTERVIEW_PREP
            target_sections = ["Projects", "Experience", "Skills"]

        # 2. Career Roadmap & Gap Analysis
        elif any(k in q_lower for k in ["roadmap", "learning plan", "skill gap", "career", "how to become", "improve my resume", "weaknesses"]):
            intent = UserIntent.CAREER_ROADMAP
            target_sections = ["Skills", "Experience", "Projects"]

        # 3. Recruitment Matrix (HR/Recruiter bulk evaluation)
        elif any(k in q_lower for k in ["compare candidates", "recruiter", "applicant matrix", "bulk evaluate", "rank applicants"]):
            intent = UserIntent.RECRUITMENT_MATRIX
            target_sections = ["Experience", "Skills", "Education"]

        # 4. Job Intelligence
        elif any(k in q_lower for k in ["job description", "job requirements", "role summary", "what skills are needed", "responsibilities"]):
            intent = UserIntent.JOB_INTELLIGENCE
            target_sections = ["Required Qualifications", "Preferred Qualifications", "Responsibilities"]

        # 5. Resume Audit (Comparison of candidate against job)
        elif has_resumes and has_jobs or any(k in q_lower for k in ["match", "compatibility", "does my resume", "evaluate resume", "score"]):
            intent = UserIntent.RESUME_AUDIT
            target_sections = ["Skills", "Experience", "Projects", "Education"]

        # 6. Specific Document Question
        elif any(k in q_lower for k in ["where does", "what does", "show me", "which section", "tell me about", "cite", "evidence"]):
            intent = UserIntent.DOCUMENT_QUERY
            target_sections = []

        else:
            intent = UserIntent.GENERAL_INQUIRY
            target_sections = []

        sub_queries = self.decompose_query(query)
        requires_retrieval = intent != UserIntent.GENERAL_INQUIRY or len(sub_queries) > 0

        return DecomposedQuery(
            original_query=query,
            intent=intent,
            sub_queries=sub_queries,
            target_sections=target_sections,
            requires_retrieval=requires_retrieval,
        )

    def decompose_query(self, query: str) -> list[str]:
        """
        Decompose compound questions (e.g. 'Does my resume show Python, SQL, and production ML deployment?')
        into atomic requirement queries.
        """
        q = query.strip()
        # Look for conjunction patterns like 'and', commas, plus
        if not any(c in q.lower() for c in [" and ", ", ", " as well as "]):
            return [q]

        # Check if question asks about multiple technologies
        parts = re.split(r",\s*|\s+and\s+|\s+as well as\s+", q, flags=re.IGNORECASE)
        clean_parts = [p.strip() for p in parts if len(p.strip()) > 3]

        if len(clean_parts) >= 2:
            return clean_parts
        return [q]
