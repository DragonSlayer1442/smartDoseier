import os

from google import genai
from google.genai import types

from app.constants.chat_examples import (
    FEW_SHOT_BLOCK,
    IN_SCOPE_HINTS,
    OUT_OF_SCOPE_HINTS,
    SYSTEM_TEMPLATE,
)
from app.services.dossier_store import load_dataset_string

_OFF_TOPIC_REPLY = (
    "Nuk mund t'ju ndihmoj me këtë temë. Unë mbështes vetëm dosjet e pronës në Shqipëri "
    "(privatizimi EKB, shpronësimi SHP), dokumentet, fazat e procesit dhe VKM 179/2020 / 898/2020. "
    "Pyetni për dosjen ose procedurën tuaj."
)


def _is_likely_out_of_scope(message: str, dossier_id: str | None) -> bool:
    if dossier_id or message.strip().lower().startswith("analizo"):
        return False
    lower = message.lower()
    if any(h in lower for h in IN_SCOPE_HINTS):
        return False
    return any(h in lower for h in OUT_OF_SCOPE_HINTS)

_client: genai.Client | None = None


def get_client() -> genai.Client:
    global _client
    if _client is None:
        api_key = os.environ.get("GEMINI_API_KEY")
        if not api_key:
            raise ValueError("GEMINI_API_KEY environment variable is not set")
        _client = genai.Client(api_key=api_key)
    return _client


def chat(user_message: str, dossier_id: str | None = None) -> str:
    if _is_likely_out_of_scope(user_message, dossier_id):
        return _OFF_TOPIC_REPLY

    dataset = load_dataset_string()
    contents = user_message
    if dossier_id:
        contents = f"[Kontekst dosje: {dossier_id}] {user_message}"

    client = get_client()
    response = client.models.generate_content(
        model="gemini-2.5-flash",
        contents=contents,
        config=types.GenerateContentConfig(
            system_instruction=SYSTEM_TEMPLATE.format(
                dataset_json=dataset,
                few_shot_examples=FEW_SHOT_BLOCK,
            ),
            temperature=0.2,
        ),
    )
    return response.text or ""


def extract_document_fields(image_bytes: bytes, mime_type: str = "image/jpeg") -> dict:
    """Extract fields from a scanned document image using Gemini vision."""
    client = get_client()

    response = client.models.generate_content(
        model="gemini-2.5-flash",
        contents=[
            types.Content(
                role="user",
                parts=[
                    types.Part(
                        inline_data=types.Blob(mime_type=mime_type, data=image_bytes)
                    ),
                    types.Part(
                        text=(
                            "Extract key fields from this Albanian property document. "
                            "Return JSON with: document_type, registration_number, "
                            "date_issued, owner_name, members_count (if family cert). "
                            "Respond ONLY with valid JSON."
                        )
                    ),
                ],
            )
        ],
        config=types.GenerateContentConfig(
            temperature=0.1,
            response_mime_type="application/json",
        ),
    )
    import json

    try:
        return json.loads(response.text or "{}")
    except json.JSONDecodeError:
        return {"raw_text": response.text, "document_type": "Unknown"}
