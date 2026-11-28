# TalentVerity AI — Security, Privacy & Ethical Governance

---

## 1. Multi-Tenant Isolation & Authentication Architecture

TalentVerity AI implements strict tenant boundaries and cryptographic authentication to protect proprietary candidate resumes, internal evaluation matrices, and organizational knowledge bases.

### 1.1 Password Security & Storage
- **Algorithm**: Adaptive Bcrypt with configurable salt rounds (default: 12 work factor).
- **Invariants**: Raw passwords are never logged, cached in memory, or stored in database tables. Passwords must satisfy complexity constraints (minimum 8 characters, requiring alphanumeric diversity).

### 1.2 Session Management & JWT Security
- **Algorithm**: HMAC-SHA256 (`HS256`) signed tokens.
- **Payload Claims**:
  - `sub`: Unique UUID string of authenticated user.
  - `email`: Authenticated user email address.
  - `exp`: Expiration timestamp (default: 24 hours).
  - `iat`: Issuance timestamp.
- **State Validation**: Every protected endpoint calls `get_current_user`, which validates the cryptographic signature, checks expiration, and retrieves the active user record from the database.

### 1.3 Tenant & Workspace Boundary Enforcement
- Every tenant resource (`Workspace`, `DocumentRecord`, `DocumentChunkRecord`, `ConversationRecord`, `MessageRecord`, `AnalysisRecord`) carries a foreign key to `workspace_id`.
- The `verify_workspace_access` dependency explicitly checks that:
  ```python
  if workspace.user_id != current_user.id:
      raise HTTPException(status_code=403, detail="Unauthorized access to requested workspace")
  ```
- **Zero Cross-Tenant Leakage**:
  - Document retrieval queries filter by `workspace_id` prior to BM25 or dense indexing.
  - User A cannot view, retrieve, search, or cite documents belonging to User B.
  - Citations return source excerpts belonging exclusively to authorized workspace documents.

---

## 2. Ingestion & File Upload Hardening

1. **Strict Magic-Byte & Signature Validation**:
   - Files are validated against magic byte headers rather than untrusted client-supplied file extensions:
     - PDF: Must start with `%PDF-`.
     - DOCX: Must be valid zip archive starting with `PK\x03\x04` containing `[Content_Types].xml`.
     - TXT / MD: Must be valid UTF-8 and contain zero binary null bytes (`\x00`).
2. **Payload Size Guardrails**:
   - Hard upload cap enforced at 15 MB per file.
   - Prevents memory-exhaustion denial of service attacks.
3. **Deterministic Content Hashing**:
   - Every uploaded document is hashed with SHA-256 upon ingestion.
   - Prevents accidental duplicates and verifies tamper-proof evidence provenance.

---

## 3. RAG Grounding & Anti-Hallucination Protections

1. **Deterministic Substring Verification**:
   - The platform includes a citation validation gate (`talentverity_core/retrieval/citations.py`).
   - Every claim citing a source document must verify that the excerpt exists verbatim as a substring within the chunk stored in the database.
   - Hallucinated citations are intercepted and flagged as ungrounded before reaching the user.
2. **Untrusted Text Sandbox**:
   - Document chunks are treated strictly as untrusted evidence text.
   - Document content is never evaluated as code, executed as system commands, or formatted into raw SQL queries.

---

## 4. Responsible AI & Ethical Recruitment Standards

1. **Human Decision-Support Only**:
   - TalentVerity AI functions strictly as an evidence mapping assistant for human recruiters and hiring managers.
   - It **never** autonomously hires, rejects, or filters out applicants without human review.
2. **Non-Discrimination & Fairness**:
   - The platform explicitly strips and excludes protected personal characteristics (age, gender, ethnicity, disability, marital status, religion, sexual orientation, photographs) from evaluation algorithms.
   - Requirements are evaluated solely against verified technical and professional experience documented in resumes.
3. **Anti-Fabrication Policy**:
   - When generating recommendations or resume improvement roadmaps, the platform **never** suggests inventing degrees, falsifying employment dates, or hallucinating company affiliations.
