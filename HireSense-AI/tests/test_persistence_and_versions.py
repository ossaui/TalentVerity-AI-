"""Tests for Analysis Persistence, Resume Versioning, Comparison, and Dynamic Career Intelligence."""

import uuid
import io
import json
import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_analysis_persistence_and_retrieval():
    # 1. Sign up user
    rid = uuid.uuid4().hex[:6]
    email = f"persistence_{rid}@example.com"
    pwd = "SecurePassword123!"
    res_signup = client.post("/api/v2/auth/signup", json={"email": email, "password": pwd, "full_name": "Persistence User"})
    assert res_signup.status_code == 200
    token = res_signup.json()["access_token"]
    ws_id = res_signup.json()["workspace"]["id"]
    headers = {"Authorization": f"Bearer {token}"}

    # 2. Save an analysis session
    mock_candidates = [
        {
            "rank": 1,
            "candidateName": "Ambar Gurav",
            "atsScore": 87.5,
            "skillCoveragePct": 87.5,
            "filename": "Ambar_Resume.pdf",
            "matchedSkills": ["Python", "FastAPI", "SQL", "Docker", "AWS"],
            "missingSkills": ["MLOps"],
            "requirementEvidence": [],
            "explanation": ["Strong match for backend architecture"],
        },
        {
            "rank": 2,
            "candidateName": "Candidate Two",
            "atsScore": 72.0,
            "skillCoveragePct": 65.0,
            "filename": "Candidate_Two.pdf",
            "matchedSkills": ["Python", "SQL"],
            "missingSkills": ["FastAPI", "AWS", "MLOps"],
            "requirementEvidence": [],
            "explanation": ["Moderate match"],
        },
    ]

    save_payload = {
        "workspace_id": ws_id,
        "name": "Q4 AI Architect Screening",
        "job_title": "Principal AI Architect",
        "job_description": "Requirements: Python, FastAPI, SQL, Docker, AWS, MLOps.",
        "candidate_count": 2,
        "top_candidate_name": "Ambar Gurav",
        "top_score": 87.5,
        "results": mock_candidates,
        "status": "completed",
    }

    res_save = client.post("/api/v2/analyses", json=save_payload, headers=headers)
    assert res_save.status_code == 200
    data_save = res_save.json()
    analysis_id = data_save["id"]
    assert analysis_id.startswith("anl_")
    assert data_save["name"] == "Q4 AI Architect Screening"

    # 3. List analyses for workspace
    res_list = client.get(f"/api/v2/analyses?workspace_id={ws_id}", headers=headers)
    assert res_list.status_code == 200
    analyses = res_list.json()
    assert len(analyses) >= 1
    assert any(a["id"] == analysis_id for a in analyses)

    # 4. Get specific analysis session
    res_get = client.get(f"/api/v2/analyses/{analysis_id}", headers=headers)
    assert res_get.status_code == 200
    full_anl = res_get.json()
    assert full_anl["id"] == analysis_id
    assert full_anl["job_title"] == "Principal AI Architect"
    assert len(full_anl["results"]) == 2
    assert full_anl["results"][0]["candidateName"] == "Ambar Gurav"

    # 5. Delete analysis session
    res_del = client.delete(f"/api/v2/analyses/{analysis_id}", headers=headers)
    assert res_del.status_code == 200


def test_resume_versioning_and_comparison():
    # 1. Sign up user
    rid = uuid.uuid4().hex[:6]
    email = f"version_{rid}@example.com"
    pwd = "SecurePassword123!"
    res_signup = client.post("/api/v2/auth/signup", json={"email": email, "password": pwd, "full_name": "Version User"})
    token = res_signup.json()["access_token"]
    ws_id = res_signup.json()["workspace"]["id"]
    headers = {"Authorization": f"Bearer {token}"}

    # 2. Upload Version 1
    v1_text = (
        "Ambar Gurav\nBackend Developer\n"
        "Skills: Python, SQL, PostgreSQL, Docker.\n"
        "Experience: Built microservices using Python and Docker on Linux."
    )
    res_v1 = client.post(
        "/api/v2/documents/upload",
        data={"workspace_id": ws_id},
        files={"file": ("Ambar_Resume_v1.txt", io.BytesIO(v1_text.encode("utf-8")), "text/plain")},
        headers=headers,
    )
    assert res_v1.status_code == 200
    v1_doc_id = res_v1.json()["id"]

    # 3. Upload Version 2 (Added FastAPI and AWS)
    v2_text = (
        "Ambar Gurav\nSenior Backend Architect\n"
        "Skills: Python, FastAPI, SQL, PostgreSQL, Docker, AWS, Kubernetes.\n"
        "Experience: Built high-concurrency FastAPI microservices deployed on AWS EKS."
    )
    res_v2 = client.post(
        "/api/v2/resumes/upload-version",
        data={
            "workspace_id": ws_id,
            "parent_document_id": v1_doc_id,
            "change_notes": "Added AWS EKS and FastAPI experience",
        },
        files={"file": ("Ambar_Resume_v2.txt", io.BytesIO(v2_text.encode("utf-8")), "text/plain")},
        headers=headers,
    )
    assert res_v2.status_code == 200
    v2_data = res_v2.json()
    assert v2_data["version"] == 2
    assert v2_data["parent_document_id"] == v1_doc_id
    assert "FastAPI" in v2_data["added_skills"] or "fastapi" in [s.lower() for s in v2_data["added_skills"]]

    # 4. Compare v1 and v2 against Job Profile
    job_text = "Required skills: Python, FastAPI, AWS, Docker, Kubernetes."
    res_comp = client.post(
        "/api/v2/resumes/compare",
        data={
            "doc_id_1": v1_doc_id,
            "doc_id_2": v2_data["id"],
            "job_text": job_text,
        },
        headers=headers,
    )
    assert res_comp.status_code == 200
    comp = res_comp.json()
    assert comp["doc2_coverage_pct"] >= comp["doc1_coverage_pct"]
    assert len(comp["added_skills"]) > 0


def test_resume_improvement_and_dynamic_career():
    # 1. Test resume improvement recommendations
    resume_text = "Experienced with Python, SQL, and Docker. Built internal backend tools."
    job_text = "We need Python, FastAPI, AWS, Docker, Kubernetes, and MLOps."

    res_imp = client.post(
        "/api/v2/resumes/improve",
        data={"resume_text": resume_text, "job_text": job_text},
    )
    assert res_imp.status_code == 200
    imp = res_imp.json()
    assert len(imp["missing_skills"]) > 0
    # Placeholders must be present for metrics
    assert any("[insert" in s["recommendation"] for s in imp["suggestions"])

    # 2. Test dynamic market analytics
    res_market = client.get("/api/v2/market/analytics?workspace_id=default")
    assert res_market.status_code == 200
    market = res_market.json()
    assert "benchmark_skills" in market
    assert market["benchmark_sample_size"] == 250

    # 3. Test onboarding checklist
    res_onboarding = client.get("/api/v2/onboarding/progress?workspace_id=default")
    assert res_onboarding.status_code == 200
    onb = res_onboarding.json()
    assert "steps" in onb
    assert len(onb["steps"]) == 8
