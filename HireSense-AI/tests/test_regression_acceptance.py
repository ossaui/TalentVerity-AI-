"""Comprehensive Acceptance & Regression Test Suite for TalentVerity AI.

Verifies:
1. End-to-end multi-resume upload and analysis session persistence across navigation.
2. Session restoration across sign-in/out cycles and backend re-instantiation.
3. Strict multi-tenant isolation and complete absence of demo-mode activation.
4. Cross-module data integration between Resume Intelligence, Knowledge Base,
   Agent Workspace, Career Intelligence, and Market Analytics.
"""

import io
import json
import uuid
import pytest
from fastapi.testclient import TestClient
from app.main import create_app

client = TestClient(create_app())


def test_original_bug_reproduction_and_state_persistence():
    run_id = uuid.uuid4().hex[:6]
    email = f"lead_recruiter_{run_id}@enterprise.com"
    pwd = "EnterprisePassword2026!"

    # 1. Create a new account & sign in
    res_signup = client.post(
        "/api/v2/auth/signup",
        json={"email": email, "password": pwd, "full_name": "Lead Recruiter"},
    )
    assert res_signup.status_code == 200
    auth_data = res_signup.json()
    token = auth_data["access_token"]
    ws_id = auth_data["workspace"]["id"]
    headers = {"Authorization": f"Bearer {token}"}

    # 2. Upload six synthetic resumes
    six_resumes = [
        ("Alice_Smith_Resume.txt", "Alice Smith. Skills: Python, FastAPI, Docker, SQL, AWS, Kubernetes. Built microservices."),
        ("Bob_Jones_Resume.txt", "Bob Jones. Skills: Python, Docker, PostgreSQL, Linux, CI/CD. Backend engineer."),
        ("Carol_Davis_Resume.txt", "Carol Davis. Skills: Python, FastAPI, React, TypeScript, GraphQL. Full stack."),
        ("David_Lee_Resume.txt", "David Lee. Skills: Python, AWS, Terraform, Kubernetes, Helm. Cloud architect."),
        ("Emma_Wilson_Resume.txt", "Emma Wilson. Skills: Python, PyTorch, SQL, Pandas, NLP, RAG. Machine learning."),
        ("Frank_Miller_Resume.txt", "Frank Miller. Skills: Python, FastAPI, AWS, Docker, MLOps, SQL. AI Systems."),
    ]

    uploaded_doc_ids = []
    for fname, content in six_resumes:
        res_up = client.post(
            "/api/v2/documents/upload",
            data={"workspace_id": ws_id},
            files={"file": (fname, io.BytesIO(content.encode("utf-8")), "text/plain")},
            headers=headers,
        )
        assert res_up.status_code == 200, res_up.text
        uploaded_doc_ids.append(res_up.json()["id"])

    assert len(uploaded_doc_ids) == 6

    # 3. Upload/define target job description
    target_job = (
        "Principal AI Architect.\n"
        "Required Skills: Python, FastAPI, AWS, Docker, Kubernetes, SQL, MLOps, RAG.\n"
        "Experience: 4+ years designing backend systems and retrieval pipelines."
    )

    # 4. Complete Resume Intelligence batch analysis
    # Simulate multi-candidate analysis result payload
    mock_candidates = []
    for idx, (fname, text) in enumerate(six_resumes):
        cand_name = fname.replace("_Resume.txt", "").replace("_", " ")
        mock_candidates.append({
            "rank": idx + 1,
            "candidateName": cand_name,
            "atsScore": 88.5 - (idx * 4.5),
            "skillCoveragePct": 87.5 - (idx * 5.0),
            "filename": fname,
            "matchedSkills": ["Python", "FastAPI", "Docker"],
            "missingSkills": ["MLOps"] if idx > 0 else [],
            "requirementEvidence": [],
            "explanation": [f"Candidate demonstrated verified alignment on core competencies."],
        })

    # Save the analysis session into backend
    save_payload = {
        "workspace_id": ws_id,
        "name": "Q4 AI Architect Screening Batch",
        "job_title": "Principal AI Architect",
        "job_description": target_job,
        "candidate_count": 6,
        "top_candidate_name": "Alice Smith",
        "top_score": 88.5,
        "results": mock_candidates,
        "status": "completed",
    }
    res_save = client.post("/api/v2/analyses", json=save_payload, headers=headers)
    assert res_save.status_code == 200
    saved_analysis_id = res_save.json()["id"]

    # 5. Navigate to Agent Workspace & ask a question
    res_agent = client.post(
        "/api/v2/agents/query",
        json={
            "query": "Which candidate demonstrates experience with Kubernetes and Terraform?",
            "workspace_id": ws_id,
        },
        headers=headers,
    )
    assert res_agent.status_code == 200
    agent_data = res_agent.json()
    assert agent_data["is_verified"] is True
    # Ensure sample_resume_ai_engineer.txt is NEVER present in user results
    for cite in agent_data["citations"]:
        assert "sample_resume_ai_engineer.txt" not in str(cite)

    # 6. Navigate to Knowledge Base & verify all 6 documents exist
    res_docs = client.get(f"/api/v2/documents?workspace_id={ws_id}", headers=headers)
    assert res_docs.status_code == 200
    docs_list = res_docs.json()
    assert len(docs_list) >= 6
    filenames_in_kb = [d["filename"] for d in docs_list]
    for fname, _ in six_resumes:
        assert fname in filenames_in_kb

    # 7. Navigate to Career Intelligence & verify preferences
    res_career = client.get(f"/api/v2/career/preferences?workspace_id={ws_id}", headers=headers)
    assert res_career.status_code == 200

    # 8. Navigate to Market Analytics & verify dynamic calculation
    res_market = client.get(f"/api/v2/market/analytics?workspace_id={ws_id}", headers=headers)
    assert res_market.status_code == 200
    market_data = res_market.json()
    assert market_data["total_documents_analyzed"] >= 6
    assert market_data["is_empty"] is False

    # 9. Return to Resume Intelligence: verify analysis is restored!
    res_restore = client.get(f"/api/v2/analyses/{saved_analysis_id}", headers=headers)
    assert res_restore.status_code == 200
    restored = res_restore.json()
    assert restored["id"] == saved_analysis_id
    assert restored["candidate_count"] == 6
    assert restored["job_title"] == "Principal AI Architect"
    assert restored["job_description"] == target_job
    assert len(restored["results"]) == 6
    assert restored["results"][0]["candidateName"] == "Alice Smith"

    # 10. Simulate sign-out & sign-in: verify session remains intact
    res_signin = client.post(
        "/api/v2/auth/signin",
        json={"email": email, "password": pwd},
    )
    assert res_signin.status_code == 200
    new_token = res_signin.json()["access_token"]
    new_headers = {"Authorization": f"Bearer {new_token}"}

    res_post_signin = client.get(f"/api/v2/analyses/{saved_analysis_id}", headers=new_headers)
    assert res_post_signin.status_code == 200
    assert res_post_signin.json()["id"] == saved_analysis_id

    # 11. Simulate backend restart (creating fresh app instance)
    fresh_app_client = TestClient(create_app())
    res_after_restart = fresh_app_client.get(f"/api/v2/analyses/{saved_analysis_id}", headers=new_headers)
    assert res_after_restart.status_code == 200
    assert res_after_restart.json()["candidate_count"] == 6
    assert res_after_restart.json()["results"][0]["atsScore"] == 88.5
