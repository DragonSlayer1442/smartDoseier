#!/usr/bin/env python3
"""Validate dossiers.json schema and business rules."""

import json
import sys
from pathlib import Path

DATASET_PATH = Path(__file__).resolve().parent.parent / "dossiers.json"

EKB_PHASES = range(1, 8)
SHP_PHASES = range(1, 9)

EXPECTED_IDS = {
    "DOS-2026-EKB-001",
    "DOS-2026-EKB-101",
    "DOS-2026-EKB-102",
    "DOS-2026-EKB-103",
    "DOS-2026-EKB-104",
    "DOS-2026-EKB-105",
    "DOS-2026-EKB-106",
    "DOS-2026-EKB-107",
    "DOS-2026-SHP-201",
    "DOS-2026-SHP-003",
    "DOS-2026-SHP-202",
    "DOS-2026-SHP-203",
    "DOS-2026-SHP-204",
}


def validate() -> list[str]:
    errors: list[str] = []

    if not DATASET_PATH.exists():
        return [f"Dataset not found: {DATASET_PATH}"]

    with open(DATASET_PATH, encoding="utf-8") as f:
        data = json.load(f)

    if not isinstance(data, list):
        return ["Root must be a JSON array"]

    if len(data) != 13:
        errors.append(f"Expected 13 records, got {len(data)}")

    ids = [d.get("dossier_id") for d in data]
    if len(ids) != len(set(ids)):
        errors.append("Duplicate dossier_id values found")

    missing = EXPECTED_IDS - set(ids)
    if missing:
        errors.append(f"Missing expected IDs: {sorted(missing)}")

    for dossier in data:
        did = dossier.get("dossier_id", "UNKNOWN")
        proc = dossier.get("procedure_type", "")
        phase = dossier.get("current_phase")

        if "EKB" in proc:
            if phase not in EKB_PHASES:
                errors.append(f"{did}: EKB phase {phase} out of range 1-7")
        elif "Shpronësim" in proc:
            if phase not in SHP_PHASES:
                errors.append(f"{did}: SHP phase {phase} out of range 1-8")
            if phase == 6 and dossier.get("appeal_days_remaining") is None:
                errors.append(f"{did}: SHP phase 6 must have appeal_days_remaining")
        else:
            errors.append(f"{did}: Unknown procedure_type")

        required = [
            "phase_name",
            "days_stuck",
            "urgency_level",
            "applicant",
            "property",
            "workflow_history",
            "documents",
            "ai_engine_metadata",
        ]
        for field in required:
            if field not in dossier:
                errors.append(f"{did}: Missing field '{field}'")

    return errors


if __name__ == "__main__":
    errs = validate()
    if errs:
        print("VALIDATION FAILED:")
        for e in errs:
            print(f"  - {e}")
        sys.exit(1)
    print("Dataset validation passed (13 records).")
    sys.exit(0)
