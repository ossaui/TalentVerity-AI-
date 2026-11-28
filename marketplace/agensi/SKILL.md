---
name: talentverity-pro
description: Agentic RAG Talent & Career Intelligence Skill for evidence-grounded resume self-assessment, job requirement analysis, skill gap mapping, and interview preparation.
version: 2.0.0
author: TalentVerity AI
category: Productivity & Career Intelligence
license: Commercial Skill / Proprietary Runtime Distribution
pricing_model: One-time Skill License ($49) + Zero mandatory runtime cloud costs
---

# TalentVerity Pro — Agentic Talent & Career Intelligence

TalentVerity Pro is a commercial AI agent skill that equips your coding and reasoning agents (Agensi, Claude Code, Cursor, Codex) with an evidence-grounded document intelligence engine.

Unlike generic chatbot prompts that fabricate credentials or generate unverified advice, TalentVerity Pro enforces strict factual grounding: every requirement assessment, skill gap, and interview question is verified with exact source citations and document offsets.

---

## 1. Activation Conditions

Activate this skill whenever the user asks to:
- Self-assess or audit a resume against a job description.
- Compare documented candidate experience with job requirements.
- Identify documented skill gaps and create a prioritized learning roadmap.
- Generate project-grounded interview preparation questions.
- Perform structured, neutral evidence extraction over career documents.
- Review resume strengths and weaknesses without fabricating achievements.

---

## 2. Core Supported Workflows

### Workflow 1: Resume Self-Assessment & Grounded Audit
- **Inputs**: Candidate resume (TXT, PDF, DOCX) and target job description.
- **Action**: Extracts requirements, executes hybrid BM25 and semantic evidence retrieval, constructs requirement-to-evidence matrix with explicit statuses (`EXPLICITLY_DOCUMENTED`, `RELATED_EVIDENCE`, `NOT_FOUND`), and calculates verified coverage.
- **Script**: `python scripts/run_audit.py --resume <path> --job <path>`

### Workflow 2: Job Description Intelligence
- **Inputs**: Job description text or document.
- **Action**: Extracts required skills, preferred qualifications, experience thresholds, education, and core responsibilities into reusable profile JSON.
- **Script**: `python scripts/run_job_analysis.py --job <path>`

### Workflow 3: Truthful Skill Gap Analysis & Career Roadmap
- **Inputs**: Candidate resume and desired target role or job listings.
- **Action**: Maps documented competencies against market demand, isolates missing qualifications, and builds a realistic multi-month learning roadmap.
- **Script**: `python scripts/run_gap_roadmap.py --resume <path> --job <path>`

### Workflow 4: Project-Grounded Interview Studio
- **Inputs**: Candidate resume and job description.
- **Action**: Formulates technical, project architecture, and scenario-based interview questions directly grounded in candidate projects and role challenges.
- **Script**: `python scripts/run_interview_prep.py --resume <path> --job <path>`

---

## 3. Strict Safety, Privacy, and Ethical Rules

1. **Human Decision-Making Only**: TalentVerity Pro assists human job seekers in self-assessment and authorised hiring teams in evidence organization. It **never** autonomously selects, rejects, or ranks human applicants for consequential employment decisions.
2. **Never Fabricate Credentials**: When suggesting resume improvements, the skill **never** invents projects, employment dates, degrees, or skills the candidate does not have.
3. **Absence of Evidence is Not Inability**: If a qualification is not found in the resume, the skill flags it as `NOT_FOUND (Requires Clarification)` rather than assuming the candidate lacks the skill.
4. **Zero Data Leakage**: Uploaded documents are processed locally within the agent's workspace. No resume text is transmitted to external providers or used for model training without explicit consent.
5. **No Protected Characteristics**: The skill ignores and never analyzes age, gender, race, religion, nationality, disability, marital status, or photographs.

---

## 4. Execution Model & Fallbacks

- **Full Runtime**: Executes hybrid BM25 + dense embedding retrieval using local Python runtime.
- **Lexical Fallback**: If heavy embedding dependencies are not installed in the agent environment, automatically uses self-contained lexical retrieval (`scripts/run_audit.py`) and clearly discloses the fallback method in the output report.
- **Abstention Policy**: When evidence is absent for a user query, the skill explicitly states: *"No supporting evidence found in authorized documents."* It never fabricates citations.

---

## 5. Output Contract

All workflows output structured Markdown adhering to the following standard blocks:
- **Executive Summary**
- **Document Integrity & Hash Verification**
- **Requirement Verification Matrix** (Status, Excerpt, Offset)
- **Documented Strengths & Gap Analysis**
- **Truthful Recommendations & Next Steps**
- **Methodology & Limitations Disclosure**
