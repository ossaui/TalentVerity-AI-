# TalentVerity AI — Architecture Decision Records (ADRs)
*Formerly HireSense-AI*
*Date: 2026-11-28*

---

## ADR-001: Decoupled Shared Intelligence Engine (`talentverity_core`)

### Context
In HireSense-AI, business logic (parsing, extraction, scoring, reports) was embedded inside `app/services/` with hard dependencies on FastAPI (`UploadFile`, `HTTPException`) and SQLAlchemy models. This prevented using the algorithms inside standalone scripts, CLI commands, agent environments, or MCP servers.

### Decision
Extract all core capabilities into an independent, presentation-agnostic package: `talentverity_core`. The core package depends only on standard libraries, `pydantic`, `numpy`, `scikit-learn`, and `rank-bm25`. It has zero dependencies on FastAPI or Streamlit.

### Consequences
- Core intelligence can be imported by the FastAPI server, Streamlit legacy UI, React backend, MCP server, and Agensi marketplace skill.
- No code duplication across interfaces.
- Legacy `app.services.*` modules will act as thin compatibility adapters redirecting to `talentverity_core`.

---

## ADR-002: Hybrid RAG Architecture (BM25 + Dense Embeddings + RRF)

### Context
Pure dense embeddings often miss exact technical tokens (e.g. `C++`, `C#`, `.NET`, `AWS`, `Python 3.12`), while pure TF-IDF or BM25 fails to match semantically equivalent qualifications (e.g. "cloud infrastructure orchestration" vs "Kubernetes management").

### Decision
Implement a true Hybrid Retrieval pipeline:
1. **Sparse Lexical Retrieval**: BM25 with tokenization that preserves technical symbols (`+`, `#`, `.`, `-`).
2. **Dense Semantic Retrieval**: Normalised cosine similarity over embeddings (defaulting to lightweight CPU-optimized models like `all-MiniLM-L6-v2` or local cache).
3. **Fusion**: Reciprocal Rank Fusion (RRF) with parameter $k=60$:
   $$RRF(d) = \sum_{m \in \{dense, sparse\}} \frac{1}{k + rank_m(d)}$$
4. **Optional Reranker**: Lightweight cross-encoder (`ms-marco-MiniLM-L-6-v2`) when enabled, with immediate fallback in low-resource environments.

### Consequences
- High precision on exact technical keywords without sacrificing semantic recall.
- Measurable retrieval quality improvements verified through reproducible benchmarks.

---

## ADR-003: Domain-Aware Resume and Job Description Chunking

### Context
Standard fixed-size chunking (e.g., 500 characters with 50-character overlap) arbitrarily truncates job requirements or splits project titles from their measurable impact.

### Decision
Implement domain-aware chunkers:
- **Resume Chunker**: Splits along semantic boundaries: individual work experiences, projects, education entries, certifications, and skills.
- **Job Description Chunker**: Preserves required qualifications, preferred qualifications, core responsibilities, and seniority constraints as distinct units.
- Every chunk is stamped with `workspace_id`, `document_id`, `chunk_id`, `section_name`, character offsets, and content hash.

### Consequences
- Chunks represent self-contained, verifiable facts.
- Generated citations point to specific projects and sections rather than arbitrary text fragments.

---

## ADR-004: Dual Frontend Strategy (Preserve Streamlit & Build Enterprise React UI)

### Context
The user requested a complete UI redesign using an off-white (`#F8F7F2`) and deep navy (`#142B4A`) palette with enterprise desktop layout, Lucide icons, responsive navigation, and no dark glassmorphism. However, existing functionality must not be broken during migration.

### Decision
1. Retain `frontend/streamlit_app.py` in `frontend/legacy_streamlit/` for fallback and baseline verification.
2. Build the primary enterprise UI in `frontend/web/` using React, TypeScript, Vite, Tailwind CSS, and Lucide icons.
3. Expose both legacy and v2 APIs from FastAPI.

### Consequences
- Zero downtime or broken prototypes during development.
- The upgraded frontend delivers the modern enterprise visual identity and interactivity requested by the user.

---

## ADR-005: Bounded Agentic Orchestration Over Uncontrolled LLM Loops

### Context
Autonomous agent loops without strict termination bounds risk infinite loops, unpredictable latency, hallucinated citations, and cost blowouts.

### Decision
Implement a bounded workflow state machine:
- Explicit execution nodes: Intent Router -> Input Validator -> Retrieval Planner -> Hybrid Retriever -> Evidence Analyzer -> Citation Verifier -> Response Generator.
- Maximum retry budget of 2 for corrective retrieval.
- Deterministic verification of quoted excerpts and document IDs.
- Mandatory abstention if evidence is absent or contradictory.

### Consequences
- Predictable execution latency and resource usage.
- High citation faithfulness and complete auditability.

---

## ADR-006: Standalone Commercial Skill Packaging (TalentVerity Pro)

### Context
Marketplace agent skills (Agensi, Claude Code, Cursor) must execute reliably across user environments without assuming access to a live backend server or large local neural weights.

### Decision
Package `TalentVerity Pro` under `marketplace/agensi/` with:
- Pure Python standalone scripts reusing `talentverity_core` logic.
- Self-contained BM25 and lexical retrieval with zero heavy dependency requirements.
- Standardized `SKILL.md` compliant with official specifications.
- Clear disclosure of local vs external capabilities and pricing.

### Consequences
- Independent commercial viability.
- High distribution portability without server hosting overhead.
