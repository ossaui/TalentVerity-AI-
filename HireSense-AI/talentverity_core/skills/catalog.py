"""Skill catalog and synonym definitions for TalentVerity AI."""

from __future__ import annotations

import json
from functools import lru_cache
from pathlib import Path

from talentverity_core.cleaning.cleaner import normalize_skill

DEFAULT_SKILL_CATALOG: dict[str, list[str]] = {
    "Programming": [
        "Python", "Java", "C++", "C#", ".NET", "JavaScript", "TypeScript", "SQL", "R", "Go", "Rust"
    ],
    "Machine Learning": [
        "Machine Learning", "Deep Learning", "TensorFlow", "PyTorch", "Scikit-learn",
        "XGBoost", "LightGBM", "Pandas", "NumPy", "NLP", "Computer Vision",
        "LLM", "RAG", "LangChain", "LangGraph", "Transformers", "Hugging Face"
    ],
    "Data & Databases": [
        "PostgreSQL", "MySQL", "MongoDB", "Redis", "Elasticsearch", "Spark",
        "Airflow", "dbt", "Snowflake", "BigQuery", "Tableau", "Power BI"
    ],
    "Backend & Architecture": [
        "FastAPI", "Django", "Flask", "Node.js", "Express", "REST API",
        "GraphQL", "SQLAlchemy", "gRPC", "Microservices"
    ],
    "Cloud & DevOps": [
        "AWS", "Azure", "GCP", "Docker", "Kubernetes", "Terraform",
        "Linux", "CI/CD", "GitHub Actions", "Prometheus", "Grafana"
    ],
    "Practices & Methodologies": [
        "Git", "Agile", "Scrum", "TDD", "MLOps", "Model Deployment",
        "Data Cleaning", "Feature Engineering", "System Design", "Unit Testing"
    ]
}

SKILL_SYNONYMS: dict[str, str] = {
    "sklearn": "Scikit-learn",
    "scikit learn": "Scikit-learn",
    "tf": "TensorFlow",
    "torch": "PyTorch",
    "k8s": "Kubernetes",
    "postgres": "PostgreSQL",
    "amazon web services": "AWS",
    "google cloud platform": "GCP",
    "microsoft azure": "Azure",
    "ci cd": "CI/CD",
    "cicd": "CI/CD",
    "continuous integration": "CI/CD",
    "fast api": "FastAPI",
    "node": "Node.js",
    "nodejs": "Node.js",
    "ts": "TypeScript",
    "js": "JavaScript",
    "ml": "Machine Learning",
    "dl": "Deep Learning",
    "cv": "Computer Vision",
    "genai": "LLM",
    "generative ai": "LLM",
}


@lru_cache(maxsize=1)
def load_skill_catalog() -> dict[str, list[str]]:
    """Load skills catalog from json if available, otherwise return default catalog."""
    possible_paths = [
        Path(__file__).resolve().parents[2] / "app" / "ml" / "skills.json",
        Path(__file__).resolve().parent / "skills.json",
    ]
    for p in possible_paths:
        if p.exists():
            try:
                with p.open("r", encoding="utf-8") as f:
                    data = json.load(f)
                    # Merge with default to ensure rich coverage
                    merged: dict[str, list[str]] = dict(DEFAULT_SKILL_CATALOG)
                    for cat, skills in data.items():
                        merged.setdefault(cat, [])
                        for s in skills:
                            if s not in merged[cat]:
                                merged[cat].append(s)
                    return merged
            except Exception:
                pass
    return DEFAULT_SKILL_CATALOG


def flatten_skill_catalog() -> dict[str, str]:
    """Return map of normalized_skill -> category."""
    flattened: dict[str, str] = {}
    for cat, skills in load_skill_catalog().items():
        for skill in skills:
            flattened[normalize_skill(skill)] = cat
    return flattened
