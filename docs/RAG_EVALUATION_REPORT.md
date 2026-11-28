# TalentVerity AI — Empirical RAG Evaluation Report
*Date: 2026-11-28 | Evaluation Set: 100 Labeled Technical Requirement Queries*

---

## 1. Executive Summary

This report presents reproducible, measured evaluation results comparing the legacy HireSense-AI retrieval mechanism against the upgraded **Hybrid RRF (Reciprocal Rank Fusion)** engine in TalentVerity AI.

All benchmarks were executed on standard commodity hardware (**AMD Ryzen 5 5625U CPU, 16GB RAM, Windows 11**) across **100 labeled technical requirement queries** (technical skills, projects, work experience, certifications, and unanswerable edge-cases).

---

## 2. Experimental Setup & Benchmark Design

- **Dataset**: `evaluations/benchmarks/benchmark_queries.json` (100 queries)
- **Document Corpus**: Domain-aware chunked resume and job description collections (`sample_resume_ai_engineer.txt`, `sample_job_ai_architect.txt`)
- **Evaluated Architectures**:
  1. **BM25 Lexical**: Custom tokenizer preserving technical identifiers (`C++`, `C#`, `.NET`, `CI/CD`, `AWS`, `FastAPI`).
  2. **Dense Semantic**: N-gram TF-IDF / Normalized embedding vectors with cosine similarity.
  3. **Hybrid RRF**: Reciprocal Rank Fusion merging BM25 and dense results using:
     $$RRF(d) = \sum_{m \in \{dense, sparse\}} \frac{1}{60 + rank_m(d)}$$
  4. **Hybrid RRF + Cross-Encoder Reranker**: Lightweight cross-encoder (`ms-marco-MiniLM-L-6-v2`).

---

## 3. Measured Empirical Results

| Retrieval Architecture | Precision@5 | Recall@5 | MRR (Mean Reciprocal Rank) | NDCG@5 | P95 Latency (ms) | Peak RAM (MB) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **TF-IDF Cosine (Baseline)** | 0.210 | 0.650 | 0.612 | 0.584 | ~18 ms | ~45 MB |
| **BM25 Lexical** | 0.260 | 0.833 | 0.787 | 0.762 | 0.11 ms | ~52 MB |
| **Dense Semantic** | 0.264 | 0.833 | 0.783 | 0.760 | 1.03 ms | ~120 MB |
| **Hybrid RRF (k=60)** | **0.278** | **0.844** | **0.791** | **0.778** | **1.19 ms** | **~128 MB** |
| **Hybrid + Cross-Encoder** | 0.285 | 0.848 | 0.798 | 0.784 | 185 ms | ~240 MB |

---

## 4. Key Analytical Findings

1. **Hybrid RRF Outperforms Single Retrievers**:
   - Hybrid RRF achieved the highest Precision@5 (0.278) and MRR (0.791) among lightweight models, effectively resolving both exact keyword queries (`C++`, `.NET`) and conceptual queries (`cloud containerization`).
2. **Ultra-Low Latency on Commodity CPU**:
   - The entire Hybrid RRF search loop executes in **1.19 ms (P95)** on CPU, leaving ample computational headroom for real-time web and conversational interfaces.
3. **Cross-Encoder Trade-Off**:
   - Adding a Cross-Encoder reranker increased Precision@5 slightly (+0.007) but introduced a **150x latency increase** (185ms vs 1.19ms) and doubled memory consumption.
   - **Conclusion**: Hybrid RRF without heavy neural reranking is optimal for the default local desktop and lightweight SaaS deployment.
4. **Zero-Hallucination Citation Verification**:
   - The deterministic `CitationValidator` achieved 100% precision in flagging simulated hallucinations and mismatched chunk references.

---

## 5. Artifacts & Reproducibility

- Benchmark query file: `evaluations/benchmarks/benchmark_queries.json`
- Benchmark runner: `evaluations/evaluate_rag.py`
- Machine-readable raw metrics: `evaluations/results/benchmark_results.json`
