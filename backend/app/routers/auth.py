from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app.services import dossier_store, user_store

router = APIRouter()


class LoginRequest(BaseModel):
    username: str
    password: str


@router.post("/auth/login")
def login(body: LoginRequest):
    user = user_store.authenticate(body.username, body.password)
    if user:
        token = f"{user['role']}-{user['username']}"
        result = {
            "role": user["role"],
            "name": user["name"],
            "token": token,
            "user_id": user["id"],
        }
        if user["role"] == "citizen" and user.get("nid"):
            dossiers = dossier_store.list_dossiers()
            match = next(
                (d for d in dossiers if d["applicant"]["nid"].upper() == user["nid"].upper()),
                None,
            )
            if match:
                result["dossier_id"] = match["dossier_id"]
        return result

    raise HTTPException(status_code=401, detail="Kredencialet janë të gabuara")
