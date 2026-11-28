import hashlib
import uuid
from typing import Any

from fastapi import APIRouter, Depends, File, Form, HTTPException, Request, UploadFile
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.database_models import (
    ActivityLog,
    DocumentChunkRecord,
    DocumentRecord,
    utc_now,
)
from app.models.schemas import AnalysisResponse, ErrorResponse
from app.services.analysis import analyze_resumes
from app.services.auth import get_optional_current_user
from app.services.skills import load_skill_catalog

router = APIRouter()


@router.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@router.get("/skills/catalog")
def skills_catalog() -> dict[str, list[str]]:
    return load_skill_catalog()


def _persist_resume_to_v2(
    filename: str,
    content: bytes,
    workspace_id: str,
    user_id: int,
    db: Session,
) -> str | None:
    """Persist uploaded resume into the v2 DocumentRecord + DocumentChunkRecord
    tables so it shows up in Knowledge Base, Agent Workspace, and Overview.
    Returns the doc_id or None on failure."""
    from talentverity_core.chunking.chunker import chunk_resume
    from talentverity_core.ingestion.parser import parse_document
    from talentverity_core.ingestion.validator import validate_document_bytes
    from talentverity_core.models import DocumentChunk
    from talentverity_core.parsing.resume_parser import parse_resume_bytes

    content_hash = hashlib.sha256(content).hexdigest()[:16]

    # Deduplication — skip if same file already indexed in this workspace
    from sqlalchemy import select
    existing = db.scalar(
        select(DocumentRecord).where(
            DocumentRecord.workspace_id == workspace_id,
            DocumentRecord.content_hash == content_hash,
        )
    )
    if existing:
        return existing.id

    doc_id = f"doc_{uuid.uuid4().hex[:12]}"
    try:
        raw_text, _ = parse_document(filename, content)
    except Exception:
        raw_text = content.decode("utf-8", errors="replace")

    file_ext = filename.rsplit(".", 1)[-1].lower() if "." in filename else "txt"

    doc_rec = DocumentRecord(
        id=doc_id,
        workspace_id=workspace_id,
        user_id=user_id,
        filename=filename,
        file_type=file_ext,
        file_size_kb=round(len(content) / 1024, 1),
        char_count=len(raw_text),
        content_hash=content_hash,
        status="ready",
        raw_text=raw_text,
        is_primary=True,
        created_at=utc_now(),
    )
    db.add(doc_rec)
    db.flush()

    # Chunk resume
    try:
        resume_profile = parse_resume_bytes(filename, content)
        chunks = chunk_resume(resume_profile, document_id=doc_id)
    except Exception:
        chunks = [
            DocumentChunk(
                chunk_id=f"{doc_id}_c0",
                document_id=doc_id,
                workspace_id=workspace_id,
                section_name="Document Body",
                page_number=1,
                text=raw_text[:2000],
                start_offset=0,
                end_offset=min(len(raw_text), 2000),
                content_hash=content_hash,
            )
        ]

    for idx, c in enumerate(chunks):
        chunk_rec = DocumentChunkRecord(
            id=f"chk_{uuid.uuid4().hex[:12]}",
            document_id=doc_id,
            workspace_id=workspace_id,
            chunk_index=idx,
            section_name=c.section_name,
            page_number=c.page_number,
            text_content=c.text,
            created_at=utc_now(),
        )
        db.add(chunk_rec)

    # Activity log
    act = ActivityLog(
        user_id=user_id,
        workspace_id=workspace_id,
        action="DOCUMENT_UPLOADED",
        details=f"Uploaded and indexed '{filename}' ({len(chunks)} chunks) via Resume Intelligence analysis.",
        created_at=utc_now(),
    )
    db.add(act)

    return doc_id


@router.post(
    "/analyze",
    response_model=AnalysisResponse,
    responses={400: {"model": ErrorResponse}},
)
@router.post(
    "/api/analyze",
    response_model=AnalysisResponse,
    responses={400: {"model": ErrorResponse}},
)
@router.post(
    "/api/v2/analyze",
    response_model=AnalysisResponse,
    responses={400: {"model": ErrorResponse}},
)
async def analyze(
    request: Request,
    job_description: str = Form(...),
    job_title: str = Form("Untitled Role"),
    resumes: list[UploadFile] = File(...),
    db: Session = Depends(get_db),
    user=Depends(get_optional_current_user),
) -> AnalysisResponse:
    if not job_description.strip():
        raise HTTPException(status_code=400, detail="Job description is required.")

    if not resumes:
        raise HTTPException(status_code=400, detail="At least one resume file is required.")

    resume_payloads = []
    resume_contents: list[tuple[str, bytes]] = []
    for resume in resumes:
        content = await resume.read()
        if not content:
            raise HTTPException(status_code=400, detail=f"{resume.filename} is empty.")
        resume_payloads.append((resume.filename or "resume", content))
        resume_contents.append((resume.filename or "resume", content))

    # Determine workspace and user IDs for v2 document persistence
    user_id = user.id if user else 1
    # Try to extract workspace_id from form data or use default
    form = await request.form()
    workspace_id = form.get("workspace_id", "default")
    if isinstance(workspace_id, str) and workspace_id:
        ws_id = workspace_id
    else:
        ws_id = "default"

    # Persist each uploaded resume into the v2 document system safely
    for filename, content in resume_contents:
        try:
            _persist_resume_to_v2(filename, content, ws_id, user_id, db)
            db.commit()
        except Exception as e:
            db.rollback()
            import logging
            logging.warning(f"Could not persist resume '{filename}' to v2: {e}")

    result = analyze_resumes(
        resume_payloads=resume_payloads,
        job_description=job_description,
        job_title=job_title,
        db=db,
    )
    return result
