"""Interview question generation grounded in candidate projects and job requirements."""

from __future__ import annotations

from talentverity_core.models import JobProfile, ResumeProfile


def generate_grounded_interview_questions(
    resume: ResumeProfile,
    job: JobProfile,
    max_questions: int = 6,
) -> list[dict[str, str]]:
    """
    Generate evidence-backed interview questions strictly grounded in the candidate's
    documented projects and the role's required competencies.
    """
    questions: list[dict[str, str]] = []

    # 1. Project-based deep dive questions
    if resume.projects:
        for proj in resume.projects[:2]:
            clean_proj = proj.split(":")[0].replace("Project Entry:", "").strip()
            questions.append(
                {
                    "category": "Project Architecture & Impact",
                    "question": (
                        f"In your project '{clean_proj}', could you explain the end-to-end system design, "
                        f"the major technical trade-offs you made, and how you verified its reliability in production?"
                    ),
                    "expected_concepts": "System architecture, trade-off evaluation, quantitative results, scalability constraints.",
                    "evidence_source": f"Resume Projects: {clean_proj}",
                }
            )

    # 2. Competency / Technical Tooling questions
    overlap_skills = [s for s in resume.skills if s in job.required_skills]
    if overlap_skills:
        skill_sample = overlap_skills[:3]
        skills_str = ", ".join(skill_sample)
        questions.append(
            {
                "category": "Hands-on Technical Proficiency",
                "question": (
                    f"You have documented experience with {skills_str}. Can you walk us through a complex debugging "
                    f"or performance bottleneck you resolved using one of these tools?"
                ),
                "expected_concepts": "Root cause analysis, profiling, performance optimization, best practices.",
                "evidence_source": f"Matched skills: {skills_str}",
            }
        )

    # 3. Practical Scenario based on role responsibilities
    if job.responsibilities:
        resp = job.responsibilities[0]
        questions.append(
            {
                "category": "Practical Scenario & Problem Solving",
                "question": (
                    f"A core responsibility for this role is to '{resp}'. How would you approach this task during your "
                    f"first 60 days, and what metrics would you use to measure success?"
                ),
                "expected_concepts": "Execution planning, stakeholder alignment, KPIs, measurable business impact.",
                "evidence_source": f"Job Responsibility: {resp[:60]}...",
            }
        )

    # 4. Gaps / Clarification questions
    missing = [s for s in job.required_skills if s not in resume.skills]
    if missing:
        missing_str = ", ".join(missing[:2])
        questions.append(
            {
                "category": "Competency Clarification",
                "question": (
                    f"The role involves {missing_str}, which is not explicitly detailed on your resume. "
                    f"Have you worked with these or equivalent technologies in any recent academic or personal projects?"
                ),
                "expected_concepts": "Transferable knowledge, rapid learning ability, conceptual understanding.",
                "evidence_source": f"Undocumented requirements: {missing_str}",
            }
        )

    return questions[:max_questions]
