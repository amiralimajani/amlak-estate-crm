"""وابستگی‌های FastAPI: کاربر جاری و بررسی مجوز سمت سرور."""

from __future__ import annotations

from dataclasses import dataclass, field

from fastapi import Depends, Request
from sqlalchemy import select
from sqlalchemy.orm import Session

from .db import get_db
from .errors import forbidden, unauthorized
from .models import Agent, User
from .security import decode_access_token
from .services import permission_keys


@dataclass
class CurrentUser:
    id: str
    full_name: str
    mobile: str
    role: str
    office_id: str | None
    agent_id: str | None
    permissions: list[str] = field(default_factory=list)

    def has(self, permission: str) -> bool:
        return self.role == "SUPER_ADMIN" or permission in self.permissions


def get_current_user(request: Request, db: Session = Depends(get_db)) -> CurrentUser:
    header = request.headers.get("authorization", "")
    token = header[7:].strip() if header.lower().startswith("bearer ") else ""
    if not token:
        raise unauthorized("TOKEN_MISSING", "توکن دسترسی ارسال نشده است.")

    user_id = decode_access_token(token)
    if not user_id:
        raise unauthorized("TOKEN_INVALID", "نشست نامعتبر یا منقضی شده است.")

    user = db.get(User, user_id)
    if user is None or user.deleted_at is not None:
        raise unauthorized("USER_NOT_FOUND", "کاربر یافت نشد.")
    if not user.is_active:
        raise forbidden("USER_INACTIVE", "حساب کاربری غیرفعال است.")

    agent = db.execute(select(Agent).where(Agent.user_id == user.id)).scalar_one_or_none()

    return CurrentUser(
        id=user.id,
        full_name=user.full_name,
        mobile=user.mobile,
        role=user.role.key,
        office_id=agent.office_id if agent else user.office_id,
        agent_id=agent.id if agent else None,
        permissions=permission_keys(db, user.role_id),
    )


def require_perms(*keys: str):
    """نیاز به همه مجوزهای داده‌شده (مدیر کل از بررسی معاف است)."""

    def dependency(user: CurrentUser = Depends(get_current_user)) -> CurrentUser:
        missing = [key for key in keys if not user.has(key)]
        if missing:
            raise forbidden("FORBIDDEN", "مجوز لازم برای این عملیات را ندارید.")
        return user

    return dependency
