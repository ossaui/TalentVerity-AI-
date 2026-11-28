"""Domain-aware chunking for Resumes, Job Descriptions, and Knowledge Base documents."""

from __future__ import annotations

import hashlib
import re
from typing import Any

from talentverity_core.models import DocumentChunk, JobProfile, ResumeProfile


def compute_chunk_hash(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()[:16]


def chunk_resume(
    resume: ResumeProfile,
    document_id: str,
    workspace_id: str = "default",
) -> list[DocumentChunk]:
    """
    Domain-aware chunking for resumes:
    Preserves whole projects, individual experience entries, education, certifications, and skills.
    Never splits project titles from their descriptions.
    """
    chunks: list[DocumentChunk] = []
    chunk_index = 0
    full_text = resume.raw_text

    # 1. Summary / Overview chunk
    summary_lines = [l for l in full_text.splitlines()[:10] if l.strip() and not any(k in l.lower() for k in ["experience", "education", "skills", "projects"])]
    if summary_lines:
        text = "\n".join(summary_lines)
        c_hash = compute_chunk_hash(text)
        offset = full_text.find(text) if text in full_text else 0
        chunks.append(
            DocumentChunk(
                chunk_id=f"{document_id}_summary_{chunk_index}",
                document_id=document_id,
                workspace_id=workspace_id,
                section_name="Summary",
                text=text,
                start_offset=offset,
                end_offset=offset + len(text),
                chunk_type="summary",
                content_hash=c_hash,
                metadata={"candidate_name": resume.name, "skills": resume.skills[:5]},
            )
        )
        chunk_index += 1

    # 2. Skills chunk
    if resume.skills:
        text = f"Documented Skills: {', '.join(resume.skills)}"
        c_hash = compute_chunk_hash(text)
        chunks.append(
            DocumentChunk(
                chunk_id=f"{document_id}_skills_{chunk_index}",
                document_id=document_id,
                workspace_id=workspace_id,
                section_name="Skills",
                text=text,
                start_offset=0,
                end_offset=len(text),
                chunk_type="skills",
                content_hash=c_hash,
                metadata={"skills": resume.skills},
            )
        )
        chunk_index += 1

    # 3. Work Experience entries
    if resume.experience:
        exp_blocks = _split_into_items(resume.experience)
        for i, block in enumerate(exp_blocks):
            text = f"Experience Entry: {block}"
            c_hash = compute_chunk_hash(text)
            offset = full_text.find(block) if block in full_text else 0
            chunks.append(
                DocumentChunk(
                    chunk_id=f"{document_id}_exp_{i}_{chunk_index}",
                    document_id=document_id,
                    workspace_id=workspace_id,
                    section_name="Experience",
                    text=text,
                    start_offset=offset,
                    end_offset=offset + len(block),
                    chunk_type="experience",
                    content_hash=c_hash,
                    metadata={"entry_index": i},
                )
            )
            chunk_index += 1

    # 4. Projects entries
    if resume.projects:
        proj_blocks = _split_into_items(resume.projects)
        for i, block in enumerate(proj_blocks):
            text = f"Project Entry: {block}"
            c_hash = compute_chunk_hash(text)
            offset = full_text.find(block) if block in full_text else 0
            chunks.append(
                DocumentChunk(
                    chunk_id=f"{document_id}_proj_{i}_{chunk_index}",
                    document_id=document_id,
                    workspace_id=workspace_id,
                    section_name="Projects",
                    text=text,
                    start_offset=offset,
                    end_offset=offset + len(block),
                    chunk_type="project",
                    content_hash=c_hash,
                    metadata={"entry_index": i},
                )
            )
            chunk_index += 1

    # 5. Education entries
    if resume.education:
        text = "Education: " + " | ".join(resume.education)
        c_hash = compute_chunk_hash(text)
        offset = full_text.find(resume.education[0]) if resume.education and resume.education[0] in full_text else 0
        chunks.append(
            DocumentChunk(
                chunk_id=f"{document_id}_edu_{chunk_index}",
                document_id=document_id,
                workspace_id=workspace_id,
                section_name="Education",
                text=text,
                start_offset=offset,
                end_offset=offset + len(text),
                chunk_type="education",
                content_hash=c_hash,
                metadata={"degrees": resume.education},
            )
        )
        chunk_index += 1

    # 6. Certifications
    if resume.certifications:
        text = "Certifications: " + " | ".join(resume.certifications)
        c_hash = compute_chunk_hash(text)
        offset = full_text.find(resume.certifications[0]) if resume.certifications and resume.certifications[0] in full_text else 0
        chunks.append(
            DocumentChunk(
                chunk_id=f"{document_id}_cert_{chunk_index}",
                document_id=document_id,
                workspace_id=workspace_id,
                section_name="Certifications",
                text=text,
                start_offset=offset,
                end_offset=offset + len(text),
                chunk_type="certification",
                content_hash=c_hash,
                metadata={"certs": resume.certifications},
            )
        )
        chunk_index += 1

    # Fallback: if no structured sections found, chunk by paragraph
    if not chunks and full_text.strip():
        paragraphs = [p.strip() for p in full_text.split("\n\n") if p.strip()]
        for i, p in enumerate(paragraphs):
            c_hash = compute_chunk_hash(p)
            chunks.append(
                DocumentChunk(
                    chunk_id=f"{document_id}_p_{i}",
                    document_id=document_id,
                    workspace_id=workspace_id,
                    section_name="Content",
                    text=p,
                    start_offset=full_text.find(p),
                    end_offset=full_text.find(p) + len(p),
                    chunk_type="paragraph",
                    content_hash=c_hash,
                    metadata={},
                )
            )

    return chunks


def chunk_job_description(
    job: JobProfile,
    document_id: str,
    workspace_id: str = "default",
) -> list[DocumentChunk]:
    """
    Domain-aware chunking for job descriptions:
    Preserves required qualifications, preferred qualifications, responsibilities, and experience.
    """
    chunks: list[DocumentChunk] = []
    chunk_index = 0
    full_text = job.raw_text

    # Title & Overview
    text = f"Role Title: {job.title}\nMinimum Experience: {job.min_years_experience} years"
    chunks.append(
        DocumentChunk(
            chunk_id=f"{document_id}_role_{chunk_index}",
            document_id=document_id,
            workspace_id=workspace_id,
            section_name="Role Overview",
            text=text,
            start_offset=0,
            end_offset=len(text),
            chunk_type="role_overview",
            content_hash=compute_chunk_hash(text),
            metadata={"title": job.title, "min_years": job.min_years_experience},
        )
    )
    chunk_index += 1

    # Required Skills & Qualifications
    if job.required_skills:
        req_text = f"Required Skills & Qualifications: {', '.join(job.required_skills)}"
        chunks.append(
            DocumentChunk(
                chunk_id=f"{document_id}_req_{chunk_index}",
                document_id=document_id,
                workspace_id=workspace_id,
                section_name="Required Qualifications",
                text=req_text,
                start_offset=0,
                end_offset=len(req_text),
                chunk_type="requirements",
                content_hash=compute_chunk_hash(req_text),
                metadata={"required_skills": job.required_skills},
            )
        )
        chunk_index += 1

    # Preferred Skills
    if job.preferred_skills:
        pref_text = f"Preferred Qualifications / Nice-to-Have: {', '.join(job.preferred_skills)}"
        chunks.append(
            DocumentChunk(
                chunk_id=f"{document_id}_pref_{chunk_index}",
                document_id=document_id,
                workspace_id=workspace_id,
                section_name="Preferred Qualifications",
                text=pref_text,
                start_offset=0,
                end_offset=len(pref_text),
                chunk_type="preferred",
                content_hash=compute_chunk_hash(pref_text),
                metadata={"preferred_skills": job.preferred_skills},
            )
        )
        chunk_index += 1

    # Responsibilities
    if job.responsibilities:
        for i, resp in enumerate(job.responsibilities):
            resp_text = f"Core Responsibility: {resp}"
            chunks.append(
                DocumentChunk(
                    chunk_id=f"{document_id}_resp_{i}_{chunk_index}",
                    document_id=document_id,
                    workspace_id=workspace_id,
                    section_name="Responsibilities",
                    text=resp_text,
                    start_offset=full_text.find(resp) if resp in full_text else 0,
                    end_offset=full_text.find(resp) + len(resp) if resp in full_text else len(resp),
                    chunk_type="responsibility",
                    content_hash=compute_chunk_hash(resp_text),
                    metadata={"index": i},
                )
            )
            chunk_index += 1

    # Education
    if job.education:
        edu_text = f"Education Requirements: {', '.join(job.education)}"
        chunks.append(
            DocumentChunk(
                chunk_id=f"{document_id}_edu_{chunk_index}",
                document_id=document_id,
                workspace_id=workspace_id,
                section_name="Education Requirements",
                text=edu_text,
                start_offset=0,
                end_offset=len(edu_text),
                chunk_type="education",
                content_hash=compute_chunk_hash(edu_text),
                metadata={"education": job.education},
            )
        )

    return chunks


def chunk_general_document(
    text: str,
    document_id: str,
    workspace_id: str = "default",
    max_chunk_chars: int = 800,
    overlap_chars: int = 100,
) -> list[DocumentChunk]:
    """
    Heading-aware and paragraph-aware splitting for guidelines, frameworks, and knowledge docs.
    """
    chunks: list[DocumentChunk] = []
    paragraphs = [p.strip() for p in re.split(r"\n{2,}", text) if p.strip()]

    current_chunk: list[str] = []
    current_length = 0
    current_section = "General"
    chunk_idx = 0

    for p in paragraphs:
        # Check if paragraph is a heading
        if re.match(r"^#{1,4}\s+", p) or (len(p) < 80 and p.endswith(":")):
            current_section = re.sub(r"^#{1,4}\s+", "", p).rstrip(":")

        p_len = len(p)
        if current_length + p_len > max_chunk_chars and current_chunk:
            chunk_text = "\n\n".join(current_chunk)
            start_off = text.find(chunk_text) if chunk_text in text else 0
            chunks.append(
                DocumentChunk(
                    chunk_id=f"{document_id}_kb_{chunk_idx}",
                    document_id=document_id,
                    workspace_id=workspace_id,
                    section_name=current_section,
                    text=chunk_text,
                    start_offset=start_off,
                    end_offset=start_off + len(chunk_text),
                    chunk_type="knowledge_block",
                    content_hash=compute_chunk_hash(chunk_text),
                    metadata={},
                )
            )
            chunk_idx += 1
            current_chunk = [p]
            current_length = p_len
        else:
            current_chunk.append(p)
            current_length += p_len + 2

    if current_chunk:
        chunk_text = "\n\n".join(current_chunk)
        start_off = text.find(chunk_text) if chunk_text in text else 0
        chunks.append(
            DocumentChunk(
                chunk_id=f"{document_id}_kb_{chunk_idx}",
                document_id=document_id,
                workspace_id=workspace_id,
                section_name=current_section,
                text=chunk_text,
                start_offset=start_off,
                end_offset=start_off + len(chunk_text),
                chunk_type="knowledge_block",
                content_hash=compute_chunk_hash(chunk_text),
                metadata={},
            )
        )

    return chunks


def _split_into_items(lines: list[str]) -> list[str]:
    """Group lines into coherent items based on empty lines or bullet points."""
    items: list[str] = []
    current: list[str] = []
    for line in lines:
        stripped = line.strip()
        if not stripped:
            if current:
                items.append("\n".join(current))
                current = []
            continue
        if stripped.startswith(("-", "*", "•", "1.", "2.", "3.", "4.", "5.")):
            if current and len(current) >= 2:
                items.append("\n".join(current))
                current = [stripped]
            else:
                current.append(stripped)
        else:
            current.append(stripped)
    if current:
        items.append("\n".join(current))
    return items if items else ["\n".join(lines)]
