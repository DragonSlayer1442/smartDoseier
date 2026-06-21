"""Persist citizen/admin document uploads on disk."""

from __future__ import annotations

import re
import unicodedata
from pathlib import Path

UPLOAD_ROOT = Path(__file__).resolve().parents[2] / "uploads"


def _slug(name: str) -> str:
    normalized = unicodedata.normalize("NFKD", name)
    ascii_name = normalized.encode("ascii", "ignore").decode("ascii")
    slug = re.sub(r"[^a-zA-Z0-9]+", "_", ascii_name).strip("_").lower()
    return slug or "document"


def _ext_for_mime(mime: str) -> str:
    mapping = {
        "image/jpeg": ".jpg",
        "image/jpg": ".jpg",
        "image/png": ".png",
        "image/webp": ".webp",
        "image/heic": ".heic",
        "application/pdf": ".pdf",
    }
    return mapping.get(mime.lower(), ".jpg")


def save_upload(dossier_id: str, document_name: str, content: bytes, mime: str) -> str:
    """Save file; return relative path from backend root (uploads/...)."""
    folder = UPLOAD_ROOT / dossier_id
    folder.mkdir(parents=True, exist_ok=True)
    filename = f"{_slug(document_name)}{_ext_for_mime(mime)}"
    path = folder / filename
    path.write_bytes(content)
    return f"uploads/{dossier_id}/{filename}"


def resolve_upload(relative_path: str) -> Path | None:
    if not relative_path:
        return None
    path = Path(__file__).resolve().parents[2] / relative_path
    if not path.exists() or not str(path.resolve()).startswith(str(UPLOAD_ROOT.resolve())):
        return None
    return path


def find_upload(dossier_id: str, document_name: str) -> Path | None:
    folder = UPLOAD_ROOT / dossier_id
    if not folder.exists():
        return None
    prefix = _slug(document_name)
    for candidate in folder.glob(f"{prefix}.*"):
        return candidate
    return None
