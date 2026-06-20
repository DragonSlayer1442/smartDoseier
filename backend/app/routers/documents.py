from fastapi import APIRouter, File, Form, HTTPException, UploadFile
from pydantic import BaseModel

from app.services import dossier_store, gemini_service, notification_store, workflow_service

router = APIRouter()


class ApproveDocumentRequest(BaseModel):
    dossier_id: str
    document_name: str


@router.post("/documents/extract")
async def extract_document(
    dossier_id: str = Form(...),
    document_name: str = Form(default="Çertifikatë Pronësie"),
    uploaded_by: str = Form(default="admin"),
    file: UploadFile = File(...),
):
    dossier = dossier_store.get_dossier(dossier_id)
    if not dossier:
        raise HTTPException(status_code=404, detail="Dossier not found")

    content = await file.read()
    mime = file.content_type or "image/jpeg"

    try:
        extracted = gemini_service.extract_document_fields(content, mime)
    except ValueError as e:
        raise HTTPException(status_code=503, detail=str(e)) from e
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Extraction error: {e}") from e

    urgency_before = dossier.get("urgency_level")
    updated_dossier = workflow_service.process_document_update(
        dict(dossier),
        document_name,
        extracted,
        uploaded_by=uploaded_by,
    )

    patch = {
        "documents": updated_dossier["documents"],
        "workflow_history": updated_dossier.get("workflow_history"),
        "ai_engine_metadata": updated_dossier.get("ai_engine_metadata"),
        "urgency_level": updated_dossier.get("urgency_level"),
        "days_stuck": updated_dossier.get("days_stuck"),
    }
    saved = dossier_store.update_dossier(dossier_id, patch)

    if uploaded_by == "citizen":
        notification_store.add_notification(
            notification_type="document_upload",
            dossier_id=dossier_id,
            title="Dokument i ri nga qytetari",
            message=f"{document_name} u ngarkua për dosjen {dossier_id}. Kërkon miratim.",
            urgency_before=urgency_before,
        )
    elif updated_dossier.get("_urgency_changed"):
        notification_store.add_notification(
            notification_type="urgency_resolved",
            dossier_id=dossier_id,
            title="Gjendja kritike u zgjidh",
            message=f"Dokumenti {document_name} u verifikua. Urgjenca: {urgency_before} → {saved['urgency_level']}",
            urgency_before=urgency_before,
            urgency_after=saved["urgency_level"],
        )

    return {"extracted_meta": extracted, "dossier": saved}


@router.post("/documents/approve")
def approve_document(body: ApproveDocumentRequest):
    dossier = dossier_store.get_dossier(body.dossier_id)
    if not dossier:
        raise HTTPException(status_code=404, detail="Dossier not found")

    urgency_before = dossier.get("urgency_level")
    try:
        updated = workflow_service.approve_document(dict(dossier), body.document_name)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e)) from e

    patch = {
        "documents": updated["documents"],
        "workflow_history": updated.get("workflow_history"),
        "ai_engine_metadata": updated.get("ai_engine_metadata"),
        "urgency_level": updated.get("urgency_level"),
        "days_stuck": updated.get("days_stuck"),
    }
    saved = dossier_store.update_dossier(body.dossier_id, patch)

    notification_store.add_notification(
        notification_type="document_approved",
        dossier_id=body.dossier_id,
        title="Dokument i miratuar",
        message=f"{body.document_name} u miratua. Urgjenca: {urgency_before} → {saved['urgency_level']}",
        urgency_before=urgency_before,
        urgency_after=saved["urgency_level"],
    )

    return {"dossier": saved}


@router.get("/documents/sample/{dossier_id}")
def get_sample_document(dossier_id: str):
    from app.services.document_generator import generate_sample_packet

    dossier = dossier_store.get_dossier(dossier_id)
    if not dossier:
        raise HTTPException(status_code=404, detail="Dossier not found")
    return generate_sample_packet(dossier)
