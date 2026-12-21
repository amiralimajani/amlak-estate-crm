"""مهاجرت‌های سبک برای دیتابیس توسعه.

چون Alembic هنوز اضافه نشده، ستون‌های جدیدی که با `create_all` روی جدول موجود
اضافه نمی‌شوند اینجا با ALTER TABLE به‌صورت idempotent اضافه می‌شوند.
"""

from __future__ import annotations

from sqlalchemy import text

from .db import engine

PROPERTY_COLUMNS: list[tuple[str, str]] = [
    ("virtual_tour_enabled", "BOOLEAN DEFAULT FALSE NOT NULL"),
    ("virtual_tour_url", "VARCHAR(500)"),
    ("source", "VARCHAR(20) DEFAULT 'agent' NOT NULL"),
    ("submitted_by_user_id", "VARCHAR(36)"),
    ("assigned_agent_id", "VARCHAR(36)"),
]

LEAD_COLUMNS: list[tuple[str, str]] = [
    ("contact_type", "VARCHAR(20)"),
    ("request_type", "VARCHAR(24)"),
    ("asset_type", "VARCHAR(20)"),
    ("region_number", "VARCHAR(10)"),
    ("neighborhood_text", "VARCHAR(80)"),
    ("area", "INTEGER"),
    ("budget_deposit", "BIGINT"),
    ("budget_rent", "BIGINT"),
    ("budget_buy", "BIGINT"),
    ("supplier", "VARCHAR(20)"),
    ("entry_type", "VARCHAR(20)"),
    ("property_code", "VARCHAR(24)"),
    ("property_id", "VARCHAR(36)"),
    ("quality", "VARCHAR(6)"),
    ("next_action", "VARCHAR(24)"),
    ("visit_scheduled_at", "TIMESTAMP WITH TIME ZONE"),
    ("last_result", "VARCHAR(255)"),
    ("loss_reason", "VARCHAR(24)"),
    ("loss_note", "VARCHAR(255)"),
]


def run() -> list[str]:
    """ستون‌های جدید را اضافه می‌کند و وضعیت‌های قدیمی را به مجموعه جدید نگاشت می‌کند."""
    added: list[str] = []
    with engine.begin() as connection:
        for name, sql_type in PROPERTY_COLUMNS:
            before = connection.execute(
                text(
                    "SELECT 1 FROM information_schema.columns "
                    "WHERE table_name = 'properties' AND column_name = :name"
                ),
                {"name": name},
            ).scalar()
            if before:
                continue
            connection.execute(text(f"ALTER TABLE properties ADD COLUMN {name} {sql_type}"))
            added.append(name)

        # Make office_id nullable for seller submissions
        connection.execute(text("ALTER TABLE properties ALTER COLUMN office_id DROP NOT NULL"))

        for name, sql_type in LEAD_COLUMNS:
            before = connection.execute(
                text(
                    "SELECT 1 FROM information_schema.columns "
                    "WHERE table_name = 'leads' AND column_name = :name"
                ),
                {"name": name},
            ).scalar()
            if before:
                continue
            connection.execute(text(f"ALTER TABLE leads ADD COLUMN {name} {sql_type}"))
            added.append(name)

        # نگاشت وضعیت‌های قدیمی به گردش جدید
        connection.execute(text("UPDATE leads SET status = 'contract' WHERE status IN ('reserved','won')"))
        connection.execute(text("UPDATE leads SET status = 'cancel' WHERE status = 'lost'"))
    return added
