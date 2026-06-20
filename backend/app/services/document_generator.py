import io

import qrcode

from app.constants.workflows import get_phase_name, get_phases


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
        "html": _wrap_html(letter_type, body.strip(), track_url, qr_b64),
        "download_filename": f"{did}_vendim.html",
    }


def _wrap_html(title: str, body: str, track_url: str, qr_b64: str) -> str:
    body_html = body.replace("\n", "<br/>")
    return f"""<!DOCTYPE html>
<html lang="sq"><head><meta charset="utf-8"/>
<title>{title}</title>
<style>
body {{ font-family: Georgia, serif; max-width: 720px; margin: 40px auto; padding: 24px; color: #0F172A; }}
.header {{ border-bottom: 2px solid #4F46E5; padding-bottom: 16px; margin-bottom: 24px; }}
.qr {{ float: right; margin: 0 0 16px 16px; }}
.footer {{ margin-top: 32px; font-size: 12px; color: #64748B; }}
@media print {{ body {{ margin: 0; }} }}
</style></head><body>
<div class="header"><h1>{title}</h1></div>
<img class="qr" src="data:image/png;base64,{qr_b64}" width="120" height="120" alt="QR"/>
<div>{body_html}</div>
<p class="footer">Skanoni QR për të ndjekur dosjen: {track_url}</p>
<script>window.onload = () => {{ /* print to PDF via browser */ }}</script>
</body></html>"""


def generate_sample_packet(dossier: dict) -> dict:
    """Sample document packet with QR for citizen demo."""
    did = dossier["dossier_id"]
    applicant = dossier["applicant"]["full_name"]
    address = dossier["property"]["address"]
    phases = get_phases(dossier["procedure_type"])
    track_url = f"https://propertyflow.ai/track/{did}"

    qr = qrcode.QRCode(version=1, box_size=8, border=2)
    qr.add_data(track_url)
    qr.make(fit=True)
    img = qr.make_image(fill_color="#4F46E5", back_color="white")
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    import base64

    qr_b64 = base64.b64encode(buf.getvalue()).decode("utf-8")

    content = f"""
PROPERTYFLOW AI — PAKETË DOKUMENTESH SHEMBULL

Dosja: {did}
Aplikanti: {applicant}
Adresa: {address}
Procedura: {dossier['procedure_type']}
Faza aktuale: {dossier['current_phase']}/{len(phases)} — {dossier.get('phase_name', '')}

DOKUMENTET E KËRKUARA:
{chr(10).join(f"  • {d['document_name']}: {d['status']}" for d in dossier.get('documents', []))}

Skanoni kodin QR për të ndjekur statusin e dosjes në portalin e qytetarit.
"""

    return {
        "dossier_id": did,
        "title": "Paketë Dokumentesh — PropertyFlow AI",
        "content": content.strip(),
        "track_url": track_url,
        "qr_code_base64": qr_b64,
        "html": _wrap_html("PAKETË DOKUMENTESH", content.strip(), track_url, qr_b64),
        "download_filename": f"{did}_sample.html",
    }
