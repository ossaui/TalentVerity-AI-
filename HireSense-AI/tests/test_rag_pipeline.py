"""RAG functional and intent routing verification tests."""

import pytest
from fastapi.testclient import TestClient

from app.main import create_app


@pytest.fixture
def client():
    app = create_app()
    with TestClient(app) as c:
        yield c


def test_rag_general_conversation_without_documents(client):
    # 1. Hello / greeting intent
    res = client.post("/api/v2/agents/query", json={"query": "Hello there!"})
    assert res.status_code == 200
    data = res.json()
    assert data["intent"] == "conversation"
    assert "TalentVerity AI" in data["final_response"]
    assert "Without document retrieval" in " ".join(data["execution_stages"]) or "conversational response" in " ".join(data["execution_stages"])
    assert len(data["citations"]) == 0


def test_rag_system_capabilities(client):
    # 2. What can this app do?
    res = client.post("/api/v2/agents/query", json={"query": "What can this application do?"})
    assert res.status_code == 200
    data = res.json()
    assert data["intent"] == "capabilities"
    assert "Implemented Capabilities" in data["final_response"]
    assert "Verifiable Source Grounding" in data["final_response"]
    assert "Hybrid RAG Retrieval" in data["final_response"]


def test_rag_general_concept_explanation(client):
    # 3. What is machine learning / RAG
    res = client.post("/api/v2/agents/query", json={"query": "What is Retrieval-Augmented Generation?"})
    assert res.status_code == 200
    data = res.json()
    assert data["intent"] == "concept_explanation"
    assert "Retrieval-Augmented Generation" in data["final_response"]
    assert "distinct from workspace document evidence" in data["final_response"]
    assert len(data["citations"]) == 0


def test_rag_missing_inputs_specific_guidance(client):
    # 4. Resume audit intent with 0 documents
    res = client.post(
        "/api/v2/agents/query",
        json={"query": "Which required skills are missing from my resume?", "workspace_id": "ws_empty_test"},
    )
    assert res.status_code == 200
    data = res.json()
    assert "No active resume or job description was found" in data["final_response"] or "No supporting document evidence found" in data["final_response"]
    assert "Identified missing source documents" in " ".join(data["execution_stages"]) or "Evaluated workspace document repository" in " ".join(data["execution_stages"])


def test_rag_with_indexed_resume(client):
    # 5. Query with raw resume text provided in payload
    resume_text = (
        "Alice Senior Engineer\n"
        "Skills: Python, FastAPI, Docker, AWS, PostgreSQL, Scikit-learn, SQL\n"
        "Projects: Built high-throughput ETL microservices using FastAPI and PostgreSQL handling 15k req/s.\n"
    )
    res = client.post(
        "/api/v2/agents/query",
        json={
            "query": "Where does my resume demonstrate experience with FastAPI and PostgreSQL?",
            "resume_text": resume_text,
        },
    )
    assert res.status_code == 200
    data = res.json()
    assert data["is_verified"] is True
    assert len(data["citations"]) > 0
    assert any("FastAPI" in c["excerpt"] or "PostgreSQL" in c["excerpt"] for c in data["citations"])
