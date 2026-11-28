# Changelog — TalentVerity AI

All notable changes to the TalentVerity AI platform (formerly HireSense-AI) will be documented in this file.

---

## [2.0.0] — 2026-11-28 — Agentic Hybrid RAG Evolution

### Added
- **`talentverity_core`**: Decoupled, presentation-agnostic core intelligence engine.
- **Domain-Aware Chunking**: Specialized chunkers for Resumes (projects, experience, education, certifications, skills) and Job Descriptions (required vs preferred qualifications, responsibilities).
- **Hybrid RAG Engine**: Reciprocal Rank Fusion (RRF, $k=60$) combining BM25 lexical tokenization (preserving `C++`, `C#`, `.NET`, `AWS`) with dense semantic vector representations.
- **Deterministic Citation Verification**: `CitationValidator` verifying exact chunk provenance and excerpt substring presence to eliminate hallucinations.
- **Agentic Orchestrator**: Bounded state machine implementing Intent Routing, Query Decomposition, Adaptive Corrective Retrieval (max 2 retries), and Abstention.
- **TalentVerity Pro Commercial Skill**: Portable agent skill package under `marketplace/agensi/` with standalone CLI scripts (`run_audit.py`, `run_job_analysis.py`, `run_interview_prep.py`, `run_gap_roadmap.py`), templates, references, and `dist/talentverity-pro-v2.0.0.zip`.
- **Enterprise React Frontend**: High-performance UI in `frontend/web/` using React 18, TypeScript, Vite, Tailwind CSS, Lucide icons, and the official warm off-white (`#F8F7F2`) and deep navy (`#142B4A`) design system.
- **FastAPI v2 Endpoints**: Added `/api/v2/health`, `/api/v2/workspaces`, `/api/v2/job-descriptions/parse`, `/api/v2/agents/query`, `/api/v2/interviews/generate`, `/api/v2/evaluations/benchmarks`.
- **Model Context Protocol (MCP) Server**: JSON-RPC stdio server exposing 5 verified intelligence tools in `mcp_server/server.py`.
- **Reproducible Evaluation Benchmark**: 100 labeled queries in `evaluations/benchmarks/benchmark_queries.json` and automated evaluator `evaluations/evaluate_rag.py`.
- **Comprehensive Test Suite**: 41 automated Pytest unit and integration tests covering agents, RAG, API v2, MCP, and marketplace packaging.

### Changed
- Rebranded customer-facing product from **HireSense-AI** to **TalentVerity AI**.
- Preserved existing Streamlit app in `frontend/legacy_streamlit/` for backward compatibility.
- Updated FastAPI startup events from deprecated `@app.on_event` to modern async `lifespan`.

---

## [1.0.0] — 2026-07-07 — Baseline HireSense-AI
- Initial prototype with Streamlit frontend, single `/analyze` multipart route, heuristic ATS weighted scoring, and basic TF-IDF cosine similarity.
