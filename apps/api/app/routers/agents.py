"""مدیریت مشاوران؛ ثبت مشاور، حساب کاربری و دعوت را در یک تراکنش می‌سازد."""

from __future__ import annotations

from fastapi import APIRouter, Depends, Query, Request
from sqlalchemy import or_, select
from sqlalchemy.orm import Session, joinedload

from ..config import SMS_DRIVER
from ..db import get_db
from ..deps import CurrentUser, require_perms
from ..errors import bad_request, conflict, not_found
from ..models import Agent, Office, Role, User
from ..schemas import AgentCreate, AgentTransfer, AgentUpdate
from ..security import normalize_mobile
from ..services import client_meta, create_invite, document_code, utcnow, write_activity

router = APIRouter(prefix="/agents", tags=["agents"])


def _agent_payload(agent: Agent, include_bio: bool = False) -> dict:
    payload = {
        "id": agent.id,
        "employeeCode": agent.employee_code,
        "fullName": agent.user.full_name,
        "mobile": agent.user.mobile,
        "isActive": agent.user.is_active,
        "lastLoginAt": agent.user.last_login_at.isoformat() if agent.user.last_login_at else None,
        "office": {"id": agent.office.id, "name": agent.office.name},
        "commissionSharePct": (
            float(agent.commission_share_pct) if agent.commission_share_pct is not None else None
        ),
        "isAvailable": agent.is_available,
        "showOnSite": agent.show_on_site,
        "createdAt": agent.created_at.isoformat() if agent.created_at else None,
    }
    if include_bio:
        payload["bio"] = agent.bio
    return payload


def _scoped_office(user: CurrentUser, requested: str | None = None) -> str | None:
    if user.role == "OFFICE_MANAGER":
        if not user.office_id:
            raise not_found("OFFICE_NOT_SET", "دفتری برای این حساب تعیین نشده است.")
        return user.office_id
    return requested


def _load(db: Session, agent_id: str) -> Agent | None:
    return db.execute(
        select(Agent)
        .options(joinedload(Agent.user), joinedload(Agent.office))
        .where(Agent.id == agent_id, Agent.deleted_at.is_(None))
    ).scalar_one_or_none()


def _assert_visible(user: CurrentUser, agent: Agent) -> None:
    if user.role == "OFFICE_MANAGER" and agent.office_id != user.office_id:
        raise not_found("AGENT_NOT_FOUND", "مشاور یافت نشد.")
    if user.role == "AGENT" and agent.id != user.agent_id:
        raise not_found("AGENT_NOT_FOUND", "مشاور یافت نشد.")


@router.get("")
def list_agents(
    office_id: str | None = Query(default=None, alias="officeId"),
    q: str | None = None,
    include_inactive: bool = Query(default=False, alias="includeInactive"),
    user: CurrentUser = Depends(require_perms("agents.read")),
    db: Session = Depends(get_db),
) -> list[dict]:
    statement = (
        select(Agent)
        .join(User, Agent.user_id == User.id)
        .options(joinedload(Agent.user), joinedload(Agent.office))
        .where(Agent.deleted_at.is_(None))
    )

    scoped = _scoped_office(user, office_id)
    if scoped:
        statement = statement.where(Agent.office_id == scoped)
    if user.role == "AGENT":
        statement = statement.where(Agent.id == user.agent_id)
    if not include_inactive:
        statement = statement.where(User.is_active.is_(True))
    if q:
        pattern = f"%{q.strip()}%"
        statement = statement.where(
            or_(
                User.full_name.ilike(pattern),
                User.mobile.ilike(pattern),
                Agent.employee_code.ilike(pattern),
            )
        )

    rows = db.execute(statement.order_by(Agent.created_at.desc())).scalars().all()
    return [_agent_payload(agent) for agent in rows]


@router.get("/{agent_id}")
def get_agent(
    agent_id: str,
    user: CurrentUser = Depends(require_perms("agents.read")),
    db: Session = Depends(get_db),
) -> dict:
    agent = _load(db, agent_id)
    if agent is None:
        raise not_found("AGENT_NOT_FOUND", "مشاور یافت نشد.")
    _assert_visible(user, agent)
    return _agent_payload(agent, include_bio=True)


@router.post("", status_code=201)
def create_agent(
    payload: AgentCreate,
    request: Request,
    user: CurrentUser = Depends(require_perms("agents.manage")),
    db: Session = Depends(get_db),
) -> dict:
    office_id = _scoped_office(user, payload.office_id)
    if not office_id:
        raise bad_request("OFFICE_REQUIRED", "دفتر مشاور را انتخاب کنید.")

    office = db.get(Office, office_id)
    if office is None or office.deleted_at is not None or not office.is_active:
        raise bad_request("OFFICE_NOT_FOUND", "دفتر انتخاب‌شده معتبر نیست.")

    try:
        mobile = normalize_mobile(payload.mobile)
    except ValueError as exc:
        raise bad_request("MOBILE_INVALID", str(exc)) from exc

    if db.execute(select(User).where(User.mobile == mobile)).scalar_one_or_none() is not None:
        raise conflict("MOBILE_EXISTS", "کاربری با این شماره موبایل قبلاً ثبت شده است.")

    agent_role = db.execute(select(Role).where(Role.key == "AGENT")).scalar_one_or_none()
    if agent_role is None:
        raise bad_request("ROLE_MISSING", "نقش مشاور تعریف نشده است. seed را اجرا کنید.")

    user_row = User(
        mobile=mobile,
        full_name=payload.full_name,
        role_id=agent_role.id,
        office_id=office_id,
        is_active=True,
    )
    db.add(user_row)
    db.flush()

    agent = Agent(
        user_id=user_row.id,
        office_id=office_id,
        employee_code=document_code(db, "agent", "AG", 4),
        commission_share_pct=(
            payload.commission_share_pct if payload.commission_share_pct is not None else 40
        ),
        hire_date=utcnow(),
        bio=payload.bio,
        show_on_site=bool(payload.show_on_site),
    )
    db.add(agent)
    db.flush()

    invite_token, invite_expires = create_invite(db, user_row.id)

    write_activity(
        db,
        user_id=user.id,
        action="agent.created",
        entity_type="agent",
        entity_id=agent.id,
        after={
            "mobile": mobile,
            "fullName": payload.full_name,
            "officeId": office_id,
            "employeeCode": agent.employee_code,
        },
        meta=client_meta(request),
    )
    db.commit()

    invite: dict = {"expiresAt": invite_expires.isoformat()}
    if SMS_DRIVER == "dev":
        invite["token"] = invite_token

    return {
        "id": agent.id,
        "employeeCode": agent.employee_code,
        "fullName": user_row.full_name,
        "mobile": user_row.mobile,
        "officeId": office_id,
        "invite": invite,
    }


@router.patch("/{agent_id}")
def update_agent(
    agent_id: str,
    payload: AgentUpdate,
    request: Request,
    user: CurrentUser = Depends(require_perms("agents.manage")),
    db: Session = Depends(get_db),
) -> dict:
    agent = _load(db, agent_id)
    if agent is None:
        raise not_found("AGENT_NOT_FOUND", "مشاور یافت نشد.")
    _assert_visible(user, agent)

    data = payload.model_dump(exclude_none=True)
    if "full_name" in data:
        agent.user.full_name = data.pop("full_name")
    for field, value in data.items():
        setattr(agent, field, value)
    agent.updated_at = utcnow()

    write_activity(
        db,
        user_id=user.id,
        action="agent.updated",
        entity_type="agent",
        entity_id=agent.id,
        after={key: value for key, value in data.items() if not isinstance(value, bytes)},
        meta=client_meta(request),
    )
    db.commit()
    return _agent_payload(agent, include_bio=True)


@router.post("/{agent_id}/deactivate")
def deactivate_agent(
    agent_id: str,
    request: Request,
    user: CurrentUser = Depends(require_perms("agents.manage")),
    db: Session = Depends(get_db),
) -> dict:
    agent = _load(db, agent_id)
    if agent is None:
        raise not_found("AGENT_NOT_FOUND", "مشاور یافت نشد.")
    _assert_visible(user, agent)

    agent.user.is_active = False
    agent.user.updated_at = utcnow()
    write_activity(
        db,
        user_id=user.id,
        action="agent.deactivated",
        entity_type="agent",
        entity_id=agent.id,
        after={"mobile": agent.user.mobile},
        meta=client_meta(request),
    )
    db.commit()
    return {"ok": True}


@router.post("/{agent_id}/activate")
def activate_agent(
    agent_id: str,
    user: CurrentUser = Depends(require_perms("agents.manage")),
    db: Session = Depends(get_db),
) -> dict:
    agent = _load(db, agent_id)
    if agent is None:
        raise not_found("AGENT_NOT_FOUND", "مشاور یافت نشد.")
    _assert_visible(user, agent)

    agent.user.is_active = True
    agent.user.failed_attempts = 0
    agent.user.locked_until = None
    db.commit()
    return {"ok": True}


@router.post("/{agent_id}/transfer")
def transfer_agent(
    agent_id: str,
    payload: AgentTransfer,
    request: Request,
    user: CurrentUser = Depends(require_perms("agents.transfer")),
    db: Session = Depends(get_db),
) -> dict:
    agent = _load(db, agent_id)
    if agent is None:
        raise not_found("AGENT_NOT_FOUND", "مشاور یافت نشد.")
    _assert_visible(user, agent)

    office = db.get(Office, payload.office_id)
    if office is None or office.deleted_at is not None or not office.is_active:
        raise bad_request("OFFICE_NOT_FOUND", "دفتر مقصد معتبر نیست.")
    if agent.office_id == office.id:
        raise bad_request("SAME_OFFICE", "مشاور در همین دفتر است.")

    previous_office_id = agent.office_id
    agent.office_id = office.id
    agent.user.office_id = office.id

    write_activity(
        db,
        user_id=user.id,
        action="agent.transferred",
        entity_type="agent",
        entity_id=agent.id,
        before={"officeId": previous_office_id},
        after={"officeId": office.id},
        meta=client_meta(request),
    )
    db.commit()
    return {"ok": True, "office": {"id": office.id, "name": office.name}}
