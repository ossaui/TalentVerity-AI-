"""Job description parsing and structured requirement profile extraction."""

from __future__ import annotations

import re
from talentverity_core.cleaning.cleaner import clean_text
from talentverity_core.models import JobProfile
from talentverity_core.skills.extractor import extract_skills

EDUCATION_TERMS = [
    "bachelor",
    "bachelors",
    "master",
    "masters",
    "phd",
    "doctorate",
    "degree",
    "computer science",
    "engineering",
    "statistics",
    "mathematics",
    "data science",
    "information technology",
]


def parse_job_description(title: str, description: str) -> JobProfile:
    """
    Extract structured requirements, skills, education, experience, and responsibilities.
    """
    text = clean_text(description)
    skills = extract_skills(text)
    preferred = _extract_preferred_skills(text, skills)
    required = [skill for skill in skills if skill not in preferred]
    responsibilities = _extract_responsibilities(text)

    return JobProfile(
        title=title.strip() or "Untitled Role",
        required_skills=required,
        preferred_skills=preferred,
        education=_extract_education(text),
        min_years_experience=_extract_years(text),
        raw_text=text,
        responsibilities=responsibilities,
    )


def _extract_preferred_skills(text: str, skills: list[str]) -> list[str]:
    preferred_windows = re.findall(
        r"(?:preferred|nice to have|good to have|bonus|plus)(.{0,200})",
        text,
        flags=re.IGNORECASE | re.DOTALL,
    )
    preferred_text = " ".join(preferred_windows).lower()
    return [skill for skill in skills if skill.lower() in preferred_text]


def _extract_education(text: str) -> list[str]:
    lower = text.lower()
    return sorted({term.title() for term in EDUCATION_TERMS if term in lower})


def _extract_years(text: str) -> int:
    matches = re.findall(r"(\d+)\+?\s*(?:years|yrs)\b", text, flags=re.IGNORECASE)
    if not matches:
        return 0
    return max(int(match) for match in matches)


def _extract_responsibilities(text: str) -> list[str]:
    responsibilities: list[str] = []
    lines = text.splitlines()
    in_resp_section = False
    for line in lines:
        lower = line.lower().strip()
        if any(h in lower for h in ["responsibilities", "what you will do", "duties", "key tasks"]):
            in_resp_section = True
            continue
        if in_resp_section:
            if any(h in lower for h in ["requirements", "qualifications", "skills", "benefits"]):
                in_resp_section = False
                continue
            if line.strip().startswith(("-", "*", "•", "1", "2", "3", "4", "5")):
                clean_bullet = re.sub(r"^[-*•\d.)\s]+", "", line).strip()
                if clean_bullet:
                    responsibilities.append(clean_bullet)
    return responsibilities
