# TalentVerity AI — Bug Fix & Engineering Remediation Report

**Date**: 2026-11-28  
**Branch**: `feature/hiresense-v2-agentic-rag`  

---

## 1. Issue 1: Incorrect Color Palette & Dark Mode Inheritance

- **Observed Problem**: Application was rendering with an unreadable dark navy/black background (`#0B1320`) and low-contrast dark headers.
- **Root Cause**: `Header.tsx` evaluated `window.matchMedia("(prefers-color-scheme: dark)").matches`. If the user's host OS had dark mode enabled, it automatically forced the `.dark` class onto `<html>`, activating dark mode tokens.
- **Remediation**:
  - Removed OS auto-preference injection from `Header.tsx` and stripped `.dark` class.
  - Enforced `:root` design tokens with warm off-white (`#F8F7F2`), surface (`#FFFFFF`), primary dark navy (`#142B4A`), and secondary navy (`#24476B`).
  - Added explicit `color-scheme: light;` for native form controls.
  - Redesigned landing page with warm off-white canvas, clean typography, minimal navigation, and no decorative version badges.

---

## 2. Issue 2: Agent Answers Repetitive & Nonfunctional

- **Observed Problem**: Every question returned: `"No supporting document evidence found. The authorized knowledge base does not contain verified records answering your request."`
- **Root Cause**:
  1. Frontend called `/api/v2/agents/query` without passing raw document chunks.
  2. The endpoint initialized `HybridRetriever([])` with an empty list.
  3. `orchestrator.py` evaluated `if not state.retrieved_chunks:` and statically returned the identical fallback message for every query.
  4. The system lacked intent categorization, treating conversational greetings ("Hello") and general knowledge queries ("What is RAG?") as document queries.
  5. The execution pipeline statically claimed hybrid retrieval ran even when 0 chunks were indexed.
- **Remediation**:
  - Implemented multi-intent routing in `talentverity_core/agents/intent_router.py`:
    - `CONVERSATION`: Responds naturally without demanding documents.
    - `CAPABILITIES`: Explains implemented features.
    - `CONCEPT_EXPLANATION`: Answers technical domain concepts (RAG, RRF, BM25, ATS) with clear disclaimers that the explanation is foundational knowledge.
    - `DOCUMENT_QUERY` / `RESUME_AUDIT`: Performs hybrid retrieval when documents exist.
  - When no documents are uploaded, provides context-specific guidance explaining which input (resume or job description) is missing.
  - Execution stages now dynamically mirror real backend operations.

---

## 3. Issue 3: Static & Historical Records on Dashboard

- **Observed Problem**: Dashboard showed hardcoded metrics (14 documents, 38 analyses) and sample candidate cards ("Ambar Gurav", "Jane Doe", "John Smith").
- **Root Cause**: `OverviewPage.tsx`, `KnowledgeBasePage.tsx`, and `ReportsPage.tsx` used hardcoded static arrays in local state.
- **Remediation**:
  - Built dynamic `/api/v2/workspaces/{workspace_id}/analytics` endpoint querying real counts from the database.
  - For new user workspaces, all metrics start at zero with clean empty states guiding the user to upload their first document.
  - Knowledge Base is now hooked to live `/api/v2/documents` with upload, delete, and chunking capabilities.

---

## 4. Issue 4: Missing User Authentication & Tenant Data Isolation

- **Observed Problem**: Zero user accounts or workspace isolation existed. All visitors shared global SQLite records.
- **Root Cause**: Absence of `User`, `Workspace`, `DocumentRecord`, `ConversationRecord` models.
- **Remediation**:
  - Implemented multi-tenant database models in `database_models.py`.
  - Added bcrypt password hashing and PyJWT token generation/verification in `auth.py`.
  - Implemented `/api/v2/auth/signup`, `/api/v2/auth/signin`, `/api/v2/auth/me`, `/api/v2/auth/signout`.
  - Added React `AuthProvider` and `AuthModal` with accessible form validation.
  - Enforced workspace scoping on document ingestion and vector retrieval.

---

## 5. Issue 5: Port Conflict with ClassPulse PWA

- **Observed Problem**: Opening `localhost:5173` displayed ClassPulse instead of TalentVerity.
- **Root Cause**: A stale Service Worker (`sw.js`) from a separate project (`C:\projects\ClassPulse`) was registered on origin `http://localhost:5173`, intercepting requests from cache.
- **Remediation**:
  - Switched Vite dev server to dedicated port **`5180`** with `open: true`.
  - Injected automatic Service Worker and cache purge scripts into `index.html` and `main.tsx`.
