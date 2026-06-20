from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app.services import dossier_store

router = APIRouter()

DEMO_CREDENTIALS = {
    "admin": {"password": "gov2026", "role": "admin", "name": "Administrator"},
    "gov2026": {"password": "gov2026", "role": "admin", "name": "Administrator"},
}


class LoginRequest(BaseModel):
    username: str
    password: str


@router.post("/auth/login")
def login(body: LoginRequest):
    username = body.username.strip()

    # Admin login
    if username in DEMO_CREDENTIALS:
        cred = DEMO_CREDENTIALS[username]
        if body.password == cred["password"]:
            return {
                "role": cred["role"],
                "name": cred["name"],
                "token": f"demo-{username}",
            }
        raise HTTPException(status_code=401, detail="Kredencialet janë të gabuara")

    # Citizen login by NID
    dossiers = dossier_store.list_dossiers()
    for d in dossiers:
        if d["applicant"]["nid"].upper() == username.upper():
            if body.password in ("citizen123", d["dossier_id"][-4:]):
                return {
                    "role": "citizen",
                    "name": d["applicant"]["full_name"],
                    "dossier_id": d["dossier_id"],
                    "token": f"citizen-{d['dossier_id']}",
                }
            raise HTTPException(status_code=401, detail="Kredencialet janë të gabuara")

    raise HTTPException(status_code=401, detail="Përdoruesi nuk u gjet")
