import io

import qrcode

from app.constants.workflows import get_phase_name


def generate_decision_letter(dossier: dict) -> dict:
    """Generate an official decision/VKM notification letter with QR code."""
    did = dossier["dossier_id"]
    applicant = dossier["applicant"]["full_name"]
    address = dossier["property"]["address"]
    procedure = dossier["procedure_type"]
    phase_name = dossier.get("phase_name") or get_phase_name(
        procedure, dossier["current_phase"]
    )
    legal_basis = dossier.get("ai_engine_metadata", {}).get(
        "legal_basis", "Ligji në fuqi"
    )

    if "EKB" in procedure:
        letter_type = "VENDIM PËR PRIVATIZIM"
        body = f"""
REPUBLIKA E SHQIPËRISË
ENTI KOMBËTAR I BANESAVE

Nr. Prot. {did}
Datë: 20.06.2026

{letter_type}

Në bazë të {legal_basis}, Komisioni i Privatizimit vendos:

1. Aplikanti: {applicant}
2. Adresa e pronës: {address}
3. Faza aktuale: {phase_name}
4. Statusi: Në proces administrativ

Ky vendim hyn në fuqi pas publikimit në portalin zyrtar.

Drejtori i Përgjithshëm
Enti Kombëtar i Banesave
"""
    else:
        letter_type = "NJOFTIM VKM — SHPRONËSIM PËR INTERES PUBLIK"
        compensation = dossier["property"]["base_value_lek"]
        body = f"""
REPUBLIKA E SHQIPËRISË
KËSHILLI I MINISTRAVE

Nr. Prot. {did}
Datë: 20.06.2026

{letter_type}

Në bazë të {legal_basis}:

1. Pronari: {applicant}
2. Vendndodhja: {address}
3. Kompensimi i propozuar: {compensation:,} Lek
4. Faza: {phase_name}

Afati ligjor për ankim: 30 ditë nga data e njoftimit.

Sekretari i Përgjithshëm i Këshillit të Ministrave
"""

    track_url = f"https://smartdossier.local/track/{did}"
    qr = qrcode.QRCode(version=1, box_size=6, border=2)
    qr.add_data(track_url)
    qr.make(fit=True)
    img = qr.make_image(fill_color="black", back_color="white")
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    import base64

    qr_b64 = base64.b64encode(buf.getvalue()).decode("utf-8")

    return {
        "letter_type": letter_type,
        "content": body.strip(),
        "track_url": track_url,
        "qr_code_base64": qr_b64,
        "dossier_id": did,
    }
