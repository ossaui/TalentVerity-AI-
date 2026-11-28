"""Resume extraction and profile building for TalentVerity AI."""

from __future__ import annotations

import re
from talentverity_core.cleaning.cleaner import clean_text, split_sections
from talentverity_core.ingestion.parser import parse_document
from talentverity_core.models import ResumeProfile
from talentverity_core.skills.extractor import extract_skills

EMAIL_RE = re.compile(r"[\w.+-]+@[\w-]+\.[\w.-]+")
PHONE_RE = re.compile(r"(?:\+?\d[\d\s().-]{7,}\d)")


def parse_resume_bytes(filename: str, content: bytes) -> ResumeProfile:
    """
    Parse resume bytes (PDF, DOCX, TXT) into a structured ResumeProfile.
    """
    parsed = parse_document(filename, content)
    text = parsed.cleaned_text
    sections = parsed.sections

    email = _first_match(EMAIL_RE, text)
    phone = _first_match(PHONE_RE, text)
    name = _extract_name(text, email)
    skills = extract_skills(text)

    metadata = {
        "content_hash": parsed.content_hash,
        "page_count": parsed.page_count,
        "char_count": parsed.char_count,
        "is_scanned": parsed.is_scanned,
        "warning_message": parsed.warning_message,
    }

    return ResumeProfile(
        name=name,
        email=email,
        phone=phone,
        education=sections.get("Education", []),
        skills=skills,
        experience=sections.get("Experience", []),
        projects=sections.get("Projects", []),
        certifications=sections.get("Certifications", []),
        raw_text=text,
        metadata=metadata,
    )


def _first_match(pattern: re.Pattern[str], text: str) -> str | None:
    match = pattern.search(text)
    return match.group(0).strip() if match else None


def _extract_name(text: str, email: str | None) -> str:
    for line in text.splitlines()[:8]:
        line = line.strip()
        if not line or EMAIL_RE.search(line) or PHONE_RE.search(line):
            continue
        # Typical name is 1-5 words, alphabetic
        words = line.split()
        if 1 <= len(words) <= 5 and not any(char.isdigit() for char in line) and not any(p in line for p in [":", "@", "/", "\\", "{"]):
            return line
    return email.split("@")[0].replace(".", " ").title() if email else "Unknown Candidate"
