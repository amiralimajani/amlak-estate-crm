"""کاتالوگ مکان و امکانات: مناطق، محله‌ها و امکانات ملک."""

from __future__ import annotations

from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..db import get_db
from ..deps import CurrentUser, require_perms
from ..errors import conflict, not_found
from ..models import Amenity, Neighborhood, Region
from ..schemas import AmenityCreate, NeighborhoodCreate, RegionCreate, RegionUpdate

router = APIRouter(tags=["catalog"])


@router.get("/regions")
def list_regions(
    _user: CurrentUser = Depends(require_perms("properties.read")),
    db: Session = Depends(get_db),
) -> list[dict]:
    regions = db.execute(select(Region).order_by(Region.name)).scalars().all()
    neighborhoods = db.execute(select(Neighborhood).order_by(Neighborhood.name)).scalars().all()

    grouped: dict[str, list[dict]] = {}
    for item in neighborhoods:
        grouped.setdefault(item.region_id, []).append(
            {"id": item.id, "name": item.name, "regionId": item.region_id, "isActive": item.is_active}
        )

    return [
        {
            "id": region.id,
            "name": region.name,
            "city": region.city,
            "isActive": region.is_active,
            "neighborhoods": grouped.get(region.id, []),
        }
        for region in regions
    ]


@router.post("/regions", status_code=201)
def create_region(
    payload: RegionCreate,
    _user: CurrentUser = Depends(require_perms("settings.manage")),
    db: Session = Depends(get_db),
) -> dict:
    exists = db.execute(
        select(Region).where(Region.name == payload.name, Region.city == payload.city)
    ).scalar_one_or_none()
    if exists is not None:
        raise conflict("REGION_EXISTS", "این منطقه در همین شهر قبلاً ثبت شده است.")

    region = Region(name=payload.name, city=payload.city)
    db.add(region)
    db.commit()
    return {
        "id": region.id,
        "name": region.name,
        "city": region.city,
        "isActive": region.is_active,
        "neighborhoods": [],
    }


@router.patch("/regions/{region_id}")
def update_region(
    region_id: str,
    payload: RegionUpdate,
    _user: CurrentUser = Depends(require_perms("settings.manage")),
    db: Session = Depends(get_db),
) -> dict:
    region = db.get(Region, region_id)
    if region is None:
        raise not_found("REGION_NOT_FOUND", "منطقه یافت نشد.")
    data = payload.model_dump(exclude_none=True)
    for field, value in data.items():
        setattr(region, field, value)
    db.commit()
    return {"id": region.id, "name": region.name, "city": region.city, "isActive": region.is_active}


@router.post("/neighborhoods", status_code=201)
def create_neighborhood(
    payload: NeighborhoodCreate,
    _user: CurrentUser = Depends(require_perms("settings.manage")),
    db: Session = Depends(get_db),
) -> dict:
    if db.get(Region, payload.region_id) is None:
        raise not_found("REGION_NOT_FOUND", "منطقه یافت نشد.")

    exists = db.execute(
        select(Neighborhood).where(
            Neighborhood.region_id == payload.region_id, Neighborhood.name == payload.name
        )
    ).scalar_one_or_none()
    if exists is not None:
        raise conflict("NEIGHBORHOOD_EXISTS", "این محله در همین منطقه قبلاً ثبت شده است.")

    item = Neighborhood(region_id=payload.region_id, name=payload.name)
    db.add(item)
    db.commit()
    return {"id": item.id, "name": item.name, "regionId": item.region_id, "isActive": item.is_active}


@router.get("/amenities")
def list_amenities(
    _user: CurrentUser = Depends(require_perms("properties.read")),
    db: Session = Depends(get_db),
) -> list[dict]:
    rows = db.execute(select(Amenity).order_by(Amenity.group, Amenity.title)).scalars().all()
    return [
        {"id": row.id, "key": row.key, "title": row.title, "group": row.group, "isActive": row.is_active}
        for row in rows
    ]


@router.post("/amenities", status_code=201)
def create_amenity(
    payload: AmenityCreate,
    _user: CurrentUser = Depends(require_perms("settings.manage")),
    db: Session = Depends(get_db),
) -> dict:
    exists = db.execute(select(Amenity).where(Amenity.key == payload.key)).scalar_one_or_none()
    if exists is not None:
        raise conflict("AMENITY_EXISTS", "امکاناتی با این کلید قبلاً ثبت شده است.")

    amenity = Amenity(key=payload.key, title=payload.title, group=payload.group)
    db.add(amenity)
    db.commit()
    return {
        "id": amenity.id,
        "key": amenity.key,
        "title": amenity.title,
        "group": amenity.group,
        "isActive": amenity.is_active,
    }
