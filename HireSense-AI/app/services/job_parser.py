"""Compatibility adapter for job description parser delegating to talentverity_core."""

from app.models.schemas import JobProfile
from talentverity_core.parsing.job_parser import parse_job_description as core_parse_job_description


def parse_job_description(title: str, description: str) -> JobProfile:
    core_job = core_parse_job_description(title, description)
    return JobProfile(
        title=core_job.title,
        required_skills=core_job.required_skills,
        preferred_skills=core_job.preferred_skills,
        education=core_job.education,
        min_years_experience=core_job.min_years_experience,
        raw_text=core_job.raw_text,
    )
