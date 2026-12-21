"""فایل‌های املاک: ثبت، ویرایش، گردش وضعیت، رسانه و تاریخچه."""

from __future__ import annotations

from fastapi import APIRouter, Depends, File, Form, Query, Request, UploadFile
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from ..db import get_db
from ..deps import CurrentUser, require_perms
from ..errors import bad_request, forbidden, not_found
from ..models import (
    Amenity,
    Neighborhood,
    Office,
    Owner,
    Property,
    PropertyAmenity,
    PropertyMedia,
    PropertyStatusHistory,
    PropertyVisibilityScope,
    Region,
    User,
)
from ..schemas import MediaUpdate, PropertyCreate, PropertyStatusChange, PropertyUpdate
from ..services import client_meta, document_code, utcnow, write_activity
from ..storage import delete_stored, public_url, save_upload

router = APIRouter(prefix="/properties", tags=["properties"])

DEAL_TYPES = {"sale", "rent_full", "rent_mortgage", "barter"}
PROPERTY_TYPES = {"residential", "commercial", "office", "villa", "land"}
STATUSES = {
    "draft",
    "pending_review",
    "approved",
    "published",
    "reserved",
    "sold",
    "rented",
    "inactive",
    "expired",
}

TRANSITIONS: dict[str, set[str]] = {
    "draft": {"pending_review", "inactive"},
    "pending_review": {"draft", "approved", "inactive"},
    "approved": {"published", "draft", "inactive"},
    "published": {"reserved", "sold", "rented", "inactive", "expired", "approved"},
    "reserved": {"published", "sold", "rented", "inactive"},
    "sold": {"inactive"},
    "rented": {"inactive"},
    "expired": {"published", "inactive"},
    "inactive": {"draft", "pending_review"},
}

EDITABLE_STATUSES = {"draft", "pending_review", "inactive"}


# ---------------- دسترسی ----------------


def _scoped_statement(user: CurrentUser, statement):
    if user.role == "SUPER_ADMIN":
        return statement
    if user.role == "OFFICE_MANAGER":
        return statement.where(Property.office_id == user.office_id)
    # مشاور: فایل‌های خودش + فایل‌های فروشنده واگذارشده به او
    if user.agent_id:
        return statement.where(
            or_(
                Property.created_by_user_id == user.id,
                Property.assigned_agent_id == user.agent_id,
            )
        )
    return statement.where(Property.created_by_user_id == user.id)


def _can_view(user: CurrentUser, prop: Property) -> bool:
    if user.role == "SUPER_ADMIN":
        return True
    if user.role == "OFFICE_MANAGER":
        return prop.office_id == user.office_id
    return prop.created_by_user_id == user.id or (user.agent_id is not None and prop.assigned_agent_id == user.agent_id)


def _can_edit(user: CurrentUser, prop: Property) -> bool:
    if not _can_view(user, prop):
        return False
    if user.role == "SUPER_ADMIN":
        return True
    if prop.status in EDITABLE_STATUSES:
        return True
    # پس از انتشار فقط مدیر شعبه با مجوز تأیید می‌تواند ویرایش کند
    return user.role == "OFFICE_MANAGER" and user.has("properties.approve")


def _can_see_owner(user: CurrentUser, prop: Property) -> bool:
    if user.role == "SUPER_ADMIN":
        return True
    if user.role == "OFFICE_MANAGER" and prop.office_id == user.office_id:
        return True
    if prop.created_by_user_id == user.id:
        return True
    return prop.owner_visible_to_all


def _load(db: Session, property_id: str) -> Property:
    prop = db.get(Property, property_id)
    if prop is None or prop.deleted_at is not None:
        raise not_found("PROPERTY_NOT_FOUND", "فایل ملک یافت نشد.")
    return prop


def _visible_or_404(user: CurrentUser, prop: Property) -> Property:
    if not _can_view(user, prop):
        raise not_found("PROPERTY_NOT_FOUND", "فایل ملک یافت نشد.")
    return prop


# ---------------- خروجی ----------------


def _money(value: int | float | None) -> int | None:
    return int(value) if value is not None else None


def _media_payload(media: PropertyMedia) -> dict:
    return {
        "id": media.id,
        "type": media.type,
        "url": public_url(media.storage_key),
        "storageKey": media.storage_key,
        "mime": media.mime,
        "sizeBytes": media.size_bytes,
        "caption": media.caption,
        "sort": media.sort,
        "isCover": media.is_cover,
    }


def _owner_payload(user: CurrentUser, prop: Property, owner: Owner | None) -> dict | None:
    if owner is None:
        return None
    visible = _can_see_owner(user, prop)
    phone = owner.phone or ""
    return {
        "id": owner.id,
        "name": owner.name,
        "phone": phone if visible else (f"{phone[:4]}***{phone[-2:]}" if len(phone) >= 6 else "—"),
        "masked": not visible,
        "type": owner.type,
    }


def _property_payload(db: Session, user: CurrentUser, prop: Property, detail: bool = False) -> dict:
    region = db.get(Region, prop.region_id)
    neighborhood = db.get(Neighborhood, prop.neighborhood_id) if prop.neighborhood_id else None
    office = db.get(Office, prop.office_id)
    creator = db.get(User, prop.created_by_user_id)

    media = db.execute(
        select(PropertyMedia)
        .where(PropertyMedia.property_id == prop.id)
        .order_by(PropertyMedia.is_cover.desc(), PropertyMedia.sort, PropertyMedia.created_at)
    ).scalars().all()

    cover = next((item for item in media if item.is_cover), media[0] if media else None)

    payload: dict = {
        "id": prop.id,
        "code": prop.code,
        "slug": prop.slug,
        "title": prop.title,
        "status": prop.status,
        "dealType": prop.deal_type,
        "propertyType": prop.property_type,
        "region": {"id": region.id, "name": region.name} if region else None,
        "neighborhood": {"id": neighborhood.id, "name": neighborhood.name} if neighborhood else None,
        "address": prop.address,
        "area": prop.area,
        "bedrooms": prop.bedrooms,
        "bathrooms": prop.bathrooms,
        "floor": prop.floor,
        "totalFloors": prop.total_floors,
        "buildYear": prop.build_year,
        "priceTotal": _money(prop.price_total),
        "deposit": _money(prop.deposit),
        "rent": _money(prop.rent),
        "office": {"id": office.id, "name": office.name} if office else None,
        "createdByName": creator.full_name if creator else None,
        "visibility": prop.visibility,
        "coverUrl": public_url(cover.storage_key) if cover else None,
        "mediaCount": len(media),
        "canEdit": _can_edit(user, prop),
        "canApprove": user.has("properties.approve")
        and prop.status == "pending_review"
        and (user.role == "SUPER_ADMIN" or prop.office_id == user.office_id),
        "canPublish": user.has("properties.approve")
        and prop.status == "approved"
        and (user.role == "SUPER_ADMIN" or prop.office_id == user.office_id),
        "canUnpublish": user.has("properties.approve")
        and prop.status == "published"
        and (user.role == "SUPER_ADMIN" or prop.office_id == user.office_id),
        "canToggleVirtualTour": user.has("properties.approve")
        and prop.status in {"approved", "published"}
        and (user.role == "SUPER_ADMIN" or prop.office_id == user.office_id),
        "createdAt": prop.created_at.isoformat() if prop.created_at else None,
        "updatedAt": prop.updated_at.isoformat() if prop.updated_at else None,
        "publishedAt": prop.published_at.isoformat() if prop.published_at else None,
        "virtualTourEnabled": prop.virtual_tour_enabled,
        "virtualTourUrl": prop.virtual_tour_url,
        "source": prop.source,
        "submittedByUserId": prop.submitted_by_user_id,
        "assignedAgentId": prop.assigned_agent_id,
    }

    if detail:
        amenity_rows = db.execute(
            select(Amenity)
            .join(PropertyAmenity, PropertyAmenity.amenity_id == Amenity.id)
            .where(PropertyAmenity.property_id == prop.id)
            .order_by(Amenity.title)
        ).scalars().all()
        scopes = db.execute(
            select(PropertyVisibilityScope.office_id).where(
                PropertyVisibilityScope.property_id == prop.id
            )
        ).scalars().all()

        payload.update(
            {
                "description": prop.description,
                "lat": float(prop.lat) if prop.lat is not None else None,
                "lng": float(prop.lng) if prop.lng is not None else None,
                "landArea": prop.land_area,
                "hasParking": prop.has_parking,
                "parkingCount": prop.parking_count,
                "hasElevator": prop.has_elevator,
                "hasStorage": prop.has_storage,
                "hasBalcony": prop.has_balcony,
                "pricePerMeter": _money(prop.price_per_meter),
                "isNegotiable": prop.is_negotiable,
                "supplierType": prop.supplier_type,
                "ownerVisibleToAll": prop.owner_visible_to_all,
                "amenities": [{"id": row.id, "title": row.title, "key": row.key} for row in amenity_rows],
                "owner": _owner_payload(user, prop, db.get(Owner, prop.owner_id) if prop.owner_id else None),
                "media": [_media_payload(item) for item in media],
                "visibleOfficeIds": list(scopes),
            }
        )
    return payload


def _history_payload(prop: Property, db: Session) -> list[dict]:
    rows = db.execute(
        select(PropertyStatusHistory)
        .where(PropertyStatusHistory.property_id == prop.id)
        .order_by(PropertyStatusHistory.created_at)
    ).scalars().all()
    return [
        {
            "id": row.id,
            "from": row.from_status,
            "to": row.to_status,
            "reason": row.reason,
            "at": row.created_at.isoformat() if row.created_at else None,
            "byName": (db.get(User, row.changed_by).full_name if row.changed_by else None),
        }
        for row in rows
    ]


# ---------------- اعتبارسنجی ----------------


def _validate_common(db: Session, deal_type: str, property_type: str, region_id: str) -> Region:
    if deal_type not in DEAL_TYPES:
        raise bad_request("DEAL_TYPE_INVALID", "نوع معامله معتبر نیست.")
    if property_type not in PROPERTY_TYPES:
        raise bad_request("PROPERTY_TYPE_INVALID", "نوع ملک معتبر نیست.")
    region = db.get(Region, region_id)
    if region is None or not region.is_active:
        raise bad_request("REGION_NOT_FOUND", "منطقه انتخاب‌شده معتبر نیست.")
    return region


def _apply_neighborhood(db: Session, region_id: str, neighborhood_id: str | None) -> str | None:
    if not neighborhood_id:
        return None
    item = db.get(Neighborhood, neighborhood_id)
    if item is None or item.region_id != region_id:
        raise bad_request("NEIGHBORHOOD_NOT_FOUND", "محله انتخاب‌شده با منطقه هم‌خوانی ندارد.")
    return item.id


def _apply_amenities(db: Session, prop: Property, amenity_ids: list[str]) -> None:
    if not amenity_ids:
        return
    valid = db.execute(select(Amenity.id).where(Amenity.id.in_(amenity_ids))).scalars().all()
    if len(valid) != len(set(amenity_ids)):
        raise bad_request("AMENITY_NOT_FOUND", "یکی از امکانات انتخاب‌شده معتبر نیست.")
    db.execute(PropertyAmenity.__table__.delete().where(PropertyAmenity.property_id == prop.id))
    for amenity_id in set(amenity_ids):
        db.add(PropertyAmenity(property_id=prop.id, amenity_id=amenity_id))


def _apply_visibility(db: Session, prop: Property, office_ids: list[str]) -> None:
    db.execute(
        PropertyVisibilityScope.__table__.delete().where(
            PropertyVisibilityScope.property_id == prop.id
        )
    )
    if prop.visibility != "selected":
        return
    for office_id in set(office_ids):
        if db.get(Office, office_id) is None:
            raise bad_request("OFFICE_NOT_FOUND", "دفتر انتخاب‌شده برای دسترسی معتبر نیست.")
        db.add(PropertyVisibilityScope(property_id=prop.id, office_id=office_id))


def _resolve_owner(db: Session, payload: PropertyCreate | PropertyUpdate) -> str | None:
    if payload.owner_id:
        if db.get(Owner, payload.owner_id) is None:
            raise bad_request("OWNER_NOT_FOUND", "مالک انتخاب‌شده معتبر نیست.")
        return payload.owner_id
    if not payload.owner_name:
        return None

    existing = None
    if payload.owner_phone:
        existing = db.execute(select(Owner).where(Owner.phone == payload.owner_phone)).scalar_one_or_none()
    if existing is not None:
        existing.name = payload.owner_name
        return existing.id

    owner = Owner(name=payload.owner_name, phone=payload.owner_phone)
    db.add(owner)
    db.flush()
    return owner.id


def _price_per_meter(price_total: int | None, area: int | None) -> int | None:
    if price_total and area and area > 0:
        return int(round(price_total / area))
    return None


# ---------------- مسیرها ----------------


@router.get("")
def list_properties(
    status_filter: str | None = Query(default=None, alias="status"),
    deal_type: str | None = Query(default=None, alias="dealType"),
    property_type: str | None = Query(default=None, alias="propertyType"),
    region_id: str | None = Query(default=None, alias="regionId"),
    q: str | None = None,
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, alias="pageSize", ge=1, le=100),
    user: CurrentUser = Depends(require_perms("properties.read")),
    db: Session = Depends(get_db),
) -> dict:
    statement = select(Property).join(User, User.id == Property.created_by_user_id).where(
        Property.deleted_at.is_(None)
    )
    statement = _scoped_statement(user, statement)

    if status_filter:
        statement = statement.where(Property.status == status_filter)
    if deal_type:
        statement = statement.where(Property.deal_type == deal_type)
    if property_type:
        statement = statement.where(Property.property_type == property_type)
    if region_id:
        statement = statement.where(Property.region_id == region_id)
    if q:
        pattern = f"%{q.strip()}%"
        statement = statement.where(
            or_(Property.title.ilike(pattern), Property.code.ilike(pattern), User.full_name.ilike(pattern))
        )

    total = db.execute(select(func.count()).select_from(statement.subquery())).scalar_one()
    rows = db.execute(
        statement.order_by(Property.created_at.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
    ).scalars().all()

    return {
        "items": [_property_payload(db, user, row) for row in rows],
        "total": int(total),
        "page": page,
        "pageSize": page_size,
    }


@router.post("", status_code=201)
def create_property(
    payload: PropertyCreate,
    request: Request,
    user: CurrentUser = Depends(require_perms("properties.manage")),
    db: Session = Depends(get_db),
) -> dict:
    if not user.office_id:
        raise bad_request("OFFICE_NOT_SET", "برای ثبت فایل، کاربر باید به یک دفتر متصل باشد.")

    _validate_common(db, payload.deal_type, payload.property_type, payload.region_id)
    neighborhood_id = _apply_neighborhood(db, payload.region_id, payload.neighborhood_id)
    owner_id = _resolve_owner(db, payload)

    code = document_code(db, "property", "F", 6)
    prop = Property(
        code=code,
        slug=code.lower(),
        title=payload.title,
        description=payload.description,
        deal_type=payload.deal_type,
        property_type=payload.property_type,
        region_id=payload.region_id,
        neighborhood_id=neighborhood_id,
        address=payload.address,
        lat=payload.lat,
        lng=payload.lng,
        area=payload.area,
        land_area=payload.land_area,
        bedrooms=payload.bedrooms,
        bathrooms=payload.bathrooms,
        floor=payload.floor,
        total_floors=payload.total_floors,
        build_year=payload.build_year,
        has_parking=bool(payload.has_parking),
        parking_count=payload.parking_count,
        has_elevator=bool(payload.has_elevator),
        has_storage=bool(payload.has_storage),
        has_balcony=bool(payload.has_balcony),
        price_total=payload.price_total,
        price_per_meter=payload.price_per_meter or _price_per_meter(payload.price_total, payload.area),
        deposit=payload.deposit,
        rent=payload.rent,
        is_negotiable=bool(payload.is_negotiable),
        owner_id=owner_id,
        supplier_type=payload.supplier_type or "owner",
        owner_visible_to_all=bool(payload.owner_visible_to_all),
        office_id=user.office_id,
        created_by_user_id=user.id,
        status="draft",
        visibility=payload.visibility or "all_agents",
    )
    db.add(prop)
    db.flush()

    _apply_amenities(db, prop, payload.amenity_ids)
    _apply_visibility(db, prop, payload.visible_office_ids)

    db.add(
        PropertyStatusHistory(
            property_id=prop.id,
            from_status=None,
            to_status="draft",
            changed_by=user.id,
            reason="ثبت فایل",
        )
    )
    write_activity(
        db,
        user_id=user.id,
        action="property.created",
        entity_type="property",
        entity_id=prop.id,
        after={"code": code, "title": prop.title},
        meta=client_meta(request),
    )
    db.commit()
    return _property_payload(db, user, prop, detail=True)


@router.get("/{property_id}")
def get_property(
    property_id: str,
    user: CurrentUser = Depends(require_perms("properties.read")),
    db: Session = Depends(get_db),
) -> dict:
    prop = _visible_or_404(user, _load(db, property_id))
    payload = _property_payload(db, user, prop, detail=True)
    payload["history"] = _history_payload(prop, db)
    return payload


@router.patch("/{property_id}")
def update_property(
    property_id: str,
    payload: PropertyUpdate,
    request: Request,
    user: CurrentUser = Depends(require_perms("properties.manage")),
    db: Session = Depends(get_db),
) -> dict:
    prop = _visible_or_404(user, _load(db, property_id))
    if not _can_edit(user, prop):
        raise forbidden("PROPERTY_EDIT_FORBIDDEN", "این فایل در وضعیت فعلی قابل ویرایش نیست.")

    data = payload.model_dump(exclude_none=True)
    amenity_ids = data.pop("amenity_ids", None)
    visible_office_ids = data.pop("visible_office_ids", None)
    owner_name = data.pop("owner_name", None)
    owner_phone = data.pop("owner_phone", None)
    owner_id = data.pop("owner_id", None)
    region_id = data.get("region_id", prop.region_id)
    deal_type = data.get("deal_type", prop.deal_type)
    property_type = data.get("property_type", prop.property_type)

    _validate_common(db, deal_type, property_type, region_id)

    if "neighborhood_id" in data:
        data["neighborhood_id"] = _apply_neighborhood(db, region_id, data["neighborhood_id"])
    elif "region_id" in data and prop.neighborhood_id:
        data["neighborhood_id"] = _apply_neighborhood(db, region_id, prop.neighborhood_id)

    if owner_id:
        if db.get(Owner, owner_id) is None:
            raise bad_request("OWNER_NOT_FOUND", "مالک انتخاب‌شده معتبر نیست.")
        prop.owner_id = owner_id
    elif owner_name:
        prop.owner_id = _resolve_owner(
            db,
            PropertyUpdate(ownerName=owner_name, ownerPhone=owner_phone or None),
        )

    for field, value in data.items():
        setattr(prop, field, value)

    if "price_total" in data or "area" in data:
        prop.price_per_meter = prop.price_per_meter or _price_per_meter(prop.price_total, prop.area)

    if amenity_ids is not None:
        _apply_amenities(db, prop, amenity_ids)
    if visible_office_ids is not None:
        _apply_visibility(db, prop, visible_office_ids)

    prop.updated_at = utcnow()
    write_activity(
        db,
        user_id=user.id,
        action="property.updated",
        entity_type="property",
        entity_id=prop.id,
        after={key: value for key, value in data.items()},
        meta=client_meta(request),
    )
    db.commit()
    payload_out = _property_payload(db, user, prop, detail=True)
    payload_out["history"] = _history_payload(prop, db)
    return payload_out


def _change_status(
    db: Session,
    user: CurrentUser,
    prop: Property,
    target: str,
    reason: str | None,
    request: Request,
) -> Property:
    if target not in STATUSES:
        raise bad_request("STATUS_INVALID", "وضعیت مقصد معتبر نیست.")
    if target in {"approved", "published"} and not user.has("properties.approve"):
        raise forbidden("APPROVE_FORBIDDEN", "تأیید و انتشار فایل نیازمند مجوز تأیید است.")
    allowed = TRANSITIONS.get(prop.status, set())
    if target not in allowed:
        raise bad_request(
            "STATUS_TRANSITION_INVALID",
            f"تغییر وضعیت از «{prop.status}» به «{target}» مجاز نیست.",
        )

    previous = prop.status
    prop.status = target
    if target == "approved":
        prop.approved_by_user_id = user.id
        prop.approved_at = utcnow()
    if target == "published":
        prop.published_at = prop.published_at or utcnow()
        prop.approved_by_user_id = prop.approved_by_user_id or user.id
        prop.approved_at = prop.approved_at or utcnow()

    db.add(
        PropertyStatusHistory(
            property_id=prop.id,
            from_status=previous,
            to_status=target,
            changed_by=user.id,
            reason=reason,
        )
    )
    write_activity(
        db,
        user_id=user.id,
        action="property.status_changed",
        entity_type="property",
        entity_id=prop.id,
        before={"status": previous},
        after={"status": target, "reason": reason},
        meta=client_meta(request),
    )
    return prop


@router.post("/{property_id}/submit")
def submit_property(
    property_id: str,
    request: Request,
    user: CurrentUser = Depends(require_perms("properties.manage")),
    db: Session = Depends(get_db),
) -> dict:
    prop = _visible_or_404(user, _load(db, property_id))
    _change_status(db, user, prop, "pending_review", "ارسال برای تأیید", request)
    db.commit()
    return _property_payload(db, user, prop, detail=True)


@router.post("/{property_id}/approve")
def approve_property(
    property_id: str,
    request: Request,
    user: CurrentUser = Depends(require_perms("properties.approve")),
    db: Session = Depends(get_db),
) -> dict:
    prop = _visible_or_404(user, _load(db, property_id))
    _change_status(db, user, prop, "approved", "تأیید فایل", request)
    db.commit()
    return _property_payload(db, user, prop, detail=True)


@router.post("/{property_id}/publish")
def publish_property(
    property_id: str,
    request: Request,
    user: CurrentUser = Depends(require_perms("properties.approve")),
    db: Session = Depends(get_db),
) -> dict:
    prop = _visible_or_404(user, _load(db, property_id))
    _change_status(db, user, prop, "published", "انتشار در سایت", request)
    db.commit()
    return _property_payload(db, user, prop, detail=True)


@router.post("/{property_id}/unpublish")
def unpublish_property(
    property_id: str,
    request: Request,
    user: CurrentUser = Depends(require_perms("properties.approve")),
    db: Session = Depends(get_db),
) -> dict:
    prop = _visible_or_404(user, _load(db, property_id))
    _change_status(db, user, prop, "approved", "لغو انتشار", request)
    db.commit()
    return _property_payload(db, user, prop, detail=True)


@router.post("/{property_id}/assign-agent")
def assign_agent(
    property_id: str,
    request: Request,
    agent_id: str = Form(...),
    user: CurrentUser = Depends(require_perms("properties.approve")),
    db: Session = Depends(get_db),
) -> dict:
    prop = _visible_or_404(user, _load(db, property_id))
    from ..models import Agent
    agent = db.get(Agent, agent_id)
    if agent is None or agent.deleted_at is not None:
        raise bad_request("AGENT_NOT_FOUND", "مشاور انتخاب‌شده معتبر نیست.")
    if user.role != "SUPER_ADMIN" and agent.office_id != user.office_id:
        raise forbidden("AGENT_OFFICE_MISMATCH", "این مشاور به دفتر شما تعلق ندارد.")
    prop.assigned_agent_id = agent.id
    prop.office_id = agent.office_id
    prop.updated_at = utcnow()
    write_activity(
        db,
        user_id=user.id,
        action="property.assigned",
        entity_type="property",
        entity_id=prop.id,
        after={"agentId": agent.id, "agentName": agent.user.full_name if agent.user else None},
        meta=client_meta(request),
    )
    # Auto-create a lead in CRM for the assigned agent
    from ..models import Lead, LeadActivity
    from ..services import document_code
    lead = Lead(
        code=document_code(db, "lead", "L", 5),
        full_name=prop.title,
        mobile=(agent.user.mobile if agent.user else "09000000000"),
        source="seller_submission",
        source_detail=f"property:{prop.code}",
        status="new",
        deal_type=prop.deal_type,
        property_type=prop.property_type,
        region_id=prop.region_id,
        neighborhood_id=prop.neighborhood_id,
        budget_buy=prop.price_total,
        area=prop.area,
        bedrooms=prop.bedrooms,
        property_id=prop.id,
        agent_id=agent.id,
        office_id=agent.office_id,
        created_by_user_id=user.id,
        notes=f"فایل واگذارشده توسط مدیریت. کد فایل: {prop.code}",
    )
    db.add(lead)
    db.flush()
    db.add(LeadActivity(lead_id=lead.id, type="note", note="فایل ملک توسط مدیریت به این مشاور واگذار شد."))
    db.commit()
    return _property_payload(db, user, prop, detail=True)


@router.post("/{property_id}/finalize-sale")
def finalize_sale(
    property_id: str,
    request: Request,
    user: CurrentUser = Depends(require_perms("properties.manage")),
    db: Session = Depends(get_db),
) -> dict:
    prop = _visible_or_404(user, _load(db, property_id))
    if prop.status not in {"published", "reserved"}:
        raise bad_request("STATUS_INVALID", "فقط فایل‌های منتشرشده یا رزروشده را می‌توان نهایی کرد.")
    _change_status(db, user, prop, "sold", "نهایی شدن معامله", request)
    db.commit()
    return _property_payload(db, user, prop, detail=True)


@router.post("/{property_id}/virtual-tour")
def toggle_virtual_tour(
    property_id: str,
    request: Request,
    enabled: bool = Form(default=False),
    url: str | None = Form(default=None),
    user: CurrentUser = Depends(require_perms("properties.approve")),
    db: Session = Depends(get_db),
) -> dict:
    prop = _visible_or_404(user, _load(db, property_id))
    if not (user.role == "SUPER_ADMIN" or prop.office_id == user.office_id):
        raise forbidden("VIRTUAL_TOUR_FORBIDDEN", "فعال‌سازی تور مجازی نیازمند مجوز تأیید است.")
    if enabled and not url:
        raise bad_request("VIRTUAL_TOUR_URL_REQUIRED", "برای فعال‌سازی تور مجازی، آدرس تور الزامی است.")
    prop.virtual_tour_enabled = enabled
    prop.virtual_tour_url = url if enabled else None
    prop.updated_at = utcnow()
    write_activity(
        db,
        user_id=user.id,
        action="property.virtual_tour_toggled",
        entity_type="property",
        entity_id=prop.id,
        after={"enabled": enabled, "url": prop.virtual_tour_url},
        meta=client_meta(request),
    )
    db.commit()
    return _property_payload(db, user, prop, detail=True)


@router.post("/{property_id}/reject")
def reject_property(
    property_id: str,
    request: Request,
    payload: PropertyStatusChange | None = None,
    user: CurrentUser = Depends(require_perms("properties.approve")),
    db: Session = Depends(get_db),
) -> dict:
    prop = _visible_or_404(user, _load(db, property_id))
    _change_status(
        db,
        user,
        prop,
        "draft",
        (payload.reason if payload else None) or "برگشت برای اصلاح",
        request,
    )
    db.commit()
    return _property_payload(db, user, prop, detail=True)


@router.post("/{property_id}/status")
def change_property_status(
    property_id: str,
    payload: PropertyStatusChange,
    request: Request,
    user: CurrentUser = Depends(require_perms("properties.manage")),
    db: Session = Depends(get_db),
) -> dict:
    prop = _visible_or_404(user, _load(db, property_id))
    _change_status(db, user, prop, payload.status, payload.reason, request)
    db.commit()
    payload_out = _property_payload(db, user, prop, detail=True)
    payload_out["history"] = _history_payload(prop, db)
    return payload_out


@router.delete("/{property_id}")
def delete_property(
    property_id: str,
    request: Request,
    user: CurrentUser = Depends(require_perms("properties.manage")),
    db: Session = Depends(get_db),
) -> dict:
    prop = _visible_or_404(user, _load(db, property_id))
    if prop.status in {"sold", "rented"} and user.role != "SUPER_ADMIN":
        raise forbidden("PROPERTY_DELETE_FORBIDDEN", "فایل معامله‌شده فقط توسط مدیر کل حذف می‌شود.")
    prop.deleted_at = utcnow()
    prop.status = "inactive"
    write_activity(
        db,
        user_id=user.id,
        action="property.deleted",
        entity_type="property",
        entity_id=prop.id,
        after={"code": prop.code},
        meta=client_meta(request),
    )
    db.commit()
    return {"ok": True}


@router.get("/{property_id}/history")
def property_history(
    property_id: str,
    user: CurrentUser = Depends(require_perms("properties.read")),
    db: Session = Depends(get_db),
) -> list[dict]:
    prop = _visible_or_404(user, _load(db, property_id))
    return _history_payload(prop, db)


# ---------------- رسانه ----------------


@router.post("/{property_id}/media", status_code=201)
async def upload_media(
    property_id: str,
    request: Request,
    file: UploadFile = File(...),
    is_cover: bool = Form(default=False),
    caption: str | None = Form(default=None),
    user: CurrentUser = Depends(require_perms("properties.manage")),
    db: Session = Depends(get_db),
) -> dict:
    prop = _visible_or_404(user, _load(db, property_id))
    if not _can_edit(user, prop):
        raise forbidden("PROPERTY_EDIT_FORBIDDEN", "افزودن رسانه به این فایل مجاز نیست.")

    stored = await save_upload(prop.id, file)
    has_cover = db.execute(
        select(func.count(PropertyMedia.id)).where(
            PropertyMedia.property_id == prop.id, PropertyMedia.is_cover.is_(True)
        )
    ).scalar_one()
    make_cover = bool(is_cover) or int(has_cover) == 0

    if make_cover:
        db.execute(
            PropertyMedia.__table__.update()
            .where(PropertyMedia.property_id == prop.id)
            .values(is_cover=False)
        )

    count = db.execute(
        select(func.count(PropertyMedia.id)).where(PropertyMedia.property_id == prop.id)
    ).scalar_one()

    media = PropertyMedia(
        property_id=prop.id,
        type=stored["type"],
        storage_key=stored["storageKey"],
        mime=stored["mime"],
        size_bytes=stored["sizeBytes"],
        caption=caption,
        sort=int(count),
        is_cover=make_cover,
    )
    db.add(media)
    prop.updated_at = utcnow()
    db.commit()
    db.refresh(media)

    write_activity(
        db,
        user_id=user.id,
        action="property.media_uploaded",
        entity_type="property",
        entity_id=prop.id,
        after={"mediaId": media.id, "type": media.type},
        meta=client_meta(request),
    )
    db.commit()
    return _media_payload(media)


@router.patch("/{property_id}/media/{media_id}")
def update_media(
    property_id: str,
    media_id: str,
    payload: MediaUpdate,
    user: CurrentUser = Depends(require_perms("properties.manage")),
    db: Session = Depends(get_db),
) -> dict:
    prop = _visible_or_404(user, _load(db, property_id))
    if not _can_edit(user, prop):
        raise forbidden("PROPERTY_EDIT_FORBIDDEN", "ویرایش رسانه این فایل مجاز نیست.")

    media = db.get(PropertyMedia, media_id)
    if media is None or media.property_id != prop.id:
        raise not_found("MEDIA_NOT_FOUND", "رسانه یافت نشد.")

    if payload.is_cover:
        db.execute(
            PropertyMedia.__table__.update()
            .where(PropertyMedia.property_id == prop.id)
            .values(is_cover=False)
        )
        media.is_cover = True
    if payload.sort is not None:
        media.sort = payload.sort
    if payload.caption is not None:
        media.caption = payload.caption
    db.commit()
    return _media_payload(media)


@router.delete("/{property_id}/media/{media_id}")
def delete_media(
    property_id: str,
    media_id: str,
    user: CurrentUser = Depends(require_perms("properties.manage")),
    db: Session = Depends(get_db),
) -> dict:
    prop = _visible_or_404(user, _load(db, property_id))
    if not _can_edit(user, prop):
        raise forbidden("PROPERTY_EDIT_FORBIDDEN", "حذف رسانه این فایل مجاز نیست.")

    media = db.get(PropertyMedia, media_id)
    if media is None or media.property_id != prop.id:
        raise not_found("MEDIA_NOT_FOUND", "رسانه یافت نشد.")

    storage_key = media.storage_key
    was_cover = media.is_cover
    db.delete(media)
    db.flush()

    if was_cover:
        replacement = db.execute(
            select(PropertyMedia)
            .where(PropertyMedia.property_id == prop.id)
            .order_by(PropertyMedia.sort, PropertyMedia.created_at)
            .limit(1)
        ).scalar_one_or_none()
        if replacement is not None:
            replacement.is_cover = True

    db.commit()
    delete_stored(storage_key)
    return {"ok": True}
