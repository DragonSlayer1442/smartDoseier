import json
import os
import random
import secrets
from datetime import datetime, timedelta, timezone
from pathlib import Path

from app.services import twilio_service

OTP_FILE = Path(__file__).resolve().parents[2] / "otp_store.json"
OTP_TTL_MINUTES = 5


def _load() -> list[dict]:
    if not OTP_FILE.exists():
        return []
    return json.loads(OTP_FILE.read_text(encoding="utf-8"))


def _save(records: list[dict]) -> None:
    OTP_FILE.write_text(json.dumps(records, indent=2), encoding="utf-8")


def normalize_phone(phone: str) -> str:
    return twilio_service.normalize_phone(phone)


def _admin_phones() -> set[str]:
    phones: set[str] = set()
    for key in ("DEMO_TARGET_PHONE", "DEMO_ADMIN_PHONE"):
        val = os.environ.get(key, "").strip()
        if val:
            phones.add(normalize_phone(val))
    phones.add("+355688446464")
    phones.add("+355691234567")
    return phones


def create_otp(phone: str, purpose: str) -> tuple[str | None, dict]:
    """OTP is admin-only. Citizens use NID login."""
    if purpose not in ("admin_2fa", "admin"):
        raise ValueError("OTP disponohet vetëm për administratorët")

    normalized = normalize_phone(phone)
    if normalized not in _admin_phones():
        raise ValueError("Numri nuk është i autorizuar si administrator")

    session_id = secrets.token_hex(8)
    now = datetime.now(timezone.utc)
    delivery_phone = twilio_service.demo_target_phone(phone)

    if twilio_service.verify_configured():
        verify_result = twilio_service.send_verify_otp(phone, "sms")
        record = {
            "session_id": session_id,
            "phone": delivery_phone,
            "login_phone": normalized,
            "code": None,
            "verify_mode": True,
            "purpose": purpose,
            "expires_at": (now + timedelta(minutes=OTP_TTL_MINUTES)).isoformat(),
            "created_at": now.isoformat(),
        }
        records = [r for r in _load() if r.get("login_phone") != normalized]
        records.append(record)
        _save(records)
        return None, {
            "session_id": session_id,
            "user": {"role": "admin", "name": "Administrator"},
            "expires_in": OTP_TTL_MINUTES * 60,
            "delivery_phone": delivery_phone,
            "verify": verify_result,
        }

    code = f"{random.randint(100000, 999999)}"
    record = {
        "session_id": session_id,
        "phone": delivery_phone,
        "login_phone": normalized,
        "code": code,
        "verify_mode": False,
        "purpose": purpose,
        "expires_at": (now + timedelta(minutes=OTP_TTL_MINUTES)).isoformat(),
        "created_at": now.isoformat(),
    }
    records = [r for r in _load() if r.get("login_phone") != normalized]
    records.append(record)
    _save(records)
    return code, {
        "session_id": session_id,
        "user": {"role": "admin", "name": "Administrator"},
        "expires_in": OTP_TTL_MINUTES * 60,
        "delivery_phone": delivery_phone,
    }


def verify_otp(session_id: str, code: str) -> dict:
    records = _load()
    now = datetime.now(timezone.utc).isoformat()
    for i, r in enumerate(records):
        if r["session_id"] != session_id:
            continue
        if r["expires_at"] < now:
            records.pop(i)
            _save(records)
            raise ValueError("Kodi OTP ka skaduar. Kërkoni një të ri.")

        if r.get("verify_mode") and twilio_service.verify_configured():
            twilio_service.check_verify_otp(r["phone"], code)
        elif r.get("code") != code.strip():
            raise ValueError("Kodi OTP është i pasaktë")

        records.pop(i)
        _save(records)
        return {
            "role": "admin",
            "name": "Administrator",
            "token": f"otp-{session_id}",
            "phone": r["phone"],
        }
    raise ValueError("Sesioni OTP nuk u gjet. Kërkoni një kod të ri.")
