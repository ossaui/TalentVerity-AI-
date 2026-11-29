# TalentVerity AI — Agentic RAG Talent & Career Intelligence Platform

*Formerly HireSense-AI*

> **Intelligence, verified.**
> Every candidate evaluation, requirement match, and interview question is grounded in a verifiable excerpt from a real document — not model guesswork.

<p>
  <a href="https://talentverityai.netlify.app"><img alt="Live Demo" src="https://img.shields.io/badge/live%20demo-talentverityai.netlify.app-142B4A?style=flat-square&logo=netlify&logoColor=white"></a>
  <a href="https://talentverity-api.onrender.com/docs"><img alt="API Docs" src="https://img.shields.io/badge/API%20docs-Swagger%20UI-009688?style=flat-square&logo=fastapi&logoColor=white"></a>
  <img alt="Python" src="https://img.shields.io/badge/python-3.12%2B-3776AB?style=flat-square&logo=python&logoColor=white">
  <img alt="FastAPI" src="https://img.shields.io/badge/FastAPI-0.115-009688?style=flat-square&logo=fastapi&logoColor=white">
  <img alt="React" src="https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=black">
  <img alt="PostgreSQL" src="https://img.shields.io/badge/PostgreSQL-15%2B-4169E1?style=flat-square&logo=postgresql&logoColor=white">
  <img alt="License" src="https://img.shields.io/badge/license-Unlicense-blue?style=flat-square">
  <img alt="Version" src="https://img.shields.io/badge/version-2.0.0-brightgreen?style=flat-square">
</p>

---

## Live Deployment

| Surface | URL | Host |
| :--- | :--- | :--- |
| **Web application** | <https://talentverityai.netlify.app> | Netlify (static React build) |
| **REST API** | <https://talentverity-api.onrender.com> | Render (Docker) |
| **Interactive API docs** | <https://talentverity-api.onrender.com/docs> | Swagger UI |
| **Health check** | <https://talentverity-api.onrender.com/api/v2/health> | JSON |
| **Database** | Render managed PostgreSQL 16 | Private network only |

> **First request may take ~50 s.** The API runs on Render's free tier, which spins down after ~15 minutes of inactivity. It stays warm afterwards.

![TalentVerity AI landing page](docs/assets/app-landing.png)

---

## Table of Contents

1. [Overview](#1-overview)
2. [Feature Highlights](#2-feature-highlights)
3. [Architecture](#3-architecture)
4. [Retrieval & Verification Pipeline](#4-retrieval--verification-pipeline)
5. [Measured RAG Benchmarks](#5-measured-rag-benchmarks)
6. [Technology Stack](#6-technology-stack)
7. [Quickstart (Local)](#7-quickstart-local)
8. [Configuration](#8-configuration)
9. [API Surface](#9-api-surface)
10. [Deployment](#10-deployment)
11. [Testing](#11-testing)
12. [Project Structure](#12-project-structure)
13. [Documentation Index](#13-documentation-index)
14. [Troubleshooting](#14-troubleshooting)
15. [Responsible AI](#15-responsible-ai)
16. [License](#16-license)

---

## 1. Overview

High-volume recruiting has two failure modes. Generic LLMs invent credentials, degrees, and employment dates. Traditional ATS keyword matching misses semantic equivalents — "event-driven architecture" never matches "message queue", and `C#` gets tokenised as `C`.

**TalentVerity AI** is a multi-tenant Agentic Hybrid RAG platform that fixes both:

- **Retrieval that survives synonyms.** Domain-aware chunking, sparse BM25 (with `C++`, `C#`, `.NET`, `Node.js` preserved as single tokens), dense semantic search, and Reciprocal Rank Fusion (`k=60`).
- **Answers you can audit.** Every claim is validated by a deterministic substring-offset check against the source document. If the quoted span cannot be located at the exact offsets, the citation is rejected — no "close enough" citations.
- **Strict tenant isolation.** Documents, chunks, analyses, conversations, and career preferences are all scoped by `workspace_id`; one user cannot read or cite another's data.

It ships as one shared intelligence engine with three front doors: the **web app**, the **REST API**, and the **TalentVerity Pro** agent skill / MCP server.

---

## 2. Feature Highlights

### Resume Intelligence
Three-stage deterministic qualification matrix, ATS scoring, and resume version comparison. Upload v1 → v2 → v3 of the same resume and see exactly which skills were added, removed, and how requirement coverage moved.

### Agent Workspace
Multi-turn document intelligence with a visible context panel (active workspace, authorized resumes, linked analysis, indexing status) and verifiable citations showing the source excerpt, section, and confidence.

### Interview Studio
Technical questions generated strictly from cited resume evidence and the target job description, plus interview evaluation workflows.

### Career Intelligence & Market Analytics
User-configurable target role, level, location, and remote preference per workspace. Skill-demand frequencies are aggregated from the workspace's own documents, with an optional empirical benchmark view.

### Knowledge Base
Document upload with magic-byte and null-byte validation (PDF, DOCX, TXT), per-workspace indexing, and deletion.

### Reports & Evidence
Saved analysis sessions, exportable evidence tables, and a full audit trail of what was cited and why.

### Help & Onboarding
An 8-step onboarding checklist tracked against real database records, nine feature modules, the complete 13-step career-improvement workflow, and contextual troubleshooting.

### Multi-User Security
Bcrypt password hashing (12 rounds), stateless HMAC-SHA256 JWTs, and workspace partitioning enforced at the query layer.

---

## 3. Architecture

```mermaid
flowchart TD
    User["Authenticated User / Recruiter / Candidate"] --> UI["TalentVerity Web (React 18 + Tailwind)"]
    User --> Skill["TalentVerity Pro Skill (Agensi / Claude Code / Cursor)"]
    User --> MCP["MCP Server (stdio)"]

    UI --> AuthAPI["FastAPI Auth (/api/v2/auth/*)"]
    UI --> V2API["FastAPI V2 Engine (/api/v2/*)"]
    Skill --> Core["Shared Intelligence Engine"]
    MCP --> Core
    V2API --> Core

    subgraph DataIsolation["Multi-Tenant Data Layer"]
        DB["PostgreSQL / SQLite (SQLAlchemy 2.0)"]
        UserRec["User (bcrypt hash)"]
        WsRec["Workspace (workspace_id)"]
        DocRec["DocumentRecords (v1, v2, v3...)"]
        AnlRec["AnalysisRecords (saved sessions)"]
        ConvRec["ConversationRecords (chat history)"]
        UserRec --> WsRec
        WsRec --> DocRec
        WsRec --> AnlRec
        WsRec --> ConvRec
    end

    subgraph CoreEngine["Intelligence Engine"]
        Ingest["Magic-byte & null-byte upload validator"]
        Chunker["Domain-aware resume / JD chunker"]
        BM25["Sparse BM25 (C++, C#, .NET preserved)"]
        Dense["Dense cosine semantic search"]
        RRF["Reciprocal Rank Fusion (k=60)"]
        Verifier["Deterministic substring-offset verifier"]
        Router["Multi-intent router & orchestrator"]
    end

    V2API --> DataIsolation
    Core --> CoreEngine
```

The router classifies each request as `CONVERSATION`, `CAPABILITIES`, `CONCEPT_EXPLANATION`, or `DOCUMENT_QUERY` before retrieval runs, so small talk never triggers a document search and grounded questions never fall through to a generic answer.

---

## 4. Retrieval & Verification Pipeline

1. **Ingest** — file type is validated from magic bytes, not the extension; null bytes are rejected; text is extracted with PyMuPDF / python-docx / pdfplumber.
2. **Chunk** — resume- and JD-aware splitting that keeps bullet points, dates, and section headers intact.
3. **Index** — BM25 lexical index plus dense embeddings, both stored per workspace.
4. **Fuse** — Reciprocal Rank Fusion (`k=60`) merges the two ranked lists without score-scale calibration.
5. **Verify** — each supporting quote is located in the source text at exact offsets; a failed offset check drops the citation instead of weakening it.
6. **Respond** — the answer, citations, section locations, and confidence are returned together.

---

## 5. Measured RAG Benchmarks

Evaluated over **100 labelled technical requirement queries** on commodity hardware (AMD Ryzen 5 5625U, 16 GB RAM):

| Configuration | Precision@5 | Recall@5 | MRR | NDCG@5 | P95 latency | Memory | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| TF-IDF baseline (legacy) | 0.210 | 0.650 | 0.612 | 0.584 | ~18 ms | ~45 MB | Legacy |
| BM25 lexical | 0.260 | 0.833 | 0.787 | 0.762 | 0.11 ms | ~52 MB | Component |
| Dense semantic | 0.264 | 0.833 | 0.783 | 0.760 | 1.03 ms | ~120 MB | Component |
| **Hybrid RRF (k=60)** | **0.278** | **0.844** | **0.791** | **0.778** | **1.19 ms** | **~128 MB** | **Production default** |
| Hybrid + cross-encoder | 0.285 | 0.848 | 0.798 | 0.784 | 185 ms | ~240 MB | Optional, high compute |

Full methodology: [docs/RAG_EVALUATION_REPORT.md](docs/RAG_EVALUATION_REPORT.md).

---

## 6. Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **API** | Python 3.12+, FastAPI 0.115, Pydantic v2, Uvicorn |
| **Data** | SQLAlchemy 2.0, PostgreSQL 15+ (production), SQLite (local) |
| **Retrieval** | `rank-bm25`, NumPy, scikit-learn, Reciprocal Rank Fusion |
| **Documents** | PyMuPDF, pdfplumber, python-docx |
| **Auth** | PyJWT (HS256), bcrypt |
| **Web** | React 18, TypeScript, Vite, Tailwind CSS, Lucide icons |
| **Infra** | Docker, Render (API + PostgreSQL), Netlify (static build) |

---

## 7. Quickstart (Local)

### Prerequisites

Python 3.12+, Node.js 20+, and (optionally) PostgreSQL 15+. SQLite works with zero setup.

### 7.1 Backend

```bash
cd HireSense-AI
python -m venv .venv
source .venv/Scripts/activate      # Windows (Git Bash) — use .venv/bin/activate on macOS/Linux
pip install -r requirements.txt

export PYTHONPATH=.                # PowerShell: $env:PYTHONPATH="."
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

- API: <http://127.0.0.1:8000>
- Swagger UI: <http://127.0.0.1:8000/docs>
- Health: <http://127.0.0.1:8000/api/v2/health>

Tables are created automatically on startup, and a `default` workspace plus a guest user are seeded so the app is usable immediately.

### 7.2 Frontend

```bash
cd HireSense-AI/frontend/web
npm install
npm run dev
```

Open <http://localhost:5180>. The Vite dev server proxies `/api` and `/analyze` to `http://127.0.0.1:8000`, so no CORS setup is needed locally. To point the frontend at a remote API instead, set `VITE_API_URL` before building.

---

## 8. Configuration

Environment variables are read from the process environment or `HireSense-AI/.env` (start from [`.env.example`](HireSense-AI/.env.example)).

| Variable | Default | Purpose |
| :--- | :--- | :--- |
| `ENVIRONMENT` | `development` | Deployment label |
| `DATABASE_URL` | `sqlite:///./hiresense.db` | SQLAlchemy URL. `postgres://` and `postgresql://` are normalised to the `psycopg2` driver automatically |
| `JWT_SECRET_KEY` | dev placeholder | **Set in production.** `python -c "import secrets; print(secrets.token_hex(32))"` |
| `JWT_ALGORITHM` | `HS256` | Token signing algorithm |
| `JWT_EXPIRATION_HOURS` | `168` | Token lifetime |
| `BACKEND_CORS_ORIGINS` | localhost dev origins | Comma-separated browser origins allowed to call the API |
| `USE_SENTENCE_TRANSFORMERS` | `false` | Enable transformer embeddings (heavy; leave off on small instances) |
| `LLM_PROVIDER` | `template` | `template` keeps generation offline and deterministic |
| `OPENAI_API_KEY` | unset | Only needed for an external LLM provider |

Never commit a real `.env`, `JWT_SECRET_KEY`, or database URL containing credentials.

---

## 9. API Surface

Base path `/api/v2`. Authenticated routes expect `Authorization: Bearer <jwt>`.

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/health` | Liveness, version, engine capabilities |
| `POST` | `/auth/signup` | Create account, returns JWT |
| `POST` | `/auth/signin` | Exchange credentials for JWT |
| `GET` | `/auth/me` | Current user profile |
| `POST` | `/auth/signout` | Invalidate client session |
| `POST` | `/auth/forgot-password` | Password reset request |
| `GET`/`POST` | `/workspaces` | List / create workspaces |
| `GET` | `/workspaces/{id}/analytics` | Workspace usage analytics |
| `GET` | `/documents` | List indexed documents |
| `POST` | `/documents/upload` | Upload PDF/DOCX/TXT and index it |
| `DELETE` | `/documents/{id}` | Remove a document and its chunks |
| `POST` | `/job-descriptions/parse` | Parse a job description into requirements |
| `POST` | `/agents/query` | Grounded, cited question answering |
| `POST` | `/interviews/generate` | Evidence-based interview questions |
| `GET` | `/evaluations/benchmarks` | Retrieval benchmark results |
| `POST`/`GET` | `/analyses` | Save / list screening sessions |
| `GET`/`DELETE` | `/analyses/{id}` | Fetch / delete a session |
| `GET`/`POST` | `/conversations` | Chat history |
| `GET`/`POST` | `/conversations/{id}/messages` | Read / append messages |
| `GET` | `/resumes` | Resume versions for the workspace |
| `POST` | `/resumes/upload-version` | Add a new resume version |
| `POST` | `/resumes/compare` | Diff two versions |
| `POST` | `/resumes/improve` | Evidence-grounded improvement suggestions |
| `POST` | `/resumes/generate-improved` | Generate an improved resume draft |
| `GET`/`POST` | `/career/preferences` | Target role, level, location, remote |
| `GET` | `/career/opportunities` | Opportunity radar |
| `GET` | `/market/analytics` | Skill-demand frequencies |
| `GET` | `/onboarding/progress` | Onboarding checklist state |

Legacy endpoints `/health`, `/skills/catalog`, and `/analyze` remain available for backward compatibility. Full reference: [docs/API_REFERENCE.md](docs/API_REFERENCE.md).

Example:

```bash
curl -s -X POST https://talentverity-api.onrender.com/api/v2/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"you@example.com","password":"SecurePassword123!","full_name":"Your Name"}'
```

---

## 10. Deployment

Both environments are declared in the repository — no dashboard click-ops required beyond the initial connection.

### 10.1 API + Database on Render

[`render.yaml`](render.yaml) is a Render Blueprint that provisions the web service and managed PostgreSQL together:

- **Service**: `talentverity-api` — Docker runtime, `rootDir: HireSense-AI`, health check `/api/v2/health`
- **Database**: `talentverity-db` — PostgreSQL, injected as `DATABASE_URL`
- **`JWT_SECRET_KEY`** is generated by Render and stored server-side
- **Port**: the container binds `0.0.0.0:$PORT` (Render's default is `10000`)

Steps: Render Dashboard → **New → Blueprint** → select this repository → **Apply**. Then set `BACKEND_CORS_ORIGINS` to your frontend origin and redeploy.

Manual setup (no Blueprint): Docker runtime, root directory `HireSense-AI`, Dockerfile `./Dockerfile`, health check `/api/v2/health`, plus the environment variables from [Configuration](#8-configuration).

> **Do not leave `DATABASE_URL` on SQLite in production.** Render's filesystem is ephemeral — accounts, uploads, and analyses would vanish on every deploy. The Blueprint wires PostgreSQL automatically.

### 10.2 Web App on Netlify

[`netlify.toml`](netlify.toml) sets `base = HireSense-AI/frontend/web`, build `npm run build`, publish `dist`, and an SPA rewrite so client-side routes survive a refresh.

1. Netlify → **Add new site** → import this repository (build settings come from `netlify.toml`).
2. Add environment variable `VITE_API_URL = https://talentverity-api.onrender.com`.
3. Deploy. Vite inlines environment variables at **build time**, so any change requires **Deploys → Clear cache and deploy site**.

### 10.3 CORS: the one setting people get wrong

`BACKEND_CORS_ORIGINS` must contain the frontend origin **exactly** — scheme included, no trailing slash:

```
https://talentverityai.netlify.app
```

A mismatch produces `400 Disallowed CORS origin` on preflight while normal HTTP calls still return `200` from a terminal, which makes the failure easy to misdiagnose. The value is empty unless you set it, so a blank `BACKEND_CORS_ORIGINS` blocks *all* browser traffic.

Other deployment notes: free Render instances sleep after ~15 minutes idle (first request ~50 s), free PostgreSQL expires after 30 days, and free instances have 512 MB RAM — size accordingly for large PDF batches.

---

## 11. Testing

```bash
export PYTHONPATH=HireSense-AI
python -m pytest HireSense-AI/tests -v
```

The suite in [`HireSense-AI/tests`](HireSense-AI/tests) covers:

- `test_multi_user.py` — bcrypt signup, JWT issuance, cross-tenant citation isolation
- `test_persistence_and_versions.py` — analysis CRUD, resume version bumps, version comparison, improvement suggestions
- `test_regression_acceptance.py` — end-to-end batch upload, persistence across navigation and sign-out/sign-in
- `test_rag_pipeline.py` — multi-intent routing (conversation, capabilities, concept explanations, grounded queries)
- `test_api.py`, `test_scorer.py`, `test_cleaner.py`, `test_skills.py`, plus `retrieval/`, `agents/`, `api/`, `marketplace/`, `unit/` sub-suites

Latest recorded run: [docs/TEST_RESULTS.md](docs/TEST_RESULTS.md).

---

## 12. Project Structure

```
.
├── render.yaml                  # Render Blueprint: API service + PostgreSQL
├── netlify.toml                 # Netlify build config for the React app
├── HireSense-AI/
│   ├── Dockerfile               # Production image (binds 0.0.0.0:$PORT)
│   ├── app/
│   │   ├── main.py              # FastAPI app, CORS, static mount
│   │   ├── config.py            # Pydantic settings & URL normalisation
│   │   ├── api/                 # v2 routes, auth routes, legacy routes
│   │   ├── database/            # engine, session, seeding, models
│   │   ├── services/            # auth, retrieval, verification, RAG engine
│   │   └── ...
│   ├── frontend/web/            # React 18 + Vite + Tailwind SPA
│   └── tests/                   # pytest suite
├── docs/                        # Architecture, API, deployment, security docs
├── marketplace/                 # TalentVerity Pro skill submission package
└── dist/                        # Packaged agent-skill releases
```

---

## 13. Documentation Index

| Document | Contents |
| :--- | :--- |
| [ARCHITECTURE.md](docs/ARCHITECTURE.md) | System design and component boundaries |
| [API_REFERENCE.md](docs/API_REFERENCE.md) | Every endpoint, payload, and response |
| [AUTHENTICATION_ARCHITECTURE.md](docs/AUTHENTICATION_ARCHITECTURE.md) | JWT lifecycle and tenant isolation |
| [MULTI_USER_ARCHITECTURE.md](docs/MULTI_USER_ARCHITECTURE.md) | Workspace partitioning model |
| [DEPLOYMENT_GUIDE.md](docs/DEPLOYMENT_GUIDE.md) | Render, Netlify, VPS, and systemd paths |
| [SECURITY_AND_PRIVACY.md](docs/SECURITY_AND_PRIVACY.md) | Threat model and data handling |
| [RAG_EVALUATION_REPORT.md](docs/RAG_EVALUATION_REPORT.md) | Benchmark methodology and results |
| [TEST_RESULTS.md](docs/TEST_RESULTS.md) | Verification run records |
| [KNOWN_LIMITATIONS.md](docs/KNOWN_LIMITATIONS.md) | Known gaps and roadmap |
| [UI_DESIGN_SYSTEM.md](docs/UI_DESIGN_SYSTEM.md) | Palette, typography, components |
| [MCP_SETUP.md](docs/MCP_SETUP.md) | Model Context Protocol server setup |
| [MARKETPLACE_GUIDE.md](docs/MARKETPLACE_GUIDE.md) | TalentVerity Pro skill packaging |
| [AGENSI_SUBMISSION_GUIDE.md](marketplace/submission/AGENSI_SUBMISSION_GUIDE.md) | Marketplace submission steps |

---

## 14. Troubleshooting

| Symptom | Cause | Fix |
| :--- | :--- | :--- |
| `400 Disallowed CORS origin` in the browser console | Origin not in `BACKEND_CORS_ORIGINS`, or value blank | Set the exact origin (scheme, no trailing slash), redeploy |
| First request takes ~50 s | Render free instance woke from sleep | Expected; upgrade the instance to avoid |
| Login works in curl but not in the browser | Frontend built without `VITE_API_URL` | Set the variable in Netlify, clear cache and redeploy |
| `500` on a fresh deployment's first signup | Postgres `users.id` sequence behind the seeded guest row | Fixed in `app/database/session.py`; ensure you run a current build |
| Uploads rejected | Non-PDF/DOCX/TXT file or null bytes | Validate the file; see `/api/v2/health` for engine status |
| Data disappears after redeploy | `DATABASE_URL` still pointing at SQLite | Attach the Render PostgreSQL instance and use its internal URL |

---

## 15. Responsible AI

TalentVerity AI is **decision support**, not decision automation:

1. **Human in the loop** — outputs are factual qualification mappings for recruiters and applicants; the platform never takes adverse employment actions.
2. **No fabrication** — improvement suggestions use factual templates and explicit placeholders (`[insert verified improvement]`) instead of inventing credentials.
3. **Non-discrimination** — protected characteristics (age, gender, ethnicity, disability, marital status, photographs) are stripped and ignored during evaluation.
4. **Verifiable by design** — a claim without a matching source offset is not shown.

See [docs/SECURITY_AND_PRIVACY.md](docs/SECURITY_AND_PRIVACY.md).

---

## 16. License

Released into the public domain under the [Unlicense](LICENSE). Use it, modify it, sell it — no attribution required.
