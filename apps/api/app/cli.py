"""ابزار خط فرمان بک‌اند.

  python apps/api/app/cli.py init    # ساخت جداول + seed
  python apps/api/app/cli.py seed    # فقط seed
  python apps/api/app/cli.py check   # بررسی اتصال دیتابیس
"""

from __future__ import annotations

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from sqlalchemy import create_engine, text  # noqa: E402
from sqlalchemy.engine import make_url  # noqa: E402

from app.config import DATABASE_URL, IS_DEV  # noqa: E402
from app.db import SessionLocal, create_all, engine  # noqa: E402
from app.migrations import run as run_migrations  # noqa: E402
from app.seed import seed as run_seed  # noqa: E402


def _masked_url() -> str:
    if "@" not in DATABASE_URL:
        return DATABASE_URL
    head, _, tail = DATABASE_URL.partition("@")
    scheme = head.split("://")[0]
    return f"{scheme}://***@{tail}"


def _ensure_database() -> None:
    """اگر دیتابیس هدف وجود نداشته باشد، آن را روی همان کلاستر می‌سازد (فقط در توسعه)."""
    url = make_url(DATABASE_URL)
    database = url.database or "estate"
    admin_engine = create_engine(url.set(database="postgres"), isolation_level="AUTOCOMMIT")
    with admin_engine.connect() as connection:
        exists = connection.execute(
            text("SELECT 1 FROM pg_database WHERE datname = :name"), {"name": database}
        ).scalar()
        if not exists:
            connection.execute(text(f'CREATE DATABASE "{database}"'))
            print(f"[db] database {database} created")
    admin_engine.dispose()


def main() -> int:
    command = sys.argv[1] if len(sys.argv) > 1 else "init"
    print(f"[db] {_masked_url()}")

    if command not in {"init", "seed", "check"}:
        print(__doc__)
        return 1

    if IS_DEV:
        _ensure_database()

    if command == "check":
        with engine.connect() as connection:
            print("[db] ping:", connection.execute(text("SELECT 1")).scalar_one())
        return 0

    if command == "init":
        create_all()
        added = run_migrations()
        print("[db] tables ready", f"(new lead columns: {', '.join(added)})" if added else "")

    with SessionLocal() as db:
        result = run_seed(db)
        print(
            "[seed] permissions={permissions} roles={roles} admin_created={admin} "
            "regions={regions} neighborhoods={neighborhoods} amenities={amenities}".format(**result)
        )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
