"""تست پذیرش فاز ۳ — لیدها، پیگیری، ثبت‌نام مشتری و درخواست مشاور شدن.

اجرا:  .venv/Scripts/python.exe apps/api/scripts/smoke_phase3.py
"""

from __future__ import annotations

import json
import random
import urllib.error
import urllib.request

BASE = "http://127.0.0.1:3001/api/v1"
ADMIN = ("09120000000", "Admin@12345")

passed = 0
failed = 0


def call(method: str, path: str, body=None, token: str | None = None):
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(f"{BASE}{path}", data=data, method=method)
    req.add_header("content-type", "application/json")
    if token:
        req.add_header("authorization", f"Bearer {token}")
    try:
        with urllib.request.urlopen(req, timeout=30) as res:
            raw = res.read().decode()
            return res.status, (json.loads(raw) if raw else None)
    except urllib.error.HTTPError as exc:
        raw = exc.read().decode()
        return exc.code, (json.loads(raw) if raw else None)


def check(label: str, condition: bool, detail: str = "") -> None:
    global passed, failed
    if condition:
        passed += 1
        print(f"  [PASS] {label}")
    else:
        failed += 1
        print(f"  [FAIL] {label} {detail}")


def rand_mobile() -> str:
    return f"09{random.randint(100000000, 999999999)}"


def login(mobile: str, password: str) -> str | None:
    status, body = call("POST", "/auth/login", {"mobile": mobile, "password": password})
    return body.get("accessToken") if status == 200 and body else None


print("== ثبت‌نام مشتری ==")
customer_mobile = rand_mobile()
status, body = call(
    "POST",
    "/public/register",
    {"fullName": "مشتری آزمایشی", "mobile": customer_mobile, "password": "Customer@12345"},
)
check("ثبت‌نام مشتری", status == 201 and body and body["user"]["role"] == "CUSTOMER", str(status))
customer_token = body.get("accessToken") if body else None

status, _ = call(
    "POST",
    "/public/register",
    {"fullName": "تکراری", "mobile": customer_mobile, "password": "Customer@12345"},
)
check("ثبت‌نام تکراری رد می‌شود", status == 409, str(status))

status, _ = call(
    "POST", "/public/register", {"fullName": "کوتاه", "mobile": rand_mobile(), "password": "123"}
)
check("رمز کوتاه رد می‌شود", status == 422, str(status))

customer_login = login(customer_mobile, "Customer@12345")
check("ورود مشتری با رمز", bool(customer_login))
status, me = call("GET", "/auth/me", token=customer_login)
check("پروفایل مشتری", status == 200 and me["role"] == "CUSTOMER", str(status))

status, offices = call("GET", "/public/offices")
check("فهرست عمومی دفاتر", status == 200 and len(offices) >= 1, str(status))
office_id = offices[0]["id"]

print("== درخواست مشاور شدن ==")
applicant_mobile = rand_mobile()
status, app1 = call(
    "POST",
    "/public/agent-applications",
    {
        "fullName": "متقاضی مشاور",
        "mobile": applicant_mobile,
        "city": "تهران",
        "officeId": office_id,
        "experienceYears": 4,
        "experience": "چهار سال مشاوره املاک",
    },
)
check("ثبت درخواست مشاور", status == 201 and app1["status"] == "pending", str(status))

status, _ = call(
    "POST",
    "/public/agent-applications",
    {"fullName": "متقاضی مشاور", "mobile": applicant_mobile},
)
check("درخواست تکراری رد می‌شود", status == 409, str(status))

status, _ = call(
    "POST", "/public/agent-applications", {"fullName": "مدیر", "mobile": ADMIN[0]}
)
check("درخواست با شماره کاربر موجود رد می‌شود", status == 409, str(status))

status, _ = call("GET", "/agent-applications")
check("فهرست درخواست‌ها بدون ورود ۴۰۱", status == 401, str(status))

admin_token = login(*ADMIN)
check("ورود مدیر کل", bool(admin_token))

status, listing = call("GET", "/agent-applications?status=pending", token=admin_token)
check(
    "مدیر درخواست‌های در انتظار را می‌بیند",
    status == 200 and any(item["id"] == app1["id"] for item in listing["items"]),
    str(status),
)
check("شمارنده درخواست‌ها", listing["counts"]["pending"] >= 1, str(listing["counts"]))

status, _ = call("GET", "/agent-applications", token=customer_token)
check("مشتری به صف درخواست‌ها دسترسی ندارد", status == 403, str(status))

status, _ = call(
    "POST",
    f"/agent-applications/{app1['id']}/approve",
    {"officeId": office_id},
    token=admin_token,
)
check("تأیید بدون رمز رد می‌شود", status == 422, str(status))

status, approved = call(
    "POST",
    f"/agent-applications/{app1['id']}/approve",
    {"officeId": office_id, "password": "Agent@12345", "commissionSharePct": 45},
    token=admin_token,
)
check(
    "تأیید درخواست و ساخت مشاور",
    status == 200 and approved.get("employeeCode", "").startswith("AG-"),
    str(status),
)

agent_token = login(applicant_mobile, "Agent@12345")
check("ورود مشاور تأییدشده با رمز", bool(agent_token))
status, agent_me = call("GET", "/auth/me", token=agent_token)
check(
    "پروفایل مشاور شامل کد و دفتر",
    status == 200
    and agent_me["role"] == "AGENT"
    and agent_me["agent"]["id"] == approved["agentId"]
    and agent_me["office"]["id"] == office_id,
    str(status),
)

status, _ = call(
    "POST",
    f"/agent-applications/{app1['id']}/approve",
    {"officeId": office_id, "password": "Agent@12345"},
    token=admin_token,
)
check("تأیید دوباره رد می‌شود", status == 400, str(status))

second_mobile = rand_mobile()
status, app2 = call(
    "POST", "/public/agent-applications", {"fullName": "متقاضی دوم", "mobile": second_mobile}
)
status, rejected = call(
    "POST",
    f"/agent-applications/{app2['id']}/reject",
    {"reviewNote": "سابقه کافی ندارد"},
    token=admin_token,
)
check("رد درخواست", status == 200 and rejected["ok"], str(status))
check("حساب مشاور برای درخواست ردشده ساخته نمی‌شود", login(second_mobile, "Agent@12345") is None)

print("== لیدها ==")
lead_mobile = rand_mobile()
status, lead = call(
    "POST",
    "/leads",
    {
        "fullName": "خریدار تست",
        "mobile": lead_mobile,
        "source": "instagram",
        "dealType": "sale",
        "propertyType": "apartment",
        "budgetMin": 5_000_000_000,
        "budgetMax": 8_000_000_000,
        "areaMin": 80,
        "areaMax": 120,
        "bedrooms": 2,
        "notes": "فوری",
    },
    token=admin_token,
)
check("ثبت لید", status == 201 and lead["code"].startswith("L-"), str(status))
check("لید بدون مشاور", lead["agent"] is None, str(lead.get("agent")))

status, _ = call(
    "POST", "/leads", {"fullName": "موبایل نامعتبر", "mobile": "12345"}, token=admin_token
)
check("موبایل نامعتبر رد می‌شود", status == 400, str(status))
check("لید نامعتبر ساخته نشد", status != 201, str(status))

status, listing = call("GET", "/leads?pageSize=50", token=admin_token)
check("فهرست لیدها", status == 200 and listing["total"] >= 1, str(status))
check("شمارنده وضعیت‌ها", listing["statusCounts"].get("new", 0) >= 1, str(listing["statusCounts"]))

status, listing = call("GET", "/leads?q=" + lead_mobile, token=admin_token)
check("جست‌وجوی لید با موبایل", status == 200 and listing["total"] == 1, str(status))

status, dupe = call("GET", f"/leads/check?mobile={lead_mobile}", token=admin_token)
check("تشخیص لید تکراری", status == 200 and dupe["exists"], str(status))

status, _ = call("GET", f"/leads/{lead['id']}", token=agent_token)
check("مشاور به لید تخصیص‌نیافته دسترسی ندارد", status == 404, str(status))

status, assigned = call(
    "POST", f"/leads/{lead['id']}/assign", {"agentId": approved["agentId"]}, token=admin_token
)
check("تخصیص لید به مشاور", status == 200 and assigned["agent"]["id"] == approved["agentId"], str(status))

status, agent_list = call("GET", "/leads", token=agent_token)
check("مشاور فقط لیدهای خودش را می‌بیند", status == 200 and agent_list["total"] == 1, str(status))

status, own_lead = call("GET", f"/leads/{lead['id']}", token=agent_token)
check("جزئیات لید با تاریخچه", status == 200 and len(own_lead["activities"]) >= 1, str(status))

status, _ = call(
    "POST", f"/leads/{lead['id']}/assign", {"agentId": None}, token=agent_token
)
check("مشاور اجازه تخصیص ندارد", status == 403, str(status))

status, agent_lead = call(
    "POST",
    "/leads",
    {"fullName": "لید مشاور", "mobile": rand_mobile(), "source": "walk_in"},
    token=agent_token,
)
check(
    "مشاور لید جدید را خودش مالک می‌شود",
    status == 201 and agent_lead["agent"]["id"] == approved["agentId"],
    str(status),
)

status, _ = call("POST", f"/leads/{lead['id']}/status", {"status": "won"}, token=agent_token)
check("پرش در گردش وضعیت رد می‌شود", status == 400, str(status))

status, step1 = call(
    "POST", f"/leads/{lead['id']}/status", {"status": "contacted"}, token=agent_token
)
check("تغییر وضعیت new → contacted", status == 200 and step1["status"] == "contacted", str(status))
status, step2 = call(
    "POST", f"/leads/{lead['id']}/status", {"status": "visit", "note": "بازدید پنج‌شنبه"}
)
check("تغییر وضعیت بدون توکن رد می‌شود", status == 401, str(status))
status, step2 = call(
    "POST",
    f"/leads/{lead['id']}/status",
    {"status": "visit", "note": "بازدید پنج‌شنبه"},
    token=agent_token,
)
check("تغییر وضعیت contacted → visit", status == 200 and step2["status"] == "visit", str(status))
check("وضعیت‌های مجاز برگشتی", "negotiation" in step2["allowedStatuses"], str(step2["allowedStatuses"]))

status, with_activity = call(
    "POST",
    f"/leads/{lead['id']}/activities",
    {"type": "call", "note": "تماس پیگیری انجام شد", "nextFollowUpAt": "2026-12-10T09:00:00+03:30"},
    token=agent_token,
)
check(
    "ثبت پیگیری + یادآور",
    status == 201 and any(a["type"] == "call" for a in with_activity["activities"]),
    str(status),
)
check(
    "یادآور پیگیری ذخیره می‌شود",
    bool(with_activity["nextFollowUpAt"]),
    str(with_activity.get("nextFollowUpAt")),
)

status, updated = call(
    "PATCH", f"/leads/{lead['id']}", {"notes": "خریدار وام ندارد"}, token=admin_token
)
check("ویرایش لید", status == 200 and updated["notes"] == "خریدار وام ندارد", str(status))

print("== درخواست مشتری در پنل ==")
status, request_lead = call(
    "POST",
    "/leads/requests",
    {
        "fullName": "مشتری آزمایشی",
        "mobile": customer_mobile,
        "dealType": "rent",
        "propertyType": "apartment",
        "budgetMax": 20_000_000,
        "areaMin": 60,
        "notes": "نزدیک مترو",
    },
    token=customer_token,
)
check(
    "ثبت درخواست از پنل مشتری",
    status == 201 and request_lead["source"] == "customer_panel",
    str(status),
)
check("درخواست به حساب مشتری متصل است", request_lead["customer"] is not None, str(request_lead.get("customer")))

status, mine = call("GET", "/leads/mine", token=customer_token)
check("مشتری درخواست‌های خودش را می‌بیند", status == 200 and len(mine) == 1, str(len(mine or [])))

status, listing = call("GET", "/leads?pageSize=50", token=admin_token)
check(
    "درخواست مشتری در صف مدیر دیده می‌شود",
    any(item["id"] == request_lead["id"] for item in listing["items"]),
)

print()
print(f"نتیجه: {passed} موفق، {failed} ناموفق")
raise SystemExit(1 if failed else 0)
