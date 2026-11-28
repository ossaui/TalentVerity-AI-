"""TalentVerity AI Shared Core Intelligence Engine.

Formerly HireSense-AI core services.
"""

__version__ = "2.0.0"
__product__ = "TalentVerity AI"
__tagline__ = "Intelligence, verified."

from talentverity_core.models import (
    ATSScoreBreakdown,
    Citation,
    DocumentChunk,
    DocumentMetadata,
    DocumentType,
    EvidenceAnalysisResult,
    EvidenceStatus,
    JobProfile,
    MatchingMethod,
    RequirementEvidence,
    ResumeProfile,
)

__all__ = [
    "__version__",
    "__product__",
    "__tagline__",
    "DocumentType",
    "EvidenceStatus",
    "MatchingMethod",
    "DocumentMetadata",
    "DocumentChunk",
    "Citation",
    "RequirementEvidence",
    "ResumeProfile",
    "JobProfile",
    "ATSScoreBreakdown",
    "EvidenceAnalysisResult",
]
