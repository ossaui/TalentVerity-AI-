# TalentVerity AI — Migration Plan & Evolution Matrix
*Formerly HireSense-AI*
*Date: 2026-11-28*

---

## 1. Migration Overview

The migration from **HireSense-AI** to **TalentVerity AI** elevates the product from a heuristic ATS scoring prototype to a multi-interface, agentic, evidence-grounded intelligence platform.

### Core Principles
1. **Preserve Baseline Functionality**: Legacy endpoints (`/health`, `/skills/catalog`, `/analyze`) and Streamlit frontend remain fully operational via compatibility adapters.
2. **Modular Shared Engine (`talentverity_core`)**: Zero coupling between core algorithms and presentation/web frameworks.
3. **Evidence-Grounded RAG**: No fabricated metrics, no ungrounded claims, explicit citations with character offsets.
4. **Hardware Practicality**: Fully functional on local CPU (Ryzen 5 5625U, 16GB RAM) without requiring paid cloud APIs or GPU clusters.

---

## 2. Feature & Module Migration Matrix

| Component | HireSense-AI (Legacy) | TalentVerity AI (Upgraded) | Migration Strategy |
| :--- | :--- | :--- | :--- |
| **Identity & Brand** | HireSense-AI ("Intelligent resume screening") | TalentVerity AI ("Intelligence, verified.") | Rebrand UI, API headers, reports, docs, CLI, and marketplace package. Mention legacy name in docs. |
| **Core Architecture** | Monolithic `app/services/` | Decoupled `talentverity_core/` engine | Refactor extraction, indexing, RAG, and scoring into reusable Python package. |
| **Document Ingestion** | Basic extension check; text decode fallback | Secure Ingestion Pipeline: magic bytes, SHA-256 fingerprint, page offsets, scanned PDF detection | Add `talentverity_core/ingestion/` with strict type allowlist, sanitization, and size limits. |
| **Text Chunking** | Fixed full-document text or line blocks | Domain-Aware Chunking: projects, experience, skills, certifications, JD requirements | Implement structured chunkers preserving section context and source metadata. |
| **Retrieval Engine** | TF-IDF or optional SentenceTransformer | Hybrid RAG: BM25 + Dense Embeddings + Reciprocal Rank Fusion (RRF) + optional Cross-Encoder | Build `talentverity_core/retrieval/` supporting keyword + semantic fusion with score normalization. |
| **Candidate Scoring** | Heuristic weighted ATS score (0-100) | Dual Model: Heuristic compatibility (legacy) + Evidence-grounded requirement matrix (verified) | Keep legacy score for backward compatibility; add requirement-to-evidence status breakdown. |
| **Explainability** | Static rule-based strings | Citation-backed evidence with exact document excerpts and character spans | Add `EvidenceItem` and `Citation` models with confidence and missing-data flags. |
| **Agent Intelligence** | None (Static procedural execution) | Agentic Orchestration: Intent Router, Query Decomposition, Corrective Retrieval, Tool Executor | Build typed LangGraph/state-machine agent nodes in `talentverity_core/agents/`. |
| **FastAPI Backend** | Single `/analyze` multipart route | Versioned `/api/v2/` API: workspaces, documents, knowledge, retrieval, resumes, agents, reports | Preserve `/analyze` for backward compatibility while introducing comprehensive v2 endpoints. |
| **Web Frontend** | Monolithic Streamlit dashboard | High-performance React + TypeScript + Vite + Tailwind CSS + Lucide Icons (Off-white & Navy) | Preserve Streamlit as `frontend/legacy_streamlit/` while building modern React web app in `frontend/web/`. |
| **Knowledge Base** | None (ephemeral file processing) | Persistent Workspace-isolated Knowledge Base with document versioning & lifecycle | Add workspace metadata and vector storage abstraction (Local index + optional Qdrant). |
| **Marketplace Skill** | None | Commercial **TalentVerity Pro** skill for Agensi and agent platforms | Create `marketplace/agensi/` with verified SKILL.md, zero-overhead scripts, and standalone package. |
| **MCP Integration** | None | Model Context Protocol server exposing verified tools | Implement standard MCP server in `mcp_server/` with tool schemas and isolation. |

---

## 3. Phased Implementation Roadmap

```mermaid
flowchart TD
    P0["Phase 0: Audit & Baseline"] --> RA["Release A: Shared Core Foundation"]
    RA --> RB["Release B: Hybrid RAG Engine"]
    RB --> RC["Release C: Agentic Intelligence"]
    RC --> RD["Release D: Commercial Agensi Skill"]
    RD --> RE["Release E: Enterprise UI Redesign"]
    RE --> RF["Release F: API v2, MCP & Benchmarks"]
    RF --> RG["Release G: Final Verification & Push"]
```

- **Release A (Foundation)**: Refactor `talentverity_core`, implement secure document validation, domain models, and backwards-compatible adapters.
- **Release B (Hybrid RAG)**: Domain-aware chunking, BM25, dense embeddings, RRF fusion, reranking, and citation validation.
- **Release C (Agentic Intelligence)**: Bounded workflow state machine, intent routing, adaptive retrieval, corrective query decomposition.
- **Release D (Marketplace Skill)**: Build `marketplace/agensi/` with verified `SKILL.md`, standalone scripts, synthetic benchmarks, and release packaging.
- **Release E (Enterprise UI)**: Modern React + Vite + Tailwind web interface using off-white (`#F8F7F2`) and deep navy (`#142B4A`) palette.
- **Release F (Interoperability & Benchmarks)**: FastAPI v2 upgrade, Model Context Protocol server, and reproducible retrieval evaluation report.
- **Release G (Verification & Delivery)**: Comprehensive unit/integration testing, security audit, documentation update, Git commit, and push.
