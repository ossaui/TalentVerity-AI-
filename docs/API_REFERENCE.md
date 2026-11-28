# TalentVerity AI — API Reference (v2 & Legacy)

---

## 1. Legacy Compatibility Endpoints

| Method | Endpoint | Description | Request | Response |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/health` | Legacy health check | None | `{"status": "ok"}` |
| `GET` | `/skills/catalog` | Configured skill dictionary | None | `{ "Programming": [...], ... }` |
| `POST` | `/analyze` | Multipart resume ranking | `job_description`, `job_title`, `resumes` files | `AnalysisResponse` |

---

## 2. FastAPI v2 Endpoints (`/api/v2/*`)

### 2.1 `GET /api/v2/health`
Returns system health, version, engine capabilities, and offline mode status.
```json
{
  "status": "healthy",
  "product": "TalentVerity AI",
  "version": "2.0.0",
  "tagline": "Intelligence, verified.",
  "engine": {
    "retrieval": "Hybrid RRF (BM25 + Semantic)",
    "verification": "Deterministic Substring Offset Check",
    "offline_mode": true
  }
}
```

### 2.2 `GET /api/v2/workspaces`
Lists active isolated workspaces.

### 2.3 `POST /api/v2/job-descriptions/parse`
Extracts structured role profiles.
- **Request Body**: `{"title": "Role Title", "description": "Job text..."}`
- **Response**: `{"title": "...", "required_skills": [...], "preferred_skills": [...], "min_years_experience": 4, "education": [...], "responsibilities": [...]}`

### 2.4 `POST /api/v2/agents/query`
Executes agentic hybrid RAG workflow with query decomposition and verified citations.
- **Request Body**: `{"query": "...", "resume_text": "...", "job_text": "..."}`
- **Response**:
```json
{
  "request_id": "req_1",
  "intent": "resume_audit",
  "sub_queries": ["..."],
  "final_response": "### Evidence-Grounded Analysis...",
  "execution_stages": [...],
  "is_verified": true,
  "citations": [
    {
      "citation_id": "cite_1",
      "document_id": "doc_res_1",
      "section": "Experience",
      "excerpt": "...",
      "confidence": 0.95,
      "page": 1
    }
  ],
  "limitations": []
}
```

### 2.5 `POST /api/v2/interviews/generate`
Generates project-grounded technical questions and expected evaluation concepts.

### 2.6 `GET /api/v2/evaluations/benchmarks`
Returns measured empirical retrieval benchmarks across 100 labeled queries.
