# TalentVerity AI — Agentic RAG Talent & Career Intelligence Platform
*Formerly HireSense-AI*

> **Tagline**: *Intelligence, verified.*  
> **Version**: `2.0.0` | **Status**: Production-Quality Multi-User Architecture  
> **Repository**: [https://github.com/ossaui/TalentVerity-AI-](https://github.com/ossaui/TalentVerity-AI-)  
> **Active Feature Branch**: `feature/hiresense-v2-agentic-rag`

---

## 1. Overview & Business Problem

In high-volume recruitment and technical career planning, generic LLMs frequently hallucinate candidate credentials, degrees, and employment dates, while traditional applicant tracking systems (ATS) rely on brittle keyword matching that misses semantic equivalents and technical synonyms.

**TalentVerity AI** is a production-grade Agentic Hybrid RAG (Retrieval-Augmented Generation) Talent and Career Intelligence Platform. It combines domain-aware chunking, sparse BM25 tokenization, dense semantic vector embeddings, Reciprocal Rank Fusion (RRF, $k=60$), and deterministic substring offset verification to guarantee that **every candidate evaluation, requirement match, and interview question is grounded in verifiable document evidence.**

```mermaid
flowchart TD
    User["Authenticated User / Recruiter / Candidate"] --> UI["TalentVerity Enterprise Web (React 18 / Tailwind)"]
    User --> Skill["TalentVerity Pro Skill (Agensi / Claude Code / Cursor)"]
    User --> MCP["Model Context Protocol Server (MCP stdio)"]

    UI --> AuthAPI["FastAPI Auth Routes (/api/v2/auth/*)"]
    UI --> V2API["FastAPI V2 Engine (/api/v2/*)"]
    Skill --> Core["talentverity_core (Shared Intelligence Engine)"]
    MCP --> Core
    V2API --> Core

    subgraph DataIsolation ["Multi-Tenant Data Layer"]
        DB["PostgreSQL / SQLite (SQLAlchemy 2.0)"]
        UserRec["User (Bcrypt Hash)"]
        WsRec["Workspace (workspace_id)"]
        DocRec["DocumentRecords (v1, v2, v3...)"]
        AnlRec["AnalysisRecords (Saved Sessions)"]
        ConvRec["ConversationRecords (Chat History)"]
        WsRec --> DocRec
        WsRec --> AnlRec
        WsRec --> ConvRec
    end

    subgraph CoreEngine ["talentverity_core Engine"]
        Ingest["Magic Byte & Null-Byte Security Validator"]
        Chunker["Domain-Aware Resume & Job Chunker"]
        BM25["Sparse BM25 (C++, C#, AWS, SQL Preserved)"]
        Dense["Dense Cosine Semantic Search"]
        RRF["Reciprocal Rank Fusion (k=60)"]
        Verifier["Deterministic Substring Offset Verifier"]
        Orchestrator["Agentic Multi-Intent Router & Orchestrator"]
    end

    V2API --> DataIsolation
    Core --> CoreEngine
```

---

## 2. Core Architectural Capabilities

### 2.1 Multi-User Authentication & Strict Tenant Isolation
- **Bcrypt Hashing**: Adaptive 12-round salt work factor for password security.
- **Stateless JWT**: HMAC-SHA256 tokens with configurable expiration (default 24h).
- **Workspace Partitioning**: All documents, chunks, screening analyses, conversations, and career preferences are strictly scoped by `workspace_id`. User A cannot view, retrieve, or cite User B's records.

### 2.2 Persistent Resume Intelligence Sessions
- **Full State Persistence**: Screened candidate batches persist across tab navigation, browser refresh, and sign-out/sign-in cycles.
- **Analysis Toolbar**: Real-time save status badge (`Saving...`, `Saved to Workspace`, `Save failed`), session history dropdown, and one-click "Ask AI about this analysis" handoff.
- **No Mock Fallback for Authenticated Users**: Zero automatic injection of demo data; empty workspaces start cleanly at zero.

### 2.3 Resume Version Control & Improvement Assistant ("My Resumes")
- **Multi-Version Tracking**: Upload updated resume drafts (v1, v2, v3) preserving historical records.
- **Version Comparison**: Side-by-side delta calculation highlighting newly added skills, removed skills, and requirement coverage gains against target job specifications.
- **Evidence-Grounded Improvement**: Actionable bullet point suggestions requiring confirmed metrics (`[insert verified improvement]`), preventing unverified credential fabrication.
- **ATS Markdown Export**: Instant generation of ATS-friendly clean markdown resume drafts.

### 2.4 Agent Workspace with Factual Grounding
- **Visible Context Panel**: Displays active workspace, authorized resumes, linked screening analysis, and indexing status.
- **Multi-Intent Router**: Accurately classifies conversational pleasantries (`CONVERSATION`), feature overviews (`CAPABILITIES`), CS engineering concepts (`CONCEPT_EXPLANATION`), and grounded document queries (`DOCUMENT_QUERY`).
- **Verifiable Citations**: Inspect exact source excerpts, section locations, and confidence metrics.

### 2.5 Integrated Documentation & User Guide (`HelpGuidePage`)
- **8-Step Interactive Onboarding Checklist**: Live progress tracked directly against backend database records.
- **9 Feature-Specific Modules**: Complete walkthroughs, inputs, instructions, expected outputs, and operational limitations.
- **The Complete Career Improvement Workflow**: 13-step sequential roadmap.
- **Troubleshooting Guide**: Contextual recovery steps for upload, indexing, and session errors.

### 2.6 Dynamic Career & Labour Market Analytics
- **User-Configurable Roles**: Set target position, experience level, location, and remote preferences per workspace.
- **Dynamic Skill Frequencies**: Aggregates requirement demand from actual workspace documents, with explicit toggle to view the 250-listing empirical AI Engineer benchmark.

---

## 3. Technology Stack

- **Backend & Core Engine**: Python 3.12 / 3.13, FastAPI, Pydantic v2, SQLAlchemy 2.0, NumPy, Scikit-learn, PyMuPDF, python-docx, rank-bm25, PyJWT, Bcrypt.
- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, Lucide Icons, unified enterprise palette (`#F8F7F2` off-white, `#142B4A` deep navy).
- **Databases Supported**: PostgreSQL 15+ (production recommendation) and SQLite (zero-config local development).
- **Retrieval & RAG**: Sparse BM25 + Dense vector embeddings merged via Reciprocal Rank Fusion (RRF, $k=60$) with deterministic substring offset verification.

---

## 4. Measured RAG Benchmark Results

Evaluated across **100 labeled technical requirement queries** on commodity hardware (**AMD Ryzen 5 5625U CPU, 16GB RAM**):

| Architecture Configuration | Precision@5 | Recall@5 | MRR | NDCG@5 | P95 Latency | Memory | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **TF-IDF Baseline (Legacy)** | 0.210 | 0.650 | 0.612 | 0.584 | ~18 ms | ~45 MB | Legacy |
| **BM25 Lexical** | 0.260 | 0.833 | 0.787 | 0.762 | 0.11 ms | ~52 MB | Component |
| **Dense Semantic** | 0.264 | 0.833 | 0.783 | 0.760 | 1.03 ms | ~120 MB | Component |
| **Hybrid RRF (k=60)** | **0.278** | **0.844** | **0.791** | **0.778** | **1.19 ms** | **~128 MB** | **Production Default** |
| **Hybrid + Cross-Encoder** | 0.285 | 0.848 | 0.798 | 0.784 | 185 ms | ~240 MB | Optional High-Compute |

*Key finding: Hybrid RRF delivers +32.3% precision improvement over baseline with an ultra-responsive 1.19 ms latency.*

---

## 5. Automated Verification Suite

The repository contains **52 passing automated tests** covering security, multi-tenancy, state persistence, RAG routing, and MCP tools:

```powershell
$env:PYTHONPATH="HireSense-AI"; python -m pytest HireSense-AI/tests -v
============================= 52 passed in 5.80s ==============================
```

- `test_regression_acceptance.py`: End-to-end 6-resume batch upload, DB persistence across navigation, sign-out/sign-in restoration, and backend restart re-instantiation.
- `test_persistence_and_versions.py`: Analysis CRUD, resume version bump (v1 -> v2), version comparison, and improvement suggestions.
- `test_multi_user.py`: Bcrypt signup, JWT token issuance, and strict cross-tenant citation isolation.
- `test_rag_pipeline.py`: Multi-intent routing (conversation, capabilities, concept explanations, grounded queries).
- `test_agents.py`, `test_rag.py`, `test_v2_api.py`, `test_mcp.py`: Core chunking, RRF fusion, and MCP tool schemas.

---

## 6. How to Run Locally

### 6.1 Backend API (FastAPI)
```powershell
cd HireSense-AI
$env:PYTHONPATH="."
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```
- Swagger Documentation: [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)
- Healthcheck: [http://127.0.0.1:8000/api/v2/health](http://127.0.0.1:8000/api/v2/health)

### 6.2 Frontend Web App (React 18 + Vite)
```powershell
cd HireSense-AI/frontend/web
npm install
npm run dev
```
Open [http://localhost:5180](http://localhost:5180) in your browser *(runs on port 5180 to avoid collision with ClassPulse)*.

---

## 7. Commercial Agensi Skill: TalentVerity Pro

`TalentVerity Pro` is packaged as an independent commercial AI agent skill for **Agensi**, **Claude Code**, **Codex**, and **Cursor**:
- **Distribution Package**: `dist/talentverity-pro-v1.0.0.zip` (47.82 KB)
- **SHA-256 Checksum**: `842df3f3512d037e50462eec4652e988ce3df80ddbf5dadfd5a390155edae3b1`
- **Release Manifest**: `dist/talentverity-pro-v1.0.0-manifest.json`
- **Submission Guide**: [marketplace/submission/AGENSI_SUBMISSION_GUIDE.md](file:///c:/Users/ambar/Documents/HireSense-AI/marketplace/submission/AGENSI_SUBMISSION_GUIDE.md)
- **Proposed Price**: $9.99 (Staged for evaluation; unpublished pending user approval).

---

## 8. Responsible AI & Ethical Governance

TalentVerity AI operates under strict responsible AI invariants:
1. **Decision Support Only**: Factual qualification mapping for human recruiters and applicants. Never automates adverse employment actions.
2. **Anti-Hallucination Policy**: Suggests resume improvements using factual templates and placeholders without fabricating credentials.
3. **Non-Discrimination**: Strips and ignores protected characteristics (age, gender, ethnicity, disability, marital status, or photographs).
