"""Compatibility adapter for cleaner functions delegating to talentverity_core."""

from talentverity_core.cleaning.cleaner import (
    SECTION_ALIASES,
    clean_text,
    normalize_skill,
    split_sections,
)

__all__ = ["SECTION_ALIASES", "clean_text", "normalize_skill", "split_sections"]
