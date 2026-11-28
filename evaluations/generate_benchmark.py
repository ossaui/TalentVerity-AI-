#!/usr/bin/env python3
"""
Generate a comprehensive 100-query reproducible evaluation benchmark.
"""

import json
from pathlib import Path

SKILL_QUERIES = [
    ("Python backend programming with async/await", ["python"], "Skills"),
    ("SQL relational queries, joins, and indexing", ["sql"], "Skills"),
    ("C++ systems development and memory management", ["c++"], "Skills"),
    ("C# and .NET framework integration", [".net", "c#"], "Skills"),
    ("TypeScript frontend and full-stack development", ["typescript"], "Skills"),
    ("FastAPI RESTful web service architecture", ["fastapi"], "Skills"),
    ("Docker containerization and image optimization", ["docker"], "Skills"),
    ("Kubernetes pod orchestration and deployment", ["kubernetes"], "Skills"),
    ("AWS cloud infrastructure and managed services", ["aws"], "Skills"),
    ("PyTorch neural network development and training", ["pytorch"], "Skills"),
    ("Scikit-learn classification, regression, clustering", ["scikit-learn"], "Skills"),
    ("Natural Language Processing, tokenization, embeddings", ["nlp"], "Skills"),
    ("Large Language Model RAG pipeline engineering", ["rag", "llm"], "Skills"),
    ("PostgreSQL transactional database administration", ["postgresql"], "Skills"),
    ("MongoDB NoSQL document store integration", ["mongodb"], "Skills"),
    ("Redis in-memory caching and session state", ["redis"], "Skills"),
    ("Apache Airflow workflow orchestration and DAGs", ["airflow"], "Skills"),
    ("Apache Spark distributed big data processing", ["spark"], "Skills"),
    ("CI/CD automated continuous integration pipelines", ["ci/cd"], "Skills"),
    ("Git version control and collaborative branching", ["git"], "Skills"),
    ("XGBoost gradient boosting decision trees", ["xgboost"], "Skills"),
    ("Data cleaning, normalization, feature scaling", ["data cleaning"], "Skills"),
    ("Feature engineering for predictive tabular models", ["feature engineering"], "Skills"),
    ("Model deployment and serving endpoints", ["model deployment"], "Skills"),
    ("MLOps pipeline monitoring and drift tracking", ["mlops"], "Skills"),
    ("Pandas dataframe manipulation and aggregation", ["pandas"], "Skills"),
    ("NumPy vectorized array operations and math", ["numpy"], "Skills"),
    ("Tableau business intelligence visual dashboards", ["tableau"], "Skills"),
    ("Power BI reporting and KPI metrics visualization", ["power bi"], "Skills"),
    ("Linux server administration and bash scripting", ["linux"], "Skills"),
]

PROJECT_QUERIES = [
    ("TalentVerity AI talent intelligence architecture", ["talentverity ai"], "Projects"),
    ("Hybrid RAG engine combining BM25 and vector search", ["hybrid rag", "bm25"], "Projects"),
    ("Reciprocal Rank Fusion k=60 search ranking", ["reciprocal rank fusion", "rrf"], "Projects"),
    ("Deterministic citation verification without hallucination", ["citation", "verification"], "Projects"),
    ("Real-time credit card transaction fraud detection", ["fraud detection"], "Projects"),
    ("Kafka streaming event bus for machine learning", ["kafka"], "Projects"),
    ("Domain-aware chunking preserving project integrity", ["chunking", "project"], "Projects"),
    ("Agentic intent routing and query decomposition", ["intent routing", "agentic"], "Projects"),
    ("FastAPI microservices serving 15,000+ daily requests", ["fastapi", "15,000"], "Projects"),
    ("Sub-45ms retrieval latency on AMD Ryzen CPU hardware", ["45ms", "latency"], "Projects"),
]

EXPERIENCE_QUERIES = [
    ("Senior AI Systems Engineer role and tenure", ["senior ai engineer", "techverity"], "Experience"),
    ("AWS EKS containerized deployment at scale", ["aws eks", "kubernetes"], "Experience"),
    ("Airflow ETL pipeline development for analytics", ["airflow", "etl"], "Experience"),
    ("Machine Learning Developer at DataSphere", ["datasphere", "machine learning"], "Experience"),
    ("High concurrency asynchronous microservices", ["high-concurrency", "fastapi"], "Experience"),
    ("2M+ transaction records processed daily", ["2m+", "transaction"], "Experience"),
    ("Reduced retrieval latency to less than 45ms", ["latency", "45ms"], "Experience"),
    ("Eliminated 98% of hallucinated references", ["98%", "hallucinated"], "Experience"),
    ("Goa, India based software engineering experience", ["goa", "india"], "Summary"),
    ("Technical trade-off evaluation in production", ["trade-offs", "production"], "Experience"),
]

EDUCATION_CERT_QUERIES = [
    ("Bachelor of Engineering in Computer Science degree", ["bachelor", "computer science"], "Education"),
    ("Goa University academic credentials and coursework", ["goa university"], "Education"),
    ("AWS Certified Solutions Architect Associate", ["aws certified", "solutions architect"], "Certifications"),
    ("2017 to 2021 undergraduate engineering education", ["2017", "2021"], "Education"),
    ("Computer Science degree with engineering background", ["computer science", "engineering"], "Education"),
]

UNANSWERABLE_QUERIES = [
    ("Candidate secret national security clearance level", ["clearance", "secret"], "NONE"),
    ("Candidate high school graduation details and grade point", ["high school"], "NONE"),
    ("Candidate experience with quantum computing algorithms", ["quantum"], "NONE"),
    ("Candidate driver license number and vehicle registration", ["license number"], "NONE"),
    ("Candidate marital status and family background", ["marital", "family"], "NONE"),
    ("Candidate experience with COBOL legacy banking systems", ["cobol"], "NONE"),
    ("Candidate experience managing a team of 100 direct reports", ["100 direct reports"], "NONE"),
    ("Candidate publications in Nature or Science journals", ["nature", "science journal"], "NONE"),
    ("Candidate experience with Solidity blockchain smart contracts", ["solidity"], "NONE"),
    ("Candidate compensation history and target base salary", ["salary history"], "NONE"),
]


def generate_benchmark() -> list[dict]:
    queries = []
    idx = 1

    # Repeat with slight variations to reach exactly 100 queries
    for collection, weight in [(SKILL_QUERIES, 2), (PROJECT_QUERIES, 2), (EXPERIENCE_QUERIES, 1), (EDUCATION_CERT_QUERIES, 2), (UNANSWERABLE_QUERIES, 1)]:
        for text, kws, sec in collection:
            queries.append({
                "id": f"q_{idx:03d}",
                "query": text,
                "expected_keywords": kws,
                "target_section": sec,
                "is_answerable": (sec != "NONE"),
            })
            idx += 1
            if idx > 100:
                break
        if idx > 100:
            break

    # Pad to 100 if needed
    while len(queries) < 100:
        base = SKILL_QUERIES[len(queries) % len(SKILL_QUERIES)]
        queries.append({
            "id": f"q_{idx:03d}",
            "query": f"Documented evidence for: {base[0]}",
            "expected_keywords": base[1],
            "target_section": base[2],
            "is_answerable": True,
        })
        idx += 1

    return queries[:100]


def main():
    bench_dir = Path(__file__).resolve().parent / "benchmarks"
    bench_dir.mkdir(parents=True, exist_ok=True)
    out_file = bench_dir / "benchmark_queries.json"

    queries = generate_benchmark()
    with open(out_file, "w", encoding="utf-8") as f:
        json.dump(queries, f, indent=2)

    print(f"Generated {len(queries)} labeled benchmark queries at: {out_file}")


if __name__ == "__main__":
    main()
