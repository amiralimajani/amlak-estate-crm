"""فاز ۳ — لیدها: ثبت، فیلتر، تخصیص، گردش وضعیت و پیگیری‌ها."""

from __future__ import annotations

from datetime import datetime, timezone

from fastapi import APIRouter, Depends, File, Query, Request, UploadFile
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from ..db import get_db
from ..deps import CurrentUser, get_current_user, require_perms
from ..errors import bad_request, forbidden, not_found
from ..models import (
    Agent,
    Lead,
    LeadActivity,
    LeadMedia,
    Neighborhood,
    Office,
    Property,
    Region,
    User,
)
from ..storage import delete_stored, public_url, save_upload
from ..schemas import LeadActivityCreate, LeadAssign, LeadCreate, LeadStatusChange, LeadUpdate
from ..security import normalize_mobile
from ..services import client_meta, document_code, utcnow, write_activity

router = APIRouter(prefix="/leads", tags=["leads"])

STATUS_LABEL = {
    "new": "جدید",
    "contacted": "تماس اول",
    "following": "در حال پیگیری",
    "file_sent": "فایل ارسال شد",
    "visit": "بازدید",
    "negotiation": "مذاکره",
    "contract": "قرارداد",
    "cancel": "کنسل",
    "archived": "آرشیو",
    # وضعیت‌های قدیمی فقط برای نمایش داده‌های تاریخی
    "reserved": "رزرو (قدیمی)",
    "won": "تقریباً نهایی (قدیمی)",
    "lost": "از دست رفته (قدیمی)",
}

_OPEN_STATUSES = {
    "new",
    "contacted",
    "following",
    "file_sent",
    "visit",
    "negotiation",
    "contract",
}

TRANSITIONS: dict[str, set[str]] = {
    status: (_OPEN_STATUSES | {"cancel", "archived"}) - {status} for status in _OPEN_STATUSES
}
TRANSITIONS["cancel"] = _OPEN_STATUSES | {"archived"}
TRANSITIONS["archived"] = {"following"}

ACTIVITY_LABEL = {
    "note": "یادداشت",
    "call": "تماس",
    "message": "پیام",
    "visit": "بازدید",
    "status": "تغییر وضعیت",
    "assign": "تخصیص",
}


def _dt(value: str | None) -> datetime | None:
    if not value:
        return None
    try:
        parsed = datetime.fromisoformat(value.replace("Z", "+00:00"))
    except ValueError as exc:
        raise bad_request("DATE_INVALID", "قالب تاریخ پیگیری معتبر نیست.") from exc
    return parsed if parsed.tzinfo else parsed.replace(tzinfo=timezone.utc)


def _scoped(user: CurrentUser, statement):
    if user.role == "AGENT":
        return statement.where(Lead.agent_id == user.agent_id)
    if user.role == "OFFICE_MANAGER":
        return statement.where(Lead.office_id == user.office_id)
    return statement


def _assert_visible(user: CurrentUser, lead: Lead) -> None:
    if user.role == "AGENT" and lead.agent_id != user.agent_id:
        raise not_found("LEAD_NOT_FOUND", "لید یافت نشد.")
    if user.role == "OFFICE_MANAGER" and lead.office_id != user.office_id:
        raise not_found("LEAD_NOT_FOUND", "لید یافت نشد.")


def _load(db: Session, lead_id: str) -> Lead:
    lead = db.get(Lead, lead_id)
    if lead is None or lead.deleted_at is not None:
        raise not_found("LEAD_NOT_FOUND", "لید یافت نشد.")
    return lead


def _agent_payload(db: Session, agent_id: str | None) -> dict | None:
    if not agent_id:
        return None
    agent = db.get(Agent, agent_id)
    if agent is None:
        return None
    user = db.get(User, agent.user_id)
    return {
        "id": agent.id,
        "fullName": user.full_name if user else "—",
        "employeeCode": agent.employee_code,
    }


def lead_payload(db: Session, lead: Lead, with_activities: bool = False) -> dict:
    region = db.get(Region, lead.region_id) if lead.region_id else None
    hood = db.get(Neighborhood, lead.neighborhood_id) if lead.neighborhood_id else None
    office = db.get(Office, lead.office_id) if lead.office_id else None
    prop = db.get(Property, lead.property_id) if lead.property_id else None
    customer = db.get(User, lead.customer_id) if lead.customer_id else None
    creator = db.get(User, lead.created_by_user_id) if lead.created_by_user_id else None

    payload = {
        "id": lead.id,
        "code": lead.code,
        "fullName": lead.full_name,
        "mobile": lead.mobile,
        "phone": lead.phone,
        "email": lead.email,
        "source": lead.source,
        "sourceDetail": lead.source_detail,
        "status": lead.status,
        "statusLabel": STATUS_LABEL.get(lead.status, lead.status),
        "dealType": lead.deal_type,
        "propertyType": lead.property_type,
        "region": {"id": region.id, "name": region.name} if region else None,
        "neighborhood": {"id": hood.id, "name": hood.name} if hood else None,
        "budgetMin": lead.budget_min,
        "budgetMax": lead.budget_max,
        "depositMin": lead.deposit_min,
        "depositMax": lead.deposit_max,
        "rentMin": lead.rent_min,
        "rentMax": lead.rent_max,
        "areaMin": lead.area_min,
        "areaMax": lead.area_max,
        "bedrooms": lead.bedrooms,
        "notes": lead.notes,
        "contactType": lead.contact_type,
        "requestType": lead.request_type,
        "assetType": lead.asset_type,
        "regionNumber": lead.region_number,
        "neighborhoodText": lead.neighborhood_text,
        "area": lead.area,
        "budgetDeposit": lead.budget_deposit,
        "budgetRent": lead.budget_rent,
        "budgetBuy": lead.budget_buy,
        "supplier": lead.supplier,
        "entryType": lead.entry_type,
        "propertyCode": prop.code if prop else lead.property_code,
        "property": (
            {"id": prop.id, "code": prop.code, "title": prop.title, "status": prop.status}
            if prop
            else None
        ),
        "quality": lead.quality,
        "nextAction": lead.next_action,
        "lastResult": lead.last_result,
        "lossReason": lead.loss_reason,
        "lossNote": lead.loss_note,
        "media": _media_payload(db, lead.id),
        "agent": _agent_payload(db, lead.agent_id),
        "office": {"id": office.id, "name": office.name} if office else None,
        "customer": {"id": customer.id, "fullName": customer.full_name} if customer else None,
        "createdByName": creator.full_name if creator else None,
        "lastActivityAt": lead.last_activity_at.isoformat() if lead.last_activity_at else None,
        "nextFollowUpAt": lead.next_follow_up_at.isoformat() if lead.next_follow_up_at else None,
        "visitScheduledAt": lead.visit_scheduled_at.isoformat() if lead.visit_scheduled_at else None,
        "isArchived": lead.is_archived,
        "createdAt": lead.created_at.isoformat() if lead.created_at else None,
        "updatedAt": lead.updated_at.isoformat() if lead.updated_at else None,
    }

    if with_activities:
        rows = (
            db.execute(
                select(LeadActivity)
                .where(LeadActivity.lead_id == lead.id)
                .order_by(LeadActivity.created_at.desc())
            )
            .scalars()
            .all()
        )
        payload["activities"] = [
            {
                "id": row.id,
                "type": row.type,
                "typeLabel": ACTIVITY_LABEL.get(row.type, row.type),
                "note": row.note,
                "byName": (db.get(User, row.by_user_id).full_name if row.by_user_id else None),
                "createdAt": row.created_at.isoformat(),
            }
            for row in rows
        ]
        payload["allowedStatuses"] = sorted(TRANSITIONS.get(lead.status, set()))

    return payload


def _media_payload(db: Session, lead_id: str) -> list[dict]:
    rows = (
        db.execute(
            select(LeadMedia).where(LeadMedia.lead_id == lead_id).order_by(LeadMedia.created_at)
        )
        .scalars()
        .all()
    )
    return [
        {
            "id": row.id,
            "url": public_url(row.storage_key),
            "mime": row.mime,
            "sizeBytes": row.size_bytes,
            "caption": row.caption,
            "createdAt": row.created_at.isoformat() if row.created_at else None,
        }
        for row in rows
    ]


def _resolve_property(db: Session, property_id: str | None, property_code: str | None) -> Property | None:
    """لینک لید به فایل ملکی: با شناسه یا کد فایل."""
    if property_id:
        prop = db.get(Property, property_id)
        if prop is None or prop.deleted_at is not None:
            raise bad_request("PROPERTY_NOT_FOUND", "فایل انتخاب‌شده معتبر نیست.")
        return prop
    if property_code and property_code.strip():
        prop = db.execute(
            select(Property).where(
                Property.code == property_code.strip(), Property.deleted_at.is_(None)
            )
        ).scalar_one_or_none()
        if prop is None:
            raise bad_request("PROPERTY_NOT_FOUND", "کد فایل واردشده در بانک فایل‌ها یافت نشد.")
        return prop
    return None


def _mobile(raw: str) -> str:
    try:
        return normalize_mobile(raw)
    except ValueError as exc:
        raise bad_request("MOBILE_INVALID", str(exc)) from exc


def _resolve_agent(db: Session, user: CurrentUser, agent_id: str | None) -> Agent | None:
    if user.role == "AGENT":
        agent = db.execute(select(Agent).where(Agent.id == user.agent_id)).scalar_one_or_none()
        if agent is None:
            raise bad_request("AGENT_NOT_SET", "حساب شما به مشاور متصل نیست.")
        return agent
    if not agent_id:
        return None
    agent = db.get(Agent, agent_id)
    if agent is None or agent.deleted_at is not None:
        raise bad_request("AGENT_NOT_FOUND", "مشاور انتخاب‌شده معتبر نیست.")
    if user.role == "OFFICE_MANAGER" and agent.office_id != user.office_id:
        raise forbidden("AGENT_OUT_OF_SCOPE", "مشاور انتخاب‌شده در دفتر شما نیست.")
    return agent


@router.get("")
def list_leads(
    q: str | None = None,
    status: str | None = None,
    source: str | None = None,
    deal_type: str | None = Query(default=None, alias="dealType"),
    agent_id: str | None = Query(default=None, alias="agentId"),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, alias="pageSize", ge=1, le=100),
    user: CurrentUser = Depends(require_perms("leads.read")),
    db: Session = Depends(get_db),
) -> dict:
    statement = select(Lead).where(Lead.deleted_at.is_(None))
    statement = _scoped(user, statement)
    if status:
        statement = statement.where(Lead.status == status)
    if source:
        statement = statement.where(Lead.source == source)
    if deal_type:
        statement = statement.where(Lead.deal_type == deal_type)
    if agent_id:
        statement = statement.where(Lead.agent_id == agent_id)
    if q:
        pattern = f"%{q.strip()}%"
        statement = statement.where(
            or_(
                Lead.full_name.ilike(pattern),
                Lead.mobile.ilike(pattern),
                Lead.code.ilike(pattern),
            )
        )

    total = db.execute(select(func.count()).select_from(statement.subquery())).scalar_one()
    rows = (
        db.execute(
            statement.order_by(Lead.created_at.desc()).offset((page - 1) * page_size).limit(page_size)
        )
        .scalars()
        .all()
    )

    counts = dict(
        db.execute(
            _scoped(user, select(Lead.status, func.count(Lead.id)).where(Lead.deleted_at.is_(None)))
            .group_by(Lead.status)
        ).all()
    )

    return {
        "items": [lead_payload(db, row) for row in rows],
        "total": int(total),
        "page": page,
        "pageSize": page_size,
        "statusCounts": {key: int(value) for key, value in counts.items()},
    }


@router.get("/check")
def check_duplicate(
    mobile: str,
    user: CurrentUser = Depends(require_perms("leads.read")),
    db: Session = Depends(get_db),
) -> dict:
    normalized = _mobile(mobile)
    statement = _scoped(
        user,
        select(Lead).where(Lead.mobile == normalized, Lead.deleted_at.is_(None)),
    )
    rows = db.execute(statement.order_by(Lead.created_at.desc())).scalars().all()
    return {"exists": bool(rows), "items": [lead_payload(db, row) for row in rows]}


@router.get("/mine")
def my_requests(
    user: CurrentUser = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[dict]:
    """درخواست‌های ثبت‌شده توسط خود کاربر در پنل مشتری."""
    rows = (
        db.execute(
            select(Lead)
            .where(Lead.customer_id == user.id, Lead.deleted_at.is_(None))
            .order_by(Lead.created_at.desc())
        )
        .scalars()
        .all()
    )
    return [lead_payload(db, row) for row in rows]


@router.post("/requests", status_code=201)
def create_customer_request(
    payload: LeadCreate,
    request: Request,
    user: CurrentUser = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict:
    """ثبت درخواست ملک از پنل مشتری؛ نام و موبایل از حساب کاربر گرفته می‌شود."""
    lead = Lead(
        code=document_code(db, "lead", "L", 5),
        full_name=user.full_name,
        mobile=user.mobile,
        source="customer_panel",
        status="new",
        deal_type=payload.deal_type,
        property_type=payload.property_type,
        region_id=payload.region_id,
        neighborhood_id=payload.neighborhood_id,
        budget_min=payload.budget_min,
        budget_max=payload.budget_max,
        deposit_min=payload.deposit_min,
        deposit_max=payload.deposit_max,
        rent_min=payload.rent_min,
        rent_max=payload.rent_max,
        area_min=payload.area_min,
        area_max=payload.area_max,
        bedrooms=payload.bedrooms,
        notes=payload.notes,
        customer_id=user.id,
        created_by_user_id=user.id,
    )
    db.add(lead)
    db.flush()
    db.add(
        LeadActivity(
            lead_id=lead.id,
            type="note",
            note="درخواست از پنل مشتری ثبت شد.",
            by_user_id=user.id,
        )
    )
    db.commit()
    return lead_payload(db, lead)


@router.get("/{lead_id}")
def get_lead(
    lead_id: str,
    user: CurrentUser = Depends(require_perms("leads.read")),
    db: Session = Depends(get_db),
) -> dict:
    lead = _load(db, lead_id)
    _assert_visible(user, lead)
    return lead_payload(db, lead, with_activities=True)


@router.post("", status_code=201)
def create_lead(
    payload: LeadCreate,
    request: Request,
    user: CurrentUser = Depends(require_perms("leads.manage")),
    db: Session = Depends(get_db),
) -> dict:
    mobile = _mobile(payload.mobile)
    agent = _resolve_agent(db, user, payload.agent_id)
    prop = _resolve_property(db, payload.property_id, payload.property_code)
    initial_status = payload.status if payload.status in STATUS_LABEL else "new"

    lead = Lead(
        code=document_code(db, "lead", "L", 5),
        status=initial_status,
        full_name=payload.full_name,
        mobile=mobile,
        phone=payload.phone,
        email=payload.email,
        source=payload.source,
        source_detail=payload.source_detail,
        deal_type=payload.deal_type,
        property_type=payload.property_type,
        region_id=payload.region_id,
        neighborhood_id=payload.neighborhood_id,
        budget_min=payload.budget_min,
        budget_max=payload.budget_max,
        deposit_min=payload.deposit_min,
        deposit_max=payload.deposit_max,
        rent_min=payload.rent_min,
        rent_max=payload.rent_max,
        area_min=payload.area_min,
        area_max=payload.area_max,
        bedrooms=payload.bedrooms,
        notes=payload.notes,
        contact_type=payload.contact_type,
        request_type=payload.request_type,
        asset_type=payload.asset_type,
        region_number=payload.region_number,
        neighborhood_text=payload.neighborhood_text,
        area=payload.area,
        budget_deposit=payload.budget_deposit,
        budget_rent=payload.budget_rent,
        budget_buy=payload.budget_buy,
        supplier=payload.supplier,
        entry_type=payload.entry_type,
        property_code=prop.code if prop else payload.property_code,
        property_id=prop.id if prop else None,
        quality=payload.quality,
        next_action=payload.next_action,
        last_result=payload.last_result,
        loss_reason=payload.loss_reason,
        loss_note=payload.loss_note,
        agent_id=agent.id if agent else None,
        office_id=agent.office_id if agent else (payload.office_id or user.office_id),
        created_by_user_id=user.id,
        next_follow_up_at=_dt(payload.next_follow_up_at),
        visit_scheduled_at=_dt(payload.visit_scheduled_at),
        last_activity_at=utcnow(),
    )
    db.add(lead)
    db.flush()

    db.add(
        LeadActivity(
            lead_id=lead.id,
            type="note",
            note=f"لید ثبت شد ({STATUS_LABEL['new']}).",
            by_user_id=user.id,
        )
    )
    write_activity(
        db,
        user_id=user.id,
        action="lead.created",
        entity_type="lead",
        entity_id=lead.id,
        after={"mobile": mobile, "agentId": lead.agent_id, "code": lead.code},
        meta=client_meta(request),
    )
    db.commit()
    return lead_payload(db, lead, with_activities=True)


@router.patch("/{lead_id}")
def update_lead(
    lead_id: str,
    payload: LeadUpdate,
    user: CurrentUser = Depends(require_perms("leads.manage")),
    db: Session = Depends(get_db),
) -> dict:
    lead = _load(db, lead_id)
    _assert_visible(user, lead)

    data = payload.model_dump(exclude_unset=True)
    # تغییر وضعیت فقط از مسیر /status (با تاریخچه) انجام می‌شود
    data.pop("status", None)
    if "property_id" in data or "property_code" in data:
        prop = _resolve_property(db, data.pop("property_id", None), data.get("property_code"))
        lead.property_id = prop.id if prop else None
        if prop:
            data["property_code"] = prop.code
    if "mobile" in data and data["mobile"]:
        data["mobile"] = _mobile(data["mobile"])
    if "next_follow_up_at" in data:
        lead.next_follow_up_at = _dt(data.pop("next_follow_up_at"))
    if "visit_scheduled_at" in data:
        lead.visit_scheduled_at = _dt(data.pop("visit_scheduled_at"))
    if "agent_id" in data:
        agent_id = data.pop("agent_id")
        if agent_id != lead.agent_id:
            if not user.has("leads.assign"):
                raise forbidden("FORBIDDEN", "تخصیص لید به مشاور دیگر مجاز نیست.")
            agent = _resolve_agent(db, user, agent_id)
            lead.agent_id = agent.id if agent else None
            if agent:
                lead.office_id = agent.office_id
    for field, value in data.items():
        setattr(lead, field, value)
    lead.updated_at = utcnow()
    db.commit()
    return lead_payload(db, lead, with_activities=True)


@router.post("/{lead_id}/status")
def change_status(
    lead_id: str,
    payload: LeadStatusChange,
    request: Request,
    user: CurrentUser = Depends(require_perms("leads.manage")),
    db: Session = Depends(get_db),
) -> dict:
    lead = _load(db, lead_id)
    _assert_visible(user, lead)

    target = payload.status.strip()
    if target not in STATUS_LABEL:
        raise bad_request("STATUS_INVALID", "وضعیت انتخاب‌شده معتبر نیست.")
    if target == lead.status:
        raise bad_request("STATUS_SAME", "لید در همین وضعیت است.")
    if target not in TRANSITIONS.get(lead.status, set()):
        raise bad_request(
            "STATUS_TRANSITION",
            f"تغییر از «{STATUS_LABEL.get(lead.status)}» به «{STATUS_LABEL.get(target)}» مجاز نیست.",
        )

    previous = lead.status
    lead.status = target
    lead.last_activity_at = utcnow()
    lead.updated_at = utcnow()
    db.add(
        LeadActivity(
            lead_id=lead.id,
            type="status",
            note=payload.note
            or f"وضعیت از «{STATUS_LABEL.get(previous)}» به «{STATUS_LABEL.get(target)}» تغییر کرد.",
            by_user_id=user.id,
        )
    )
    write_activity(
        db,
        user_id=user.id,
        action="lead.status",
        entity_type="lead",
        entity_id=lead.id,
        before={"status": previous},
        after={"status": target},
        meta=client_meta(request),
    )
    db.commit()
    return lead_payload(db, lead, with_activities=True)


@router.post("/{lead_id}/assign")
def assign_lead(
    lead_id: str,
    payload: LeadAssign,
    request: Request,
    user: CurrentUser = Depends(require_perms("leads.assign")),
    db: Session = Depends(get_db),
) -> dict:
    lead = _load(db, lead_id)
    _assert_visible(user, lead)
    agent = _resolve_agent(db, user, payload.agent_id)

    lead.agent_id = agent.id if agent else None
    if agent:
        lead.office_id = agent.office_id
    lead.updated_at = utcnow()
    db.add(
        LeadActivity(
            lead_id=lead.id,
            type="assign",
            note=f"لید به {agent.user.full_name if agent else 'بدون مشاور'} تخصیص یافت.",
            by_user_id=user.id,
        )
    )
    write_activity(
        db,
        user_id=user.id,
        action="lead.assigned",
        entity_type="lead",
        entity_id=lead.id,
        after={"agentId": lead.agent_id},
        meta=client_meta(request),
    )
    db.commit()
    return lead_payload(db, lead, with_activities=True)


@router.post("/{lead_id}/activities", status_code=201)
def add_activity(
    lead_id: str,
    payload: LeadActivityCreate,
    user: CurrentUser = Depends(require_perms("leads.manage")),
    db: Session = Depends(get_db),
) -> dict:
    lead = _load(db, lead_id)
    _assert_visible(user, lead)

    activity_type = payload.type if payload.type in ACTIVITY_LABEL else "note"
    db.add(
        LeadActivity(
            lead_id=lead.id,
            type=activity_type,
            note=payload.note,
            by_user_id=user.id,
        )
    )
    lead.last_activity_at = utcnow()
    if payload.next_follow_up_at:
        lead.next_follow_up_at = _dt(payload.next_follow_up_at)
    lead.updated_at = utcnow()
    db.commit()
    return lead_payload(db, lead, with_activities=True)


@router.post("/{lead_id}/media", status_code=201)
async def upload_lead_media(
    lead_id: str,
    file: UploadFile = File(...),
    user: CurrentUser = Depends(require_perms("leads.manage")),
    db: Session = Depends(get_db),
) -> dict:
    """آپلود تصویر خانه هنگام ثبت/ویرایش لید (JPG/PNG/WebP، حداکثر ۱۵ مگابایت)."""
    lead = _load(db, lead_id)
    _assert_visible(user, lead)

    saved = await save_upload(lead.id, file)
    row = LeadMedia(
        lead_id=lead.id,
        storage_key=saved["storageKey"],
        mime=saved["mime"],
        size_bytes=saved["sizeBytes"],
    )
    db.add(row)
    lead.updated_at = utcnow()
    db.commit()
    return {
        "id": row.id,
        "url": saved["url"],
        "mime": row.mime,
        "sizeBytes": row.size_bytes,
        "caption": None,
        "createdAt": row.created_at.isoformat() if row.created_at else None,
    }


@router.delete("/{lead_id}/media/{media_id}")
def delete_lead_media(
    lead_id: str,
    media_id: str,
    user: CurrentUser = Depends(require_perms("leads.manage")),
    db: Session = Depends(get_db),
) -> dict:
    lead = _load(db, lead_id)
    _assert_visible(user, lead)
    row = db.get(LeadMedia, media_id)
    if row is None or row.lead_id != lead.id:
        raise not_found("MEDIA_NOT_FOUND", "تصویر یافت نشد.")
    delete_stored(row.storage_key)
    db.delete(row)
    db.commit()
    return {"ok": True}
