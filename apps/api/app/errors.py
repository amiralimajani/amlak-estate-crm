"""خطاهای یکدست API؛ پنل وب پیام را از فیلد message می‌خواند."""

from __future__ import annotations

from fastapi import FastAPI, HTTPException, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse


class ApiError(HTTPException):
    def __init__(self, status_code: int, code: str, message: str):
        super().__init__(status_code=status_code, detail={"code": code, "message": message})
        self.code = code
        self.message = message


def bad_request(code: str, message: str) -> ApiError:
    return ApiError(status.HTTP_400_BAD_REQUEST, code, message)


def unauthorized(code: str = "UNAUTHORIZED", message: str = "احراز هویت لازم است.") -> ApiError:
    return ApiError(status.HTTP_401_UNAUTHORIZED, code, message)


def forbidden(code: str = "FORBIDDEN", message: str = "دسترسی مجاز نیست.") -> ApiError:
    return ApiError(status.HTTP_403_FORBIDDEN, code, message)


def not_found(code: str = "NOT_FOUND", message: str = "موردی یافت نشد.") -> ApiError:
    return ApiError(status.HTTP_404_NOT_FOUND, code, message)


def conflict(code: str, message: str) -> ApiError:
    return ApiError(status.HTTP_409_CONFLICT, code, message)


def too_many(code: str, message: str) -> ApiError:
    return ApiError(status.HTTP_429_TOO_MANY_REQUESTS, code, message)


def register_error_handlers(app: FastAPI) -> None:
    @app.exception_handler(HTTPException)
    async def http_exception_handler(_request: Request, exc: HTTPException) -> JSONResponse:
        detail = exc.detail
        if isinstance(detail, dict):
            body = {"code": detail.get("code", "ERROR"), "message": detail.get("message", "")}
        else:
            body = {"code": "ERROR", "message": str(detail)}
        return JSONResponse(status_code=exc.status_code, content=body)

    @app.exception_handler(RequestValidationError)
    async def validation_exception_handler(
        _request: Request, exc: RequestValidationError
    ) -> JSONResponse:
        errors = [
            {"field": ".".join(str(part) for part in err.get("loc", [])[1:]), "message": err.get("msg")}
            for err in exc.errors()
        ]
        first = errors[0]["message"] if errors else "اطلاعات ارسالی معتبر نیست."
        return JSONResponse(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            content={"code": "VALIDATION_ERROR", "message": first, "errors": errors},
        )
