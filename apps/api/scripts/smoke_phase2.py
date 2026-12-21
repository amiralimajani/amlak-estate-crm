"""تست دودی فاز ۲ — فایل ملک، گردش وضعیت، رسانه و دامنه دسترسی.

  .venv/Scripts/python.exe apps/api/scripts/smoke_phase2.py
"""

from __future__ import annotations

import json
import os
import random
import sys
import urllib.error
import urllib.request
import uuid

BASE = os.getenv("API_BASE", "http://127.0.0.1:3001/api/v1")
ADMIN_MOBILE = os.getenv("SEED_ADMIN_MOBILE", "09120000000")
ADMIN_PASSWORD = os.getenv("SEED_ADMIN_PASSWORD", "Admin@12345")

PASSED = 0
FAILED = 0


def call(method: str, path: str, body: dict | None = None, token: str | None = None):
    data = json.dumps(body).encode() if body is not None else None
    request = urllib.request.Request(BASE + path, data=data, method=method)
    request.add_header("content-type", "application/json")
    if token:
        request.add_header("authorization", f"Bearer {token}")
    try:
        with urllib.request.urlopen(request, timeout=20) as response:
            raw = response.read().decode()
            return response.status, json.loads(raw) if raw else None
    except urllib.error.HTTPError as error:
        raw = error.read().decode()
        try:
            payload = json.loads(raw) if raw else None
        except json.JSONDecodeError:
            payload = raw
        return error.code, payload


def upload(path: str, token: str, filename: str, content: bytes, content_type: str, fields: dict | None = None):
    boundary = f"----estate{uuid.uuid4().hex}"
    parts: list[bytes] = []
    for name, value in (fields or {}).items():
        parts.append(
            f'--{boundary}\r\nContent-Disposition: form-data; name="{name}"\r\n\r\n{value}\r\n'.encode()
        )
    parts.append(
        (
            f'--{boundary}\r\nContent-Disposition: form-data; name="file"; filename="{filename}"\r\n'
            f"Content-Type: {content_type}\r\n\r\n"
        ).encode()
        + content
        + b"\r\n"
    )
    parts.append(f"--{boundary}--\r\n".encode())
    data = b"".join(parts)

    request = urllib.request.Request(BASE + path, data=data, method="POST")
    request.add_header("content-type", f"multipart/form-data; boundary={boundary}")
    request.add_header("authorization", f"Bearer {token}")
    try:
        with urllib.request.urlopen(request, timeout=30) as response:
            return response.status, json.loads(response.read().decode() or "null")
    except urllib.error.HTTPError as error:
        raw = error.read().decode()
        try:
            return error.code, json.loads(raw) if raw else None
        except json.JSONDecodeError:
            return error.code, raw


def fetch_binary(url: str):
    try:
        with urllib.request.urlopen(url, timeout=20) as response:
            return response.status, response.headers.get("content-type"), response.read()
    except urllib.error.HTTPError as error:
        return error.code, None, b""


def check(name: str, condition: bool, detail: str = "") -> None:
    global PASSED, FAILED
    if condition:
        PASSED += 1
        print(f"  [PASS] {name}")
    else:
        FAILED += 1
        print(f"  [FAIL] {name} {detail}")


# یک PNG 1×1 معتبر
PNG_BYTES = bytes.fromhex(
    "89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c489"
    "0000000a49444154789c6360000002000154a24f5f0000000049454e44ae426082"
)


def main() -> int:
    suffix = random.randint(1000, 9999)

    status, login = call("POST", "/auth/login", {"mobile": ADMIN_MOBILE, "password": ADMIN_PASSWORD})
    if status != 200:
        print("ورود مدیر کل ناموفق:", login)
        return 1
    admin = login["accessToken"]

    print("۱) کاتالوگ: منطقه، محله، امکانات")
    status, regions = call("GET", "/regions", token=admin)
    check("regions seeded", status == 200 and len(regions) >= 3, str(status))

    status, region = call("POST", "/regions", {"name": f"منطقه تست {suffix}", "city": "تهران"}, token=admin)
    check("region created", status == 201, str(region))
    status, duplicate = call(
        "POST", "/regions", {"name": f"منطقه تست {suffix}", "city": "تهران"}, token=admin
    )
    check("duplicate region rejected", status == 409, str(duplicate))

    status, hood = call(
        "POST", "/neighborhoods", {"regionId": region["id"], "name": f"محله {suffix}"}, token=admin
    )
    check("neighborhood created", status == 201, str(hood))

    status, amenity = call(
        "POST",
        "/amenities",
        {"key": f"test_{suffix}", "title": f"امکانات تست {suffix}", "group": "extra"},
        token=admin,
    )
    check("amenity created", status == 201, str(amenity))

    print("۲) ثبت فایل ملک")
    payload = {
        "title": f"آپارتمان تست {suffix}",
        "dealType": "sale",
        "propertyType": "residential",
        "regionId": region["id"],
        "neighborhoodId": hood["id"],
        "area": 120,
        "bedrooms": 2,
        "bathrooms": 1,
        "floor": 3,
        "totalFloors": 6,
        "buildYear": 1400,
        "hasParking": True,
        "hasElevator": True,
        "priceTotal": 12_000_000_000,
        "ownerName": "مالک تست",
        "ownerPhone": "09121234567",
        "amenityIds": [amenity["id"]],
        "description": "توضیحات تست",
    }
    status, prop = call("POST", "/properties", payload, token=admin)
    check("property created", status == 201, str(prop))
    if status != 201:
        return 1
    prop_id = prop["id"]
    check("code generated", str(prop["code"]).startswith("F-"), str(prop.get("code")))
    check("status=draft", prop["status"] == "draft", str(prop["status"]))
    check("price per meter computed", prop["pricePerMeter"] == 100_000_000, str(prop.get("pricePerMeter")))
    check("amenity linked", len(prop["amenities"]) == 1, str(prop.get("amenities")))
    check("owner returned", prop["owner"]["name"] == "مالک تست", str(prop.get("owner")))

    print("۳) گردش وضعیت و صف تأیید")
    status, submitted = call("POST", f"/properties/{prop_id}/submit", token=admin)
    check("submit -> pending_review", status == 200 and submitted["status"] == "pending_review", str(submitted))
    status, invalid = call("POST", f"/properties/{prop_id}/status", {"status": "sold"}, token=admin)
    check("invalid transition rejected", status == 400, str(invalid))

    print("۴) مشاور: دامنه و مجوز")
    agent_mobile = f"0998{random.randint(1000000, 9999999)}"
    status, created_agent = call(
        "POST",
        "/agents",
        {"fullName": "مشاور فایل تست", "mobile": agent_mobile, "officeId": None},
        token=admin,
    )
    # دفتر لازم است؛ اولین دفتر را می‌گیریم
    if status != 201:
        _, offices = call("GET", "/offices", token=admin)
        status, created_agent = call(
            "POST",
            "/agents",
            {"fullName": "مشاور فایل تست", "mobile": agent_mobile, "officeId": offices[0]["id"]},
            token=admin,
        )
    check("agent created for scope test", status == 201, str(created_agent))
    invite = created_agent.get("invite", {}).get("token")
    call("POST", "/auth/invite/accept", {"token": invite, "password": "Agent@12345"})
    status, agent_login = call(
        "POST", "/auth/login", {"mobile": agent_mobile, "password": "Agent@12345"}
    )
    check("agent login", status == 200, str(agent_login))
    agent = agent_login["accessToken"]

    status, hidden = call("GET", f"/properties/{prop_id}", token=agent)
    check("agent cannot see other office property (404)", status == 404, str(hidden))
    status, hidden_list = call("GET", "/properties", token=agent)
    check("agent list scoped empty", status == 200 and hidden_list["total"] == 0, str(hidden_list))
    status, own = call("POST", "/properties", payload, token=agent)
    check("agent can create own property", status == 201, str(own))
    own_id = own["id"] if status == 201 else None
    status, forbidden = call("POST", f"/properties/{prop_id}/approve", token=agent)
    check("agent cannot approve other file (403)", status == 403, str(forbidden))
    status, own_submit = call("POST", f"/properties/{own_id}/submit", token=agent)
    check(
        "agent can submit own property",
        status == 200 and own_submit.get("status") == "pending_review",
        str(own_submit),
    )
    status, own_publish = call("POST", f"/properties/{own_id}/approve", token=agent)
    check("agent cannot approve own property (403)", status == 403, str(own_publish))
    status, own_status = call("POST", f"/properties/{own_id}/status", {"status": "published"}, token=agent)
    check("agent cannot publish own property (403)", status == 403, str(own_status))

    print("۵) تأیید و انتشار توسط مدیر")
    status, approved = call("POST", f"/properties/{prop_id}/approve", token=admin)
    check("approved", status == 200 and approved["status"] == "approved", str(approved))
    status, published = call("POST", f"/properties/{prop_id}/publish", token=admin)
    check("approved -> published", status == 200 and published["status"] == "published", str(published))
    status, detail = call("GET", f"/properties/{prop_id}", token=admin)
    check("history recorded", status == 200 and len(detail["history"]) >= 3, str(detail.get("history")))
    check("history has published", any(row["to"] == "published" for row in detail["history"]))

    print("۶) جست‌وجو و فیلتر")
    status, filtered = call(
        "GET", f"/properties?status=published&dealType=sale&q={suffix}", token=admin
    )
    check("filter works", status == 200 and filtered["total"] >= 1, str(filtered))

    print("۷) رسانه")
    status, media = upload(
        f"/properties/{prop_id}/media", admin, "photo.png", PNG_BYTES, "image/png", {"is_cover": "true"}
    )
    check("media uploaded", status == 201, str(media))
    status, bad = upload(
        f"/properties/{prop_id}/media", admin, "bad.exe", b"MZ binary", "application/octet-stream"
    )
    check("unsupported media rejected", status == 400, str(bad))
    if isinstance(media, dict):
        status, content_type, body = fetch_binary(f"http://127.0.0.1:3001{media['url']}")
        check("media served", status == 200 and content_type == "image/png" and body == PNG_BYTES, str(status))
        status, updated = call(
            "PATCH", f"/properties/{prop_id}", {"title": "عنوان ویرایش‌شده"}, token=admin
        )
        check("property updated", status == 200 and updated["title"] == "عنوان ویرایش‌شده", str(updated))
        status, removed = call("DELETE", f"/properties/{prop_id}/media/{media['id']}", token=admin)
        check("media deleted", status == 200, str(removed))

    print(f"\nنتیجه: {PASSED} موفق، {FAILED} ناموفق")
    return 0 if FAILED == 0 else 1


if __name__ == "__main__":
    sys.exit(main())
