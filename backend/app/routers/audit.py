from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app.services import dossier_store, document_generator, legal_audit

router = APIRouter()


class AuditRequest(BaseModel):
    dossier_id: str


@router.post("/audit/valuation")
def audit_valuation(body: AuditRequest):
    dossier = dossier_store.get_dossier(body.dossier_id)
    if not dossier:
        raise HTTPException(status_code=404, detail="Dossier not found")
    result = legal_audit.audit_valuation(dossier)
    return {"dossier_id": body.dossier_id, **result}


@router.post("/documents/generate")
def generate_document(body: AuditRequest):
    dossier = dossier_store.get_dossier(body.dossier_id)
    if not dossier:
        raise HTTPException(status_code=404, detail="Dossier not found")
    return document_generator.generate_decision_letter(dossier)
