# TalentVerity AI — Agentic RAG Talent & Career Intelligence Platform
*Formerly HireSense-AI*

> **Tagline**: *Intelligence, verified.*  
> **Version**: `2.0.0` | **Status**: Production-Quality Architecture Verified  
> **Repository**: [https://github.com/ossaui/TalentVerity-AI-](https://github.com/ossaui/TalentVerity-AI-)

---

## 1. Overview

**TalentVerity AI** (formerly **HireSense-AI**) is a production-grade Agentic Hybrid RAG (Retrieval-Augmented Generation) Talent and Career Intelligence Platform.

Unlike generic chatbot wrappers that hallucinate credentials or generate unverified advice, TalentVerity AI enforces strict factual grounding: every candidate assessment, matched skill, and interview question is cross-referenced with exact source citations, character offsets, and SHA-256 document fingerprints.

```mermaid
flowchart TD
    User["User / Hiring Manager / Candidate"] --> UI["TalentVerity Enterprise Web (React/Tailwind)"]
    User --> CLI["TalentVerity Pro Skill (Agensi / Claude Code / Cursor)"]
    User --> MCP["Model Context Protocol Server (MCP)"]

    UI --> API["FastAPI Backend (/api/v2)"]
    MCP --> Core["talentverity_core (Shared Intelligence Engine)"]
    CLI --> Core
    API --> Core

    subgraph CoreEngine ["talentverity_core"]
        Ingest["Document Ingestion & Hash Validator"]
        Chunker["Domain-Aware Chunking (Projects & Requirements)"]
        BM25["Sparse BM25 (Preserving C++, C#, AWS, SQL)"]
        Dense["Dense Semantic Embeddings"]
        RRF["Reciprocal Rank Fusion (k=60)"]
        Verifier["Deterministic Citation Verifier"]
        Orchestrator["Bounded Agentic Orchestrator"]
    end

    Core --> CoreEngine
```

---

## 2. Core Interfaces

TalentVerity AI exposes four unified interfaces powered by the same shared core intelligence engine (`talentverity_core`):

1. **TalentVerity Web**: Modern React 18, TypeScript, Vite, and Tailwind CSS enterprise interface featuring a warm off-white (`#F8F7F2`) and deep navy (`#142B4A`) design system, 3-stage requirement-to-evidence workflow, conversational agent workspace, and real-time citation inspector.
2. **TalentVerity API**: Modern versioned FastAPI backend exposing `/api/v2/*` endpoints alongside backward-compatible legacy routes (`/analyze`, `/health`).
3. **TalentVerity MCP Server**: Model Context Protocol stdio server exposing verified tools (`parse_resume`, `analyse_job_description`, `retrieve_resume_evidence`, `analyse_resume_compatibility`, `generate_interview_guide`) to AI agents.
4. **TalentVerity Pro Skill**: Commercially distributable agent skill package for **Agensi**, **Claude Code**, **Codex**, and **Cursor** (`dist/talentverity-pro-v2.0.0.zip`) with zero required cloud runtime costs.

---

## 3. Technology Stack

- **Backend & Core Engine**: Python 3.13, FastAPI, Pydantic v2, SQLAlchemy 2.0, NumPy, Scikit-learn, PyMuPDF, python-docx, rank-bm25.
- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, Lucide Icons.
- **Legacy Frontend**: Streamlit dashboard preserved under `frontend/legacy_streamlit/`.
- **Retrieval & RAG**: Sparse BM25 + Dense vector embeddings merged via Reciprocal Rank Fusion (RRF, $k=60$) with deterministic substring citation verification.
- **Evaluation**: 100 labeled technical requirement queries benchmark suite.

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

## 5. Quick Start

### 5.1 Backend & API
```powershell
cd HireSense-AI
python -m pytest tests -v
uvicorn app.main:app --reload --port 8000
```
Visit API Documentation: [http://localhost:8000/docs](http://localhost:8000/docs)  
Visit Web UI: [http://localhost:8000/](http://localhost:8000/) (serves production React build)

### 5.2 React Web Frontend (Development Mode)
```powershell
cd HireSense-AI/frontend/web
npm install
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

### 5.3 Legacy Streamlit Dashboard
```powershell
cd HireSense-AI
streamlit run frontend/legacy_streamlit/streamlit_app.py
```

### 5.4 Model Context Protocol (MCP) Server
Add to your client configuration (`claude_desktop_config.json`):
```json
{
  "mcpServers": {
    "talentverity": {
      "command": "python",
      "args": ["-m", "mcp_server.server"],
      "cwd": "/path/to/HireSense-AI/HireSense-AI"
    }
  }
}
```

### 5.5 TalentVerity Pro Commercial Skill Package
```powershell
# Build release ZIP
python scripts/package_marketplace_skill.py
# Output: dist/talentverity-pro-v2.0.0.zip (SHA-256 verified)
```

---

## 6. Security, Ethics, and Licensing

- **Human in the Loop**: TalentVerity AI is strictly an evidence-support system. It **never** autonomously hires or rejects candidates.
- **Privacy & Workspace Isolation**: All documents are processed locally; zero data is used for third-party model training without consent.
- **License**: The original codebase is subject to the `LICENSE` (Unlicense public domain dedication). Commercial skill distribution is provided as a standalone proprietary agent bundle under `marketplace/agensi/`.
