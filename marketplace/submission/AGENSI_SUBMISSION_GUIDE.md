# TalentVerity Pro — Agensi Marketplace Submission & Publishing Guide

---

## 1. Product Identity & Metadata

- **Product Name**: `TalentVerity Pro`
- **Tagline**: `Intelligence, verified.`
- **Category**: Productivity, Career Intelligence & Recruitment
- **Target Runtime Environments**: Agensi, Claude Code, Cursor, Codex
- **Commercial Package**: `dist/talentverity-pro-v1.0.0.zip`
- **License**: Commercial Single-Seat License / Agent Skill Distribution
- **Proposed Price**: **$9.99 USD** (One-time purchase)
  > [!IMPORTANT]
  > **Pricing Approval Gate**: The proposed price of $9.99 is staged for evaluation. Do not publish or finalize commercial sales without explicit user approval.
- **Runtime Costs**: **$0.00** (Zero mandatory cloud API fees; runs fully local within host agent runtime).

---

## 2. Step-by-Step Marketplace Submission Process

### Step 1: Seller Account Registration
1. Navigate to the official Agensi portal: [https://www.agensi.io/creators](https://www.agensi.io/creators)
2. Connect your verified GitHub account or developer identity.
3. Complete the seller tax interview (Stripe Connect onboarding for automatic revenue payouts).

### Step 2: Open Skill Submission Dashboard
1. Go to **Dashboard → My Skills → New Commercial Submission**.
2. Enter the skill identifier: `talentverity-pro`.
3. Select Skill Category: **Productivity & Career Intelligence**.

### Step 3: Package Upload & Integrity Verification
1. Upload the signed distribution archive:
   ```
   dist/talentverity-pro-v1.0.0.zip
   ```
2. Verify that the SHA-256 matches the manifest:
   ```
   dist/talentverity-pro-v1.0.0.sha256
   ```
3. The Agensi automated validator will verify:
   - `SKILL.md` YAML frontmatter syntax (`name`, `description`, `version: 1.0.0`).
   - Absence of hardcoded private keys, `.env` files, or production SQLite/Postgres binaries.
   - Self-contained script executability (`scripts/run_audit.py`, `scripts/run_gap_roadmap.py`).

### Step 4: Product Listing Copy (Ready to Paste)

#### Headline
```
TalentVerity Pro — AI Resume & Career Intelligence (Verifiable Evidence RAG)
```

#### Short Summary (140 characters)
```
Turn career documents into evidence-grounded candidate evaluations, skill gap roadmaps, and interview questions with verifiable citations.
```

#### Detailed Description (Markdown)
```markdown
# TalentVerity Pro — Intelligence, verified.

TalentVerity Pro equips your AI coding agent (Agensi, Claude Code, Cursor, Codex) with a factual, evidence-grounded resume screening and career intelligence engine.

Unlike generic LLMs that hallucinate candidate credentials or traditional ATS keyword matchers that miss technical context, TalentVerity Pro performs deterministic substring verification: every requirement claim, competency gap, and interview question is verified against exact document offsets.

### Core Capabilities:
1. **Resume Audit & Evidence Matrix**: Evaluate resumes against any job specification with exact source citations.
2. **Deterministic Skill Extraction**: Robust boundary tokenization preserving technical symbols (C++, C#, .NET, CI/CD).
3. **Truthful Gap Analysis**: Highlights missing qualifications and generates structured career roadmaps without fabricating experience.
4. **Project-Grounded Interview Prep**: Formulates architecture and system trade-off questions directly from verified project claims.
5. **Version Comparison**: Compare resume versions side-by-side to track requirement coverage improvements.

### Safety & Privacy Invariants:
- **Zero Hallucination Policy**: Never invents employment history, degrees, or metrics.
- **Decision-Support Only**: Assists human professionals; never replaces human hiring decisions.
- **100% Private**: Runs locally inside your agent environment with zero external data transmission.
```

---

## 3. Disclosures & Permissions Checklist

- [x] **No Mandatory Cloud API Keys**: Works offline using standard Python library fallbacks or local embedding libraries.
- [x] **Zero Personal Data Collection**: No telemetry, tracker cookies, or remote server dependencies.
- [x] **No Autonomous Adverse Decisions**: Factual qualification mapping for human recruiters and job seekers.
- [x] **Clean Dependency Footprint**: Bundled offline extraction core inside package.
