import json
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

NOTIFICATIONS_PATH = Path(__file__).resolve().parent.parent.parent / "notifications.json"


def _load() -> list[dict[str, Any]]:
    if not NOTIFICATIONS_PATH.exists():
        return []
    with open(NOTIFICATIONS_PATH, encoding="utf-8") as f:
        return json.load(f)


def _save(data: list[dict[str, Any]]) -> None:
    with open(NOTIFICATIONS_PATH, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)


def list_notifications(unread_only: bool = False) -> list[dict[str, Any]]:
    items = sorted(_load(), key=lambda n: n["created_at"], reverse=True)
    if unread_only:
        return [n for n in items if not n.get("read")]
    return items


def add_notification(
    *,
    notification_type: str,
    dossier_id: str,
    title: str,
    message: str,
    urgency_before: str | None = None,
    urgency_after: str | None = None,
) -> dict[str, Any]:
    entry = {
        "id": str(uuid.uuid4())[:8],
        "type": notification_type,
        "dossier_id": dossier_id,
        "title": title,
        "message": message,
        "urgency_before": urgency_before,
        "urgency_after": urgency_after,
        "read": False,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    data = _load()
    data.append(entry)
    _save(data)
    return entry


def mark_read(notification_id: str) -> dict[str, Any] | None:
    data = _load()
    for n in data:
        if n["id"] == notification_id:
            n["read"] = True
            _save(data)
            return n
    return None


def mark_all_read() -> int:
    data = _load()
    count = 0
    for n in data:
        if not n.get("read"):
            n["read"] = True
            count += 1
    _save(data)
    return count
