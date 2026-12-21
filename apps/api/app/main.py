"""نقطه ورود API — FastAPI."""

from __future__ import annotations

import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from .config import API_PREFIX, IS_DEV, WEB_ORIGINS
from .errors import register_error_handlers
from .routers import (
    agents,
    applications,
    auth,
    blog,
    catalog,
    health,
    leads,
    offices,
    properties,
    public,
)
from .storage import MEDIA_URL_PREFIX, UPLOAD_ROOT, ensure_root

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(name)s %(message)s")

app = FastAPI(
    title="املاک شهر ملک — API",
    version="0.1.0",
    docs_url=f"{API_PREFIX}/docs" if IS_DEV else None,
    openapi_url=f"{API_PREFIX}/openapi.json" if IS_DEV else None,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=WEB_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["authorization", "content-type"],
)

register_error_handlers(app)

app.include_router(health.router, prefix=API_PREFIX)
app.include_router(auth.router, prefix=API_PREFIX)
app.include_router(offices.router, prefix=API_PREFIX)
app.include_router(agents.router, prefix=API_PREFIX)
app.include_router(catalog.router, prefix=API_PREFIX)
app.include_router(properties.router, prefix=API_PREFIX)
app.include_router(leads.router, prefix=API_PREFIX)
app.include_router(applications.router, prefix=API_PREFIX)
app.include_router(public.router, prefix=API_PREFIX)
app.include_router(blog.router, prefix=API_PREFIX)

# رسانه‌های ملک (تصویر/ویدئو) — در تولید با URL امضاشده S3/MinIO جایگزین می‌شود
ensure_root()
app.mount(MEDIA_URL_PREFIX, StaticFiles(directory=UPLOAD_ROOT), name="media")


@app.get(API_PREFIX)
def index() -> dict:
    return {"name": "estate-api", "version": "0.1.0", "docs": f"{API_PREFIX}/docs"}
