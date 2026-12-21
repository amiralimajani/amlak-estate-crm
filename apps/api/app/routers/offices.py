"""مدیریت دفاتر و شعب."""

from __future__ import annotations

from fastapi import APIRouter, Depends, Request
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from ..db import get_db
from ..deps import CurrentUser, require_perms
from ..errors import bad_request, conflict, not_found
from ..models import Agent, Office, User
from ..schemas import OfficeCreate, OfficeUpdate
from ..services import client_meta, utcnow, write_activity

router = APIRouter(prefix="/offices", tags=["offices"])


def _office_payload(db: Session, office: Office, agents_count: int, users_count: int) -> dict:
    manager = db.get(User, office.manager_user_id) if office.manager_user_id else None
    return {
        "id": office.id,
        "code": office.code,
        "name": office.name,
        "address": office.address,
        "phone": office.phone,
        "isActive": office.is_active,
        "manager": {"id": manager.id, "fullName": manager.full_name} if manager else None,
        "agentsCount": agents_count,
        "usersCount": users_count,
        "createdAt": office.created_at.isoformat() if office.created_at else None,
    }


def _scoped_office_ids(user: CurrentUser) -> list[str] | None:
    if user.role == "OFFICE_MANAGER":
        return [user.office_id] if user.office_id else []
    return None


@router.get("")
def list_offices(
    user: CurrentUser = Depends(require_perms("offices.read")),
    db: Session = Depends(get_db),
) -> list[dict]:
    agents_count = (
        select(func.count(Agent.id))
        .where(Agent.office_id == Office.id, Agent.deleted_at.is_(None))
        .correlate(Office)
        .scalar_subquery()
    )
    users_count = (
        select(func.count(User.id))
        .where(User.office_id == Office.id, User.deleted_at.is_(None))
        .correlate(Office)
        .scalar_subquery()
    )

    statement = select(Office, agents_count, users_count).where(Office.deleted_at.is_(None))
    scoped = _scoped_office_ids(user)
    if scoped is not None:
        statement = statement.where(Office.id.in_(scoped))
    statement = statement.order_by(Office.created_at.asc())

    rows = db.execute(statement).all()
    return [_office_payload(db, office, int(agents or 0), int(users or 0)) for office, agents, users in rows]


@router.post("", status_code=201)
def create_office(
    payload: OfficeCreate,
    request: Request,
    user: CurrentUser = Depends(require_perms("offices.manage")),
    db: Session = Depends(get_db),
) -> dict:
    code = payload.code.strip().upper()
    if db.execute(select(Office).where(Office.code == code)).scalar_one_or_none() is not None:
        raise conflict("OFFICE_CODE_EXISTS", "این کد دفتر قبلاً استفاده شده است.")

    office = Office(
        code=code,
        name=payload.name,
        address=payload.address,
        phone=payload.phone,
        manager_user_id=payload.manager_user_id,
    )
    db.add(office)
    db.flush()
    write_activity(
        db,
        user_id=user.id,
        action="office.created",
        entity_type="office",
        entity_id=office.id,
        after={"code": code, "name": payload.name},
        meta=client_meta(request),
    )
    db.commit()
    return _office_payload(db, office, 0, 0)


@router.patch("/{office_id}")
def update_office(
    office_id: str,
    payload: OfficeUpdate,
    request: Request,
    user: CurrentUser = Depends(require_perms("offices.manage")),
    db: Session = Depends(get_db),
) -> dict:
    office = db.get(Office, office_id)
    if office is None or office.deleted_at is not None:
        raise not_found("OFFICE_NOT_FOUND", "دفتر یافت نشد.")
    if user.role == "OFFICE_MANAGER" and office.id != user.office_id:
        raise not_found("OFFICE_NOT_FOUND", "دفتر یافت نشد.")

    before = {"name": office.name, "isActive": office.is_active}
    data = payload.model_dump(exclude_none=True)
    for field, value in data.items():
        setattr(office, field, value)

    write_activity(
        db,
        user_id=user.id,
        action="office.updated",
        entity_type="office",
        entity_id=office.id,
        before=before,
        after=data,
        meta=client_meta(request),
    )
    db.commit()

    agents_count = db.execute(
        select(func.count(Agent.id)).where(Agent.office_id == office.id, Agent.deleted_at.is_(None))
    ).scalar_one()
    users_count = db.execute(
        select(func.count(User.id)).where(User.office_id == office.id, User.deleted_at.is_(None))
    ).scalar_one()
    return _office_payload(db, office, int(agents_count), int(users_count))


@router.post("/{office_id}/deactivate")
def deactivate_office(
    office_id: str,
    request: Request,
    user: CurrentUser = Depends(require_perms("offices.manage")),
    db: Session = Depends(get_db),
) -> dict:
    office = db.get(Office, office_id)
    if office is None or office.deleted_at is not None:
        raise not_found("OFFICE_NOT_FOUND", "دفتر یافت نشد.")

    agent_count = db.execute(
        select(func.count(Agent.id)).where(Agent.office_id == office.id, Agent.deleted_at.is_(None))
    ).scalar_one()
    if int(agent_count) > 0:
        raise bad_request(
            "OFFICE_HAS_AGENTS", "ابتدا مشاوران این دفتر را به شعبه دیگری منتقل کنید."
        )

    office.is_active = False
    office.updated_at = utcnow()
    write_activity(
        db,
        user_id=user.id,
        action="office.deactivated",
        entity_type="office",
        entity_id=office.id,
        meta=client_meta(request),
    )
    db.commit()
    return {"ok": True}
