from datetime import date
from typing import Any

from app.constants.workflows import get_phase_name

KANBAN_COLUMNS: dict[str, tuple[int, ...]] = {
    "Created": (1, 2),
    "Verification": (3,),
    "Valuation": (4,),
    "Approval": (5,),
    "Compensation": (6,),
    "Completed": (7, 8),
}


def get_kanban_column(phase: int) -> str:
    for column, phases in KANBAN_COLUMNS.items():
        if phase in phases:
            return column
    return "Created"


def phase_for_kanban_column(column: str, procedure_type: str) -> int:
    phases = KANBAN_COLUMNS.get(column, (1,))
    max_phase = 8 if "Shpronësim" in procedure_type else 7
    return min(phases[0], max_phase)


def missing_documents(dossier: dict[str, Any]) -> list[dict[str, Any]]:
    return [
        d
        for d in dossier.get("documents", [])
        if d.get("status") in ("Missing", "PendingReview")
    ]


def recalc_dossier_state(dossier: dict[str, Any]) -> dict[str, Any]:
    """Recalculate urgency and AI metadata after document changes."""
    missing = missing_documents(dossier)
    meta = dict(dossier.get("ai_engine_metadata", {}))
    old_urgency = dossier.get("urgency_level", "MEDIUM")

    if not missing:
        if dossier["urgency_level"] in ("CRITICAL", "HIGH"):
            dossier["urgency_level"] = "MEDIUM"
        dossier["days_stuck"] = max(0, dossier.get("days_stuck", 0) - 10)
        meta["process_bottleneck_warning"] = (
            "OK: Të gjitha dokumentet e kërkuara janë verifikuar. "
            "Gjendja kritike u zgjidh."
        )
        meta["next_step_action"] = (
            "Dosja është gati për fazën tjetër. "
            "Përditësoni fazën ose gjeneroni kontratën."
        )
    else:
        names = ", ".join(d["document_name"] for d in missing)
        pending = [d for d in missing if d.get("status") == "PendingReview"]
        if pending:
            meta["process_bottleneck_warning"] = (
                f"REVIEW: {len(pending)} dokument(e) në pritje të miratimit: {names}"
            )
            meta["next_step_action"] = "Miratoni dokumentet e ngarkuara nga qytetari."
        else:
            meta["process_bottleneck_warning"] = f"CRITICAL: Mungojnë dokumentet: {names}"
            meta["next_step_action"] = (
                "Kërkoni dokumentet e munguara përmes portalit ose mobile."
            )
            if dossier["urgency_level"] not in ("CRITICAL",):
                dossier["urgency_level"] = "HIGH"

    dossier["ai_engine_metadata"] = meta
    dossier["_urgency_changed"] = old_urgency != dossier["urgency_level"]
    dossier["_urgency_before"] = old_urgency
    return dossier


def append_workflow_note(dossier: dict[str, Any], notes: str) -> dict[str, Any]:
    history = list(dossier.get("workflow_history", []))
    history.append(
        {
            "phase": dossier["current_phase"],
            "status": "Updated",
            "date": date.today().isoformat(),
            "notes": notes,
        }
    )
    dossier["workflow_history"] = history
    return dossier


def process_document_update(
    dossier: dict[str, Any],
    document_name: str,
    extracted: dict[str, Any],
    *,
    uploaded_by: str = "admin",
    status: str | None = None,
    upload_file: str | None = None,
    upload_mime: str | None = None,
) -> dict[str, Any]:
    doc_status = status or ("PendingReview" if uploaded_by == "citizen" else "Verified")
    source = (
        "Citizen Portal Upload"
        if uploaded_by == "citizen"
        else "Gemini Vision Extract"
    )

    documents = dossier.get("documents", [])
    updated_docs: list[dict[str, Any]] = []
    found = False
    for doc in documents:
        if doc["document_name"] == document_name:
            patch = {
                **doc,
                "status": doc_status,
                "verification_source": source,
                "extracted_meta": extracted,
                "uploaded_by": uploaded_by,
            }
            if upload_file:
                patch["upload_file"] = upload_file
            if upload_mime:
                patch["upload_mime"] = upload_mime
            updated_docs.append(patch)
            found = True
        else:
            updated_docs.append(doc)

    if not found:
        new_doc: dict[str, Any] = {
            "document_name": document_name,
            "status": doc_status,
            "verification_source": source,
            "extracted_meta": extracted,
            "uploaded_by": uploaded_by,
        }
        if upload_file:
            new_doc["upload_file"] = upload_file
        if upload_mime:
            new_doc["upload_mime"] = upload_mime
        updated_docs.append(new_doc)

    dossier["documents"] = updated_docs

    if doc_status == "Verified":
        dossier = recalc_dossier_state(dossier)
        dossier = append_workflow_note(
            dossier,
            f"Dokumenti '{document_name}' u verifikua ({source}).",
        )
    elif uploaded_by == "citizen":
        dossier = append_workflow_note(
            dossier,
            f"Qytetari ngarkoi '{document_name}' — në pritje të miratimit.",
        )

    return dossier


def maybe_advance_phase(dossier: dict[str, Any]) -> dict[str, Any]:
    """When all documents verified at verification phase, advance to next step."""
    missing = missing_documents(dossier)
    if missing:
        return dossier

    phase = dossier.get("current_phase", 1)
    procedure = dossier.get("procedure_type", "")
    max_phase = 8 if "Shpronësim" in procedure else 7

    # Advance from verification (3) to valuation (4) when docs complete
    if phase == 3 and phase < max_phase:
        dossier["current_phase"] = 4
        dossier["phase_name"] = get_phase_name(procedure, 4)
        dossier["days_stuck"] = max(0, dossier.get("days_stuck", 0) - 5)
        meta = dict(dossier.get("ai_engine_metadata", {}))
        meta["next_step_action"] = (
            f"Dosja kaloi në fazën '{dossier['phase_name']}'. "
            "Vlerësimi financiar ose gjenerimi i kontratës."
        )
        dossier["ai_engine_metadata"] = meta
        dossier = append_workflow_note(
            dossier,
            f"Të gjitha dokumentet u verifikuan — kalim automatik në fazën {dossier['phase_name']}.",
        )
    return dossier


def approve_document(dossier: dict[str, Any], document_name: str) -> dict[str, Any]:
    documents = dossier.get("documents", [])
    for doc in documents:
        if doc["document_name"] == document_name:
            doc["status"] = "Verified"
            doc["verification_source"] = "Admin Approved"
            break
    else:
        raise ValueError(f"Document '{document_name}' not found")

    dossier["documents"] = documents
    dossier = recalc_dossier_state(dossier)
    dossier = maybe_advance_phase(dossier)
    dossier = append_workflow_note(
        dossier,
        f"Administratori miratoi '{document_name}'.",
    )
    return dossier
