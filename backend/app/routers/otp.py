from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.services import dossier_store, otp_service, twilio_service

router = APIRouter()


class OtpSendRequest(BaseModel):
    phone: str = Field(..., examples=["+355688446464"])
    purpose: str = Field(default="admin_2fa")


class OtpVerifyRequest(BaseModel):
    session_id: str
    code: str = Field(..., min_length=4, max_length=8)


class WhatsAppNotifyRequest(BaseModel):
    phone: str = Field(default="+355688446464")
    dossier_id: str


@router.post("/auth/otp/send")
def send_otp(body: OtpSendRequest):
    if body.purpose not in ("admin_2fa", "admin"):
        raise HTTPException(status_code=403, detail="OTP vetëm për administratorë")

    try:
        code, meta = otp_service.create_otp(body.phone, body.purpose)
    except ValueError as e:
        detail = str(e)
        status = 502 if any(x in detail for x in ("Twilio", "Numri", "E.164", "format")) else 403
        raise HTTPException(status_code=status, detail=detail) from e

    delivery = meta.get("delivery_phone", otp_service.normalize_phone(body.phone))
    response = {
        "session_id": meta["session_id"],
        "expires_in": meta["expires_in"],
        "phone": delivery,
        "role": "admin",
        "channel": "sms",
        "note": "OTP admin via SMS",
    }

    if meta.get("verify"):
        response["delivery"] = meta["verify"]
    elif code:
        sim = twilio_service.send_sms_simulation(delivery, f"PropertyFlow AI — Kodi: {code}")
        response["delivery"] = sim
        response["demo_code"] = code

    return response


@router.post("/auth/otp/verify")
def verify_otp(body: OtpVerifyRequest):
    try:
        return otp_service.verify_otp(body.session_id, body.code)
    except ValueError as e:
        raise HTTPException(status_code=401, detail=str(e)) from e


@router.post("/notifications/whatsapp")
def send_dossier_whatsapp(body: WhatsAppNotifyRequest):
    """Dossier status — Messaging API WhatsApp (custom text), NOT Verify OTP."""
    dossier = dossier_store.get_dossier(body.dossier_id)
    if not dossier:
        raise HTTPException(status_code=404, detail="Dossier not found")

    missing = [d["document_name"] for d in dossier.get("documents", []) if d.get("status") == "Missing"]
    pending = [d["document_name"] for d in dossier.get("documents", []) if d.get("status") == "PendingReview"]
    meta = dossier.get("ai_engine_metadata", {})

    lines = [
        "*PropertyFlow AI*",
        "",
        f"Përshëndetje {dossier['applicant']['full_name']},",
        "",
        f"Dosja: *{dossier['dossier_id']}*",
        f"Procedura: {dossier['procedure_type']}",
        f"Faza: *{dossier['phase_name']}* (F{dossier['current_phase']})",
        f"Urgjenca: {dossier['urgency_level']}",
    ]
    if missing:
        lines.append(f"\nDokumente që mungojnë:\n• " + "\n• ".join(missing))
    if pending:
        lines.append(f"\nNë pritje të miratimit:\n• " + "\n• ".join(pending))
    lines.append(f"\n{meta.get('process_bottleneck_warning', '')}")
    lines.append(f"\nHapi tjetër: {meta.get('next_step_action', '')}")

    text = "\n".join(lines)
    applicant_phone = dossier.get("applicant", {}).get("phone")
    delivery = twilio_service.demo_target_phone(applicant_phone or body.phone)

    dossier_hint = {
        "dossier_id": dossier["dossier_id"],
        "procedure_type": dossier["procedure_type"],
        "phase_name": dossier["phase_name"],
        "next_step": meta.get("next_step_action", ""),
    }

    try:
        if twilio_service.twilio_configured():
            result = twilio_service.send_whatsapp_dossier_message(delivery, text, dossier_hint)
        else:
            result = twilio_service.send_sms_simulation(delivery, text)
            result["mode"] = "simulation_whatsapp"
    except ValueError as e:
        raise HTTPException(status_code=502, detail=str(e)) from e

    channel = "whatsapp" if result.get("mode") == "twilio_whatsapp" else result.get("mode", "unknown")
    return {"sent": True, "channel": channel, "phone": delivery, "whatsapp": result}


@router.get("/notifications/whatsapp/setup")
def whatsapp_setup_info():
    """Instructions to activate Twilio WhatsApp sandbox."""
    return {
        "configured": twilio_service.whatsapp_configured(),
        "sms_fallback": twilio_service.resolve_sms_from(),
        **twilio_service.whatsapp_sandbox_setup(),
    }


# Legacy endpoint — redirect SMS dossier notifications to WhatsApp
@router.post("/notifications/sms")
def send_dossier_sms_legacy(body: WhatsAppNotifyRequest):
    raise HTTPException(
        status_code=400,
        detail="Njoftimet e dosjes dërgohen vetëm me WhatsApp. Përdorni POST /api/notifications/whatsapp. SMS përdoret vetëm për OTP.",
    )
