"""تنظیمات برنامه؛ مقادیر از apps/api/.env و متغیرهای محیطی خوانده می‌شوند."""

from __future__ import annotations

import os
from pathlib import Path
from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit

BASE_DIR = Path(__file__).resolve().parent.parent


def _load_env_file(path: Path) -> None:
    if not path.exists():
        return
    for raw_line in path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, _, value = line.partition("=")
        key = key.strip()
        value = value.strip().strip('"').strip("'")
        os.environ.setdefault(key, value)


_load_env_file(BASE_DIR / ".env")

API_PREFIX = "/api/v1"


def _normalize_database_url(url: str) -> str:
    """پذیرش URL استاندارد Postgres (مثل Render) و تبدیل به درایور pg8000."""
    if url.startswith("postgres://"):
        url = "postgresql+pg8000://" + url[len("postgres://"):]
    elif url.startswith("postgresql://"):
        url = "postgresql+pg8000://" + url[len("postgresql://"):]
    parts = urlsplit(url)
    if parts.query:
        query = [(k, v) for k, v in parse_qsl(parts.query) if k != "sslmode"]
        url = urlunsplit((parts.scheme, parts.netloc, parts.path, urlencode(query), parts.fragment))
    return url


DATABASE_URL = _normalize_database_url(
    os.getenv(
        "DATABASE_URL",
        "postgresql+pg8000://postgres:postgres@127.0.0.1:55432/estate",
    )
)

APP_ENV = os.getenv("APP_ENV", "development")
IS_DEV = APP_ENV != "production"

JWT_SECRET = os.getenv("JWT_ACCESS_SECRET", "dev-secret-change-me")
JWT_ALGORITHM = "HS256"
ACCESS_TTL_SECONDS = int(os.getenv("JWT_ACCESS_TTL", "900"))
REFRESH_TTL_DAYS = int(os.getenv("JWT_REFRESH_TTL_DAYS", "30"))

WEB_ORIGINS = [
    origin.strip()
    for origin in os.getenv("WEB_ORIGIN", "http://127.0.0.1:3000").split(",")
    if origin.strip()
]

SMS_DRIVER = os.getenv("SMS_DRIVER", "dev")

OTP_TTL_SECONDS = 120
OTP_MAX_ATTEMPTS = 5
OTP_WINDOW_MINUTES = 15
OTP_MAX_PER_WINDOW = 5

LOGIN_MAX_FAILURES = 5
LOGIN_LOCK_MINUTES = 15

INVITE_TTL_HOURS = 48
