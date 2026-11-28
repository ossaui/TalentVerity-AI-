"""Document text extraction with page provenance and scanned document detection."""

from __future__ import annotations

import io
import json
from dataclasses import dataclass, field
from pathlib import Path

from talentverity_core.cleaning.cleaner import clean_text, split_sections
from talentverity_core.ingestion.validator import validate_document_bytes


@dataclass
class ParsedDocument:
    filename: str
    extension: str
    mime_type: str
    content_hash: str
    char_count: int
    page_count: int
    raw_text: str
    cleaned_text: str
    page_texts: list[str] = field(default_factory=list)
    sections: dict[str, list[str]] = field(default_factory=dict)
    is_scanned: bool = False
    warning_message: str | None = None


def parse_document(filename: str, content: bytes) -> ParsedDocument:
    """
    Validate, extract, clean, and structure text from any supported document format.
    """
    from talentverity_core.ingestion.validator import compute_sha256

    suffix, mime_type = validate_document_bytes(filename, content)
    content_hash = compute_sha256(content)
    page_texts: list[str] = []
    is_scanned = False
    warning_msg = None

    if suffix == ".pdf":
        page_texts, is_scanned, warning_msg = _extract_pdf(content)
        raw_text = "\n\n".join(page_texts)
    elif suffix == ".docx":
        raw_text = _extract_docx(content)
        page_texts = [raw_text]
    elif suffix == ".json":
        raw_text = _extract_json(content)
        page_texts = [raw_text]
    elif suffix == ".csv":
        raw_text = content.decode("utf-8", errors="replace")
        page_texts = [raw_text]
    else:  # .txt, .md
        raw_text = content.decode("utf-8", errors="replace")
        page_texts = [raw_text]

    cleaned = clean_text(raw_text)
    sections = split_sections(cleaned)

    return ParsedDocument(
        filename=filename,
        extension=suffix,
        mime_type=mime_type,
        content_hash=content_hash,
        char_count=len(cleaned),
        page_count=max(len(page_texts), 1),
        raw_text=raw_text,
        cleaned_text=cleaned,
        page_texts=page_texts,
        sections=sections,
        is_scanned=is_scanned,
        warning_message=warning_msg,
    )


def _extract_pdf(content: bytes) -> tuple[list[str], bool, str | None]:
    """Extract page-level text from PDF, detecting scanned/image-only documents."""
    page_texts: list[str] = []
    has_images = False

    try:
        import fitz  # PyMuPDF

        with fitz.open(stream=content, filetype="pdf") as doc:
            for page in doc:
                text = page.get_text("text").strip()
                page_texts.append(text)
                if page.get_images():
                    has_images = True
    except Exception:
        import pdfplumber

        with pdfplumber.open(io.BytesIO(content)) as pdf:
            for page in pdf.pages:
                text = (page.extract_text() or "").strip()
                page_texts.append(text)
                if getattr(page, "images", None):
                    has_images = True

    total_chars = sum(len(p) for p in page_texts)
    is_scanned = False
    warning = None

    if len(page_texts) > 0 and total_chars < 50:
        is_scanned = True
        warning = (
            "Document appears to be a scanned image-only PDF with insufficient extractable text (fewer than 50 characters). "
            "OCR processing is required to extract candidate or requirement data."
        )

    return page_texts, is_scanned, warning


def _extract_docx(content: bytes) -> str:
    """Extract paragraphs and table text from DOCX."""
    try:
        from docx import Document
    except ImportError:
        raise ImportError(
            "python-docx is required to parse .docx documents. Please install it via: pip install python-docx"
        )

    doc = Document(io.BytesIO(content))
    paragraphs = [p.text for p in doc.paragraphs if p.text.strip()]
    table_texts: list[str] = []
    for table in doc.tables:
        for row in table.rows:
            row_text = " | ".join(cell.text.strip() for cell in row.cells if cell.text.strip())
            if row_text:
                table_texts.append(row_text)

    all_blocks = paragraphs + table_texts
    return "\n".join(all_blocks)


def _extract_json(content: bytes) -> str:
    """Extract human-readable representation from JSON."""
    data = json.loads(content.decode("utf-8", errors="replace"))
    return json.dumps(data, indent=2)
