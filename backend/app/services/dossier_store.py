import json
from pathlib import Path
from typing import Any

DATASET_PATH = Path(__file__).resolve().parent.parent.parent / "dossiers.json"

_cache: list[dict[str, Any]] | None = None


def _load() -> list[dict[str, Any]]:
    global _cache
    if _cache is None:
        with open(DATASET_PATH, encoding="utf-8") as f:
            _cache = json.load(f)
    return _cache


def reload() -> None:
    global _cache
    _cache = None
    _load()


def load_dataset_string() -> str:
    with open(DATASET_PATH, encoding="utf-8") as f:
        return f.read()


def list_dossiers() -> list[dict[str, Any]]:
    return _load()


def get_dossier(dossier_id: str) -> dict[str, Any] | None:
    for d in _load():
        if d["dossier_id"] == dossier_id:
            return d
    return None


def update_dossier(dossier_id: str, patch: dict[str, Any]) -> dict[str, Any] | None:
    data = _load()
    for i, d in enumerate(data):
        if d["dossier_id"] == dossier_id:
            updated = {**d, **patch}
            data[i] = updated
            with open(DATASET_PATH, "w", encoding="utf-8") as f:
                json.dump(data, f, ensure_ascii=False, indent=2)
            return updated
    return None
