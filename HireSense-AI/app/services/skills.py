"""Compatibility adapter for skill extraction delegating to talentverity_core."""

from talentverity_core.skills.catalog import flatten_skill_catalog, load_skill_catalog
from talentverity_core.skills.extractor import categorize_skills, extract_skills

__all__ = ["flatten_skill_catalog", "load_skill_catalog", "categorize_skills", "extract_skills"]
