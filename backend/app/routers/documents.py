from pathlib import Path
from urllib.parse import unquote

from fastapi import APIRouter, File, Form, HTTPException, UploadFile
from fastapi.responses import FileResponse
from pydantic import BaseModel

from app.services import dossier_store, gemini_service, notification_store, upload_store, workflow_service

router = APIRouter()


class ApproveDocumentRequest(BaseModel):
    dossier_id: str
    document_name: str


class GenerateDocumentRequest(BaseModel):
    dossier_id: str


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

    relative_path = upload_store.save_upload(dossier_id, document_name, content, mime)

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
        upload_file=relative_path,
        upload_mime=mime,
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
        notification_store.add_notification(
            notification_type="citizen_upload_ack",
            dossier_id=dossier_id,
            title="Dokument i dërguar",
            message=f"{document_name} u ngarkua me sukses. Zyrtari do ta shqyrtojë së shpejti.",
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

    return {
        "extracted_meta": extracted,
        "upload_file": relative_path,
        "upload_url": f"/api/documents/file/{dossier_id}/{document_name}",
        "dossier": saved,
    }


@router.get("/documents/file/{dossier_id}/{document_name:path}")
def get_document_file(dossier_id: str, document_name: str):
    doc_name = unquote(document_name)
    dossier = dossier_store.get_dossier(dossier_id)
    if not dossier:
        raise HTTPException(status_code=404, detail="Dossier not found")

    upload_path = None
    mime = "image/jpeg"
    for doc in dossier.get("documents", []):
        if doc["document_name"] == doc_name and doc.get("upload_file"):
            upload_path = upload_store.resolve_upload(doc["upload_file"])
            mime = doc.get("upload_mime") or mime
            break

    if not upload_path:
        upload_path = upload_store.find_upload(dossier_id, doc_name)

    if not upload_path:
        raise HTTPException(status_code=404, detail="Skedari i ngarkuar nuk u gjet")

    return FileResponse(upload_path, media_type=mime, filename=upload_path.name)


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
        "current_phase": updated.get("current_phase"),
        "phase_name": updated.get("phase_name"),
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
    notification_store.add_notification(
        notification_type="citizen_status",
        dossier_id=body.dossier_id,
        title="Dokument i miratuar",
        message=f"{body.document_name} u verifikua nga zyrtari. Kontrolloni fazën e re të dosjes.",
        urgency_before=urgency_before,
        urgency_after=saved["urgency_level"],
    )

    return {"dossier": saved}


@router.post("/documents/generate")
def generate_document(body: GenerateDocumentRequest):
    from app.services.document_generator import generate_decision_letter

    dossier = dossier_store.get_dossier(body.dossier_id)
    if not dossier:
        raise HTTPException(status_code=404, detail="Dossier not found")
    return generate_decision_letter(dossier)


@router.get("/documents/sample/{dossier_id}")
def get_sample_document(dossier_id: str):
    from app.services.document_generator import generate_sample_packet

    dossier = dossier_store.get_dossier(dossier_id)
    if not dossier:
        raise HTTPException(status_code=404, detail="Dossier not found")
    return generate_sample_packet(dossier)


@router.get("/documents/demo-qr-test")
def get_demo_qr_test_document():
    """Download-ready demo packet for QR testing (DOS-2026-EKB-001)."""
    from app.services.document_generator import generate_demo_qr_test_document

    try:
        return generate_demo_qr_test_document()
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e)) from e


@router.get("/documents/demo-qr-test/download")
def download_demo_qr_test_html():
    from app.services.document_generator import generate_demo_qr_test_document
    from fastapi.responses import HTMLResponse

    try:
        doc = generate_demo_qr_test_document()
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e)) from e

    demo_dir = Path(__file__).resolve().parents[2] / "demo"
    demo_dir.mkdir(exist_ok=True)
    out = demo_dir / doc["download_filename"]
    out.write_text(doc["html"], encoding="utf-8")

    return HTMLResponse(
        content=doc["html"],
        headers={"Content-Disposition": f'attachment; filename="{doc["download_filename"]}"'},
    )
