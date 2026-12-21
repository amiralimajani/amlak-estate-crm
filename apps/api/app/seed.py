"""داده‌های پایه: مجوزها، نقش‌ها، دفتر مرکزی و مدیر کل."""

from __future__ import annotations

import os

from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from .models import (
    Agent,
    Amenity,
    Neighborhood,
    Office,
    Permission,
    Region,
    Role,
    RolePermission,
    User,
)
from .security import hash_password

PERMISSIONS: list[tuple[str, str, str]] = [
    # (key, group, title)
    ("offices.read", "سازمان", "مشاهده دفاتر"),
    ("offices.manage", "سازمان", "مدیریت دفاتر"),
    ("agents.read", "سازمان", "مشاهده مشاوران"),
    ("agents.manage", "سازمان", "مدیریت مشاوران"),
    ("agents.transfer", "سازمان", "انتقال مشاور به شعبه دیگر"),
    ("users.read", "دسترسی", "مشاهده کاربران"),
    ("roles.manage", "دسترسی", "مدیریت نقش‌ها و مجوزها"),
    ("audit.read", "دسترسی", "مشاهده لاگ فعالیت"),
    ("properties.read", "املاک", "مشاهده فایل‌ها"),
    ("properties.manage", "املاک", "ثبت و ویرایش فایل"),
    ("properties.approve", "املاک", "تأیید و انتشار فایل"),
    ("leads.read", "CRM", "مشاهده لیدها"),
    ("leads.manage", "CRM", "ثبت و ویرایش لید"),
    ("leads.assign", "CRM", "تخصیص و انتقال لید"),
    ("appointments.manage", "بازدید", "مدیریت بازدیدها"),
    ("contracts.manage", "قرارداد", "مدیریت قراردادها"),
    ("commissions.manage", "مالی", "مدیریت کمیسیون"),
    ("reports.read", "گزارش", "مشاهده گزارش‌ها"),
    ("settings.manage", "تنظیمات", "مدیریت تنظیمات سیستم"),
    ("blog.manage", "وبلاگ", "مدیریت مقالات وبلاگ"),
]

ROLES: list[tuple[str, str, list[str] | None]] = [
    ("SUPER_ADMIN", "مدیر کل", None),
    (
        "OFFICE_MANAGER",
        "مدیر شعبه",
        [
            "offices.read",
            "agents.read",
            "agents.manage",
            "users.read",
            "properties.read",
            "properties.manage",
            "properties.approve",
            "leads.read",
            "leads.manage",
            "leads.assign",
            "appointments.manage",
            "contracts.manage",
            "reports.read",
            "blog.manage",
        ],
    ),
    (
        "AGENT",
        "مشاور",
        [
            "properties.read",
            "properties.manage",
            "leads.read",
            "leads.manage",
            "appointments.manage",
            "contracts.manage",
            "reports.read",
            "blog.manage",
        ],
    ),
    ("REGISTRAR", "مسئول ثبت فایل", ["properties.read", "properties.manage"]),
    ("CUSTOMER", "مشتری", []),
]

# کاتالوگ اولیه فاز ۲
REGIONS: list[tuple[str, list[str]]] = [
    ("منطقه ۱", ["ولنجک", "تجریش", "زعفرانیه"]),
    ("منطقه ۵", ["پونک", "شهرزیبا", "اکباتان"]),
    ("منطقه ۱۱", ["جمهوری", "منیریه", "امیریه"]),
]

AMENITIES: list[tuple[str, str, str]] = [
    ("parking", "پارکینگ", "building"),
    ("elevator", "آسانسور", "building"),
    ("storage", "انباری", "unit"),
    ("balcony", "بالکن", "unit"),
    ("pool", "استخر", "extra"),
    ("sauna", "سونا", "extra"),
    ("security", "سیستم امنیتی", "building"),
    ("cctv", "دوربین مداربسته", "building"),
    ("central_ac", "تهویه مرکزی", "building"),
    ("package", "پکیج شوفاژ", "building"),
    ("renovated", "بازسازی‌شده", "unit"),
    ("yard", "حیاط", "unit"),
]


def seed(db: Session) -> dict[str, int]:
    # مجوزها
    permission_by_key: dict[str, Permission] = {}
    for key, group, title in PERMISSIONS:
        row = db.execute(select(Permission).where(Permission.key == key)).scalar_one_or_none()
        if row is None:
            row = Permission(key=key, group=group, title=title)
            db.add(row)
            db.flush()
        else:
            row.group = group
            row.title = title
        permission_by_key[key] = row

    all_permission_ids = [row.id for row in permission_by_key.values()]

    # نقش‌ها و اتصال مجوزها
    role_by_key: dict[str, Role] = {}
    for key, title, perms in ROLES:
        role = db.execute(select(Role).where(Role.key == key)).scalar_one_or_none()
        if role is None:
            role = Role(key=key, title=title, is_system=True)
            db.add(role)
            db.flush()
        else:
            role.title = title
            role.is_system = True
        role_by_key[key] = role

        desired = (
            all_permission_ids
            if perms is None
            else [permission_by_key[item].id for item in perms if item in permission_by_key]
        )
        db.execute(delete(RolePermission).where(RolePermission.role_id == role.id))
        db.flush()
        for permission_id in desired:
            db.add(RolePermission(role_id=role.id, permission_id=permission_id))

    # دفتر مرکزی
    office = db.execute(select(Office).where(Office.code == "HQ")).scalar_one_or_none()
    if office is None:
        office = Office(code="HQ", name="دفتر مرکزی", address="تهران", phone="02100000000")
        db.add(office)
        db.flush()

    # مناطق، محله‌ها و امکانات (فاز ۲)
    region_count = 0
    neighborhood_count = 0
    for region_name, neighborhoods in REGIONS:
        region = db.execute(
            select(Region).where(Region.name == region_name, Region.city == "تهران")
        ).scalar_one_or_none()
        if region is None:
            region = Region(name=region_name, city="تهران")
            db.add(region)
            db.flush()
            region_count += 1
        for name in neighborhoods:
            exists = db.execute(
                select(Neighborhood).where(
                    Neighborhood.region_id == region.id, Neighborhood.name == name
                )
            ).scalar_one_or_none()
            if exists is None:
                db.add(Neighborhood(region_id=region.id, name=name))
                neighborhood_count += 1

    amenity_count = 0
    for key, title, group in AMENITIES:
        exists = db.execute(select(Amenity).where(Amenity.key == key)).scalar_one_or_none()
        if exists is None:
            db.add(Amenity(key=key, title=title, group=group))
            amenity_count += 1

    # مدیر کل
    admin_mobile = os.getenv("SEED_ADMIN_MOBILE", "09120000000")
    admin_password = os.getenv("SEED_ADMIN_PASSWORD", "Admin@12345")
    admin = db.execute(select(User).where(User.mobile == admin_mobile)).scalar_one_or_none()
    if admin is None:
        db.add(
            User(
                mobile=admin_mobile,
                full_name="مدیر کل سیستم",
                password_hash=hash_password(admin_password),
                role_id=role_by_key["SUPER_ADMIN"].id,
                office_id=office.id,
                mobile_verified_at=None,
            )
        )

    # مشاور نمونه
    agent_mobile = os.getenv("SEED_AGENT_MOBILE", "09120000001")
    agent_password = os.getenv("SEED_AGENT_PASSWORD", "Agent@12345")
    agent_user = db.execute(select(User).where(User.mobile == agent_mobile)).scalar_one_or_none()
    if agent_user is None:
        agent_user = User(
            mobile=agent_mobile,
            full_name="مشاور نمونه",
            password_hash=hash_password(agent_password),
            role_id=role_by_key["AGENT"].id,
            office_id=office.id,
            mobile_verified_at=None,
        )
        db.add(agent_user)
        db.flush()
        db.add(
            Agent(
                user_id=agent_user.id,
                office_id=office.id,
                employee_code="AG-001",
                commission_share_pct=50,
                is_available=True,
                show_on_site=True,
            )
        )

    db.commit()

    return {
        "permissions": len(permission_by_key),
        "roles": len(role_by_key),
        "offices": 1,
        "admin": 0 if admin is not None else 1,
        "regions": region_count,
        "neighborhoods": neighborhood_count,
        "amenities": amenity_count,
    }
