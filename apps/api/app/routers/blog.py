"""وبلاگ: مقالات عمومی + CRUD مدیریت."""

from __future__ import annotations

import re
import uuid
from datetime import datetime

from fastapi import APIRouter, Depends, Query
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from ..db import get_db
from ..deps import require_perms as require_permission
from ..errors import bad_request, not_found
from ..models import Article, User
from ..services import utcnow

router = APIRouter(prefix="/blog", tags=["blog"])


def _slugify(title: str) -> str:
    slug = re.sub(r"[^\w\s-]", "", title.lower())
    slug = re.sub(r"[\s_]+", "-", slug).strip("-")
    return slug or uuid.uuid4().hex[:8]


def _article_payload(article: Article, author_name: str | None = None) -> dict:
    return {
        "id": article.id,
        "title": article.title,
        "slug": article.slug,
        "summary": article.summary,
        "body": article.body,
        "coverImage": article.cover_image,
        "author": author_name,
        "category": article.category,
        "tags": [t.strip() for t in (article.tags or "").split(",") if t.strip()],
        "isPublished": article.is_published,
        "publishedAt": article.published_at.isoformat() if article.published_at else None,
        "viewsCount": article.views_count,
        "createdAt": article.created_at.isoformat() if article.created_at else None,
        "updatedAt": article.updated_at.isoformat() if article.updated_at else None,
    }


# ── عمومی ──────────────────────────────────────────────────────


@router.get("/articles")
def public_list_articles(
    category: str | None = Query(default=None),
    q: str | None = None,
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=12, alias="pageSize", ge=1, le=50),
    db: Session = Depends(get_db),
) -> dict:
    stmt = select(Article).where(
        Article.deleted_at.is_(None), Article.is_published.is_(True)
    )
    if category:
        stmt = stmt.where(Article.category == category)
    if q:
        pattern = f"%{q.strip()}%"
        stmt = stmt.where(or_(Article.title.ilike(pattern), Article.summary.ilike(pattern)))

    total = db.execute(select(func.count()).select_from(stmt.subquery())).scalar_one()
    rows = db.execute(
        stmt.order_by(Article.published_at.desc().nullslast(), Article.created_at.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
    ).scalars().all()

    items = []
    for row in rows:
        author = db.get(User, row.author_id) if row.author_id else None
        items.append(_article_payload(row, author.full_name if author else None))

    return {"items": items, "total": int(total), "page": page, "pageSize": page_size}


@router.get("/articles/{slug}")
def public_get_article(slug: str, db: Session = Depends(get_db)) -> dict:
    article = db.execute(
        select(Article).where(
            Article.deleted_at.is_(None),
            Article.is_published.is_(True),
            Article.slug == slug,
        )
    ).scalar_one_or_none()
    if article is None:
        raise not_found("ARTICLE_NOT_FOUND", "مقاله یافت نشد.")
    article.views_count = (article.views_count or 0) + 1
    db.commit()
    author = db.get(User, article.author_id) if article.author_id else None
    return _article_payload(article, author.full_name if author else None)


@router.get("/categories")
def public_categories(db: Session = Depends(get_db)) -> list[str]:
    rows = db.execute(
        select(Article.category)
        .where(Article.deleted_at.is_(None), Article.is_published.is_(True), Article.category.isnot(None))
        .distinct()
    ).scalars().all()
    return [r for r in rows if r]


# ── مدیریت ─────────────────────────────────────────────────────


@router.get("/admin/articles", dependencies=[Depends(require_permission("blog.manage"))])
def admin_list_articles(
    db: Session = Depends(get_db),
) -> list[dict]:
    rows = db.execute(
        select(Article).where(Article.deleted_at.is_(None)).order_by(Article.created_at.desc())
    ).scalars().all()
    items = []
    for row in rows:
        author = db.get(User, row.author_id) if row.author_id else None
        items.append(_article_payload(row, author.full_name if author else None))
    return items


@router.post("/admin/articles", status_code=201, dependencies=[Depends(require_permission("blog.manage"))])
def admin_create_article(
    payload: dict,
    user=Depends(require_permission("blog.manage")),
    db: Session = Depends(get_db),
) -> dict:
    title = (payload.get("title") or "").strip()
    if not title:
        raise bad_request("TITLE_REQUIRED", "عنوان الزامی است.")
    body = (payload.get("body") or "").strip()
    if not body:
        raise bad_request("BODY_REQUIRED", "متن مقاله الزامی است.")

    slug = (payload.get("slug") or "").strip() or _slugify(title)
    # ensure unique slug
    existing = db.execute(select(Article).where(Article.slug == slug)).scalar_one_or_none()
    if existing:
        slug = f"{slug}-{uuid.uuid4().hex[:6]}"

    article = Article(
        title=title,
        slug=slug,
        summary=(payload.get("summary") or "").strip() or None,
        body=body,
        cover_image=(payload.get("coverImage") or "").strip() or None,
        author_id=user.id,
        category=(payload.get("category") or "").strip() or None,
        tags=(payload.get("tags") or "").strip() or None,
        is_published=bool(payload.get("isPublished", False)),
    )
    if article.is_published:
        article.published_at = utcnow()
    db.add(article)
    db.commit()
    db.refresh(article)
    return _article_payload(article, user.full_name)


@router.patch("/admin/articles/{article_id}", dependencies=[Depends(require_permission("blog.manage"))])
def admin_update_article(
    article_id: str,
    payload: dict,
    user=Depends(require_permission("blog.manage")),
    db: Session = Depends(get_db),
) -> dict:
    article = db.get(Article, article_id)
    if article is None or article.deleted_at is not None:
        raise not_found("ARTICLE_NOT_FOUND", "مقاله یافت نشد.")

    if "title" in payload:
        article.title = (payload["title"] or "").strip()
    if "slug" in payload and payload["slug"]:
        article.slug = payload["slug"].strip()
    if "summary" in payload:
        article.summary = (payload["summary"] or "").strip() or None
    if "body" in payload:
        article.body = (payload["body"] or "").strip()
    if "coverImage" in payload:
        article.cover_image = (payload["coverImage"] or "").strip() or None
    if "category" in payload:
        article.category = (payload["category"] or "").strip() or None
    if "tags" in payload:
        article.tags = (payload["tags"] or "").strip() or None
    if "isPublished" in payload:
        new_val = bool(payload["isPublished"])
        if new_val and not article.is_published:
            article.published_at = utcnow()
        article.is_published = new_val

    db.commit()
    db.refresh(article)
    author = db.get(User, article.author_id) if article.author_id else None
    return _article_payload(article, author.full_name if author else None)


@router.delete("/admin/articles/{article_id}", status_code=204, dependencies=[Depends(require_permission("blog.manage"))])
def admin_delete_article(article_id: str, db: Session = Depends(get_db)) -> None:
    article = db.get(Article, article_id)
    if article is None or article.deleted_at is not None:
        raise not_found("ARTICLE_NOT_FOUND", "مقاله یافت نشد.")
    article.deleted_at = utcnow()
    db.commit()
