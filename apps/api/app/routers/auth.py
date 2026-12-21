"""احراز هویت: OTP، ورود با رمز، چرخش نشست، دعوت مشاور و مدیریت نشست‌ها."""

from __future__ import annotations

import secrets
from datetime import timedelta

from fastapi import APIRouter, Depends, Request
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from ..config import (
    LOGIN_LOCK_MINUTES,
    LOGIN_MAX_FAILURES,
    OTP_MAX_ATTEMPTS,
    OTP_MAX_PER_WINDOW,
    OTP_TTL_SECONDS,
    OTP_WINDOW_MINUTES,
)
from ..db import get_db
from ..deps import CurrentUser, get_current_user
from ..errors import bad_request, conflict, forbidden, too_many, unauthorized
from ..models import InviteToken, OtpCode, Role, SessionToken, User
from ..schemas import InviteAccept, LoginRequest, OtpRequest, OtpVerify, RefreshRequest
from ..security import (
    create_access_token,
    hash_password,
    normalize_mobile,
    sha256_hex,
    verify_password,
)
from ..services import (
    client_meta,
    create_session,
    issue_tokens,
    profile_payload,
    rotate_session,
    send_otp_sms,
    utcnow,
)

router = APIRouter(prefix="/auth", tags=["auth"])


def _normalized(raw: str) -> str:
    try:
        return normalize_mobile(raw)
    except ValueError as exc:
        raise bad_request("MOBILE_INVALID", str(exc)) from exc


@router.post("/otp/request")
def request_otp(payload: OtpRequest, request: Request, db: Session = Depends(get_db)) -> dict:
    mobile = _normalized(payload.mobile)
    since = utcnow() - timedelta(minutes=OTP_WINDOW_MINUTES)
    recent = db.execute(
        select(func.count(OtpCode.id)).where(OtpCode.mobile == mobile, OtpCode.created_at >= since)
    ).scalar_one()
    if int(recent) >= OTP_MAX_PER_WINDOW:
        raise too_many("OTP_RATE_LIMITED", "تعداد درخواست کد بیش از حد مجاز است. کمی بعد تلاش کنید.")

    code = f"{secrets.randbelow(900000) + 100000}"
    db.add(
        OtpCode(
            mobile=mobile,
            purpose=payload.purpose,
            code_hash=sha256_hex(f"{mobile}:{code}"),
            expires_at=utcnow() + timedelta(seconds=OTP_TTL_SECONDS),
            ip=client_meta(request).ip,
        )
    )
    db.commit()

    ok, _provider, dev_code = send_otp_sms(mobile, code)
    return {"sent": ok, "expiresInSeconds": OTP_TTL_SECONDS, "devCode": dev_code}


@router.post("/otp/verify")
def verify_otp(payload: OtpVerify, request: Request, db: Session = Depends(get_db)) -> dict:
    mobile = _normalized(payload.mobile)
    record = db.execute(
        select(OtpCode)
        .where(
            OtpCode.mobile == mobile,
            OtpCode.consumed_at.is_(None),
            OtpCode.expires_at > utcnow(),
        )
        .order_by(OtpCode.created_at.desc())
        .limit(1)
    ).scalar_one_or_none()

    if record is None:
        raise bad_request("OTP_NOT_FOUND", "کد معتبر نیست یا منقضی شده است.")
    if record.attempts >= OTP_MAX_ATTEMPTS:
        raise bad_request("OTP_LOCKED", "تعداد تلاش‌ها بیش از حد مجاز است. کد جدید بگیرید.")
    if record.code_hash != sha256_hex(f"{mobile}:{payload.code}"):
        record.attempts += 1
        db.commit()
        raise bad_request("OTP_INVALID", "کد واردشده صحیح نیست.")

    record.consumed_at = utcnow()

    user = db.execute(select(User).where(User.mobile == mobile, User.deleted_at.is_(None))).scalar_one_or_none()
    if user is None:
        customer_role = db.execute(select(Role).where(Role.key == "CUSTOMER")).scalar_one_or_none()
        if customer_role is None:
            raise bad_request("ROLE_MISSING", "نقش مشتری تعریف نشده است. seed را اجرا کنید.")
        user = User(
            mobile=mobile,
            full_name="کاربر جدید",
            mobile_verified_at=utcnow(),
            role_id=customer_role.id,
        )
        db.add(user)
        db.flush()
    elif not user.is_active:
        raise forbidden("USER_INACTIVE", "حساب کاربری غیرفعال است.")

    user.mobile_verified_at = utcnow()
    user.last_login_at = utcnow()

    tokens = issue_tokens(db, user, client_meta(request))
    db.commit()
    return tokens


@router.post("/login")
def login(payload: LoginRequest, request: Request, db: Session = Depends(get_db)) -> dict:
    mobile = _normalized(payload.mobile)
    user = db.execute(select(User).where(User.mobile == mobile, User.deleted_at.is_(None))).scalar_one_or_none()

    if user is None or not user.password_hash:
        raise unauthorized("INVALID_CREDENTIALS", "شماره موبایل یا رمز عبور نادرست است.")
    if user.locked_until is not None and user.locked_until > utcnow():
        raise forbidden("ACCOUNT_LOCKED", "حساب موقتاً قفل شده است. چند دقیقه دیگر تلاش کنید.")
    if not user.is_active:
        raise forbidden("USER_INACTIVE", "حساب کاربری غیرفعال است.")

    if not verify_password(payload.password, user.password_hash):
        user.failed_attempts += 1
        if user.failed_attempts >= LOGIN_MAX_FAILURES:
            user.locked_until = utcnow() + timedelta(minutes=LOGIN_LOCK_MINUTES)
        db.commit()
        raise unauthorized("INVALID_CREDENTIALS", "شماره موبایل یا رمز عبور نادرست است.")

    user.failed_attempts = 0
    user.locked_until = None
    user.last_login_at = utcnow()

    tokens = issue_tokens(db, user, client_meta(request))
    db.commit()
    return tokens


@router.post("/refresh")
def refresh(payload: RefreshRequest, request: Request, db: Session = Depends(get_db)) -> dict:
    user_id = rotate_session(db, payload.refresh_token, client_meta(request))
    if user_id is None:
        db.rollback()
        raise unauthorized("REFRESH_INVALID", "نشست معتبر نیست. دوباره وارد شوید.")

    user = db.get(User, user_id)
    if user is None:
        db.rollback()
        raise unauthorized("REFRESH_INVALID", "نشست معتبر نیست. دوباره وارد شوید.")

    refresh_token, expires_at = create_session(db, user.id, client_meta(request))
    db.commit()
    return {
        "accessToken": create_access_token(user.id),
        "refreshToken": refresh_token,
        "refreshExpiresAt": expires_at.isoformat(),
        "user": profile_payload(db, user),
    }


@router.post("/invite/accept")
def accept_invite(payload: InviteAccept, request: Request, db: Session = Depends(get_db)) -> dict:
    invite = db.execute(
        select(InviteToken).where(InviteToken.token_hash == sha256_hex(payload.token))
    ).scalar_one_or_none()

    if invite is None or invite.used_at is not None or invite.expires_at <= utcnow():
        raise bad_request("INVITE_INVALID", "لینک دعوت معتبر نیست یا منقضی شده است.")

    user = db.get(User, invite.user_id)
    if user is None:
        raise bad_request("INVITE_INVALID", "کاربر مربوط به این دعوت یافت نشد.")

    user.password_hash = hash_password(payload.password)
    user.mobile_verified_at = utcnow()
    user.is_active = True
    user.failed_attempts = 0
    user.locked_until = None
    invite.used_at = utcnow()

    tokens = issue_tokens(db, user, client_meta(request))
    db.commit()
    return tokens


@router.post("/logout")
def logout(
    payload: RefreshRequest,
    user: CurrentUser = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict:
    token_hash = sha256_hex(payload.refresh_token)
    session = db.execute(
        select(SessionToken).where(SessionToken.refresh_token_hash == token_hash)
    ).scalar_one_or_none()
    if session is not None and session.user_id == user.id:
        session.revoked_at = utcnow()
        db.commit()
    return {"ok": True}


@router.post("/logout-all")
def logout_all(user: CurrentUser = Depends(get_current_user), db: Session = Depends(get_db)) -> dict:
    sessions = db.execute(
        select(SessionToken).where(SessionToken.user_id == user.id, SessionToken.revoked_at.is_(None))
    ).scalars()
    count = 0
    for session in sessions:
        session.revoked_at = utcnow()
        count += 1
    db.commit()
    return {"revokedSessions": count}


@router.get("/sessions")
def list_sessions(user: CurrentUser = Depends(get_current_user), db: Session = Depends(get_db)) -> list[dict]:
    rows = db.execute(
        select(SessionToken)
        .where(
            SessionToken.user_id == user.id,
            SessionToken.revoked_at.is_(None),
            SessionToken.expires_at > utcnow(),
        )
        .order_by(SessionToken.last_seen_at.desc())
    ).scalars()
    return [
        {
            "id": row.id,
            "userAgent": row.user_agent,
            "ip": row.ip,
            "createdAt": row.created_at.isoformat(),
            "lastSeenAt": row.last_seen_at.isoformat(),
            "expiresAt": row.expires_at.isoformat(),
        }
        for row in rows
    ]


@router.get("/me")
def me(user: CurrentUser = Depends(get_current_user), db: Session = Depends(get_db)) -> dict:
    row = db.get(User, user.id)
    if row is None:
        raise conflict("USER_NOT_FOUND", "کاربر یافت نشد.")
    return profile_payload(db, row)
