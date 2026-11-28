# TalentVerity Pro — Technical Methodology

## 1. Retrieval & Verification Architecture

TalentVerity Pro relies on a hybrid information retrieval pipeline:
- **Sparse BM25 Indexing**: Keyword matching with tokenization that preserves technical characters (`C++`, `C#`, `.NET`, `CI/CD`, `AWS`, `FastAPI`).
- **Dense Semantic Embeddings**: Normalized cosine similarity over representation vectors.
- **Reciprocal Rank Fusion (RRF)**: Merges ranked candidate chunks using:
  $$RRF(d) = \sum_{m \in \{dense, sparse\}} \frac{1}{60 + rank_m(d)}$$
- **Deterministic Citation Validation**: Every factual claim is cross-referenced with exact character offsets in source documents.

## 2. Requirement Status Taxonomy

- `EXPLICITLY_DOCUMENTED`: The qualification is directly verified in a relevant section.
- `RELATED_EVIDENCE`: A related technology is present, but not the exact requirement.
- `PARTIALLY_DOCUMENTED`: Contextual mention without detailed scope or measurable results.
- `NOT_FOUND`: No evidence identified in the authorized document.
