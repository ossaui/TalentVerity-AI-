"""Document validation, MIME detection, and integrity checks for TalentVerity AI."""

from __future__ import annotations

import hashlib
from pathlib import Path
from typing import Tuple

MAX_FILE_SIZE_BYTES = 15 * 1024 * 1024  # 15 MB
ALLOWED_EXTENSIONS = {".pdf", ".docx", ".txt", ".md", ".json", ".csv"}


class DocumentValidationError(ValueError):
    """Raised when an uploaded document fails security or format validation."""
    pass


def compute_sha256(content: bytes) -> str:
    """Compute SHA-256 fingerprint of file bytes."""
    return hashlib.sha256(content).hexdigest()


def validate_document_bytes(
    filename: str,
    content: bytes,
    max_size_bytes: int = MAX_FILE_SIZE_BYTES,
) -> Tuple[str, str]:
    """
    Validate document size, extension, and magic byte signatures.
    
    Returns:
        (extension, mime_type) if valid.
    Raises:
        DocumentValidationError if invalid.
    """
    if not content:
        raise DocumentValidationError(f"File '{filename}' is empty (0 bytes).")

    if len(content) > max_size_bytes:
        size_mb = len(content) / (1024 * 1024)
        max_mb = max_size_bytes / (1024 * 1024)
        raise DocumentValidationError(
            f"File '{filename}' exceeds maximum allowed size of {max_mb:.1f} MB (got {size_mb:.1f} MB)."
        )

    suffix = Path(filename).suffix.lower()
    if suffix not in ALLOWED_EXTENSIONS:
        raise DocumentValidationError(
            f"Unsupported file extension '{suffix}' for file '{filename}'. Allowed extensions: {sorted(ALLOWED_EXTENSIONS)}"
        )

    # Magic byte verification
    if suffix == ".pdf":
        if b"%PDF-" not in content[:1024]:
            raise DocumentValidationError(
                f"File '{filename}' has .pdf extension but lacks valid PDF magic bytes signature (%PDF-)."
            )
        return suffix, "application/pdf"

    if suffix == ".docx":
        # DOCX is an OpenXML ZIP archive starting with PK\x03\x04
        if not (content.startswith(b"PK\x03\x04") or content.startswith(b"PK")):
            raise DocumentValidationError(
                f"File '{filename}' has .docx extension but lacks valid OpenXML ZIP signature."
            )
        return suffix, "application/vnd.openxmlformats-officedocument.wordprocessingml.document"

    # Text-like files: check for binary null bytes
    if b"\x00" in content[:4096]:
        raise DocumentValidationError(
            f"File '{filename}' appears to be an unauthorized binary file containing null bytes."
        )

    mime_map = {
        ".txt": "text/plain",
        ".md": "text/markdown",
        ".json": "application/json",
        ".csv": "text/csv",
    }
    return suffix, mime_map.get(suffix, "text/plain")
