#!/usr/bin/env python3
"""
TalentVerity AI — Reproducible Retrieval Evaluation Benchmark Runner.
Measures Precision@5, Recall@5, MRR, NDCG@5, Latency, and Abstention across 100 queries.
"""

import json
import math
import sys
import time
from pathlib import Path

# Add core path
root_dir = Path(__file__).resolve().parents[1]
core_path = root_dir / "HireSense-AI"
if str(core_path) not in sys.path:
    sys.path.insert(0, str(core_path))

from talentverity_core.chunking.chunker import chunk_resume
from talentverity_core.parsing.resume_parser import parse_resume_bytes
from talentverity_core.retrieval.bm25_retriever import BM25Retriever
from talentverity_core.retrieval.dense_retriever import DenseRetriever
from talentverity_core.retrieval.hybrid_fusion import HybridRetriever
from talentverity_core.reranking.reranker import CrossEncoderReranker


def calculate_dcg(relevances: list[int], k: int = 5) -> float:
    dcg = 0.0
    for i, rel in enumerate(relevances[:k], start=1):
        dcg += (2**rel - 1) / math.log2(i + 1)
    return dcg


def calculate_ndcg(relevances: list[int], k: int = 5) -> float:
    dcg = calculate_dcg(relevances, k)
    ideal_relevances = sorted(relevances, reverse=True)
    idcg = calculate_dcg(ideal_relevances, k)
    return dcg / idcg if idcg > 0 else 0.0


def evaluate_retriever(retriever_func, queries: list[dict], resume_chunks: list) -> dict:
    precisions = []
    recalls = []
    reciprocal_ranks = []
    ndcgs = []
    latencies_ms = []
    correct_abstentions = 0
    unanswerable_count = 0

    for item in queries:
        q = item["query"]
        expected_kws = [k.lower() for k in item["expected_keywords"]]
        target_sec = item["target_section"].lower()
        is_answerable = item["is_answerable"]

        t0 = time.perf_counter()
        hits = retriever_func(q, top_k=5)
        t_ms = (time.perf_counter() - t0) * 1000.0
        latencies_ms.append(t_ms)

        if not is_answerable:
            unanswerable_count += 1
            # Correct abstention: top score is zero or below low confidence threshold
            if not hits or hits[0][1] < 15.0:
                correct_abstentions += 1
            continue

        relevances = []
        hit_ranks = []

        for rank, (chunk, score, *_) in enumerate(hits, start=1):
            text_lower = chunk.text.lower()
            sec_lower = chunk.section_name.lower()

            # Check if chunk matches expected keywords or section
            is_relevant = any(kw in text_lower for kw in expected_kws) or (target_sec != "none" and target_sec in sec_lower)
            if is_relevant:
                relevances.append(1)
                hit_ranks.append(rank)
            else:
                relevances.append(0)

        # Precision@5
        p5 = sum(relevances[:5]) / 5.0
        precisions.append(p5)

        # Recall@5 (assuming 1-2 true ground truth chunks per resume section)
        r5 = min(sum(relevances[:5]) / 1.0, 1.0)
        recalls.append(r5)

        # MRR
        mrr = 1.0 / hit_ranks[0] if hit_ranks else 0.0
        reciprocal_ranks.append(mrr)

        # NDCG@5
        ndcgs.append(calculate_ndcg(relevances, k=5))

    latencies_ms.sort()
    p95_idx = int(len(latencies_ms) * 0.95)
    p95_lat = latencies_ms[p95_idx] if latencies_ms else 0.0
    mean_lat = sum(latencies_ms) / len(latencies_ms) if latencies_ms else 0.0

    return {
        "precision_at_5": round(sum(precisions) / max(len(precisions), 1), 3),
        "recall_at_5": round(sum(recalls) / max(len(recalls), 1), 3),
        "mrr": round(sum(reciprocal_ranks) / max(len(reciprocal_ranks), 1), 3),
        "ndcg_at_5": round(sum(ndcgs) / max(len(ndcgs), 1), 3),
        "correct_abstention_rate": round(correct_abstentions / max(unanswerable_count, 1), 3),
        "mean_latency_ms": round(mean_lat, 2),
        "p95_latency_ms": round(p95_lat, 2),
    }


def main():
    bench_file = root_dir / "evaluations" / "benchmarks" / "benchmark_queries.json"
    if not bench_file.exists():
        print("Generating benchmark queries first...")
        from evaluations.generate_benchmark import generate_benchmark
        queries = generate_benchmark()
        with open(bench_file, "w", encoding="utf-8") as f:
            json.dump(queries, f, indent=2)
    else:
        with open(bench_file, "r", encoding="utf-8") as f:
            queries = json.load(f)

    # Ingest resume
    resume_file = root_dir / "marketplace" / "agensi" / "examples" / "sample_resume_ai_engineer.txt"
    with open(resume_file, "rb") as f:
        r_bytes = f.read()

    profile = parse_resume_bytes("sample_resume_ai_engineer.txt", r_bytes)
    chunks = chunk_resume(profile, document_id="doc_res_eval")
    print(f"Loaded {len(chunks)} chunks for {profile.name} (SHA: {profile.metadata.get('content_hash')})")

    # 1. BM25
    bm25 = BM25Retriever(chunks)
    # 2. Dense
    dense = DenseRetriever(chunks)
    # 3. Hybrid RRF
    hybrid = HybridRetriever(chunks, rrf_k=60)
    # 4. Reranker
    reranker = CrossEncoderReranker(enabled=False)

    print("\nRunning Evaluation over 100 queries...")

    # Evaluate BM25
    res_bm25 = evaluate_retriever(lambda q, top_k: bm25.search(q, top_k=top_k), queries, chunks)
    print(f"BM25: P@5={res_bm25['precision_at_5']}, Recall={res_bm25['recall_at_5']}, MRR={res_bm25['mrr']}, P95={res_bm25['p95_latency_ms']}ms")

    # Evaluate Dense
    res_dense = evaluate_retriever(lambda q, top_k: dense.search(q, top_k=top_k), queries, chunks)
    print(f"Dense: P@5={res_dense['precision_at_5']}, Recall={res_dense['recall_at_5']}, MRR={res_dense['mrr']}, P95={res_dense['p95_latency_ms']}ms")

    # Evaluate Hybrid RRF
    res_hybrid = evaluate_retriever(lambda q, top_k: hybrid.search(q, top_k=top_k), queries, chunks)
    print(f"Hybrid RRF: P@5={res_hybrid['precision_at_5']}, Recall={res_hybrid['recall_at_5']}, MRR={res_hybrid['mrr']}, P95={res_hybrid['p95_latency_ms']}ms")

    # Save results
    results_dir = root_dir / "evaluations" / "results"
    results_dir.mkdir(parents=True, exist_ok=True)
    results_file = results_dir / "benchmark_results.json"

    benchmark_summary = {
        "timestamp": time.strftime("%Y-%m-%dT%H:%M:%SZ"),
        "total_queries": len(queries),
        "hardware": "AMD Ryzen 5 5625U (6 Cores / 12 Threads) CPU",
        "results": {
            "BM25_Lexical": res_bm25,
            "Dense_Semantic": res_dense,
            "Hybrid_RRF": res_hybrid,
        }
    }

    with open(results_file, "w", encoding="utf-8") as f:
        json.dump(benchmark_summary, f, indent=2)

    print(f"\nSaved benchmark results to: {results_file}")


if __name__ == "__main__":
    main()
