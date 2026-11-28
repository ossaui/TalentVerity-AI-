# TalentVerity Pro — AI Resume & Career Intelligence Skill

> **Tagline**: *Intelligence, verified.*  
> **Commercial Agent Skill for Agensi, Claude Code, Cursor, and Codex**

TalentVerity Pro is a portable, evidence-grounded talent and career intelligence skill. It enables AI coding and reasoning agents to evaluate candidate resumes, audit job requirements, map competency gaps, and formulate project-grounded interview questions with verifiable substring citations.

---

## 1. Supported Agent Workflows

1. **Resume Self-Assessment & Grounded Audit**:
   `python scripts/run_audit.py --resume <path> --job <path>`
   Evaluates technical qualifications against job requirements, returning a 3-status verification matrix with exact character offsets.

2. **Job Description Extraction**:
   `python scripts/run_job_analysis.py --job <path>`
   Extracts required vs preferred skills, experience thresholds, and responsibilities.

3. **Truthful Skill Gap & Roadmap Generation**:
   `python scripts/run_gap_roadmap.py --resume <path> --job <path>`
   Identifies unverified qualifications and builds a realistic progression roadmap without fabricating experience.

4. **Project-Grounded Technical Interview Prep**:
   `python scripts/run_interview_prep.py --resume <path> --job <path>`
   Formulates technical questions directly grounded in candidate project claims.

---

## 2. Safety & Privacy Invariants

- **Zero Hallucination Policy**: Never invents employment history, degrees, companies, or metrics.
- **Human Decision-Support Only**: Assists human professionals; never automates adverse hiring decisions.
- **100% Offline & Private**: Zero mandatory external cloud API dependencies. Runs within the host agent's environment.
- **Zero Protected Characteristics**: Never analyzes age, gender, race, religion, nationality, disability, or photographs.

---

## 3. Directory Layout

- `SKILL.md` — Executable agent instruction specification and frontmatter.
- `scripts/` — Standalone Python CLI tools with standard-library fallbacks.
- `references/` — Methodology, limitations, privacy, and pricing documentation.
- `examples/` — Synthetic candidate resume and job profile samples.
- `templates/` — Markdown self-audit and report templates.
