# TalentVerity AI (formerly HireSense-AI)

> **Intelligence, verified.**  
> Production-grade Agentic Hybrid RAG Talent and Career Intelligence Platform.  
> Official Repository: [https://github.com/ossaui/TalentVerity-AI-](https://github.com/ossaui/TalentVerity-AI-)

---

## Overview

**TalentVerity AI** (formerly **HireSense-AI**) upgrades legacy heuristic resume screening into an evidence-grounded talent and career intelligence platform. Powered by the shared core library `talentverity_core`, it unifies lexical BM25 token preservation and dense vector embeddings via Reciprocal Rank Fusion (RRF, $k=60$) with deterministic substring citation verification.

### Core Capabilities

- **Strict Evidence Grounding**: Every skill, requirement evaluation, and interview question links directly to exact character offsets and SHA-256 document fingerprints.
- **Agentic Orchestrator**: Bounded state machine supporting query decomposition, corrective retrieval, and explicit abstention when evidence is insufficient.
- **Enterprise Web UI**: Modern React 18, TypeScript, Vite, and Tailwind CSS interface with warm off-white (`#F8F7F2`) and deep navy (`#142B4A`) design system.
- **Modular FastAPI Backend**: Exposes versioned `/api/v2/*` endpoints while seamlessly preserving backward compatibility with legacy `/analyze`, `/skills/catalog`, and `/health` routes.
- **Model Context Protocol (MCP)**: Native stdio server (`mcp_server.server`) exposing 5 verified talent intelligence tools to AI agent platforms.
- **TalentVerity Pro Skill**: Commercially distributable agent skill package for Agensi, Claude Code, Codex, and Cursor (`dist/talentverity-pro-v2.0.0.zip`).
- **Legacy Compatibility**: Streamlit dashboard preserved under `frontend/legacy_streamlit/`.

---

## Directory Layout

```text
HireSense-AI/
  app/                     FastAPI routes, schemas, database models, and legacy service adapters
  talentverity_core/       Decoupled shared intelligence engine (ingestion, chunking, retrieval, agents)
  frontend/
    web/                   Enterprise React 18 / TypeScript / Vite application
    legacy_streamlit/      Preserved legacy Streamlit dashboard
  mcp_server/              Model Context Protocol (MCP) server
  tests/                   Comprehensive test suite (41 tests: unit, retrieval, agents, marketplace, api)
  datasets/                Sample test resumes and job descriptions
  notebooks/               Experimentation notebooks
  screenshots/             Architecture and UI previews
  Dockerfile               Production container specification
  docker-compose.yml       Multi-service orchestration
  requirements.txt         Production dependencies
  requirements-dev.txt     Development & test dependencies
  requirements-ml.txt      Extended ML & evaluation dependencies
```

---

## Quick Start

### 1. Unified Backend & Web Application
```powershell
# From the application directory
$env:PYTHONPATH="."
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```
- Open [http://localhost:8000](http://localhost:8000) for the React web application.
- Open [http://localhost:8000/docs](http://localhost:8000/docs) for the interactive Swagger API documentation.

### 2. Frontend Development Mode
```powershell
cd frontend/web
npm install
npm run dev
```
- Access Vite development server at [http://localhost:5173](http://localhost:5173).

### 3. Preserved Legacy Streamlit Dashboard
```powershell
streamlit run frontend/legacy_streamlit/streamlit_app.py
```

### 4. Running the Test Suite
```powershell
python -m pytest tests -v
```

---

## Version Control & Repository

- **GitHub Repository**: `https://github.com/ossaui/TalentVerity-AI-.git`
- **Active Feature Branch**: `feature/hiresense-v2-agentic-rag`
