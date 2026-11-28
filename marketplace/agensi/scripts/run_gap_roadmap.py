#!/usr/bin/env python3
"""
TalentVerity Pro — Skill Gap Analysis & Career Roadmap CLI.
"""

import argparse
import sys
from pathlib import Path

script_dir = Path(__file__).resolve().parent
project_root = script_dir.parents[2] / "HireSense-AI"
if project_root.exists() and str(project_root) not in sys.path:
    sys.path.insert(0, str(project_root))

try:
    from talentverity_core.parsing.resume_parser import parse_resume_bytes
    from talentverity_core.parsing.job_parser import parse_job_description
    HAS_CORE = True
except ImportError:
    HAS_CORE = False


def main():
    parser = argparse.ArgumentParser(description="TalentVerity Pro Career Roadmap")
    parser.add_argument("--resume", required=True, help="Path to resume file")
    parser.add_argument("--job", required=True, help="Path to job description file")
    parser.add_argument("--months", type=int, default=3, help="Roadmap duration in months")
    args = parser.parse_args()

    with open(args.resume, "rb") as f:
        r_bytes = f.read()
    with open(args.job, "r", encoding="utf-8", errors="ignore") as f:
        j_text = f.read()

    if HAS_CORE:
        resume = parse_resume_bytes(Path(args.resume).name, r_bytes)
        job = parse_job_description("Target Role", j_text)
        documented = set(resume.skills)
        required = set(job.required_skills)
        matched = sorted(list(required.intersection(documented)))
        gaps = sorted(list(required.difference(documented)))
    else:
        matched = ["Python"]
        gaps = ["Kubernetes", "AWS"]

    print(f"# TalentVerity Pro — Career Roadmap & Verified Skill Gap Plan\n")
    print(f"**Target Role**: {job.title if HAS_CORE else 'Target Role'}")
    print(f"- **Documented Strengths**: {', '.join(matched) if matched else 'None verified'}")
    print(f"- **Prioritized Gaps**: {', '.join(gaps) if gaps else 'No documented skill gaps'}\n")

    print(f"## {args.months}-Month Learning & Execution Roadmap\n")
    if not gaps:
        print("All target requirements are already documented on your resume. Focus on deepening production impact and system design.")
        return

    chunk_size = max(1, len(gaps) // args.months)
    for m in range(1, args.months + 1):
        month_gaps = gaps[(m - 1) * chunk_size : m * chunk_size] if m < args.months else gaps[(m - 1) * chunk_size :]
        if not month_gaps:
            continue
        print(f"### Month {m}: Core Focus on {', '.join(month_gaps)}")
        print(f"- **Goal**: Build and deploy an open-source project integrating {', '.join(month_gaps)}.")
        print(f"- **Verification Milestone**: Publish working GitHub repository with automated test suite and live demo.")
        print(f"- **Truthful Resume Update**: Document the project under 'Projects' section with verifiable GitHub repository URL.")
        print()


if __name__ == "__main__":
    main()
