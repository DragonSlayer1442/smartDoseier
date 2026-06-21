import json
import logging
import os
import re

logger = logging.getLogger(__name__)

_AL_E164 = re.compile(r"^\+355[6-9]\d{8}$")
_MAGIC_TEST_NUMBERS = {"+15005550006", "+15005550001", "+15005550009"}
_sms_from_cache: str | None = None


def _client():
    from twilio.rest import Client

    sid = os.environ.get("TWILIO_ACCOUNT_SID", "").strip()
    token = os.environ.get("TWILIO_AUTH_TOKEN", "").strip()
    if not sid or not token:
        return None
    return Client(sid, token)


def normalize_phone(phone: str) -> str:
    p = phone.strip().replace(" ", "").replace("-", "").replace("(", "").replace(")", "")
    if p.startswith("00"):
        p = "+" + p[2:]
    if p.startswith("0") and len(p) >= 10:
        p = "+355" + p[1:]
    elif p.startswith("355") and not p.startswith("+"):
        p = "+" + p
    elif p.startswith("6") and len(p) == 9:
        p = "+355" + p
    elif not p.startswith("+"):
        p = "+" + p
    return p


def validate_phone(phone: str) -> str:
    normalized = normalize_phone(phone)
    digits_after_cc = normalized[4:] if normalized.startswith("+355") else ""

    if normalized.startswith("+355"):
        if len(digits_after_cc) != 9:
            raise ValueError(
                f"Numri shqiptar duhet +355 + 9 shifra (p.sh. +355688446464). "
                f"Mori: {normalized} ({len(digits_after_cc)} shifra)."
            )
        if not _AL_E164.match(normalized):
            raise ValueError(f"Format i pavlefshëm: {normalized}. Përdorni +3556XXXXXXXX.")

    return normalized


def demo_target_phone(requested: str) -> str:
    override = (
        os.environ.get("DEMO_TARGET_PHONE", "").strip()
        or os.environ.get("DEMO_ADMIN_PHONE", "").strip()
    )
    if override:
        return validate_phone(override)
    return validate_phone(requested)


def twilio_configured() -> bool:
    return _client() is not None


def verify_configured() -> bool:
    return bool(twilio_configured() and os.environ.get("TWILIO_VERIFY_SERVICE_SID", "").strip())


def whatsapp_configured() -> bool:
    return bool(twilio_configured() and os.environ.get("TWILIO_WHATSAPP_FROM", "").strip())


def sms_configured() -> bool:
    return bool(twilio_configured() and resolve_sms_from())


def whatsapp_sandbox_setup() -> dict:
    return {
        "sandbox_number": "+14155238886",
        "sandbox_from": "whatsapp:+14155238886",
        "activate_url": "https://console.twilio.com/us1/develop/sms/try-it-out/whatsapp-learn",
        "steps": [
            "Hapni Twilio Console → Messaging → Try it out → Send a WhatsApp message",
            "Klikoni Confirm për të aktivizuar sandbox-in",
            f"Nga WhatsApp-i juaj, dërgoni 'join <kodi>' te +14155238886",
            "Pas konfirmimit, provoni përsëri dërgimin e statusit të dosjes",
        ],
        "note": "Sandbox-i skadon çdo 3 ditë — ridërgoni 'join <kodi>' nëse duhet.",
    }


def _whatsapp_from() -> str:
    wa = os.environ.get("TWILIO_WHATSAPP_FROM", "whatsapp:+14155238886").strip()
    if not wa:
        raise ValueError("TWILIO_WHATSAPP_FROM mungon")
    return wa if wa.startswith("whatsapp:") else f"whatsapp:{wa}"


def resolve_sms_from() -> str | None:
    """Return a real Twilio-owned SMS number (env or first on account)."""
    global _sms_from_cache
    if _sms_from_cache:
        return _sms_from_cache

    configured = os.environ.get("TWILIO_PHONE_NUMBER", "").strip()
    if configured and configured not in _MAGIC_TEST_NUMBERS:
        _sms_from_cache = configured
        return _sms_from_cache

    client = _client()
    if not client:
        return None

    try:
        numbers = client.incoming_phone_numbers.list(limit=5)
        for n in numbers:
            caps = n.capabilities or {}
            if caps.get("sms", False) or caps.get("SMS", False):
                _sms_from_cache = n.phone_number
                logger.info("Auto-resolved SMS from number: %s", _sms_from_cache)
                return _sms_from_cache
        if numbers:
            _sms_from_cache = numbers[0].phone_number
            logger.info("Auto-resolved SMS from number (fallback): %s", _sms_from_cache)
            return _sms_from_cache
    except Exception as exc:
        logger.warning("Could not list Twilio phone numbers: %s", exc)

    return None


def _twilio_error_hint(exc: Exception) -> str:
    msg = str(exc)
    msg = re.sub(r"\x1b\[[0-9;]*m", "", msg)
    if "63007" in msg or "From address" in msg:
        setup = whatsapp_sandbox_setup()
        return (
            "WhatsApp sandbox nuk është aktivizuar në llogarinë Twilio. "
            f"Aktivizoni te: {setup['activate_url']} — "
            f"pastaj dërgoni 'join <kodi>' te {setup['sandbox_number']} nga WhatsApp-i juaj."
        )
    if "63015" in msg:
        return (
            "Marrësi nuk ka bashkuar WhatsApp sandbox. "
            "Dërgoni 'join <kodi>' te +14155238886 nga WhatsApp-i i marrësit."
        )
    if "60200" in msg or "Invalid parameter" in msg and "To" in msg:
        return "Numri i telefonit nuk është valid E.164 (+355688446464)."
    if "21608" in msg or "not verified" in msg.lower():
        return "Numri nuk është verifikuar në Twilio trial (Verified Caller IDs)."
    lines = [ln.strip() for ln in msg.splitlines() if ln.strip() and not ln.startswith("HTTP")]
    return lines[-1] if lines else "Gabim Twilio"


def _is_whatsapp_sandbox_error(exc: Exception) -> bool:
    msg = str(exc)
    return "63007" in msg or "From address" in msg


def send_verify_otp(phone: str, channel: str = "sms") -> dict:
    """Admin OTP — SMS only via Twilio Verify."""
    from twilio.base.exceptions import TwilioRestException

    client = _client()
    service_sid = os.environ.get("TWILIO_VERIFY_SERVICE_SID", "").strip()
    if not client or not service_sid:
        raise ValueError("Twilio Verify nuk është konfiguruar")

    to = demo_target_phone(phone)
    try:
        verification = client.verify.v2.services(service_sid).verifications.create(to=to, channel="sms")
    except TwilioRestException as e:
        logger.error("Twilio Verify failed: %s", e)
        raise ValueError(_twilio_error_hint(e)) from e

    logger.info("Admin OTP (SMS) sent to %s sid=%s", to, verification.sid)
    return {
        "mode": "twilio_verify",
        "sent": True,
        "to": to,
        "channel": "sms",
        "verify_sid": verification.sid,
        "status": verification.status,
    }


def check_verify_otp(phone: str, code: str) -> dict:
    from twilio.base.exceptions import TwilioRestException

    client = _client()
    service_sid = os.environ.get("TWILIO_VERIFY_SERVICE_SID", "").strip()
    if not client or not service_sid:
        raise ValueError("Twilio Verify nuk është konfiguruar")

    to = validate_phone(phone) if phone.startswith("+") else demo_target_phone(phone)
    try:
        check = client.verify.v2.services(service_sid).verification_checks.create(to=to, code=code.strip())
    except TwilioRestException as e:
        raise ValueError(_twilio_error_hint(e)) from e

    if check.status != "approved":
        raise ValueError("Kodi OTP është i pasaktë ose ka skaduar")
    return {"mode": "twilio_verify", "status": check.status, "to": to}


def _build_dossier_template_vars(body: str, dossier_hint: dict | None = None) -> dict:
    """Map dossier fields to sandbox Order Notification template variables."""
    if dossier_hint:
        return {
            "1": dossier_hint.get("procedure_type", "PropertyFlow")[:40],
            "2": dossier_hint.get("dossier_id", "DOS")[:40],
            "3": dossier_hint.get("phase_name", "Update")[:40],
            "4": dossier_hint.get("next_step", body[:120]),
        }
    return {"1": "PropertyFlow", "2": "Dossier", "3": "Update", "4": body[:120]}


def send_whatsapp_template_message(to_phone: str, body: str, dossier_hint: dict | None = None) -> dict:
    """Try sandbox pre-approved template via Content API (business-initiated)."""
    from twilio.base.exceptions import TwilioRestException

    client = _client()
    if not client:
        raise ValueError("Twilio nuk është konfiguruar")

    content_sid = os.environ.get("TWILIO_WHATSAPP_CONTENT_SID", "").strip()
    if not content_sid:
        raise ValueError("No content SID")

    to = demo_target_phone(to_phone)
    to_wa = to if to.startswith("whatsapp:") else f"whatsapp:{to}"
    variables = _build_dossier_template_vars(body, dossier_hint)

    try:
        message = client.messages.create(
            content_sid=content_sid,
            content_variables=json.dumps(variables),
            from_=_whatsapp_from(),
            to=to_wa,
        )
        logger.info("WhatsApp template sent to %s sid=%s", to, message.sid)
        return {
            "mode": "twilio_whatsapp_template",
            "sent": True,
            "to": to,
            "message_sid": message.sid,
            "preview": body,
        }
    except TwilioRestException as e:
        raise ValueError(_twilio_error_hint(e)) from e


def send_whatsapp_dossier_message(to_phone: str, body: str, dossier_hint: dict | None = None) -> dict:
    from twilio.base.exceptions import TwilioRestException

    client = _client()
    if not client:
        raise ValueError("Twilio nuk është konfiguruar")

    to = demo_target_phone(to_phone)
    to_wa = to if to.startswith("whatsapp:") else f"whatsapp:{to}"
    whatsapp_errors: list[str] = []

    # 1) Free-form (works inside 24h customer service window after sandbox join)
    try:
        message = client.messages.create(body=body[:1600], from_=_whatsapp_from(), to=to_wa)
        logger.info("WhatsApp sent to %s sid=%s", to, message.sid)
        return {"mode": "twilio_whatsapp", "sent": True, "to": to, "message_sid": message.sid, "preview": body}
    except TwilioRestException as e:
        logger.error("Twilio WhatsApp freeform failed: %s", e)
        whatsapp_errors.append(_twilio_error_hint(e))

        # 2) Sandbox template (if content SID configured and sandbox active)
        content_sid = os.environ.get("TWILIO_WHATSAPP_CONTENT_SID", "").strip()
        if content_sid and not _is_whatsapp_sandbox_error(e):
            try:
                return send_whatsapp_template_message(to, body, dossier_hint)
            except ValueError as te:
                whatsapp_errors.append(str(te))

    # 3) SMS fallback — always try before failing
    if resolve_sms_from():
        logger.info("WhatsApp unavailable — falling back to SMS dossier notification")
        try:
            result = send_sms_dossier_message(to, body, dossier_hint)
            result["whatsapp_errors"] = whatsapp_errors
            if whatsapp_errors and any("63007" in e or "sandbox" in e.lower() for e in whatsapp_errors):
                result["setup"] = whatsapp_sandbox_setup()
            return result
        except ValueError as sms_err:
            whatsapp_errors.append(str(sms_err))

    raise ValueError(
        whatsapp_errors[-1]
        if whatsapp_errors
        else "Dërgimi dështoi. Aktivizoni WhatsApp sandbox ose konfiguroni TWILIO_PHONE_NUMBER."
    )


def _compact_sms_body(body: str, dossier_hint: dict | None = None) -> str:
    """Trial accounts allow only 1 SMS segment (~160 GSM chars)."""
    if dossier_hint:
        parts = [
            "PropertyFlow AI",
            f"Dosja {dossier_hint.get('dossier_id', '')}",
            f"Faza: {dossier_hint.get('phase_name', '')}",
        ]
        next_step = dossier_hint.get("next_step", "")
        if next_step:
            parts.append(next_step[:60])
        text = " | ".join(p for p in parts if p)
    else:
        text = body.replace("*", "").replace("\n", " ")
    # Strip non-GSM chars for trial segment limit
    text = text.encode("ascii", "ignore").decode("ascii")
    return text[:155]


def send_sms_dossier_message(to_phone: str, body: str, dossier_hint: dict | None = None) -> dict:
    """Fallback dossier notification via SMS."""
    from twilio.base.exceptions import TwilioRestException

    client = _client()
    from_num = resolve_sms_from()
    if not client or not from_num:
        raise ValueError(
            "SMS fallback nuk disponohet — blini një numër Twilio ose vendosni TWILIO_PHONE_NUMBER"
        )

    to = demo_target_phone(to_phone)
    sms_body = _compact_sms_body(body, dossier_hint)
    try:
        message = client.messages.create(body=sms_body, from_=from_num, to=to)
    except TwilioRestException as e:
        raise ValueError(_twilio_error_hint(e)) from e

    logger.info("SMS dossier notification sent to %s sid=%s from %s", to, message.sid, from_num)
    return {
        "mode": "twilio_sms_fallback",
        "sent": True,
        "to": to,
        "from": from_num,
        "message_sid": message.sid,
        "preview": sms_body,
        "note": "WhatsApp nuk aktiv — u dërgua me SMS (version i shkurter)",
    }


def send_sms_simulation(to_phone: str, body: str) -> dict:
    to = demo_target_phone(to_phone)
    logger.info("[SIMULATION] To: %s | Body: %s", to, body)
    return {"mode": "simulation", "sent": True, "to": to, "preview": body}
