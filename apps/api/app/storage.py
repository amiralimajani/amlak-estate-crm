"""ذخیره‌سازی رسانه روی دیسک محلی با اعتبارسنجی نوع و حجم فایل.

این لایه قابل تعویض است؛ در استقرار تولید می‌تواند به MinIO/S3 وصل شود
بدون تغییر در منطق دامنه (فقط امضای توابع همین ماژول).
"""

from __future__ import annotations

import re
import uuid
from pathlib import Path

from fastapi import UploadFile

from .config import BASE_DIR
from .errors import bad_request

UPLOAD_ROOT = BASE_DIR / "uploads"
MEDIA_URL_PREFIX = "/media"

MAX_IMAGE_BYTES = 15 * 1024 * 1024
MAX_VIDEO_BYTES = 200 * 1024 * 1024

ALLOWED_TYPES: dict[str, tuple[str, str]] = {
    # mime → (پسوند، دسته)
    "image/jpeg": (".jpg", "image"),
    "image/png": (".png", "image"),
    "image/webp": (".webp", "image"),
    "video/mp4": (".mp4", "video"),
}

_SAFE_ID = re.compile(r"^[a-zA-Z0-9_-]{8,40}$")


def ensure_root() -> None:
    UPLOAD_ROOT.mkdir(parents=True, exist_ok=True)


def public_url(storage_key: str) -> str:
    return f"{MEDIA_URL_PREFIX}/{storage_key}"


def media_path(storage_key: str) -> Path:
    """مسیر فایل با محافظت در برابر پیمایش مسیر (path traversal)."""
    parts = storage_key.split("/")
    if len(parts) != 2 or not _SAFE_ID.match(parts[0]) or not _SAFE_ID.match(parts[1].split(".")[0]):
        raise bad_request("MEDIA_KEY_INVALID", "مسیر فایل معتبر نیست.")
    path = (UPLOAD_ROOT / parts[0] / parts[1]).resolve()
    if UPLOAD_ROOT.resolve() not in path.parents:
        raise bad_request("MEDIA_KEY_INVALID", "مسیر فایل معتبر نیست.")
    return path


async def save_upload(property_id: str, upload: UploadFile) -> dict:
    mime = (upload.content_type or "").lower()
    if mime not in ALLOWED_TYPES:
        raise bad_request(
            "MEDIA_TYPE_NOT_ALLOWED",
            "فرمت فایل مجاز نیست. تصاویر JPG/PNG/WebP و ویدئوی MP4 پذیرفته می‌شود.",
        )

    extension, kind = ALLOWED_TYPES[mime]
    limit = MAX_VIDEO_BYTES if kind == "video" else MAX_IMAGE_BYTES
    folder = UPLOAD_ROOT / property_id
    folder.mkdir(parents=True, exist_ok=True)

    filename = f"{uuid.uuid4().hex}{extension}"
    target = folder / filename

    size = 0
    try:
        with target.open("wb") as handle:
            while True:
                chunk = await upload.read(1024 * 1024)
                if not chunk:
                    break
                size += len(chunk)
                if size > limit:
                    raise bad_request(
                        "MEDIA_TOO_LARGE",
                        f"حجم فایل بیش از حد مجاز است ({limit // (1024 * 1024)} مگابایت).",
                    )
                handle.write(chunk)
    except Exception:
        target.unlink(missing_ok=True)
        raise
    finally:
        await upload.close()

    if size == 0:
        target.unlink(missing_ok=True)
        raise bad_request("MEDIA_EMPTY", "فایل ارسالی خالی است.")

    storage_key = f"{property_id}/{filename}"
    return {
        "storageKey": storage_key,
        "url": public_url(storage_key),
        "mime": mime,
        "sizeBytes": size,
        "type": kind,
    }


def delete_stored(storage_key: str) -> None:
    try:
        media_path(storage_key).unlink(missing_ok=True)
    except Exception:  # noqa: BLE001 - حذف فایل نباید ثبت/ویرایش را متوقف کند
        pass
