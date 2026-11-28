"""Tests for Hybrid RAG Engine: Domain-aware chunking, BM25, Dense retrieval, RRF, and Citation Verification."""

import pytest
from talentverity_core.chunking.chunker import chunk_general_document, chunk_job_description, chunk_resume
from talentverity_core.models import Citation, DocumentChunk, JobProfile, ResumeProfile
from talentverity_core.rag.citation_validator import CitationValidator
from talentverity_core.rag.context_builder import ContextBuilder
from talentverity_core.retrieval.bm25_retriever import BM25Retriever
from talentverity_core.retrieval.dense_retriever import DenseRetriever
from talentverity_core.retrieval.hybrid_fusion import HybridRetriever


@pytest.fixture
def sample_resume():
    return ResumeProfile(
        name="Ambar Gurav",
        email="ambar@example.com",
        skills=["Python", "SQL", "Docker", "FastAPI", "C++", "AWS"],
        experience=[
            "Senior AI Engineer at Tech Corp (2023-2026)\nBuilt Hybrid RAG pipelines using BM25 and vector search on AWS.",
            "Backend Developer at Data Inc (2021-2023)\nDesigned FastAPI microservices handling 10k requests/sec.",
        ],
        projects=[
            "TalentVerity AI: Enterprise talent intelligence system with verifiable source citations and agentic workflows.",
            "Fraud Detection System: Real-time transaction scoring using XGBoost and Kafka.",
        ],
        education=["Bachelor of Engineering in Computer Science, Goa University"],
        certifications=["AWS Certified Solutions Architect - Associate"],
        raw_text=(
            "Ambar Gurav\nambar@example.com\n"
            "Summary\nAI Engineer specializing in Agentic RAG and NLP pipelines.\n"
            "Skills\nPython, SQL, Docker, FastAPI, C++, AWS\n"
            "Experience\nSenior AI Engineer at Tech Corp (2023-2026)\nBuilt Hybrid RAG pipelines.\n"
            "Projects\nTalentVerity AI: Enterprise talent intelligence platform.\n"
            "Education\nBachelor of Engineering in Computer Science\n"
            "Certifications\nAWS Certified Solutions Architect"
        ),
    )


@pytest.fixture
def sample_job():
    return JobProfile(
        title="Principal AI Architect",
        required_skills=["Python", "FastAPI", "AWS", "RAG"],
        preferred_skills=["C++", "Kubernetes"],
        education=["Bachelor", "Computer Science"],
        min_years_experience=5,
        responsibilities=[
            "Architect production RAG systems with dense and sparse search.",
            "Deploy scalable FastAPI backends on AWS cloud infrastructure.",
        ],
        raw_text="Principal AI Architect. Required: Python, FastAPI, AWS, RAG. Preferred: C++, Kubernetes. 5+ years experience.",
    )


def test_resume_chunking_preserves_sections(sample_resume):
    chunks = chunk_resume(sample_resume, document_id="doc_res_1", workspace_id="ws_1")
    assert len(chunks) >= 5
    section_names = {c.section_name for c in chunks}
    assert "Skills" in section_names
    assert "Experience" in section_names
    assert "Projects" in section_names
    assert "Education" in section_names
    assert "Certifications" in section_names

    # Check project chunk integrity
    proj_chunk = next(c for c in chunks if c.section_name == "Projects")
    assert "TalentVerity AI" in proj_chunk.text
    assert proj_chunk.document_id == "doc_res_1"
    assert proj_chunk.workspace_id == "ws_1"
    assert len(proj_chunk.content_hash) > 0


def test_job_chunking_separates_requirements(sample_job):
    chunks = chunk_job_description(sample_job, document_id="doc_job_1", workspace_id="ws_1")
    assert len(chunks) >= 3
    req_chunk = next(c for c in chunks if c.section_name == "Required Qualifications")
    assert "Python" in req_chunk.text
    assert "FastAPI" in req_chunk.text


def test_general_document_chunking():
    text = (
        "# Hiring Guidelines 2026\n\n"
        "All candidates must be evaluated based on verified evidence rather than subjective impressions.\n\n"
        "## Technical Evaluation Criteria\n\n"
        "Candidates should demonstrate hands-on experience in distributed systems, clean architecture, and testing."
    )
    chunks = chunk_general_document(text, document_id="guidelines_1", workspace_id="ws_1")
    assert len(chunks) >= 1
    assert chunks[0].document_id == "guidelines_1"


def test_bm25_retriever(sample_resume):
    chunks = chunk_resume(sample_resume, document_id="doc_res_1")
    retriever = BM25Retriever(chunks)
    hits = retriever.search("FastAPI microservices", top_k=2)
    assert len(hits) > 0
    top_chunk, score = hits[0]
    assert "FastAPI" in top_chunk.text
    assert score > 0.0


def test_dense_retriever(sample_resume):
    chunks = chunk_resume(sample_resume, document_id="doc_res_1")
    retriever = DenseRetriever(chunks)
    hits = retriever.search("machine learning RAG cloud architecture", top_k=2)
    assert len(hits) > 0
    top_chunk, sim = hits[0]
    assert sim > 0.0


def test_hybrid_fusion_rrf(sample_resume):
    chunks = chunk_resume(sample_resume, document_id="doc_res_1")
    hybrid = HybridRetriever(chunks, rrf_k=60)
    hits = hybrid.search("AWS cloud infrastructure and FastAPI", top_k=3)
    assert len(hits) > 0
    top_chunk, score, method = hits[0]
    assert score > 0.0
    assert 0.0 <= score <= 100.0
    assert method.value == "hybrid_rrf"


def test_context_builder_and_citation_validator(sample_resume):
    chunks = chunk_resume(sample_resume, document_id="doc_res_1")
    hybrid = HybridRetriever(chunks)
    hits = hybrid.search("TalentVerity AI", top_k=2)
    ranked = [(chunk, score) for chunk, score, _ in hits]

    builder = ContextBuilder(max_context_chars=2000)
    context, citations = builder.build_context("TalentVerity AI", ranked)

    assert "[Source #1]" in context
    assert len(citations) > 0

    validator = CitationValidator(chunks)
    res = validator.verify_citations(citations)
    assert res.is_valid is True
    assert res.faithfulness_score == 100.0
    assert len(res.verified_citations) == len(citations)


def test_citation_validator_catches_invalid_and_hallucinated():
    valid_chunk = DocumentChunk(
        chunk_id="chunk_valid_1",
        document_id="doc_1",
        workspace_id="ws_1",
        section_name="Experience",
        text="Built production neural networks in PyTorch.",
        content_hash="abc",
    )
    validator = CitationValidator([valid_chunk])

    # 1. Unknown chunk
    bad_cite1 = Citation(
        citation_id="cite_fake",
        document_id="doc_1",
        chunk_id="chunk_nonexistent",
        filename="resume.txt",
        section_name="Experience",
        excerpt="Built production neural networks",
    )
    res1 = validator.verify_citations([bad_cite1])
    assert res1.is_valid is False
    assert "cite_fake" in res1.invalid_citations

    # 2. Hallucinated excerpt not in chunk
    bad_cite2 = Citation(
        citation_id="cite_unsupported",
        document_id="doc_1",
        chunk_id="chunk_valid_1",
        filename="resume.txt",
        section_name="Experience",
        excerpt="Founded a Fortune 500 company in 1999",
    )
    res2 = validator.verify_citations([bad_cite2])
    assert res2.is_valid is False
    assert "cite_unsupported" in res2.unsupported_claims
