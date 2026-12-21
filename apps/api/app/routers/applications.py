"""صف درخواست‌های مشاور شدن: مشاهده، تأیید (ساخت حساب + رمز) و رد."""

from __future__ import annotations

from fastapi import APIRouter, Depends, Query, Request
from sqlalchemy import or_, select
from sqlalchemy.orm import Session

from ..db import get_db
from ..deps import CurrentUser, require_perms
from ..errors import bad_request, conflict, not_found
from ..models import Agent, AgentApplication, Office, Role, User
from ..schemas import AgentApplicationDecision, AgentApplicationReject
from ..security import hash_password, normalize_mobile
from ..services import client_meta, document_code, utcnow, write_activity

router = APIRouter(prefix="/agent-applications", tags=["agent-applications"])


def _payload(db: Session, row: AgentApplication) -> dict:
    office = db.get(Office, row.office_id) if row.office_id else None
    reviewer = db.get(User, row.reviewed_by_user_id) if row.reviewed_by_user_id else None
    return {
        "id": row.id,
        "fullName": row.full_name,
        "mobile": row.mobile,
        "city": row.city,
        "office": {"id": office.id, "name": office.name} if office else None,
        "experienceYears": row.experience_years,
        "experience": row.experience,
        "message": row.message,
        "status": row.status,
        "reviewNote": row.review_note,
        "reviewedByName": reviewer.full_name if reviewer else None,
        "reviewedAt": row.reviewed_at.isoformat() if row.reviewed_at else None,
        "createdUserId": row.created_user_id,
        "createdAgentId": row.created_agent_id,
        "createdAt": row.created_at.isoformat() if row.created_at else None,
    }


@router.get("")
def list_applications(
    status: str | None = None,
    q: str | None = None,
    user: CurrentUser = Depends(require_perms("agents.read")),
    db: Session = Depends(get_db),
) -> dict:
    statement = select(AgentApplication)
    if status:
        statement = statement.where(AgentApplication.status == status)
    if q:
        pattern = f"%{q.strip()}%"
        statement = statement.where(
            or_(
                AgentApplication.full_name.ilike(pattern),
                AgentApplication.mobile.ilike(pattern),
            )
        )

    rows = db.execute(statement.order_by(AgentApplication.created_at.desc()).limit(200)).scalars().all()
    counts = {
        "pending": 0,
        "approved": 0,
        "rejected": 0,
    }
    for row in db.execute(select(AgentApplication.status)).scalars():
        if row in counts:
            counts[row] += 1

    return {"items": [_payload(db, row) for row in rows], "counts": counts}


@router.post("/{application_id}/approve")
def approve_application(
    application_id: str,
    payload: AgentApplicationDecision,
    request: Request,
    user: CurrentUser = Depends(require_perms("agents.manage")),
    db: Session = Depends(get_db),
) -> dict:
    application = db.get(AgentApplication, application_id)
    if application is None:
        raise not_found("APPLICATION_NOT_FOUND", "درخواست یافت نشد.")
    if application.status != "pending":
        raise bad_request("APPLICATION_CLOSED", "این درخواست قبلاً بررسی شده است.")

    office = db.get(Office, payload.office_id)
    if office is None or office.deleted_at is not None or not office.is_active:
        raise bad_request("OFFICE_NOT_FOUND", "دفتر انتخاب‌شده معتبر نیست.")
    if user.role == "OFFICE_MANAGER" and user.office_id != office.id:
        raise bad_request("OFFICE_OUT_OF_SCOPE", "فقط می‌توانید درخواست را به دفتر خودتان بدهید.")

    try:
        mobile = normalize_mobile(application.mobile)
    except ValueError as exc:
        raise bad_request("MOBILE_INVALID", str(exc)) from exc

    existing = db.execute(
        select(User).where(User.mobile == mobile, User.deleted_at.is_(None))
    ).scalar_one_or_none()
    if existing is not None:
        raise conflict("MOBILE_EXISTS", "برای این شماره حساب کاربری وجود دارد.")

    agent_role = db.execute(select(Role).where(Role.key == "AGENT")).scalar_one_or_none()
    if agent_role is None:
        raise bad_request("ROLE_MISSING", "نقش مشاور تعریف نشده است. seed را اجرا کنید.")

    user_row = User(
        mobile=mobile,
        full_name=application.full_name,
        password_hash=hash_password(payload.password),
        role_id=agent_role.id,
        office_id=office.id,
        mobile_verified_at=utcnow(),
        is_active=True,
    )
    db.add(user_row)
    db.flush()

    agent = Agent(
        user_id=user_row.id,
        office_id=office.id,
        employee_code=document_code(db, "agent", "AG", 4),
        commission_share_pct=(
            payload.commission_share_pct if payload.commission_share_pct is not None else 40
        ),
        hire_date=utcnow(),
        bio=application.experience,
    )
    db.add(agent)
    db.flush()

    application.status = "approved"
    application.reviewed_by_user_id = user.id
    application.reviewed_at = utcnow()
    application.review_note = payload.review_note
    application.created_user_id = user_row.id
    application.created_agent_id = agent.id
    application.updated_at = utcnow()

    write_activity(
        db,
        user_id=user.id,
        action="agent_application.approved",
        entity_type="agent_application",
        entity_id=application.id,
        after={
            "mobile": mobile,
            "officeId": office.id,
            "employeeCode": agent.employee_code,
        },
        meta=client_meta(request),
    )
    db.commit()

    return {
        "ok": True,
        "agentId": agent.id,
        "userId": user_row.id,
        "employeeCode": agent.employee_code,
        "mobile": mobile,
    }


@router.post("/{application_id}/reject")
def reject_application(
    application_id: str,
    payload: AgentApplicationReject,
    request: Request,
    user: CurrentUser = Depends(require_perms("agents.manage")),
    db: Session = Depends(get_db),
) -> dict:
    application = db.get(AgentApplication, application_id)
    if application is None:
        raise not_found("APPLICATION_NOT_FOUND", "درخواست یافت نشد.")
    if application.status != "pending":
        raise bad_request("APPLICATION_CLOSED", "این درخواست قبلاً بررسی شده است.")

    application.status = "rejected"
    application.reviewed_by_user_id = user.id
    application.reviewed_at = utcnow()
    application.review_note = payload.review_note
    application.updated_at = utcnow()

    write_activity(
        db,
        user_id=user.id,
        action="agent_application.rejected",
        entity_type="agent_application",
        entity_id=application.id,
        after={"reviewNote": payload.review_note},
        meta=client_meta(request),
    )
    db.commit()
    return {"ok": True}
