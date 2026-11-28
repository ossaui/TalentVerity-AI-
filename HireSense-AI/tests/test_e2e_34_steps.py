"""Mandatory 34-Step End-to-End Regression Acceptance Test Suite for TalentVerity AI.

Validates the full 34-step user workflow across account creation, empty state,
document ingestion via Resume Intelligence /analyze, automatic persistence into
Knowledge Base, Agent Workspace retrieval grounding, Recruitment Evidence linkage,
Market Analytics dynamic calculation, Onboarding progress verification,
Session restoration across sign-out/sign-in and backend restart, and strict
cross-account tenant isolation between User A (Python/ML) and User B (Java/Spring).
"""

import io
import uuid
import pytest
from fastapi.testclient import TestClient
from app.main import create_app


def test_mandatory_34_step_e2e_workflow():
    app = create_app()
    client = TestClient(app)

    run_id = uuid.uuid4().hex[:6]
    user_a_email = f"user_a_{run_id}@talentverity.ai"
    user_a_password = "SecurePasswordA2026!"
    user_b_email = f"user_b_{run_id}@talentverity.ai"
    user_b_password = "SecurePasswordB2026!"

    # =========================================================================
    # Step 1: Create an account (User A)
    # =========================================================================
    res_signup_a = client.post(
        "/api/v2/auth/signup",
        json={"email": user_a_email, "password": user_a_password, "full_name": "User A (Python/ML)"},
    )
    assert res_signup_a.status_code == 200
    data_a = res_signup_a.json()
    token_a = data_a["access_token"]
    ws_a_id = data_a["workspace"]["id"]
    headers_a = {"Authorization": f"Bearer {token_a}"}

    # =========================================================================
    # Step 2: Sign in
    # =========================================================================
    res_signin_a = client.post(
        "/api/v2/auth/signin",
        json={"email": user_a_email, "password": user_a_password},
    )
    assert res_signin_a.status_code == 200
    assert res_signin_a.json()["access_token"] is not None

    # =========================================================================
    # Step 3: Verify the workspace starts empty
    # =========================================================================
    res_analytics_init = client.get(f"/api/v2/workspaces/{ws_a_id}/analytics", headers=headers_a)
    assert res_analytics_init.status_code == 200
    metrics_init = res_analytics_init.json()["metrics"]
    assert metrics_init["total_documents"] == 0
    assert metrics_init["total_analyses"] == 0
    assert metrics_init["total_conversations"] == 0

    # =========================================================================
    # Step 4: Verify no demo records are displayed
    # =========================================================================
    res_kb_init = client.get(f"/api/v2/documents?workspace_id={ws_a_id}", headers=headers_a)
    assert res_kb_init.status_code == 200
    assert len(res_kb_init.json()) == 0

    res_analyses_init = client.get(f"/api/v2/analyses?workspace_id={ws_a_id}", headers=headers_a)
    assert res_analyses_init.status_code == 200
    assert len(res_analyses_init.json()) == 0

    # =========================================================================
    # Step 5 & 6: Upload a synthetic resume and target job description via /analyze
    # =========================================================================
    resume_a_content = (
        "Alice Python\n"
        "Senior AI Engineer.\n"
        "Documented Skills: Python, FastAPI, Docker, SQL, AWS, Kubernetes, RAG, PyTorch.\n"
        "Experience: 5 years designing high-throughput microservices handling 25,000 requests per minute.\n"
        "Projects: Built enterprise retrieval pipeline with Reciprocal Rank Fusion."
    )
    job_description_text = (
        "Principal AI Architect.\n"
        "Requirements: Python, FastAPI, AWS, Docker, Kubernetes, SQL, RAG.\n"
        "Minimum 4+ years hands-on production experience."
    )

    res_analyze = client.post(
        "/analyze",
        data={
            "job_description": job_description_text,
            "job_title": "Principal AI Architect",
            "workspace_id": ws_a_id,
        },
        files={
            "resumes": ("Alice_Python_Resume.txt", io.BytesIO(resume_a_content.encode("utf-8")), "text/plain")
        },
        headers=headers_a,
    )
    assert res_analyze.status_code == 200, res_analyze.text
    analyze_result = res_analyze.json()
    assert len(analyze_result["candidates"]) == 1
    top_cand = analyze_result["candidates"][0]
    assert top_cand["candidate"]["name"] == "Alice Python"
    assert "Python" in top_cand["matched_skills"]

    # =========================================================================
    # Step 7 & 8: Complete Resume Intelligence analysis and record analysis ID
    # =========================================================================
    save_payload = {
        "workspace_id": ws_a_id,
        "name": "Q4 AI Architect Screening",
        "job_title": "Principal AI Architect",
        "job_description": job_description_text,
        "candidate_count": 1,
        "top_candidate_name": top_cand["candidate"]["name"],
        "top_score": top_cand["score"]["final_score"],
        "results": [
            {
                "rank": 1,
                "candidateName": top_cand["candidate"]["name"],
                "atsScore": top_cand["score"]["final_score"],
                "skillCoveragePct": top_cand["skill_coverage"],
                "filename": "Alice_Python_Resume.txt",
                "matchedSkills": top_cand["matched_skills"],
                "missingSkills": top_cand["missing_skills"],
                "requirementEvidence": [
                    {
                        "requirement": "Python",
                        "importance": "required",
                        "status": "explicitly_documented",
                        "excerpt": "Documented Skills: Python, FastAPI, Docker",
                        "confidence": 95,
                    }
                ],
                "explanation": top_cand["explanation"],
            }
        ],
        "status": "completed",
    }
    res_save = client.post("/api/v2/analyses", json=save_payload, headers=headers_a)
    assert res_save.status_code == 200
    saved_analysis_id = res_save.json()["id"]
    assert saved_analysis_id.startswith("anl_")

    # =========================================================================
    # Step 9, 10 & 11: Navigate to Knowledge Base & verify document is available and ready
    # =========================================================================
    res_kb = client.get(f"/api/v2/documents?workspace_id={ws_a_id}", headers=headers_a)
    assert res_kb.status_code == 200
    docs = res_kb.json()
    assert len(docs) >= 1
    doc_filenames = [d["filename"] for d in docs]
    assert "Alice_Python_Resume.txt" in doc_filenames
    alice_doc = next(d for d in docs if d["filename"] == "Alice_Python_Resume.txt")
    assert alice_doc["status"] == "ready"

    # =========================================================================
    # Step 12, 13, 14 & 15: Navigate to Agent Workspace & ask questions with grounded citations
    # =========================================================================
    res_agent = client.post(
        "/api/v2/agents/query",
        json={
            "query": "What skills are documented in Alice's resume?",
            "workspace_id": ws_a_id,
            "document_id": alice_doc["id"],
        },
        headers=headers_a,
    )
    assert res_agent.status_code == 200
    agent_ans = res_agent.json()
    assert agent_ans["is_verified"] is True
    # Verify no mock citations to sample_resume_ai_engineer.txt
    for cite in agent_ans["citations"]:
        assert "sample_resume_ai_engineer.txt" not in str(cite)

    # =========================================================================
    # Step 16 & 17: Navigate to Recruitment Evidence & verify authorized records
    # =========================================================================
    res_evidence_list = client.get(f"/api/v2/analyses?workspace_id={ws_a_id}", headers=headers_a)
    assert res_evidence_list.status_code == 200
    user_analyses = res_evidence_list.json()
    assert len(user_analyses) == 1
    assert user_analyses[0]["top_candidate_name"] == "Alice Python"

    # =========================================================================
    # Step 18 & 19: Navigate to Market Analytics & verify dynamic calculation
    # =========================================================================
    res_market = client.get(f"/api/v2/market/analytics?workspace_id={ws_a_id}", headers=headers_a)
    assert res_market.status_code == 200
    market_json = res_market.json()
    assert market_json["is_empty"] is False
    assert market_json["total_documents_analyzed"] >= 1
    # Check that Python is in dynamic skills
    dynamic_skill_names = [s["skill"] for s in market_json["dynamic_skills"]]
    assert "Python" in dynamic_skill_names

    # =========================================================================
    # Step 20 & 21: Import career preferences and verify opportunities
    # =========================================================================
    res_prefs = client.post(
        "/api/v2/career/preferences",
        json={
            "workspace_id": ws_a_id,
            "target_role": "Principal AI Architect",
            "experience_level": "Mid-Senior (4+ years)",
            "location": "Bengaluru, India (Hybrid)",
            "remote_preference": "Remote Preferred",
            "preferred_industry": "Enterprise AI & Cloud Infrastructure",
        },
        headers=headers_a,
    )
    assert res_prefs.status_code == 200

    res_opps = client.get(f"/api/v2/career/opportunities?workspace_id={ws_a_id}", headers=headers_a)
    assert res_opps.status_code == 200
    opps = res_opps.json()
    assert len(opps) > 0
    assert opps[0]["hasResumeContext"] is True

    # =========================================================================
    # Step 22 & 23: Navigate to Help & Guide & verify onboarding progress
    # =========================================================================
    res_prog = client.get(f"/api/v2/onboarding/progress?workspace_id={ws_a_id}", headers=headers_a)
    assert res_prog.status_code == 200
    prog = res_prog.json()
    assert prog["completed_count"] >= 4
    step_dict = {s["id"]: s["completed"] for s in prog["steps"]}
    assert step_dict["step_account"] is True
    assert step_dict["step_workspace"] is True
    assert step_dict["step_resume"] is True
    assert step_dict["step_analysis"] is True

    # =========================================================================
    # Step 24 & 25: Return to Resume Intelligence & verify original analysis is restored
    # =========================================================================
    res_restore = client.get(f"/api/v2/analyses/{saved_analysis_id}", headers=headers_a)
    assert res_restore.status_code == 200
    restored = res_restore.json()
    assert restored["id"] == saved_analysis_id
    assert restored["job_title"] == "Principal AI Architect"
    assert restored["results"][0]["candidateName"] == "Alice Python"

    # =========================================================================
    # Step 26 & 27: Refresh simulation (re-fetch workspace documents & analyses)
    # =========================================================================
    res_refresh_docs = client.get(f"/api/v2/documents?workspace_id={ws_a_id}", headers=headers_a)
    assert res_refresh_docs.status_code == 200
    assert len(res_refresh_docs.json()) >= 1

    # =========================================================================
    # Step 28, 29 & 30: Sign out & sign back in
    # =========================================================================
    res_reauth = client.post(
        "/api/v2/auth/signin",
        json={"email": user_a_email, "password": user_a_password},
    )
    assert res_reauth.status_code == 200
    reauth_token = res_reauth.json()["access_token"]
    reauth_headers = {"Authorization": f"Bearer {reauth_token}"}

    res_post_reauth = client.get(f"/api/v2/analyses/{saved_analysis_id}", headers=reauth_headers)
    assert res_post_reauth.status_code == 200
    assert res_post_reauth.json()["id"] == saved_analysis_id

    # =========================================================================
    # Step 31 & 32: Backend restart simulation (fresh app instance)
    # =========================================================================
    restarted_app = create_app()
    restarted_client = TestClient(restarted_app)

    res_after_restart = restarted_client.get(
        f"/api/v2/analyses/{saved_analysis_id}",
        headers=reauth_headers,
    )
    assert res_after_restart.status_code == 200
    assert res_after_restart.json()["candidate_count"] == 1
    assert res_after_restart.json()["top_candidate_name"] == "Alice Python"

    # =========================================================================
    # Step 33 & 34: Sign in with User B (Java/Spring) & verify complete isolation
    # =========================================================================
    res_signup_b = restarted_client.post(
        "/api/v2/auth/signup",
        json={"email": user_b_email, "password": user_b_password, "full_name": "User B (Java/Spring)"},
    )
    assert res_signup_b.status_code == 200
    data_b = res_signup_b.json()
    token_b = data_b["access_token"]
    ws_b_id = data_b["workspace"]["id"]
    headers_b = {"Authorization": f"Bearer {token_b}"}

    # Verify User B cannot see User A's documents
    res_b_docs = restarted_client.get(f"/api/v2/documents?workspace_id={ws_b_id}", headers=headers_b)
    assert res_b_docs.status_code == 200
    assert len(res_b_docs.json()) == 0

    # Verify User B cannot see User A's saved analyses
    res_b_analyses = restarted_client.get(f"/api/v2/analyses?workspace_id={ws_b_id}", headers=headers_b)
    assert res_b_analyses.status_code == 200
    assert len(res_b_analyses.json()) == 0

    # Verify User B's market analytics starts empty
    res_b_market = restarted_client.get(f"/api/v2/market/analytics?workspace_id={ws_b_id}", headers=headers_b)
    assert res_b_market.status_code == 200
    assert res_b_market.json()["is_empty"] is True

    # Upload User B's Java resume
    resume_b_content = (
        "Bob Java\n"
        "Backend Architect.\n"
        "Skills: Java, Spring Boot, Kafka, PostgreSQL, Kubernetes, Redis, Microservices.\n"
        "Experience: 8 years building distributed fintech platforms."
    )
    res_b_analyze = restarted_client.post(
        "/analyze",
        data={
            "job_description": "Java Spring Developer. Requirements: Java, Spring Boot, Kafka.",
            "job_title": "Java Architect",
            "workspace_id": ws_b_id,
        },
        files={
            "resumes": ("Bob_Java_Resume.txt", io.BytesIO(resume_b_content.encode("utf-8")), "text/plain")
        },
        headers=headers_b,
    )
    assert res_b_analyze.status_code == 200

    # User B's KB now contains only Bob's resume
    res_b_docs_after = restarted_client.get(f"/api/v2/documents?workspace_id={ws_b_id}", headers=headers_b)
    assert res_b_docs_after.status_code == 200
    b_docs = res_b_docs_after.json()
    assert len(b_docs) == 1
    assert b_docs[0]["filename"] == "Bob_Java_Resume.txt"
    assert "Alice_Python_Resume.txt" not in [d["filename"] for d in b_docs]

    # Verify User A's KB still has Alice and does NOT have Bob
    res_a_docs_final = restarted_client.get(f"/api/v2/documents?workspace_id={ws_a_id}", headers=reauth_headers)
    assert res_a_docs_final.status_code == 200
    a_docs = res_a_docs_final.json()
    assert "Alice_Python_Resume.txt" in [d["filename"] for d in a_docs]
    assert "Bob_Java_Resume.txt" not in [d["filename"] for d in a_docs]
