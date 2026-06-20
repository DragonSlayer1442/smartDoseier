from fastapi import APIRouter, File, Form, HTTPException, UploadFile

from app.services import dossier_store, gemini_service

router = APIRouter()


@router.post("/documents/extract")
async def extract_document(
    dossier_id: str = Form(...),
    document_name: str = Form(default="Çertifikatë Pronësie"),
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

    documents = dossier.get("documents", [])
    updated_docs = []
    found = False
    for doc in documents:
        if doc["document_name"] == document_name:
            updated_docs.append(
                {
                    **doc,
                    "status": "Verified",
                    "verification_source": "Gemini Vision Extract",
                    "extracted_meta": extracted,
                }
            )
            found = True
        else:
            updated_docs.append(doc)

    if not found:
        updated_docs.append(
            {
                "document_name": document_name,
                "status": "Verified",
                "verification_source": "Gemini Vision Extract",
                "extracted_meta": extracted,
            }
        )

    updated = dossier_store.update_dossier(dossier_id, {"documents": updated_docs})
    return {"extracted_meta": extracted, "dossier": updated}
