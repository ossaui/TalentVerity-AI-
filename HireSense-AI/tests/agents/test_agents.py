"""Tests for Agentic Intelligence: Intent routing, query decomposition, evidence analysis, and orchestrator."""

import pytest
from talentverity_core.agents.intent_router import IntentRouter, UserIntent
from talentverity_core.agents.orchestrator import AgentOrchestrator
from talentverity_core.chunking.chunker import chunk_resume
from talentverity_core.evidence.analyzer import EvidenceAnalyzer
from talentverity_core.evidence.interview_generator import generate_grounded_interview_questions
from talentverity_core.models import EvidenceStatus, JobProfile, ResumeProfile
from talentverity_core.retrieval.hybrid_fusion import HybridRetriever


@pytest.fixture
def agent_resume():
    return ResumeProfile(
        name="Ambar Gurav",
        email="ambar@example.com",
        skills=["Python", "FastAPI", "SQL", "Docker", "AWS"],
        experience=[
            "Senior AI Engineer (2023-2026)\nBuilt scalable hybrid RAG pipelines using BM25 and vector search on AWS.",
        ],
        projects=[
            "TalentVerity AI: Agentic RAG platform for talent intelligence with verified citations.",
        ],
        education=["Bachelor of Engineering in Computer Science"],
        certifications=["AWS Certified Solutions Architect"],
        raw_text="Ambar Gurav\nSkills\nPython, FastAPI, SQL, Docker, AWS\nExperience\nSenior AI Engineer on AWS\nProjects\nTalentVerity AI",
    )


@pytest.fixture
def agent_job():
    return JobProfile(
        title="AI Engineer",
        required_skills=["Python", "FastAPI", "Kubernetes"],
        preferred_skills=["AWS"],
        education=["Bachelor"],
        min_years_experience=3,
        responsibilities=["Deploy hybrid RAG architectures"],
        raw_text="AI Engineer. Required: Python, FastAPI, Kubernetes. Preferred: AWS. 3 years experience.",
    )


def test_intent_router_classifies_and_decomposes():
    router = IntentRouter()

    # Interview prep intent
    res_int = router.route_intent("Generate interview questions for my projects")
    assert res_int.intent == UserIntent.INTERVIEW_PREP

    # Career roadmap intent
    res_road = router.route_intent("Create a 3-month career roadmap and skill gap analysis")
    assert res_road.intent == UserIntent.CAREER_ROADMAP

    # Query decomposition
    compound = "Does my resume show Python, SQL, and production ML deployment?"
    decomp = router.decompose_query(compound)
    assert len(decomp) >= 2


def test_evidence_analyzer_requirement_matrix(agent_resume, agent_job):
    chunks = chunk_resume(agent_resume, document_id="doc_res_1")
    retriever = HybridRetriever(chunks)
    analyzer = EvidenceAnalyzer(retriever)

    # 1. Explicitly documented requirement
    ev_py = analyzer.analyze_requirement("Python", importance="required", document_id="doc_res_1")
    assert ev_py.status == EvidenceStatus.EXPLICITLY_DOCUMENTED
    assert len(ev_py.citations) > 0

    # 2. Not found requirement
    ev_k8s = analyzer.analyze_requirement("Kubernetes", importance="required", document_id="doc_res_1")
    assert ev_k8s.status == EvidenceStatus.NOT_FOUND

    # 3. Full matrix analysis
    matrix = analyzer.analyze_resume_against_job(agent_resume, agent_job, document_id="doc_res_1")
    assert len(matrix) >= 4  # 3 required + 1 preferred + 1 exp
    statuses = {m.status for m in matrix}
    assert EvidenceStatus.EXPLICITLY_DOCUMENTED in statuses
    assert EvidenceStatus.NOT_FOUND in statuses


def test_interview_question_generator(agent_resume, agent_job):
    questions = generate_grounded_interview_questions(agent_resume, agent_job)
    assert len(questions) > 0
    # Confirms questions cite candidate projects
    proj_q = next((q for q in questions if "TalentVerity AI" in q["question"]), None)
    assert proj_q is not None
    assert "Architecture" in proj_q["category"] or "Impact" in proj_q["category"]


def test_agent_orchestrator_execution(agent_resume, agent_job):
    chunks = chunk_resume(agent_resume, document_id="doc_res_1")
    retriever = HybridRetriever(chunks)
    orchestrator = AgentOrchestrator(retriever)

    state = orchestrator.execute_workflow(
        query="Does my resume demonstrate experience with AWS cloud and FastAPI?",
        document_id="doc_res_1",
        job_profile=agent_job,
        resume_profile=agent_resume,
    )

    assert state.is_verified is True
    assert len(state.execution_stages) >= 4
    assert len(state.citations) > 0
    assert "AWS" in state.final_response or "FastAPI" in state.final_response


def test_agent_orchestrator_abstains_when_no_evidence():
    retriever = HybridRetriever([])  # Empty knowledge base
    orchestrator = AgentOrchestrator(retriever)

    state = orchestrator.execute_workflow(
        query="What is the candidate's secret clearance level?",
        document_id="doc_empty",
    )

    assert len(state.retrieved_chunks) == 0
    assert "No supporting document evidence found" in state.final_response
    assert any("Abstained" in lim for lim in state.limitations)
