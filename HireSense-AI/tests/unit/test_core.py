"""Unit tests for TalentVerity AI Shared Core Intelligence Engine."""

import pytest
from talentverity_core.cleaning.cleaner import clean_text, normalize_skill, split_sections
from talentverity_core.ingestion.validator import DocumentValidationError, compute_sha256, validate_document_bytes
from talentverity_core.ingestion.parser import parse_document
from talentverity_core.parsing.resume_parser import parse_resume_bytes
from talentverity_core.parsing.job_parser import parse_job_description
from talentverity_core.skills.extractor import extract_skills, categorize_skills
from talentverity_core.scoring.ats_scorer import score_candidate
from talentverity_core.models import DocumentType, EvidenceStatus, MatchingMethod


def test_validator_detects_empty_file():
    with pytest.raises(DocumentValidationError, match="empty"):
        validate_document_bytes("test.pdf", b"")


def test_validator_rejects_unsupported_extension():
    with pytest.raises(DocumentValidationError, match="Unsupported file extension"):
        validate_document_bytes("malicious.exe", b"binarycontent")


def test_validator_rejects_fake_pdf_extension():
    with pytest.raises(DocumentValidationError, match="magic bytes"):
        validate_document_bytes("fake.pdf", b"This is not a real PDF file")


def test_validator_accepts_valid_pdf_signature():
    valid_pdf_header = b"%PDF-1.5\n%test\n"
    suffix, mime = validate_document_bytes("sample.pdf", valid_pdf_header)
    assert suffix == ".pdf"
    assert mime == "application/pdf"


def test_validator_accepts_valid_text():
    content = b"John Doe\nSoftware Engineer\nPython, SQL"
    suffix, mime = validate_document_bytes("resume.txt", content)
    assert suffix == ".txt"
    assert mime == "text/plain"


def test_sha256_computation():
    content = b"Hello TalentVerity"
    h1 = compute_sha256(content)
    h2 = compute_sha256(content)
    assert h1 == h2
    assert len(h1) == 64


def test_skill_extraction_preserves_technical_symbols():
    text = "Proficient in C++, C#, .NET, Python, SQL, and CI/CD pipelines on AWS."
    skills = extract_skills(text)
    assert "C++" in skills
    assert "C#" in skills
    assert ".NET" in skills
    assert "Python" in skills
    assert "SQL" in skills
    assert "AWS" in skills
    assert "CI/CD" in skills


def test_skill_synonym_resolution():
    text = "Hands-on experience with sklearn, k8s, postgres, and tf."
    skills = extract_skills(text)
    assert "Scikit-learn" in skills
    assert "Kubernetes" in skills
    assert "PostgreSQL" in skills
    assert "TensorFlow" in skills


def test_categorize_skills():
    skills = ["Python", "Docker", "PostgreSQL", "PyTorch"]
    categorized = categorize_skills(skills)
    assert "Programming" in categorized or "Languages" in categorized or len(categorized) > 0
    assert any("Python" in v for v in categorized.values())


def test_resume_parser_end_to_end():
    content = (
        b"Jane Doe\njane.doe@example.com\n+1 555-0199\n\n"
        b"Summary\nExperienced AI Engineer with 4 years building LLM pipelines.\n\n"
        b"Skills\nPython, PyTorch, SQL, Docker, FastAPI\n\n"
        b"Experience\nSenior ML Engineer at Acme Corp (2022-2026)\nBuilt RAG system with FAISS.\n\n"
        b"Education\nBachelor of Science in Computer Science\n\n"
        b"Projects\nOpen source Talent Intelligence agent\n\n"
        b"Certifications\nAWS Certified Solutions Architect"
    )
    profile = parse_resume_bytes("jane_doe_resume.txt", content)
    assert profile.name == "Jane Doe"
    assert profile.email == "jane.doe@example.com"
    assert "Python" in profile.skills
    assert "FastAPI" in profile.skills
    assert len(profile.experience) > 0
    assert len(profile.education) > 0
    assert profile.metadata["char_count"] > 100


def test_job_parser_end_to_end():
    description = (
        "We are looking for a Senior Python Developer with 5+ years experience. "
        "Required: Python, SQL, Docker, FastAPI. "
        "Preferred: Kubernetes, AWS, PyTorch. "
        "Education: Bachelor in Computer Science required. "
        "Responsibilities: Design scalable APIs and maintain ML workflows."
    )
    job = parse_job_description("Senior Python Engineer", description)
    assert job.title == "Senior Python Engineer"
    assert "Python" in job.required_skills
    assert "SQL" in job.required_skills
    assert "Kubernetes" in job.preferred_skills
    assert job.min_years_experience == 5
    assert "Bachelor" in job.education or "Computer Science" in job.education
