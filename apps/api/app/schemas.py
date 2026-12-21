"""مدل‌های ورودی API (نام فیلدها با کلاینت وب یکسان است)."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator


class CamelModel(BaseModel):
    model_config = ConfigDict(populate_by_name=True, str_strip_whitespace=True)


class OtpRequest(CamelModel):
    mobile: str
    purpose: Literal["LOGIN", "REGISTER", "VERIFY_MOBILE"] = "LOGIN"


class OtpVerify(CamelModel):
    mobile: str
    code: str = Field(min_length=6, max_length=6)


class LoginRequest(CamelModel):
    mobile: str
    password: str = Field(min_length=6, max_length=128)


class RefreshRequest(CamelModel):
    refresh_token: str = Field(alias="refreshToken", min_length=10)


class InviteAccept(CamelModel):
    token: str = Field(min_length=10)
    password: str = Field(min_length=8, max_length=128)


class OfficeCreate(CamelModel):
    code: str = Field(min_length=2, max_length=20)
    name: str = Field(min_length=2, max_length=120)
    address: str | None = None
    phone: str | None = None
    manager_user_id: str | None = Field(default=None, alias="managerUserId")


class OfficeUpdate(CamelModel):
    name: str | None = Field(default=None, min_length=2, max_length=120)
    address: str | None = None
    phone: str | None = None
    manager_user_id: str | None = Field(default=None, alias="managerUserId")
    is_active: bool | None = Field(default=None, alias="isActive")


class AgentCreate(CamelModel):
    full_name: str = Field(alias="fullName", min_length=3, max_length=60)
    mobile: str
    office_id: str = Field(alias="officeId")
    commission_share_pct: float | None = Field(default=None, alias="commissionSharePct", ge=0, le=100)
    bio: str | None = None
    show_on_site: bool | None = Field(default=None, alias="showOnSite")


class AgentUpdate(CamelModel):
    full_name: str | None = Field(default=None, alias="fullName", min_length=3, max_length=60)
    commission_share_pct: float | None = Field(default=None, alias="commissionSharePct", ge=0, le=100)
    bio: str | None = None
    is_available: bool | None = Field(default=None, alias="isAvailable")
    show_on_site: bool | None = Field(default=None, alias="showOnSite")

    @field_validator("bio")
    @classmethod
    def _trim_bio(cls, value: str | None) -> str | None:
        return value.strip() if isinstance(value, str) else value


class AgentTransfer(CamelModel):
    office_id: str = Field(alias="officeId")


# ---------------- فاز ۲: کاتالوگ و فایل ملک ----------------


class RegionCreate(CamelModel):
    name: str = Field(min_length=2, max_length=80)
    city: str = Field(default="تهران", min_length=2, max_length=80)


class RegionUpdate(CamelModel):
    name: str | None = Field(default=None, min_length=2, max_length=80)
    is_active: bool | None = Field(default=None, alias="isActive")


class NeighborhoodCreate(CamelModel):
    region_id: str = Field(alias="regionId")
    name: str = Field(min_length=2, max_length=80)


class AmenityCreate(CamelModel):
    key: str = Field(min_length=2, max_length=60)
    title: str = Field(min_length=2, max_length=80)
    group: str = Field(default="building", min_length=2, max_length=30)


class PropertyBase(CamelModel):
    title: str = Field(min_length=3, max_length=180)
    deal_type: str = Field(alias="dealType")
    property_type: str = Field(alias="propertyType")
    region_id: str = Field(alias="regionId")
    neighborhood_id: str | None = Field(default=None, alias="neighborhoodId")
    address: str | None = None
    lat: float | None = None
    lng: float | None = None
    area: int | None = Field(default=None, ge=0, le=100000)
    land_area: int | None = Field(default=None, alias="landArea", ge=0)
    bedrooms: int | None = Field(default=None, ge=0, le=50)
    bathrooms: int | None = Field(default=None, ge=0, le=50)
    floor: int | None = Field(default=None, ge=-5, le=200)
    total_floors: int | None = Field(default=None, alias="totalFloors", ge=0, le=200)
    build_year: int | None = Field(default=None, alias="buildYear", ge=1300, le=1500)
    has_parking: bool | None = Field(default=None, alias="hasParking")
    parking_count: int | None = Field(default=None, alias="parkingCount", ge=0, le=20)
    has_elevator: bool | None = Field(default=None, alias="hasElevator")
    has_storage: bool | None = Field(default=None, alias="hasStorage")
    has_balcony: bool | None = Field(default=None, alias="hasBalcony")
    price_total: int | None = Field(default=None, alias="priceTotal", ge=0)
    price_per_meter: int | None = Field(default=None, alias="pricePerMeter", ge=0)
    deposit: int | None = Field(default=None, ge=0)
    rent: int | None = Field(default=None, ge=0)
    is_negotiable: bool | None = Field(default=None, alias="isNegotiable")
    description: str | None = None
    owner_id: str | None = Field(default=None, alias="ownerId")
    owner_name: str | None = Field(default=None, alias="ownerName", max_length=120)
    owner_phone: str | None = Field(default=None, alias="ownerPhone", max_length=20)
    supplier_type: str | None = Field(default=None, alias="supplierType")
    owner_visible_to_all: bool | None = Field(default=None, alias="ownerVisibleToAll")
    visibility: str | None = None
    visible_office_ids: list[str] = Field(default_factory=list, alias="visibleOfficeIds")
    amenity_ids: list[str] = Field(default_factory=list, alias="amenityIds")


class PropertyCreate(PropertyBase):
    pass


class PropertyUpdate(CamelModel):
    title: str | None = Field(default=None, min_length=3, max_length=180)
    deal_type: str | None = Field(default=None, alias="dealType")
    property_type: str | None = Field(default=None, alias="propertyType")
    region_id: str | None = Field(default=None, alias="regionId")
    neighborhood_id: str | None = Field(default=None, alias="neighborhoodId")
    address: str | None = None
    lat: float | None = None
    lng: float | None = None
    area: int | None = Field(default=None, ge=0, le=100000)
    land_area: int | None = Field(default=None, alias="landArea", ge=0)
    bedrooms: int | None = Field(default=None, ge=0, le=50)
    bathrooms: int | None = Field(default=None, ge=0, le=50)
    floor: int | None = Field(default=None, ge=-5, le=200)
    total_floors: int | None = Field(default=None, alias="totalFloors", ge=0, le=200)
    build_year: int | None = Field(default=None, alias="buildYear", ge=1300, le=1500)
    has_parking: bool | None = Field(default=None, alias="hasParking")
    parking_count: int | None = Field(default=None, alias="parkingCount", ge=0, le=20)
    has_elevator: bool | None = Field(default=None, alias="hasElevator")
    has_storage: bool | None = Field(default=None, alias="hasStorage")
    has_balcony: bool | None = Field(default=None, alias="hasBalcony")
    price_total: int | None = Field(default=None, alias="priceTotal", ge=0)
    price_per_meter: int | None = Field(default=None, alias="pricePerMeter", ge=0)
    deposit: int | None = Field(default=None, ge=0)
    rent: int | None = Field(default=None, ge=0)
    is_negotiable: bool | None = Field(default=None, alias="isNegotiable")
    description: str | None = None
    owner_id: str | None = Field(default=None, alias="ownerId")
    owner_name: str | None = Field(default=None, alias="ownerName", max_length=120)
    owner_phone: str | None = Field(default=None, alias="ownerPhone", max_length=20)
    supplier_type: str | None = Field(default=None, alias="supplierType")
    owner_visible_to_all: bool | None = Field(default=None, alias="ownerVisibleToAll")
    visibility: str | None = None
    visible_office_ids: list[str] | None = Field(default=None, alias="visibleOfficeIds")
    amenity_ids: list[str] | None = Field(default=None, alias="amenityIds")


class PropertyStatusChange(CamelModel):
    status: str
    reason: str | None = Field(default=None, max_length=255)


class MediaUpdate(CamelModel):
    is_cover: bool | None = Field(default=None, alias="isCover")
    sort: int | None = None
    caption: str | None = Field(default=None, max_length=180)


# ---------------- فاز ۳: لید، پیگیری، درخواست مشاور و ثبت‌نام مشتری ----------------


class LeadCreate(CamelModel):
    full_name: str = Field(alias="fullName", min_length=3, max_length=120)
    mobile: str
    phone: str | None = Field(default=None, max_length=20)
    email: str | None = Field(default=None, max_length=120)
    source: str = Field(default="website", max_length=20)
    source_detail: str | None = Field(default=None, alias="sourceDetail", max_length=120)
    contact_type: str | None = Field(default=None, alias="contactType", max_length=20)
    request_type: str | None = Field(default=None, alias="requestType", max_length=24)
    asset_type: str | None = Field(default=None, alias="assetType", max_length=20)
    region_number: str | None = Field(default=None, alias="regionNumber", max_length=10)
    neighborhood_text: str | None = Field(default=None, alias="neighborhoodText", max_length=80)
    area: int | None = Field(default=None, ge=0, le=100000)
    budget_deposit: int | None = Field(default=None, alias="budgetDeposit", ge=0)
    budget_rent: int | None = Field(default=None, alias="budgetRent", ge=0)
    budget_buy: int | None = Field(default=None, alias="budgetBuy", ge=0)
    supplier: str | None = Field(default=None, max_length=20)
    office_id: str | None = Field(default=None, alias="officeId")
    entry_type: str | None = Field(default=None, alias="entryType", max_length=20)
    property_code: str | None = Field(default=None, alias="propertyCode", max_length=24)
    property_id: str | None = Field(default=None, alias="propertyId")
    quality: str | None = Field(default=None, max_length=6)
    next_action: str | None = Field(default=None, alias="nextAction", max_length=24)
    last_result: str | None = Field(default=None, alias="lastResult", max_length=255)
    loss_reason: str | None = Field(default=None, alias="lossReason", max_length=24)
    loss_note: str | None = Field(default=None, alias="lossNote", max_length=255)
    status: str | None = Field(default=None, max_length=20)
    deal_type: str | None = Field(default=None, alias="dealType")
    property_type: str | None = Field(default=None, alias="propertyType")
    region_id: str | None = Field(default=None, alias="regionId")
    neighborhood_id: str | None = Field(default=None, alias="neighborhoodId")
    budget_min: int | None = Field(default=None, alias="budgetMin", ge=0)
    budget_max: int | None = Field(default=None, alias="budgetMax", ge=0)
    deposit_min: int | None = Field(default=None, alias="depositMin", ge=0)
    deposit_max: int | None = Field(default=None, alias="depositMax", ge=0)
    rent_min: int | None = Field(default=None, alias="rentMin", ge=0)
    rent_max: int | None = Field(default=None, alias="rentMax", ge=0)
    area_min: int | None = Field(default=None, alias="areaMin", ge=0)
    area_max: int | None = Field(default=None, alias="areaMax", ge=0)
    bedrooms: int | None = Field(default=None, ge=0, le=20)
    notes: str | None = None
    agent_id: str | None = Field(default=None, alias="agentId")
    next_follow_up_at: str | None = Field(default=None, alias="nextFollowUpAt")
    visit_scheduled_at: str | None = Field(default=None, alias="visitScheduledAt")


class LeadUpdate(CamelModel):
    full_name: str | None = Field(default=None, alias="fullName", min_length=3, max_length=120)
    mobile: str | None = None
    phone: str | None = Field(default=None, max_length=20)
    email: str | None = Field(default=None, max_length=120)
    source: str | None = Field(default=None, max_length=20)
    source_detail: str | None = Field(default=None, alias="sourceDetail", max_length=120)
    contact_type: str | None = Field(default=None, alias="contactType", max_length=20)
    request_type: str | None = Field(default=None, alias="requestType", max_length=24)
    asset_type: str | None = Field(default=None, alias="assetType", max_length=20)
    region_number: str | None = Field(default=None, alias="regionNumber", max_length=10)
    neighborhood_text: str | None = Field(default=None, alias="neighborhoodText", max_length=80)
    area: int | None = Field(default=None, ge=0, le=100000)
    budget_deposit: int | None = Field(default=None, alias="budgetDeposit", ge=0)
    budget_rent: int | None = Field(default=None, alias="budgetRent", ge=0)
    budget_buy: int | None = Field(default=None, alias="budgetBuy", ge=0)
    supplier: str | None = Field(default=None, max_length=20)
    office_id: str | None = Field(default=None, alias="officeId")
    entry_type: str | None = Field(default=None, alias="entryType", max_length=20)
    property_code: str | None = Field(default=None, alias="propertyCode", max_length=24)
    property_id: str | None = Field(default=None, alias="propertyId")
    quality: str | None = Field(default=None, max_length=6)
    next_action: str | None = Field(default=None, alias="nextAction", max_length=24)
    last_result: str | None = Field(default=None, alias="lastResult", max_length=255)
    loss_reason: str | None = Field(default=None, alias="lossReason", max_length=24)
    loss_note: str | None = Field(default=None, alias="lossNote", max_length=255)
    status: str | None = Field(default=None, max_length=20)
    deal_type: str | None = Field(default=None, alias="dealType")
    property_type: str | None = Field(default=None, alias="propertyType")
    region_id: str | None = Field(default=None, alias="regionId")
    neighborhood_id: str | None = Field(default=None, alias="neighborhoodId")
    budget_min: int | None = Field(default=None, alias="budgetMin", ge=0)
    budget_max: int | None = Field(default=None, alias="budgetMax", ge=0)
    deposit_min: int | None = Field(default=None, alias="depositMin", ge=0)
    deposit_max: int | None = Field(default=None, alias="depositMax", ge=0)
    rent_min: int | None = Field(default=None, alias="rentMin", ge=0)
    rent_max: int | None = Field(default=None, alias="rentMax", ge=0)
    area_min: int | None = Field(default=None, alias="areaMin", ge=0)
    area_max: int | None = Field(default=None, alias="areaMax", ge=0)
    bedrooms: int | None = Field(default=None, ge=0, le=20)
    notes: str | None = None
    agent_id: str | None = Field(default=None, alias="agentId")
    next_follow_up_at: str | None = Field(default=None, alias="nextFollowUpAt")
    visit_scheduled_at: str | None = Field(default=None, alias="visitScheduledAt")


class LeadStatusChange(CamelModel):
    status: str
    note: str | None = Field(default=None, max_length=500)


class LeadAssign(CamelModel):
    agent_id: str | None = Field(default=None, alias="agentId")


class LeadActivityCreate(CamelModel):
    type: str = Field(default="note", max_length=20)
    note: str = Field(min_length=2, max_length=2000)
    next_follow_up_at: str | None = Field(default=None, alias="nextFollowUpAt")


class RegisterRequest(CamelModel):
    full_name: str = Field(alias="fullName", min_length=3, max_length=120)
    mobile: str
    password: str = Field(min_length=8, max_length=128)


class AgentApplicationCreate(CamelModel):
    full_name: str = Field(alias="fullName", min_length=3, max_length=120)
    mobile: str
    city: str = Field(default="تهران", min_length=2, max_length=80)
    office_id: str | None = Field(default=None, alias="officeId")
    experience_years: int | None = Field(default=None, alias="experienceYears", ge=0, le=60)
    experience: str | None = Field(default=None, max_length=2000)
    message: str | None = Field(default=None, max_length=2000)


class AgentApplicationDecision(CamelModel):
    """تأیید درخواست: حساب مشاور بلافاصله با همین شماره و رمز ساخته می‌شود."""

    office_id: str = Field(alias="officeId")
    password: str = Field(min_length=8, max_length=128)
    commission_share_pct: float | None = Field(default=None, alias="commissionSharePct", ge=0, le=100)
    review_note: str | None = Field(default=None, alias="reviewNote", max_length=255)


class AgentApplicationReject(CamelModel):
    review_note: str | None = Field(default=None, alias="reviewNote", max_length=255)
