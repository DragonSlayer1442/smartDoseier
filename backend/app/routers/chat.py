from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app.services import gemini_service

router = APIRouter()


class ChatRequest(BaseModel):
    message: str
    dossier_id: str | None = None


@router.post("/chat")
async def chat_endpoint(body: ChatRequest):
    if not body.message.strip():
        raise HTTPException(status_code=400, detail="Message cannot be empty")
    try:
        text = gemini_service.chat(body.message, body.dossier_id)
    except ValueError as e:
        raise HTTPException(status_code=503, detail=str(e)) from e
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI service error: {e}") from e
    return {"response": text, "model": "gemini-2.5-flash"}
