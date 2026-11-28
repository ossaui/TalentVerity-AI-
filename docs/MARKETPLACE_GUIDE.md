# TalentVerity Pro — Agensi Commercial Skill Guide

---

## 1. Skill Overview
- **Name**: `talentverity-pro`
- **Version**: `2.0.0`
- **Category**: Productivity & Career Intelligence
- **Suggested Price**: $49.00 USD (One-time developer license)
- **Runtime Costs**: $0.00 (Zero mandatory cloud API dependencies)

---

## 2. Included Workflows & Standalone CLI

| Workflow | CLI Command | Purpose |
| :--- | :--- | :--- |
| **Resume Audit** | `python scripts/run_audit.py --resume <path> --job <path>` | Evaluates candidate resume against job requirements with exact excerpts. |
| **Job Analysis** | `python scripts/run_job_analysis.py --job <path>` | Extracts required vs preferred skills and seniority constraints. |
| **Interview Studio** | `python scripts/run_interview_prep.py --resume <path> --job <path>` | Formulates project-grounded technical questions. |
| **Career Roadmap** | `python scripts/run_gap_roadmap.py --resume <path> --job <path>` | Maps skill gaps to a realistic 3-month engineering learning plan. |

---

## 3. Packaging & Distribution

The release archive is generated at:
```text
dist/talentverity-pro-v2.0.0.zip
dist/manifest.json
```
To verify the package:
```powershell
python scripts/package_marketplace_skill.py
```
The archive includes full offline libraries (`lib/talentverity_core/`), synthetic examples, reference documentation, templates, and a verified `SKILL.md`.
