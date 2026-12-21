"""سرویس‌های مشترک: شماره‌گذاری، لاگ فعالیت، پیامک، نشست و پروفایل."""

from __future__ import annotations

import logging
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
from typing import Any

from fastapi import Request
from sqlalchemy import select, text
from sqlalchemy.orm import Session

from .config import (
    INVITE_TTL_HOURS,
    REFRESH_TTL_DAYS,
    SMS_DRIVER,
)
from .models import (
    ActivityLog,
    Agent,
    InviteToken,
    Office,
    Permission,
    RolePermission,
    SessionToken,
    User,
)
from .security import create_access_token, new_invite_token, new_opaque_token, sha256_hex

logger = logging.getLogger("estate.sms")


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


@dataclass
class ClientMeta:
    ip: str | None
    user_agent: str | None


def client_meta(request: Request) -> ClientMeta:
    return ClientMeta(
        ip=request.client.host if request.client else None,
        user_agent=(request.headers.get("user-agent") or "")[:300] or None,
    )


# ---------------- شماره‌گذاری ----------------


def next_sequence(db: Session, entity: str, year: int | None = None) -> int:
    year = year if year is not None else utcnow().year % 100
    value = db.execute(
        text(
            """
            INSERT INTO document_sequences (entity, year, last_value)
            VALUES (:entity, :year, 1)
            ON CONFLICT (entity, year)
            DO UPDATE SET last_value = document_sequences.last_value + 1
            RETURNING last_value
            """
        ),
        {"entity": entity, "year": year},
    ).scalar_one()
    return int(value)


def document_code(db: Session, entity: str, prefix: str, pad: int = 5) -> str:
    year = utcnow().year % 100
    return f"{prefix}-{year:02d}-{next_sequence(db, entity, year):0{pad}d}"


# ---------------- لاگ فعالیت ----------------


def write_activity(
    db: Session,
    *,
    user_id: str | None,
    action: str,
    entity_type: str,
    entity_id: str | None = None,
    before: dict[str, Any] | None = None,
    after: dict[str, Any] | None = None,
    meta: ClientMeta | None = None,
) -> None:
    db.add(
        ActivityLog(
            user_id=user_id,
            action=action,
            entity_type=entity_type,
            entity_id=entity_id,
            before=before,
            after=after,
            ip=meta.ip if meta else None,
            user_agent=meta.user_agent if meta else None,
        )
    )


# ---------------- پیامک ----------------


def send_otp_sms(mobile: str, code: str) -> tuple[bool, str, str | None]:
    """(ok, provider, dev_code)"""
    driver = SMS_DRIVER
    if driver == "dev":
        logger.warning("[sms:dev] کد ورود برای %s: %s", mobile, code)
        print(f"[sms:dev] کد ورود برای {mobile}: {code}", flush=True)
        return True, "dev", code

    logger.error("درایور پیامک %s هنوز پیکربندی نشده است.", driver)
    return False, driver, None


# ---------------- نشست ----------------


def create_session(db: Session, user_id: str, meta: ClientMeta) -> tuple[str, datetime]:
    token = new_opaque_token()
    expires_at = utcnow() + timedelta(days=REFRESH_TTL_DAYS)
    db.add(
        SessionToken(
            user_id=user_id,
            refresh_token_hash=sha256_hex(token),
            user_agent=meta.user_agent,
            ip=meta.ip,
            expires_at=expires_at,
        )
    )
    return token, expires_at


def rotate_session(db: Session, refresh_token: str, meta: ClientMeta) -> str | None:
    session = db.execute(
        select(SessionToken).where(SessionToken.refresh_token_hash == sha256_hex(refresh_token))
    ).scalar_one_or_none()

    if session is None or session.revoked_at is not None or session.expires_at <= utcnow():
        return None

    user = db.get(User, session.user_id)
    if user is None or not user.is_active or user.deleted_at is not None:
        return None

    session.revoked_at = utcnow()
    session.last_seen_at = utcnow()
    return session.user_id


def issue_tokens(
    db: Session, user: User, meta: ClientMeta
) -> dict[str, Any]:
    refresh_token, expires_at = create_session(db, user.id, meta)
    return {
        "accessToken": create_access_token(user.id),
        "refreshToken": refresh_token,
        "refreshExpiresAt": expires_at.isoformat(),
        "user": profile_payload(db, user),
    }


# ---------------- پروفایل ----------------


def permission_keys(db: Session, role_id: str) -> list[str]:
    rows = db.execute(
        select(Permission.key)
        .join(RolePermission, RolePermission.permission_id == Permission.id)
        .where(RolePermission.role_id == role_id)
    ).scalars()
    return list(rows)


def effective_office_id(user: User, agent: Agent | None) -> str | None:
    if agent is not None:
        return agent.office_id
    return user.office_id


def profile_payload(db: Session, user: User) -> dict[str, Any]:
    agent = db.execute(select(Agent).where(Agent.user_id == user.id)).scalar_one_or_none()
    office: Office | None = None
    if agent is not None:
        office = db.get(Office, agent.office_id)
    elif user.office_id:
        office = db.get(Office, user.office_id)

    return {
        "id": user.id,
        "mobile": user.mobile,
        "fullName": user.full_name,
        "role": user.role.key,
        "roleTitle": user.role.title,
        "office": {"id": office.id, "name": office.name} if office else None,
        "agent": (
            {
                "id": agent.id,
                "employeeCode": agent.employee_code,
                "isAvailable": agent.is_available,
                "commissionSharePct": (
                    float(agent.commission_share_pct)
                    if agent.commission_share_pct is not None
                    else None
                ),
            }
            if agent
            else None
        ),
        "permissions": permission_keys(db, user.role_id),
    }


def create_invite(db: Session, user_id: str) -> tuple[str, datetime]:
    token = new_invite_token()
    expires_at = utcnow() + timedelta(hours=INVITE_TTL_HOURS)
    db.add(
        InviteToken(
            user_id=user_id,
            token_hash=sha256_hex(token),
            expires_at=expires_at,
        )
    )
    return token, expires_at
