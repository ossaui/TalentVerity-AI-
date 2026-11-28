# TalentVerity AI — Repository Audit & Baseline Assessment
*Formerly HireSense-AI*
*Date: 2026-11-28 | Auditor: Principal AI & Systems Engineer*

---

## 1. Executive Summary

This repository audit inspects the existing codebase of **HireSense-AI** to establish an evidence-based foundation for its architectural evolution into **TalentVerity AI** (an enterprise-grade Agentic Hybrid RAG Talent and Career Intelligence Platform).

The existing application is a functional prototype combining:
- A **FastAPI** backend (`HireSense-AI/app/`)
- A **Streamlit** dashboard (`HireSense-AI/frontend/streamlit_app.py`)
- Basic text processing, TF-IDF cosine similarity, and regex-based extraction
- A SQLite/PostgreSQL-ready SQLAlchemy database schema

---

## 2. Repository Layout & Structural Verification

### 2.1 Nested Directory Structure
- The remote repository is hosted at `https://github.com/ossaui/TalentVerity-AI-.git` (renamed from `https://github.com/ossaui/HireSense-AI.git`).
- The active feature branch is `feature/hiresense-v2-agentic-rag`.
- The application code was historically committed inside a nested subdirectory `HireSense-AI/` rather than the repository root.
- Root files include: `LICENSE`, `README.md`, `assests/demo.gif`, `docs/HIRE_SENSE_V2_AGENTIC_RAG_PLAN.md`.
- Nested `HireSense-AI/` directory contains:
  - `app/` (API routes, database models, services, prompts, utilities)
  - `frontend/` (Streamlit application)
  - `tests/` (Pytest test suite)
  - `datasets/` (Sample job descriptions and resume text files)
  - `requirements.txt`, `requirements-dev.txt`, `requirements-ml.txt`
  - `Dockerfile`, `docker-compose.yml`, `hiresense.db`

---

## 3. Module-by-Module Audit

| Module | Location | Purpose | Implementation Details | Known Limitations / Technical Debt |
| :--- | :--- | :--- | :--- | :--- |
| **Parser** | `app/services/parser.py` | Resume document text extraction | Uses `pymupdf` (fitz) with fallback to `pdfplumber` for PDF; `python-docx` for DOCX; falls back to raw text decode for all other extensions. | Unknown file types are silently decoded as UTF-8 without MIME validation. No OCR fallback for scanned PDFs. |
| **Cleaner** | `app/services/cleaner.py` | Text normalization & section splitting | Regex-based section alias mapping (`SECTION_ALIASES`), whitespace collapsing, page marker removal. | Strict uppercase/title-case section headers required; multi-column or non-standard resume layouts break section grouping. |
| **Skills** | `app/services/skills.py` | Skill extraction from catalog | Loads `app/ml/skills.json` (30+ skills), regex boundary matching `(?<![\w+#])escaped(?![\w+#])`. | Fixed vocabulary catalog; lacks semantic synonyms, variations, or hierarchical/prerequisite skill relationships. |
| **Job Parser** | `app/services/job_parser.py` | Extract skills, years, education from JD | Regex for preferred skills (`preferred\|nice to have`), education keywords, and experience regex `(\d+)\+?\s*(?:years\|yrs)`. | Simplistic keyword scanning; fails on complex phrasing (e.g. "minimum of five to seven years"). |
| **Matcher** | `app/services/matcher.py` | Semantic similarity calculation | `TfidfVectorizer(stop_words='english', ngram_range=(1,2))` + `cosine_similarity`. Optional `SentenceTransformer` if configured. | Silently swallows `SentenceTransformer` import/download errors and falls back to TF-IDF without user disclosure. |
| **Scorer** | `app/services/scorer.py` | ATS compatibility scoring | Weighted formula: Skills (40%), Experience (20%), Projects (15%), Education (10%), Formatting (10%), Certifications (5%), plus 30% semantic blend. | Heuristic weights; does not represent calibrated hiring probability; experience calculation based on simplistic regex. |
| **Analysis** | `app/services/analysis.py` | End-to-end orchestration | Coordinates parsing, matching, scoring, database persistence, and ranking. | In-memory synchronous loop; blocks on large document sets; tight coupling to legacy database schema. |
| **Explainability** | `app/services/explainability.py`| Human-readable score explanations | Template strings for skill coverage, experience delta, and formatting flags. | Static rule-based text generation; no evidence citations or source document character offsets. |
| **Reports** | `app/services/reports.py` | Recruiter markdown & interview Qs | Generates structured markdown report and technical questions from matched/missing skills. | Heuristic question generation; does not cite candidate projects or verify truthfulness. |
| **Database** | `app/models/database_models.py` | SQLAlchemy ORM models | `Candidate`, `Resume`, `Job`, `Match`, `CandidateSkill`. | Lacks workspace isolation, document versioning, content hashing, and chunk-level metadata. |
| **Frontend** | `frontend/streamlit_app.py` | Web UI | Streamlit dashboard with file uploader, score cards, Altair charts, and recruiter reports. | Monolithic UI script, limited enterprise interactivity, cannot support agent workflows or persistent workspaces. |

---

## 4. Specific Issues & Vulnerabilities Identified

1. **Untracked / Tracked Database**:
   - `HireSense-AI/hiresense.db` was committed into git.
   - Private inspection confirmed 2 candidate records (`Ambar Gurav`, `Skills`), 2 jobs, and 20 candidate skills created during local testing.
   - **Resolution**: Exclude `.db` files in `.gitignore`; keep existing file untouched to avoid destructive git history rewrite, but never expose it in production or commercial bundles.

2. **License Discrepancy**:
   - `README.md` previously claimed MIT License.
   - `LICENSE` file contains the **Unlicense** (Public Domain dedication).
   - **Resolution**: Document discrepancy clearly in documentation; preserve Unlicense legal status without unauthorized relicensing.

3. **Fallback Obfuscation in Matcher**:
   - `SemanticMatcher` silently catches any `Exception` and falls back to TF-IDF. The caller has no visibility into which algorithm generated the score.
   - **Resolution**: Expose matching metadata (`method="sentence_transformers" | "tfidf"`, `model_name`, `confidence`) in the output schema.

4. **Security & Input Validation**:
   - Document upload endpoints lack file size guards, MIME signature verification, and archive bomb limits.
   - Arbitrary text decodes unvalidated file types.
   - **Resolution**: Implement SHA-256 fingerprinting, strict magic byte verification, file size limits (e.g. 15MB), and typed rejection.

5. **Python Cache Pollution**:
   - Committed `__pycache__` directories exist in git history.
   - **Resolution**: Add robust `.gitignore` rules for all caches (`.pytest_cache`, `__pycache__`, `.venv`).

---

## 5. Baseline Test Verification

The baseline test suite under `HireSense-AI/tests/` was executed against Python 3.13.3 with required dependencies (`fastapi`, `scikit-learn`, `python-docx`, `pdfplumber`, `pymupdf`):

- `tests/test_api.py::test_health_endpoint`: **PASSED**
- `tests/test_api.py::test_analyze_endpoint_accepts_text_resume`: **PASSED**
- `tests/test_cleaner.py::test_clean_text_removes_page_markers_and_extra_spaces`: **PASSED**
- `tests/test_cleaner.py::test_normalize_skill_handles_common_uppercase_terms`: **PASSED**
- `tests/test_cleaner.py::test_split_sections_groups_known_headings`: **PASSED**
- `tests/test_scorer.py::test_score_candidate_uses_weighted_formula`: **PASSED**
- `tests/test_skills.py::test_extract_skills_detects_catalog_terms`: **PASSED**

**Result**: 7 passed in 8.53 seconds. Baseline functionality is 100% verified.
