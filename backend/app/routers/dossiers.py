from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app.services import dossier_store

router = APIRouter()


class DossierPatch(BaseModel):
    current_phase: int | None = None
    phase_name: str | None = None
    days_stuck: int | None = None
    urgency_level: str | None = None
    documents: list | None = None
    workflow_history: list | None = None
    ai_engine_metadata: dict | None = None


@router.get("/dossiers")
def list_dossiers():
    return dossier_store.list_dossiers()


@router.get("/dossiers/{dossier_id}")
def get_dossier(dossier_id: str):
    dossier = dossier_store.get_dossier(dossier_id)
    if not dossier:
        raise HTTPException(status_code=404, detail="Dossier not found")
    return dossier


@router.patch("/dossiers/{dossier_id}")
def patch_dossier(dossier_id: str, body: DossierPatch):
    patch = body.model_dump(exclude_none=True)
    if not patch:
        raise HTTPException(status_code=400, detail="No fields to update")
    updated = dossier_store.update_dossier(dossier_id, patch)
    if not updated:
        raise HTTPException(status_code=404, detail="Dossier not found")
    return updated
