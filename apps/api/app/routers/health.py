"""بررسی سلامت سرویس."""

from __future__ import annotations

from fastapi import APIRouter, Depends
from sqlalchemy import text
from sqlalchemy.orm import Session

from ..db import get_db
from ..services import utcnow

router = APIRouter(tags=["health"])


@router.get("/health")
def health(db: Session = Depends(get_db)) -> dict:
    try:
        db.execute(text("SELECT 1"))
        database = "up"
    except Exception:  # noqa: BLE001 - گزارش وضعیت، نه شکست سرویس
        database = "down"
    return {"status": "ok", "database": database, "time": utcnow().isoformat()}
