# TalentVerity AI — Rebranding & Architectural Migration Summary
*Transition from HireSense-AI to TalentVerity AI*

---

## 1. Brand Identity Transition

- **Original Product Name**: HireSense-AI ("Intelligent resume screening and candidate ranking")
- **Upgraded Product Name**: TalentVerity AI ("Intelligence, verified.")
- **GitHub Repository**: `https://github.com/ossaui/TalentVerity-AI-.git` (formerly `https://github.com/ossaui/HireSense-AI.git`)
- **Commercial Agent Skill**: TalentVerity Pro
- **Product Category**: Agentic Hybrid RAG Talent & Career Intelligence Platform
- **Brand Personality**: Precise, trustworthy, professional, intelligent, and understated.

---

## 2. Architectural Evolution Summary

| Dimension | HireSense-AI (Baseline) | TalentVerity AI (Upgraded) |
| :--- | :--- | :--- |
| **Architecture** | Monolithic services tied to FastAPI/Streamlit | Decoupled Modular Monolith with `talentverity_core` |
| **Retrieval** | Single TF-IDF cosine similarity | Hybrid RRF: BM25 (technical tokens) + Dense vectors ($k=60$) |
| **Grounding** | Unverified template strings | Deterministic citation validation with character offsets |
| **Chunking** | Naive line/paragraph blocks | Domain-aware (projects, experience, education, requirements) |
| **Agentic Loop** | None (Static procedural execution) | Bounded orchestrator with intent routing and query decomposition |
| **Frontend** | Monolithic Streamlit script | Modern React 18, TypeScript, Vite, Tailwind CSS (Off-white/Navy) |
| **API** | Single `/analyze` multipart route | Versioned `/api/v2/*` routes preserving legacy compatibility |
| **Interoperability**| None | Standard Model Context Protocol (MCP) server + Agensi Skill |
| **Evaluation** | No formal retrieval benchmarks | 100-query benchmark suite measuring Precision, Recall, NDCG, Latency |

---

## 3. Backward Compatibility Preservation

1. Legacy endpoints (`GET /health`, `GET /skills/catalog`, `POST /analyze`) continue to work seamlessly.
2. The legacy Streamlit application is preserved under `frontend/legacy_streamlit/` and forwarded from `frontend/streamlit_app.py`.
3. All 7 original unit/API tests pass without regressions.
