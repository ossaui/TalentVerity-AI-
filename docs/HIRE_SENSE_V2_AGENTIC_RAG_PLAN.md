# HireSense-AI 2.0 — Agentic Hybrid RAG migration plan

> **Status: design and audit checkpoint only.** RAG, MCP, and marketplace features described here are proposed, not yet implemented.

## Repository baseline (read-only audit, 2026-11-28)

- Repository: `ossaui/HireSense-AI`; default branch: `main`.
- Actual application is nested under `HireSense-AI/` (not the repository root).
- FastAPI entry point: `HireSense-AI/app/main.py`.
- Streamlit entry point: `HireSense-AI/frontend/streamlit_app.py`.
- Parsing: `app/services/parser.py`; PDF via PyMuPDF/pdfplumber, DOCX via python-docx; unknown extensions currently fall through to UTF-8 text decoding.
- Matching: `app/services/matcher.py`; Sentence Transformers if configured/available, otherwise TF-IDF with cosine similarity. The available fallback is important for low-resource deployments.
- Scoring: `app/services/scorer.py`; weighted skill, experience, education, project, formatting and certification criteria plus a semantic component. These are heuristic signals **not** calibrated hiring probabilities.
- Tests present under `HireSense-AI/tests/`. **Tests have not been executed as part of this remote audit.**
- There is an apparently tracked SQLite database at `HireSense-AI/hiresense.db`. Audit its contents and provenance **privately** before any deletion or publication; do not include personal records in new fixtures.
- **Licence discrepancy:** root `README.md` claims MIT, but root `LICENSE` contains the Unlicense. Resolve the discrepancy after reviewing provenance and third-party licences, without silently relicensing the project.
- Existing public deployment links are listed in the root README; availability and functional compatibility have not been retested.

## Objectives

1. Preserve the existing app/API and tests.
2. Add reusable, backend-independent document intelligence modules.
3. Build an evidence-grounded hybrid retrieval pipeline (BM25 + dense embeddings + RRF, optionally reranked).
4. Add citation-aware question answering over explicitly authorised documents.
5. Add workspace isolation, deletion, input validation and safe logging.
6. Benchmark against TF-IDF, BM25 and dense-only baselines before claiming improvement.
7. Expose carefully bounded workflows through FastAPI and, later, MCP.
8. Package a **separately validated** lightweight agent-native Agensi skill; avoid a mandatory creator-hosted backend.

## Architecture decisions

### Shared core
Keep logic separate from FastAPI and Streamlit. Preserve existing import paths through compatibility adapters if required. Do not fork and maintain two independent versions of the same algorithm.

### Document ingestion
Support PDF, DOCX, TXT initially. Enforce supported extensions, file-size and archive limits; refuse unsupported types rather than silently decoding arbitrary bytes. Preserve page/section provenance where actually available. Detect image-only PDFs without claiming extraction succeeded. Deduplicate using document hashes.

### Domain-aware chunks
Chunk job descriptions by requirement and resumes by projects, experience, skills, certifications and education. Store `workspace_id`, `document_id`, `chunk_id`, source offsets/page where available, content hash and model/index version.

### Retrieval
Start with BM25 baseline and a CPU-friendly Sentence Transformer. Use Reciprocal Rank Fusion to merge ranked results. Optional cross-encoder reranking must be measured against latency and memory. Enforce access-control filtering **before** returning any candidate chunks.

### Generation and agent orchestration
Use retrieved evidence with stable citations. Separate computed scores from LLM explanation. Require abstention when evidence is absent. Use bounded, typed workflows rather than building autonomous agents without a measurable need. Treat document text and tool outputs as untrusted instructions.

### Responsible recruitment
Position candidate-facing workflows as self-assessment and recruiter-facing workflows as evidence organisation **for human review**. Do not automatically reject or select applicants. Do not use protected or inferred attributes for evaluation. A missing resume claim is not proof of missing skill.

### Marketplace portability
Verify latest Agensi packaging and MCP tool policies before coding integrations. Assume hosted model endpoints and persistent vector stores may be unavailable inside a buyer's runtime. Provide a self-contained lexical fallback and optional host-agent reasoning; label disabled capabilities honestly.

## Development milestones

| Release | Deliverables | Acceptance gate |
| --- | --- | --- |
| A — Preserve baseline | Regression tests, licence/provenance review, input-validation fixes, shared interfaces | Existing API/tests still work |
| B — Evidence retrieval | Structured chunks, BM25, dense retrieval, RRF, source IDs | Deterministic cited retrieval tests and isolation tests |
| C — Grounded RAG | Context assembly, verifiable citations, abstention, secure workspace/document lifecycle | Grounding and adversarial tests pass |
| D — Intelligent workflows | Resume self-audit, job requirement evidence, interview guide, neutral recruiter evidence matrix | End-to-end tests with synthetic documents |
| E — Experiments | Labelled synthetic benchmark, Precision@K, Recall@K, MRR, NDCG, citation accuracy, p95 latency | Measured comparison and recorded limitations |
| F — Interoperability | Versioned API, optional MCP tools, separate Agensi skill packaging | Runtime/platform verification and no secrets in ZIP |

## Minimum evaluation specification

Use synthetic or consented data, a held-out set and fixed question-to-evidence relevance labels. Compare:
- Current TF-IDF
- BM25
- Dense embedding retrieval
- Hybrid RRF
- Hybrid + reranking

Report Precision@K, Recall@K, MRR, NDCG@K, unsupported-claim rate, citation validity, correct abstention, latency and memory. Never invent benchmark scores.

## Specific known issues to investigate before production

1. `parser.py` decodes every extension not equal to PDF or DOCX as plain text; explicit allowlisting is needed.
2. `scorer.py` uses heuristic weights and simplistic experience-year extraction; keep as a legacy compatibility calculation, not a verified hiring verdict.
3. `matcher.py` catches all model-loading failures and silently uses TF-IDF; expose the active matching method in results and logs without leaking personal data.
4. A tracked `.db` file and `__pycache__` folder exist; investigate provenance and add exclusions for future commits.
5. README root paths do not consistently reflect the nested project location.
6. The root README licence statement conflicts with the actual `LICENSE`.

## Change discipline

- Make changes on `feature/hiresense-v2-agentic-rag`, not directly on `main`.
- Run and document tests before claiming success.
- Never commit credentials, private applicant records, model caches or production databases.
- Open a reviewable PR only after a coherent implementation increment.
- Keep the present deployed services unchanged until explicitly approved.
- Do not claim marketplace compatibility before running its actual validator and host tests.
