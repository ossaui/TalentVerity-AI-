"""Skill extraction with robust boundary and technical identifier support."""

from __future__ import annotations

import re
from talentverity_core.cleaning.cleaner import normalize_skill
from talentverity_core.skills.catalog import SKILL_SYNONYMS, flatten_skill_catalog


def extract_skills(text: str) -> list[str]:
    """
    Extract normalized skills from text using boundary-safe regex patterns.
    Preserves technical symbols like C++, C#, .NET, CI/CD.
    """
    if not text:
        return []

    normalized_text = f" {text.lower()} "
    detected: set[str] = set()
    catalog = flatten_skill_catalog()

    # 1. Match catalog skills
    for skill in catalog:
        normalized = normalize_skill(skill)
        pattern = _skill_pattern(normalized)
        if re.search(pattern, normalized_text, flags=re.IGNORECASE):
            detected.add(normalized)

    # 2. Match synonyms
    for syn, target in SKILL_SYNONYMS.items():
        pattern = _skill_pattern(syn)
        if re.search(pattern, normalized_text, flags=re.IGNORECASE):
            detected.add(normalize_skill(target))

    return sorted(detected)


def categorize_skills(skills: list[str]) -> dict[str, list[str]]:
    """Group a list of skills into their catalog categories."""
    catalog = flatten_skill_catalog()
    categorized: dict[str, list[str]] = {}
    for skill in skills:
        norm = normalize_skill(skill)
        cat = catalog.get(norm, "Other")
        categorized.setdefault(cat, []).append(norm)
    return categorized


def _skill_pattern(skill: str) -> str:
    """
    Create a boundary regex for skills, safely handling +, #, ., -, /
    """
    escaped = re.escape(skill.lower())
    # Replace escaped space with optional whitespace or hyphens
    escaped = escaped.replace(r"\ ", r"[\s\-]+")

    # If skill starts with special char (like .NET)
    prefix = r"(?<![\w])" if not skill.startswith(".") else r"(?<![\w.])"
    # If skill ends with special char (like C++, C#)
    suffix = r"(?![\w])" if not (skill.endswith("+") or skill.endswith("#")) else r"(?![\w+#])"

    return rf"{prefix}{escaped}{suffix}"
