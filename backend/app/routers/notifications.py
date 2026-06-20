from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app.services import notification_store

router = APIRouter()


@router.get("/notifications")
def list_notifications(unread_only: bool = False):
    return notification_store.list_notifications(unread_only=unread_only)


@router.post("/notifications/{notification_id}/read")
def mark_notification_read(notification_id: str):
    item = notification_store.mark_read(notification_id)
    if not item:
        raise HTTPException(status_code=404, detail="Notification not found")
    return item


@router.post("/notifications/read-all")
def mark_all_read():
    count = notification_store.mark_all_read()
    return {"marked_read": count}
