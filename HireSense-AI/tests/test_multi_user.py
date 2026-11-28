"""Multi-user isolation and authentication verification tests."""

import uuid
import pytest
from fastapi.testclient import TestClient

from app.main import create_app


@pytest.fixture
def client():
    app = create_app()
    with TestClient(app) as c:
        yield c


def test_multi_user_account_creation_and_isolation(client):
    run_id = uuid.uuid4().hex[:6]
    email_a = f"alice_{run_id}@company.com"
    email_b = f"bob_{run_id}@enterprise.com"

    # 1. Register User A
    res_a = client.post(
        "/api/v2/auth/signup",
        json={
            "full_name": "Alice Python",
            "email": email_a,
            "password": "Password123!Secure",
        },
    )
    assert res_a.status_code == 200, res_a.text
    data_a = res_a.json()
    token_a = data_a["access_token"]
    ws_a = data_a["workspace"]["id"]
    assert data_a["user"]["email"] == email_a
    assert ws_a.startswith("ws_")

    # 2. Register User B
    res_b = client.post(
        "/api/v2/auth/signup",
        json={
            "full_name": "Bob Java",
            "email": email_b,
            "password": "Password456!Secure",
        },
    )
    assert res_b.status_code == 200, res_b.text
    data_b = res_b.json()
    token_b = data_b["access_token"]
    ws_b = data_b["workspace"]["id"]
    assert ws_b != ws_a

    # 3. User A starts with 0 documents
    analytics_a = client.get(f"/api/v2/workspaces/{ws_a}/analytics").json()
    assert analytics_a["metrics"]["total_documents"] == 0
    assert analytics_a["metrics"]["total_chunks"] == 0

    # 4. User A uploads a resume with Python, FastAPI, and SQL
    resume_a_content = (
        b"Alice Python Resume\n"
        b"Email: alice@company.com\n"
        b"Skills: Python, FastAPI, PostgreSQL, SQL, Docker, AWS EKS\n"
        b"Experience: Senior Backend Engineer designing microservices handling 20,000 requests/sec.\n"
    )
    upload_a = client.post(
        "/api/v2/documents/upload",
        headers={"Authorization": f"Bearer {token_a}"},
        data={"workspace_id": ws_a},
        files={"file": ("alice_resume.txt", resume_a_content, "text/plain")},
    )
    assert upload_a.status_code == 200, upload_a.text
    doc_a_id = upload_a.json()["id"]

    # 5. User B uploads a resume with Java, Spring Boot, and Kubernetes
    resume_b_content = (
        b"Bob Java Resume\n"
        b"Email: bob@enterprise.com\n"
        b"Skills: Java, Spring Boot, Hibernate, Oracle SQL, Kafka, Kubernetes\n"
        b"Experience: Principal Enterprise Java Architect building payment gateways in Spring Boot.\n"
    )
    upload_b = client.post(
        "/api/v2/documents/upload",
        headers={"Authorization": f"Bearer {token_b}"},
        data={"workspace_id": ws_b},
        files={"file": ("bob_resume.txt", resume_b_content, "text/plain")},
    )
    assert upload_b.status_code == 200, upload_b.text
    doc_b_id = upload_b.json()["id"]

    # 6. Verify Document Isolation: User A sees ONLY their document
    docs_a = client.get(f"/api/v2/documents?workspace_id={ws_a}").json()
    assert len(docs_a) == 1
    assert docs_a[0]["id"] == doc_a_id
    assert docs_a[0]["filename"] == "alice_resume.txt"

    # Verify Document Isolation: User B sees ONLY their document
    docs_b = client.get(f"/api/v2/documents?workspace_id={ws_b}").json()
    assert len(docs_b) == 1
    assert docs_b[0]["id"] == doc_b_id
    assert docs_b[0]["filename"] == "bob_resume.txt"

    # 7. Verify Retrieval Isolation:
    # User A queries their agent for Python experience -> Finds Python
    query_a = client.post(
        "/api/v2/agents/query",
        json={"query": "Where does my resume demonstrate FastAPI and Python?", "workspace_id": ws_a},
    ).json()
    assert query_a["is_verified"] is True
    assert "FastAPI" in query_a["final_response"] or "Python" in query_a["final_response"]
    assert any("alice_resume.txt" in c["document_id"] or doc_a_id in c["document_id"] for c in query_a["citations"])

    # User B queries their agent for Java experience -> Finds Java
    query_b = client.post(
        "/api/v2/agents/query",
        json={"query": "Where does my resume demonstrate Spring Boot and Java?", "workspace_id": ws_b},
    ).json()
    assert query_b["is_verified"] is True
    assert "Spring Boot" in query_b["final_response"] or "Java" in query_b["final_response"]
    assert any("bob_resume.txt" in c["document_id"] or doc_b_id in c["document_id"] for c in query_b["citations"])

    # User A's workspace MUST NOT leak User B's document or Spring Boot excerpt
    query_a_leak_check = client.post(
        "/api/v2/agents/query",
        json={"query": "Where does my resume demonstrate Spring Boot and Kafka?", "workspace_id": ws_a},
    ).json()
    assert not any("bob_resume.txt" in c.get("document_id", "") or doc_b_id in c.get("document_id", "") for c in query_a_leak_check["citations"])
    assert not any("Spring Boot" in c.get("excerpt", "") for c in query_a_leak_check["citations"])

    # 8. Test duplicate email registration failure
    dup_res = client.post(
        "/api/v2/auth/signup",
        json={
            "full_name": "Alice Duplicate",
            "email": email_a,
            "password": "AnotherPassword!99",
        },
    )
    assert dup_res.status_code == 400
    assert "already exists" in dup_res.json()["detail"]


def test_auth_signin_and_token_validation(client):
    run_id = uuid.uuid4().hex[:6]
    test_email = f"signin_{run_id}@company.com"
    test_pwd = "Password123!Secure"

    reg = client.post(
        "/api/v2/auth/signup",
        json={"full_name": "Sign In Tester", "email": test_email, "password": test_pwd},
    )
    assert reg.status_code == 200

    # Test valid sign in
    signin_res = client.post(
        "/api/v2/auth/signin",
        json={"email": test_email, "password": test_pwd},
    )
    assert signin_res.status_code == 200
    token = signin_res.json()["access_token"]

    # Test /me with valid token
    me_res = client.get("/api/v2/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert me_res.status_code == 200
    assert me_res.json()["email"] == test_email

    # Test /me with invalid token
    bad_me = client.get("/api/v2/auth/me", headers={"Authorization": "Bearer bad_invalid_token"})
    assert bad_me.status_code == 401

    # Test sign in with wrong password
    wrong_pwd = client.post(
        "/api/v2/auth/signin",
        json={"email": test_email, "password": "WrongPassword999"},
    )
    assert wrong_pwd.status_code == 401
