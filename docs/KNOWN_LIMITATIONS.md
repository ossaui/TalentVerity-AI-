# TalentVerity AI — Known Limitations & Production Roadmap

---

## 1. Architectural & Operational Limitations

### 1.1 Local SQLite vs Managed PostgreSQL
- **Current Behavior**: The platform ships configured for both SQLite (`sqlite:///./hiresense.db`) and PostgreSQL (`postgresql+psycopg2://...`). In local development and single-worker environments, SQLite operates reliably with zero external infrastructure.
- **Limitation**: SQLite uses database-level write locks. Under high-concurrency production deployments with dozens of simultaneous candidate uploads and chunk writes, SQLite can encounter `database is locked` (`OperationalError`).
- **Production Recommendation**: Set `DATABASE_URL` to a high-availability PostgreSQL 15+ cluster with connection pooling (e.g., PgBouncer).

### 1.2 In-Memory Hybrid Indexing vs Distributed Vector Database
- **Current Behavior**: Document chunks are stored in the database (`DocumentChunkRecord`) and indexed on demand in memory using BM25 and dense sentence embeddings per workspace.
- **Limitation**: While fast (<50ms retrieval) for hundreds to low thousands of documents per workspace, indexing millions of chunks in application memory causes high RAM consumption.
- **Production Recommendation**: For enterprise deployments handling >100,000 resumes, integrate a managed vector store (e.g., `pgvector`, Qdrant, or Pinecone) with partitioned tenant namespaces.

### 1.3 Synchronous Ingestion vs Asynchronous Task Worker Queue
- **Current Behavior**: File validation, text extraction (PyMuPDF, pdfplumber, python-docx), section chunking, and database persistence occur within the FastAPI request lifecycle.
- **Limitation**: Uploading very large files (up to 15MB) or batch uploads of 50+ resumes in a single request can block the web request worker for 5-10 seconds.
- **Production Recommendation**: Offload batch document processing to an asynchronous task queue (e.g. Celery with Redis or Temporal.io). The frontend would poll `/tasks/{id}` or receive WebSocket notifications.

### 1.4 Stateless JWT Revocation
- **Current Behavior**: User authentication relies on standard HMAC-SHA256 JWTs with a 24-hour expiration window.
- **Limitation**: Once issued, a JWT remains valid until expiration. Instant revocation upon user signout requires a server-side token blacklist.
- **Production Recommendation**: Integrate a lightweight Redis store with token TTL to maintain a revoked token denylist, or transition to short-lived access tokens (15 minutes) paired with refresh token rotation.

---

## 2. Strategic Roadmap to Commercial Agensi Skill

1. **Phase 1 (Completed)**: Core functional repair, light enterprise design system, multi-user authentication, dynamic workspace isolation, and RAG intent routing.
2. **Phase 2 (Upcoming)**: Asynchronous document ingestion with Redis background workers.
3. **Phase 3 (Upcoming)**: Commercial Agensi Marketplace skill package integration (`dist/manifest.json`), offering one-click candidate analysis directly within AI coding agents and enterprise workflows.
