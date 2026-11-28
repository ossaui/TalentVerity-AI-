"""Text cleaning, sanitization, and section detection for TalentVerity AI."""

from __future__ import annotations

import re

SECTION_ALIASES: dict[str, str] = {
    "education": "Education",
    "academic background": "Education",
    "academics": "Education",
    "experience": "Experience",
    "work experience": "Experience",
    "professional experience": "Experience",
    "employment history": "Experience",
    "projects": "Projects",
    "technical projects": "Projects",
    "personal projects": "Projects",
    "certifications": "Certifications",
    "certificates": "Certifications",
    "licenses": "Certifications",
    "skills": "Skills",
    "technical skills": "Skills",
    "core competencies": "Skills",
    "summary": "Summary",
    "professional summary": "Summary",
    "objective": "Summary",
    "profile": "Summary",
    "publications": "Publications",
    "awards": "Awards",
    "honors": "Awards",
    "languages": "Languages",
    "volunteer": "Volunteer",
}


def clean_text(text: str) -> str:
    """Sanitize raw text, remove null bytes, compact whitespace, and strip pagination."""
    if not text:
        return ""
    text = text.replace("\x00", " ")
    # Strip page markers: Page 1, Page 1 of 2
    text = re.sub(r"\bpage\s+\d+\s*(of\s+\d+)?\b", " ", text, flags=re.IGNORECASE)
    # Strip repeated divider characters
    text = re.sub(r"[_=*-]{3,}", " ", text)

    lines = [re.sub(r"[^\S\r\n]+", " ", line).strip() for line in text.splitlines()]
    compacted: list[str] = []
    for line in lines:
        if line:
            compacted.append(line)
        elif compacted and compacted[-1] != "":
            compacted.append("")

    return "\n".join(compacted).strip()


def normalize_skill(skill: str) -> str:
    """Normalize skill names to standard casing, preserving acronyms and casing."""
    special = {
        "aws": "AWS",
        "gcp": "GCP",
        "azure": "Azure",
        "sql": "SQL",
        "nosql": "NoSQL",
        "nlp": "NLP",
        "api": "API",
        "apis": "API",
        "rest": "REST",
        "restful": "RESTful",
        "graphql": "GraphQL",
        "fastapi": "FastAPI",
        "pytorch": "PyTorch",
        "torch": "PyTorch",
        "scikit-learn": "Scikit-learn",
        "sklearn": "Scikit-learn",
        "tensorflow": "TensorFlow",
        "xgboost": "XGBoost",
        "docker": "Docker",
        "kubernetes": "Kubernetes",
        "k8s": "Kubernetes",
        "ci/cd": "CI/CD",
        "git": "Git",
        "github": "GitHub",
        "gitlab": "GitLab",
        "postgresql": "PostgreSQL",
        "postgres": "PostgreSQL",
        "mysql": "MySQL",
        "mongodb": "MongoDB",
        "redis": "Redis",
        "c++": "C++",
        "c#": "C#",
        ".net": ".NET",
        "dotnet": ".NET",
        "react": "React",
        "react.js": "React",
        "node.js": "Node.js",
        "nodejs": "Node.js",
        "vue": "Vue.js",
        "vue.js": "Vue.js",
        "angular": "Angular",
        "typescript": "TypeScript",
        "javascript": "JavaScript",
        "html": "HTML",
        "css": "CSS",
        "pandas": "Pandas",
        "numpy": "NumPy",
        "scipy": "SciPy",
        "opencv": "OpenCV",
        "spacy": "spaCy",
        "bert": "BERT",
        "rag": "RAG",
        "llm": "LLM",
        "llms": "LLM",
        "langchain": "LangChain",
        "langgraph": "LangGraph",
        "faiss": "FAISS",
        "qdrant": "Qdrant",
    }
    key = skill.strip().lower()
    if key in special:
        return special[key]
    return " ".join(part.capitalize() for part in re.split(r"\s+", key) if part)


def split_sections(text: str) -> dict[str, list[str]]:
    """Split text into distinct semantic sections based on recognized headers."""
    sections: dict[str, list[str]] = {}
    current = "Summary"

    for raw_line in text.splitlines():
        line = raw_line.strip()
        if not line:
            continue

        normalized = re.sub(r"[:\-#*]+$", "", line).strip().lower()
        if normalized in SECTION_ALIASES:
            current = SECTION_ALIASES[normalized]
            sections.setdefault(current, [])
            continue

        sections.setdefault(current, []).append(line)

    return sections
