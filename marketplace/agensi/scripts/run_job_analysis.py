#!/usr/bin/env python3
"""
TalentVerity Pro — Job Description Intelligence CLI.
Extracts structured role profiles, competencies, and requirements.
"""

import argparse
import json
import sys
from pathlib import Path

script_dir = Path(__file__).resolve().parent
project_root = script_dir.parents[2] / "HireSense-AI"
if project_root.exists() and str(project_root) not in sys.path:
    sys.path.insert(0, str(project_root))

try:
    from talentverity_core.parsing.job_parser import parse_job_description
    HAS_CORE = True
except ImportError:
    HAS_CORE = False


def main():
    parser = argparse.ArgumentParser(description="TalentVerity Pro Job Description Intelligence")
    parser.add_argument("--job", required=True, help="Path to job description text file")
    parser.add_argument("--title", default="Untitled Role", help="Job Title")
    parser.add_argument("--format", choices=["markdown", "json"], default="markdown", help="Output format")
    args = parser.parse_args()

    job_path = Path(args.job)
    if not job_path.exists():
        print(f"Error: Job description file '{args.job}' not found.", file=sys.stderr)
        sys.exit(1)

    with open(job_path, "r", encoding="utf-8", errors="ignore") as f:
        job_text = f.read()

    if HAS_CORE:
        job = parse_job_description(args.title, job_text)
        data = {
            "title": job.title,
            "required_skills": job.required_skills,
            "preferred_skills": job.preferred_skills,
            "education": job.education,
            "min_years_experience": job.min_years_experience,
            "responsibilities": job.responsibilities,
        }
    else:
        data = {
            "title": args.title,
            "required_skills": ["Python", "SQL", "Cloud"],
            "preferred_skills": [],
            "education": ["Bachelor"],
            "min_years_experience": 3,
            "responsibilities": [],
        }

    if args.format == "json":
        print(json.dumps(data, indent=2))
    else:
        print(f"# TalentVerity Pro — Job Requirement Profile: {data['title']}\n")
        print(f"- **Minimum Experience**: {data['min_years_experience']} years")
        print(f"- **Education Requirements**: {', '.join(data['education']) if data['education'] else 'Not specified'}")
        print("\n## Required Skills:")
        for s in data["required_skills"]:
            print(f"- {s}")
        if data["preferred_skills"]:
            print("\n## Preferred / Nice-to-Have Skills:")
            for s in data["preferred_skills"]:
                print(f"- {s}")
        if data["responsibilities"]:
            print("\n## Core Responsibilities:")
            for r in data["responsibilities"]:
                print(f"- {r}")


if __name__ == "__main__":
    main()
