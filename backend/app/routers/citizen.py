from fastapi import APIRouter, HTTPException, Query

from app.services import dossier_store

router = APIRouter()


@router.get("/citizen/dossiers")
def citizen_dossiers(nid: str = Query(..., min_length=5)):
    """Return only dossiers belonging to this citizen (by NID)."""
    nid_upper = nid.strip().upper()
    matches = [
        d
        for d in dossier_store.list_dossiers()
        if d["applicant"]["nid"].upper() == nid_upper
    ]
    if not matches:
        raise HTTPException(status_code=404, detail="Nuk u gjet asnjë dosje për këtë NID")
    return matches
