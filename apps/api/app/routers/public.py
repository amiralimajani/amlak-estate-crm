"""مسیرهای عمومی (بدون ورود): ثبت‌نام مشتری، درخواست مشاور شدن، داده‌های فرم و فایل‌های منتشرشده."""

from __future__ import annotations

from datetime import datetime

from fastapi import APIRouter, Depends, Form, Query, Request
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from ..db import get_db
from ..errors import bad_request, conflict, not_found
from ..models import (
    Agent,
    AgentApplication,
    Amenity,
    Lead,
    LeadActivity,
    Neighborhood,
    Office,
    Owner,
    Property,
    PropertyAmenity,
    PropertyMedia,
    PropertyStatusHistory,
    Region,
    Role,
    User,
)
from ..schemas import AgentApplicationCreate, LeadCreate, RegisterRequest
from ..security import hash_password, normalize_mobile
from ..services import client_meta, document_code, issue_tokens, utcnow
from ..storage import public_url

router = APIRouter(prefix="/public", tags=["public"])


def _mobile(raw: str) -> str:
    try:
        return normalize_mobile(raw)
    except ValueError as exc:
        raise bad_request("MOBILE_INVALID", str(exc)) from exc


def _public_media(media: PropertyMedia) -> dict:
    return {
        "id": media.id,
        "type": media.type,
        "url": public_url(media.storage_key),
        "caption": media.caption,
        "isCover": media.is_cover,
    }


def _public_property_payload(db: Session, prop: Property, detail: bool = False) -> dict:
    region = db.get(Region, prop.region_id)
    neighborhood = db.get(Neighborhood, prop.neighborhood_id) if prop.neighborhood_id else None
    office = db.get(Office, prop.office_id)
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
        "priceTotal": int(prop.price_total) if prop.price_total is not None else None,
        "deposit": int(prop.deposit) if prop.deposit is not None else None,
        "rent": int(prop.rent) if prop.rent is not None else None,
        "pricePerMeter": int(prop.price_per_meter) if prop.price_per_meter is not None else None,
        "office": {"id": office.id, "name": office.name} if office else None,
        "coverUrl": public_url(cover.storage_key) if cover else None,
        "mediaCount": len(media),
        "publishedAt": prop.published_at.isoformat() if prop.published_at else None,
        "createdAt": prop.created_at.isoformat() if prop.created_at else None,
        "virtualTourEnabled": prop.virtual_tour_enabled,
        "virtualTourUrl": prop.virtual_tour_url,
    }

    if detail:
        amenity_rows = db.execute(
            select(Amenity)
            .join(PropertyAmenity, PropertyAmenity.amenity_id == Amenity.id)
            .where(PropertyAmenity.property_id == prop.id)
            .order_by(Amenity.title)
        ).scalars().all()
        owner = db.get(Owner, prop.owner_id) if prop.owner_id else None
        owner_name = owner.name if (owner and prop.owner_visible_to_all) else None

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
                "isNegotiable": prop.is_negotiable,
                "amenities": [{"id": row.id, "title": row.title, "key": row.key} for row in amenity_rows],
                "ownerName": owner_name,
                "media": [_public_media(item) for item in media],
            }
        )
    return payload


@router.get("/properties")
def public_list_properties(
    deal_type: str | None = Query(default=None, alias="dealType"),
    property_type: str | None = Query(default=None, alias="propertyType"),
    region_id: str | None = Query(default=None, alias="regionId"),
    q: str | None = None,
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=12, alias="pageSize", ge=1, le=50),
    db: Session = Depends(get_db),
) -> dict:
    statement = select(Property).where(
        Property.deleted_at.is_(None), Property.status == "published"
    )
    if deal_type:
        statement = statement.where(Property.deal_type == deal_type)
    if property_type:
        statement = statement.where(Property.property_type == property_type)
    if region_id:
        statement = statement.where(Property.region_id == region_id)
    if q:
        pattern = f"%{q.strip()}%"
        statement = statement.where(
            or_(Property.title.ilike(pattern), Property.code.ilike(pattern))
        )

    total = db.execute(select(func.count()).select_from(statement.subquery())).scalar_one()
    rows = db.execute(
        statement.order_by(Property.published_at.desc().nullslast(), Property.created_at.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
    ).scalars().all()

    return {
        "items": [_public_property_payload(db, row) for row in rows],
        "total": int(total),
        "page": page,
        "pageSize": page_size,
    }


@router.get("/properties/{slug_or_id}")
def public_get_property(slug_or_id: str, db: Session = Depends(get_db)) -> dict:
    prop = db.execute(
        select(Property).where(
            Property.deleted_at.is_(None),
            Property.status == "published",
            or_(Property.id == slug_or_id, Property.slug == slug_or_id, Property.code == slug_or_id),
        )
    ).scalar_one_or_none()
    if prop is None:
        raise not_found("PROPERTY_NOT_FOUND", "فایل یافت نشد.")
    return _public_property_payload(db, prop, detail=True)


@router.get("/offices")
def public_offices(db: Session = Depends(get_db)) -> list[dict]:
    rows = (
        db.execute(select(Office).where(Office.is_active.is_(True), Office.deleted_at.is_(None)))
        .scalars()
        .all()
    )
    return [{"id": row.id, "name": row.name} for row in rows]


@router.get("/regions")
def public_regions(db: Session = Depends(get_db)) -> list[dict]:
    regions = (
        db.execute(select(Region).where(Region.is_active.is_(True)).order_by(Region.name))
        .scalars()
        .all()
    )
    result: list[dict] = []
    for region in regions:
        hoods = (
            db.execute(
                select(Neighborhood)
                .where(Neighborhood.region_id == region.id, Neighborhood.is_active.is_(True))
                .order_by(Neighborhood.name)
            )
            .scalars()
            .all()
        )
        result.append(
            {
                "id": region.id,
                "name": region.name,
                "neighborhoods": [{"id": hood.id, "name": hood.name} for hood in hoods],
            }
        )
    return result


@router.post("/register", status_code=201)
def register(payload: RegisterRequest, request: Request, db: Session = Depends(get_db)) -> dict:
    mobile = _mobile(payload.mobile)
    existing = db.execute(
        select(User).where(User.mobile == mobile, User.deleted_at.is_(None))
    ).scalar_one_or_none()
    if existing is not None:
        raise conflict("MOBILE_EXISTS", "این شماره قبلاً ثبت شده است. با همان شماره وارد شوید.")

    customer_role = db.execute(select(Role).where(Role.key == "CUSTOMER")).scalar_one_or_none()
    if customer_role is None:
        raise bad_request("ROLE_MISSING", "نقش مشتری تعریف نشده است. seed را اجرا کنید.")

    user = User(
        mobile=mobile,
        full_name=payload.full_name.strip(),
        password_hash=hash_password(payload.password),
        role_id=customer_role.id,
        mobile_verified_at=utcnow(),
        last_login_at=utcnow(),
    )
    db.add(user)
    db.flush()

    tokens = issue_tokens(db, user, client_meta(request))
    db.commit()
    return tokens


@router.post("/agent-applications", status_code=201)
def apply_as_agent(payload: AgentApplicationCreate, db: Session = Depends(get_db)) -> dict:
    mobile = _mobile(payload.mobile)

    existing_user = db.execute(
        select(User).where(User.mobile == mobile, User.deleted_at.is_(None))
    ).scalar_one_or_none()
    if existing_user is not None:
        already_agent = db.execute(
            select(Agent).where(Agent.user_id == existing_user.id, Agent.deleted_at.is_(None))
        ).scalar_one_or_none()
        if already_agent is not None:
            raise conflict("ALREADY_AGENT", "این شماره هم‌اکنون مشاور است؛ با همان حساب وارد شوید.")
        raise conflict(
            "MOBILE_EXISTS",
            "این شماره قبلاً حساب دارد. برای مشاور شدن با مدیر تماس بگیرید.",
        )

    pending = db.execute(
        select(AgentApplication).where(
            AgentApplication.mobile == mobile, AgentApplication.status == "pending"
        )
    ).scalar_one_or_none()
    if pending is not None:
        raise conflict("APPLICATION_PENDING", "درخواست شما قبلاً ثبت شده و در حال بررسی است.")

    if payload.office_id:
        office = db.get(Office, payload.office_id)
        if office is None or office.deleted_at is not None:
            raise bad_request("OFFICE_NOT_FOUND", "دفتر انتخاب‌شده معتبر نیست.")

    application = AgentApplication(
        full_name=payload.full_name.strip(),
        mobile=mobile,
        city=payload.city,
        office_id=payload.office_id,
        experience_years=payload.experience_years,
        experience=payload.experience,
        message=payload.message,
        status="pending",
    )
    db.add(application)
    db.commit()
    return {
        "id": application.id,
        "status": application.status,
        "message": "درخواست شما ثبت شد. پس از بررسی، مدیر با شما تماس می‌گیرد.",
    }


@router.post("/requests", status_code=201)
def public_create_request(payload: LeadCreate, request: Request, db: Session = Depends(get_db)) -> dict:
    """ثبت درخواست ملک از طریق سایت عمومی (بدون نیاز به ورود)."""
    mobile = _mobile(payload.mobile)
    lead = Lead(
        code=document_code(db, "lead", "L", 5),
        full_name=payload.full_name.strip(),
        mobile=mobile,
        source="website",
        source_detail="request/buy",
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
        created_by_user_id=None,
    )
    db.add(lead)
    db.flush()
    db.add(
        LeadActivity(
            lead_id=lead.id,
            type="note",
            note="درخواست از سایت عمومی ثبت شد.",
        )
    )
    db.commit()
    return {"id": lead.id, "code": lead.code, "message": "درخواست شما ثبت شد."}

@router.post("/properties/{slug}/purchase-request", status_code=201)
async def purchase_request(
    slug: str,
    request: Request,
    db: Session = Depends(get_db),
) -> dict:
    form = await request.form()
    full_name = str(form.get('full_name') or '').strip()
    mobile = str(form.get('mobile') or '').strip()
    phone = (str(form.get('phone')).strip() if form.get('phone') else None)
    email = (str(form.get('email')).strip() if form.get('email') else None)
    request_type = (str(form.get('requestType')).strip() if form.get('requestType') else None)
    asset_type = (str(form.get('assetType')).strip() if form.get('assetType') else None)
    def _int(v):
        try:
            return int(str(v)) if v not in (None, '') else None
        except (ValueError, TypeError):
            return None
    area = _int(form.get('area'))
    bedrooms = _int(form.get('bedrooms'))
    budget_buy = _int(form.get('budgetBuy'))
    budget_min = _int(form.get('budgetMin'))
    budget_max = _int(form.get('budgetMax'))
    notes = (str(form.get('notes')).strip() if form.get('notes') else None)

    if not full_name or not mobile:
        from ..errors import bad_request
        raise bad_request('REQUIRED_FIELDS', 'نام و شماره تماس الزامی است.')
    # Try to get authenticated user
    from ..deps import get_current_user
    customer_id = None
    try:
        user = get_current_user(request, db)
        customer_id = user.id
        if not full_name.strip():
            full_name = user.full_name
        if not mobile.strip():
            mobile = user.mobile
    except Exception:
        pass

    prop = db.execute(
        select(Property).where(
            Property.deleted_at.is_(None),
            Property.status == "published",
            or_(Property.slug == slug, Property.code == slug, Property.id == slug),
        )
    ).scalar_one_or_none()
    if prop is None:
        raise not_found("PROPERTY_NOT_FOUND", "فایل یافت نشد.")

    mobile_norm = _mobile(mobile)

    from ..models import Agent
    agent_id = prop.assigned_agent_id
    if agent_id is None and prop.created_by_user_id:
        agent = db.execute(select(Agent).where(Agent.user_id == prop.created_by_user_id)).scalar_one_or_none()
        if agent:
            agent_id = agent.id

    # Find or create customer user if not authenticated
    if customer_id is None:
        existing_user = db.execute(
            select(User).where(User.mobile == mobile_norm, User.deleted_at.is_(None))
        ).scalar_one_or_none()
        if existing_user is None:
            customer_role = db.execute(select(Role).where(Role.key == "CUSTOMER")).scalar_one_or_none()
            if customer_role is not None:
                existing_user = User(
                    mobile=mobile_norm,
                    full_name=full_name.strip(),
                    password_hash="!",
                    role_id=customer_role.id,
                    mobile_verified_at=utcnow(),
                )
                db.add(existing_user)
                db.flush()
        if existing_user is not None:
            customer_id = existing_user.id

    lead = Lead(
        code=document_code(db, "lead", "L", 5),
        full_name=full_name.strip(),
        mobile=mobile_norm,
        phone=phone.strip() if phone else None,
        email=email.strip() if email else None,
        source="website",
        source_detail=f"property:{prop.code}",
        status="new",
        deal_type=prop.deal_type,
        property_type=prop.property_type,
        region_id=prop.region_id,
        neighborhood_id=prop.neighborhood_id,
        request_type=request_type,
        asset_type=asset_type,
        area=area if area is not None else prop.area,
        bedrooms=bedrooms if bedrooms is not None else prop.bedrooms,
        budget_buy=budget_buy if budget_buy is not None else prop.price_total,
        budget_min=budget_min,
        budget_max=budget_max,
        property_id=prop.id,
        agent_id=agent_id,
        office_id=prop.office_id,
        customer_id=customer_id,
        notes=notes or f"درخواست خرید ملک {prop.code}",
    )
    db.add(lead)
    db.flush()
    db.add(LeadActivity(lead_id=lead.id, type="note", note=f"درخواست خرید از طریق سایت برای ملک {prop.code} ثبت شد."))
    db.commit()
    return {"id": lead.id, "code": lead.code, "message": "درخواست خرید شما ثبت شد. مشاور مسئول به زودی با شما تماس خواهد گرفت."}


@router.post("/seller-submissions", status_code=201)
def seller_submission(
    request: Request,
    full_name: str = Form(...),
    mobile: str = Form(...),
    title: str = Form(...),
    deal_type: str = Form(default="sale"),
    property_type: str = Form(default="residential"),
    region_id: str = Form(...),
    area: int | None = Form(default=None),
    bedrooms: int | None = Form(default=None),
    bathrooms: int | None = Form(default=None),
    price_total: int | None = Form(default=None),
    address: str | None = Form(default=None),
    description: str | None = Form(default=None),
    db: Session = Depends(get_db),
) -> dict:
    mobile_norm = _mobile(mobile)
    region = db.get(Region, region_id)
    if region is None or not region.is_active:
        raise bad_request("REGION_NOT_FOUND", "منطقه انتخاب شده معتبر نیست.")

    existing_user = db.execute(
        select(User).where(User.mobile == mobile_norm, User.deleted_at.is_(None))
    ).scalar_one_or_none()
    if existing_user is None:
        customer_role = db.execute(select(Role).where(Role.key == "CUSTOMER")).scalar_one_or_none()
        if customer_role is None:
            raise bad_request("ROLE_MISSING", "نقش مشتری تعریف نشده است.")
        existing_user = User(
            mobile=mobile_norm,
            full_name=full_name.strip(),
            password_hash="!",
            role_id=customer_role.id,
            mobile_verified_at=utcnow(),
        )
        db.add(existing_user)
        db.flush()

    code = document_code(db, "property", "F", 6)
    prop = Property(
        code=code,
        slug=code.lower(),
        title=title,
        description=description,
        deal_type=deal_type,
        property_type=property_type,
        region_id=region_id,
        address=address,
        area=area,
        bedrooms=bedrooms,
        bathrooms=bathrooms,
        price_total=price_total,
        office_id=None,
        created_by_user_id=existing_user.id,
        submitted_by_user_id=existing_user.id,
        source="seller",
        status="draft",
        visibility="all_agents",
    )
    db.add(prop)
    db.flush()
    db.add(PropertyStatusHistory(
        property_id=prop.id,
        from_status=None,
        to_status="draft",
        changed_by=existing_user.id,
        reason="ثبت توسط فروشنده",
    ))
    db.commit()
    return {"id": prop.id, "code": prop.code, "message": "درخواست فروش شما ثبت شد. پس از بررسی توسط مدیریت، با شما تماس گرفته خواهد شد."}
