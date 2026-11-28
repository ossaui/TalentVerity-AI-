"""Compatibility adapter for scoring delegating to talentverity_core."""

from app.models.schemas import JobProfile, ResumeProfile, ScoreBreakdown
from talentverity_core.scoring.ats_scorer import WEIGHTS as CORE_WEIGHTS, score_candidate as core_score_candidate

WEIGHTS = CORE_WEIGHTS


def score_candidate(
    resume: ResumeProfile,
    job: JobProfile,
    matched_skills: list[str],
    semantic_score: float,
) -> ScoreBreakdown:
    from talentverity_core.models import JobProfile as CoreJobProfile, ResumeProfile as CoreResumeProfile

    c_resume = CoreResumeProfile(
        name=resume.name,
        email=resume.email,
        phone=resume.phone,
        education=resume.education,
        skills=resume.skills,
        experience=resume.experience,
        projects=resume.projects,
        certifications=resume.certifications,
        raw_text=resume.raw_text,
    )
    c_job = CoreJobProfile(
        title=job.title,
        required_skills=job.required_skills,
        preferred_skills=job.preferred_skills,
        education=job.education,
        min_years_experience=job.min_years_experience,
        raw_text=job.raw_text,
    )

    core_score = core_score_candidate(c_resume, c_job, matched_skills, semantic_score)

    return ScoreBreakdown(
        skills_match=core_score.skills_match,
        experience=core_score.experience,
        education=core_score.education,
        projects=core_score.projects,
        formatting=core_score.formatting,
        certifications=core_score.certifications,
        weighted_total=core_score.weighted_total,
        semantic_score=core_score.semantic_score,
        final_score=core_score.final_score,
    )
