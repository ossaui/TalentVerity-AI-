# TalentVerity AI — Security, Privacy & Ethical Governance

---

## 1. Threat Modeling & Hardening

1. **Prompt Injection & Indirect Injection**:
   - Retrieved document text is treated strictly as untrusted data.
   - Core extraction relies on deterministic tokenization, boundary-safe regular expressions, and structured schema parsers rather than naive string concatenation.
2. **File Ingestion Safety**:
   - File size limits (max 15MB) prevent denial-of-service through resource exhaustion.
   - Strict magic byte validation (`%PDF-`, OpenXML `PK\x03\x04`) prevents arbitrary executable uploads.
   - Text files containing binary null bytes (`\x00`) are rejected.
3. **Workspace Isolation**:
   - All retrieval indexes, metadata records, and document chunks are isolated by `workspace_id`.
   - Documents cannot be accessed across unauthorized workspace boundaries.

---

## 2. Responsible Recruitment & Ethical Standards

1. **Human Decision-Support Only**:
   - The platform provides factual qualification mapping to assist human decision-makers.
   - It **never** autonomously selects, rejects, or ranks applicants for consequential employment decisions.
2. **Anti-Hallucination Mandate**:
   - When suggesting improvements, the system **never** fabricates employment history, degrees, companies, or projects.
3. **Non-Discrimination**:
   - The platform never analyzes, stores, or infers protected characteristics (age, gender, ethnicity, disability, marital status, or photographs).
