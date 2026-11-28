"""Tests for FastAPI v2 endpoints."""

from fastapi.testclient import TestClient
from app.main import app


def test_v2_health_endpoint():
    client = TestClient(app)
    response = client.get("/api/v2/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert data["product"] == "TalentVerity AI"
    assert data["version"] == "2.0.0"


def test_v2_workspaces_endpoint():
    client = TestClient(app)
    response = client.get("/api/v2/workspaces")
    assert response.status_code == 200
    data = response.json()
    assert len(data) >= 1
    assert data[0]["id"] == "default"


def test_v2_parse_job_endpoint():
    client = TestClient(app)
    response = client.post(
        "/api/v2/job-descriptions/parse",
        json={
            "title": "Principal AI Architect",
            "description": "Required: Python, FastAPI, AWS, Docker. 5+ years experience. Bachelor degree.",
        },
    )
    assert response.status_code == 200
    data = response.json()
    assert data["title"] == "Principal AI Architect"
    assert "Python" in data["required_skills"]
    assert "FastAPI" in data["required_skills"]
    assert data["min_years_experience"] == 5


def test_v2_agent_query_endpoint():
    client = TestClient(app)
    resume_text = (
        "Ambar Gurav\nSkills\nPython, FastAPI, AWS, SQL\n"
        "Experience\nSenior AI Engineer deploying RAG pipelines on AWS."
    )
    response = client.post(
        "/api/v2/agents/query",
        json={
            "query": "Where does my resume show AWS cloud experience?",
            "resume_text": resume_text,
        },
    )
    assert response.status_code == 200
    data = response.json()
    assert data["is_verified"] is True
    assert len(data["citations"]) > 0
    assert "AWS" in data["final_response"]


def test_v2_evaluations_endpoint():
    client = TestClient(app)
    response = client.get("/api/v2/evaluations/benchmarks")
    assert response.status_code == 200
    data = response.json()
    assert len(data["results"]) >= 4
    hybrid = next(r for r in data["results"] if "Hybrid RRF" in r["architecture"])
    assert hybrid["precision_at_5"] > 0.8
