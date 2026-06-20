import os

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers import analytics, audit, auth, chat, citizen, dossiers, documents, notifications

load_dotenv()

app = FastAPI(
    title="Smart Dossier API",
    description="Dosja Inteligjente — Albanian property procedure management",
    version="1.0.0",
)

cors_origins = os.environ.get("CORS_ORIGINS", "*")
origins = ["*"] if cors_origins.strip() == "*" else [o.strip() for o in cors_origins.split(",")]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=False if "*" in origins else True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(dossiers.router, prefix="/api", tags=["dossiers"])
app.include_router(chat.router, prefix="/api", tags=["chat"])
app.include_router(documents.router, prefix="/api", tags=["documents"])
app.include_router(audit.router, prefix="/api", tags=["audit"])
app.include_router(analytics.router, prefix="/api", tags=["analytics"])
app.include_router(notifications.router, prefix="/api", tags=["notifications"])
app.include_router(auth.router, prefix="/api", tags=["auth"])
app.include_router(citizen.router, prefix="/api", tags=["citizen"])


@app.get("/api/health")
def health():
    return {
        "status": "ok",
        "service": "smart-dossier-backend",
        "gemini_configured": bool(os.environ.get("GEMINI_API_KEY")),
    }
