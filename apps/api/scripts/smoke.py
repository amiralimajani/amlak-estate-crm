"""تست دودی فاز ۱ — سناریوی واقعی روی API در حال اجرا.

  .venv/Scripts/python.exe apps/api/scripts/smoke.py

پوشش: ورود مدیر کل، ساخت دفتر، ثبت مشاور + دعوت، ورود مشاور،
رد دسترسی افقی (۴۰۳)، انتقال مشاور، غیرفعال/فعال‌سازی، چرخش و ابطال نشست.
"""

from __future__ import annotations

import json
import os
import random
import sys
import urllib.error
import urllib.request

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
        with urllib.request.urlopen(request, timeout=15) as response:
            raw = response.read().decode()
            return response.status, json.loads(raw) if raw else None
    except urllib.error.HTTPError as error:
        raw = error.read().decode()
        try:
            payload = json.loads(raw) if raw else None
        except json.JSONDecodeError:
            payload = raw
        return error.code, payload


def check(name: str, condition: bool, detail: str = "") -> None:
    global PASSED, FAILED
    if condition:
        PASSED += 1
        print(f"  [PASS] {name}")
    else:
        FAILED += 1
        print(f"  [FAIL] {name} {detail}")


def main() -> int:
    suffix = f"{random.randint(100, 999)}"
    agent_mobile = f"0999{random.randint(1000000, 9999999)}"
    agent_password = "Agent@12345"

    print("۱) سلامت سرویس و دیتابیس")
    status, health = call("GET", "/health")
    check("health=200", status == 200, str(health))
    check("database up", isinstance(health, dict) and health.get("database") == "up", str(health))

    print("۲) ورود مدیر کل")
    status, login = call("POST", "/auth/login", {"mobile": ADMIN_MOBILE, "password": ADMIN_PASSWORD})
    check("login=200", status == 200, str(login))
    if status != 200:
        print("\nورود ناموفق — آیا db:init اجرا شده و API بالاست؟")
        return 1
    admin_token = login["accessToken"]
    admin_refresh = login["refreshToken"]
    check("role=SUPER_ADMIN", login["user"]["role"] == "SUPER_ADMIN", str(login["user"]["role"]))

    status, me = call("GET", "/auth/me", token=admin_token)
    check("me has permissions", status == 200 and len(me.get("permissions", [])) > 10, str(status))
    check("NO plaintext password in profile", "password" not in json.dumps(me).lower())

    print("۳) ساخت دو دفتر")
    status, office_a = call(
        "POST", "/offices", {"code": f"T{suffix}A", "name": "شعبه تست الف"}, token=admin_token
    )
    check("office A created", status == 201, str(office_a))
    status, office_b = call(
        "POST", "/offices", {"code": f"T{suffix}B", "name": "شعبه تست ب"}, token=admin_token
    )
    check("office B created", status == 201, str(office_b))
    status, duplicate = call(
        "POST", "/offices", {"code": f"T{suffix}A", "name": "تکراری"}, token=admin_token
    )
    check("duplicate office code rejected", status == 409, str(duplicate))

    print("۴) ثبت مشاور و ساخت خودکار حساب + دعوت")
    status, created = call(
        "POST",
        "/agents",
        {
            "fullName": "مشاور تست",
            "mobile": agent_mobile,
            "officeId": office_a["id"],
            "commissionSharePct": 35,
        },
        token=admin_token,
    )
    check("agent created", status == 201, str(created))
    if status != 201:
        return 1
    agent_id = created["id"]
    invite_token = created.get("invite", {}).get("token")
    check("employee code generated", str(created.get("employeeCode", "")).startswith("AG-"), str(created))
    check("dev invite token returned", bool(invite_token))

    status, duplicate_agent = call(
        "POST",
        "/agents",
        {"fullName": "تکراری", "mobile": agent_mobile, "officeId": office_a["id"]},
        token=admin_token,
    )
    check("duplicate mobile rejected", status == 409, str(duplicate_agent))

    print("۵) تعیین رمز با لینک دعوت و ورود مشاور")
    status, accepted = call(
        "POST", "/auth/invite/accept", {"token": invite_token, "password": agent_password}
    )
    check("invite accepted", status == 200, str(accepted))
    status, agent_login = call(
        "POST", "/auth/login", {"mobile": agent_mobile, "password": agent_password}
    )
    check("agent login=200", status == 200, str(agent_login))
    if status != 200:
        return 1
    agent_token = agent_login["accessToken"]
    agent_refresh = agent_login["refreshToken"]
    check("agent profile linked", agent_login["user"]["agent"] is not None, str(agent_login["user"]))

    print("۶) کنترل دسترسی سمت سرور (نه فقط UI)")
    status, forbidden_agents = call("GET", "/agents", token=agent_token)
    check("agent cannot list agents (403)", status == 403, str(forbidden_agents))
    status, forbidden_offices = call("GET", "/offices", token=agent_token)
    check("agent cannot list offices (403)", status == 403, str(forbidden_offices))
    status, forbidden_create = call(
        "POST", "/agents", {"fullName": "x", "mobile": "09121111111", "officeId": office_a["id"]},
        token=agent_token,
    )
    check("agent cannot create agent (403)", status == 403, str(forbidden_create))
    status, no_token = call("GET", "/agents")
    check("anonymous request rejected (401)", status == 401, str(no_token))

    print("۷) انتقال مشاور بین دفاتر")
    status, transferred = call(
        "POST", f"/agents/{agent_id}/transfer", {"officeId": office_b["id"]}, token=admin_token
    )
    check("transfer ok", status == 200, str(transferred))
    status, agent_me = call("GET", "/auth/me", token=agent_token)
    check("agent office updated", status == 200 and agent_me["office"]["id"] == office_b["id"], str(agent_me))

    print("۸) غیرفعال‌سازی و فعال‌سازی حساب")
    status, _ = call("POST", f"/agents/{agent_id}/deactivate", token=admin_token)
    check("deactivate ok", status == 200)
    status, blocked = call("POST", "/auth/login", {"mobile": agent_mobile, "password": agent_password})
    check("inactive agent blocked (403)", status == 403, str(blocked))
    status, _ = call("POST", f"/agents/{agent_id}/activate", token=admin_token)
    check("activate ok", status == 200)
    status, relogin = call("POST", "/auth/login", {"mobile": agent_mobile, "password": agent_password})
    check("agent can login again", status == 200, str(relogin))

    print("۹) چرخش و ابطال نشست")
    status, rotated = call("POST", "/auth/refresh", {"refreshToken": agent_refresh})
    check("refresh ok", status == 200, str(rotated))
    status, reused = call("POST", "/auth/refresh", {"refreshToken": agent_refresh})
    check("old refresh token rejected (401)", status == 401, str(reused))
    new_refresh = rotated["refreshToken"]
    status, logged_out = call("POST", "/auth/logout", {"refreshToken": new_refresh}, token=agent_token)
    check("logout ok", status == 200, str(logged_out))
    status, after_logout = call("POST", "/auth/refresh", {"refreshToken": new_refresh})
    check("revoked session rejected (401)", status == 401, str(after_logout))

    status, admin_logout = call("POST", "/auth/logout", {"refreshToken": admin_refresh}, token=admin_token)
    check("admin logout ok", status == 200, str(admin_logout))

    print(f"\nنتیجه: {PASSED} موفق، {FAILED} ناموفق")
    return 0 if FAILED == 0 else 1


if __name__ == "__main__":
    sys.exit(main())
