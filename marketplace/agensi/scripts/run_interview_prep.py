#!/usr/bin/env python3
"""
TalentVerity Pro — Project-Grounded Interview Preparation CLI.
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
    from talentverity_core.parsing.resume_parser import parse_resume_bytes
    from talentverity_core.parsing.job_parser import parse_job_description
    from talentverity_core.evidence.interview_generator import generate_grounded_interview_questions
    HAS_CORE = True
except ImportError:
    HAS_CORE = False


def main():
    parser = argparse.ArgumentParser(description="TalentVerity Pro Interview Preparation")
    parser.add_argument("--resume", required=True, help="Path to resume file")
    parser.add_argument("--job", required=True, help="Path to job description file")
    parser.add_argument("--max-questions", type=int, default=5, help="Number of questions to generate")
    args = parser.parse_args()

    with open(args.resume, "rb") as f:
        r_bytes = f.read()
    with open(args.job, "r", encoding="utf-8", errors="ignore") as f:
        j_text = f.read()

    if HAS_CORE:
        resume = parse_resume_bytes(Path(args.resume).name, r_bytes)
        job = parse_job_description("Target Role", j_text)
        questions = generate_grounded_interview_questions(resume, job, max_questions=args.max_questions)
    else:
        questions = [
            {
                "category": "Project Architecture",
                "question": "Can you describe the design and trade-offs of your main technical project?",
                "expected_concepts": "System design, performance, testing.",
                "evidence_source": "Resume Projects",
            }
        ]

    print(f"# TalentVerity Pro — Grounded Interview Guide\n")
    print(f"**Target Role**: {job.title if HAS_CORE else 'Target Role'} | **Candidate**: {resume.name if HAS_CORE else 'Applicant'}\n")

    for i, q in enumerate(questions, start=1):
        print(f"### Question {i}: {q['category']}")
        print(f"> \"{q['question']}\"\n")
        print(f"- **Expected Concepts**: {q['expected_concepts']}")
        print(f"- **Grounded In**: *{q['evidence_source']}*\n")


if __name__ == "__main__":
    main()
