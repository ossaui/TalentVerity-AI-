"""Compatibility adapter for resume parsing delegating to talentverity_core."""

from app.models.schemas import ResumeProfile
from talentverity_core.parsing.resume_parser import parse_resume_bytes


def parse_resume_file(filename: str, content: bytes) -> ResumeProfile:
    core_profile = parse_resume_bytes(filename, content)
    return ResumeProfile(
        name=core_profile.name,
        email=core_profile.email,
        phone=core_profile.phone,
        education=core_profile.education,
        skills=core_profile.skills,
        experience=core_profile.experience,
        projects=core_profile.projects,
        certifications=core_profile.certifications,
        raw_text=core_profile.raw_text,
    )
