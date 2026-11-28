# TalentVerity AI — System Architecture
*Formerly HireSense-AI*

---

## 1. Architectural Philosophy

TalentVerity AI is structured as a **Modular Monolith** designed for high portability, local CPU responsiveness, and strict factual grounding.

```mermaid
graph TD
    subgraph Presentation ["Presentation & Interfaces"]
        W["React Web Application (Vite + Tailwind)"]
        S["Legacy Streamlit App"]
        CLI["Agensi Commercial Skill CLI"]
        MCP["Model Context Protocol Server"]
    end

    subgraph API_Layer ["Application & API Layer"]
        F1["Legacy API (/analyze, /health)"]
        F2["FastAPI v2 (/api/v2/*)"]
    end

    subgraph Shared_Core ["Shared Intelligence Engine (talentverity_core)"]
        P["Ingestion & Validator"]
        C["Domain-Aware Chunker"]
        BM["BM25 Lexical Retriever"]
        D["Dense Semantic Retriever"]
        RRF["Reciprocal Rank Fusion"]
        CV["Citation Validator"]
        AO["Agent Orchestrator"]
    end

    W --> F2
    S --> F1
    F1 --> Shared_Core
    F2 --> Shared_Core
    CLI --> Shared_Core
    MCP --> Shared_Core
```

---

## 2. Key Modules & Subsystems

1. **`talentverity_core.ingestion`**:
   - `validator.py`: Magic byte signatures, file size enforcement (max 15MB), SHA-256 fingerprinting, scanned image-only PDF detection.
   - `parser.py`: PyMuPDF (`fitz`), `pdfplumber`, `python-docx`, character offset and page provenance extraction.
2. **`talentverity_core.chunking`**:
   - `chunker.py`: Domain-aware chunking preserving individual projects, employment entries, education, certifications, and required qualifications.
3. **`talentverity_core.retrieval`**:
   - `bm25_retriever.py`: Tokenizer preserving technical symbols (`C++`, `C#`, `.NET`, `AWS`).
   - `dense_retriever.py`: N-gram TF-IDF or CPU-optimized Sentence Transformers.
   - `hybrid_fusion.py`: Reciprocal Rank Fusion ($k=60$) combining sparse and dense ranks.
4. **`talentverity_core.rag`**:
   - `context_builder.py`: Token-budgeted context assembly with numbered source tags.
   - `citation_validator.py`: Deterministic substring check verifying that cited excerpts exist in source chunks.
5. **`talentverity_core.agents`**:
   - `intent_router.py`: Classifies queries into `RESUME_AUDIT`, `JOB_INTELLIGENCE`, `CAREER_ROADMAP`, `INTERVIEW_PREP`, etc.
   - `orchestrator.py`: Bounded state machine with adaptive corrective retrieval (bounded max retries = 2).
