"""Shared utilities for Sahay.AI AWS Lambda functions."""

from __future__ import annotations

import base64
import binascii
import json
import math
import os
import random
import time
import urllib.error
import urllib.request
from datetime import datetime, timezone
from decimal import Decimal
from typing import Any

import boto3

DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite"
FALLBACK_MODELS = [
    "gemini-3.5-flash-lite",
    "gemini-3.6-flash",
    "gemini-3.8-flash",
    "gemini-3.1-flash-lite",
]
GEMINI_API_BASE = "https://generativelanguage.googleapis.com/v1beta/models"
TRANSIENT_HTTP_CODES = {429, 500, 502, 503, 504}
PASS1_TIMEOUT_SECONDS = 12.0
PASS2_TIMEOUT_SECONDS = 15.0
DEFAULT_TOTAL_BUDGET_SECONDS = 75.0

_dynamodb_resource = None


def get_jobs_table():
    """Return the cached DynamoDB Table resource for SahayWinterJobs."""
    global _dynamodb_resource
    if _dynamodb_resource is None:
        _dynamodb_resource = boto3.resource("dynamodb")
    table_name = os.environ["JOBS_TABLE_NAME"]
    return _dynamodb_resource.Table(table_name)


def utc_now_iso() -> str:
    """Return current UTC timestamp in ISO 8601 format."""
    return datetime.now(timezone.utc).isoformat()


def decimal_default(obj: Any) -> Any:
    """JSON serializer callback for DynamoDB Decimal values."""
    if isinstance(obj, Decimal):
        return int(obj) if obj % 1 == 0 else float(obj)
    raise TypeError(f"Object of type {type(obj).__name__} is not JSON serializable")


def to_dynamodb_safe(value: Any) -> Any:
    """Recursively convert floats to Decimal and strip None values for DynamoDB."""
    if isinstance(value, bool):
        return value
    if isinstance(value, float):
        if not math.isfinite(value):
            return None
        return Decimal(str(value))
    if isinstance(value, dict):
        cleaned: dict[str, Any] = {}
        for k, v in value.items():
            if v is None:
                continue
            safe_v = to_dynamodb_safe(v)
            if safe_v is not None:
                cleaned[str(k)] = safe_v
        return cleaned
    if isinstance(value, list):
        items: list[Any] = []
        for item in value:
            if item is None:
                continue
            safe_item = to_dynamodb_safe(item)
            if safe_item is not None:
                items.append(safe_item)
        return items
    return value


def json_response(status_code: int, body: Any) -> dict[str, Any]:
    """Build an API Gateway HTTP API v2 JSON response."""
    return {
        "statusCode": status_code,
        "headers": {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*",
        },
        "body": json.dumps(body, default=decimal_default, ensure_ascii=False),
    }


def parse_json_body(event: dict[str, Any]) -> dict[str, Any]:
    """Parse JSON body from an API Gateway v2 event, handling base64 and UTF-8."""
    raw_body = event.get("body")
    if not raw_body:
        return {}
    if isinstance(raw_body, dict):
        return raw_body

    if event.get("isBase64Encoded"):
        try:
            decoded_bytes = base64.b64decode(raw_body)
            raw_body = decoded_bytes.decode("utf-8")
        except (binascii.Error, UnicodeDecodeError, ValueError) as exc:
            raise ValueError(f"Unable to decode base64 UTF-8 request body: {exc}") from exc
    elif isinstance(raw_body, (bytes, bytearray)):
        try:
            raw_body = bytes(raw_body).decode("utf-8")
        except UnicodeDecodeError as exc:
            raise ValueError(f"Request body must be valid UTF-8: {exc}") from exc

    text = str(raw_body).strip()
    if not text:
        return {}
    parsed = json.loads(text)
    if not isinstance(parsed, dict):
        raise ValueError("Request JSON body must be an object.")
    return parsed


def _strip_json_fences(text: str) -> str:
    """Remove accidental markdown code fences around JSON output."""
    cleaned = text.strip()
    if cleaned.startswith("```"):
        lines = cleaned.splitlines()
        if lines and lines[0].startswith("```"):
            lines = lines[1:]
        if lines and lines[-1].strip() == "```":
            lines = lines[:-1]
        cleaned = "\n".join(lines).strip()
    return cleaned


def _build_model_chain() -> list[str]:
    """Build deduplicated failover list starting with GEMINI_MODEL env var."""
    primary = (
        os.environ.get("GEMINI_MODEL", DEFAULT_GEMINI_MODEL).strip()
        or DEFAULT_GEMINI_MODEL
    )
    chain: list[str] = [primary]
    for candidate in FALLBACK_MODELS:
        if candidate not in chain:
            chain.append(candidate)
    return chain


def _call_gemini_model(
    model: str,
    api_key: str,
    parts: list[dict[str, Any]],
    timeout: float = PASS1_TIMEOUT_SECONDS,
) -> dict[str, Any]:
    """Invoke a single Gemini generateContent model and parse its JSON response."""
    url = f"{GEMINI_API_BASE}/{model}:generateContent"
    payload = {
        "contents": [{"parts": parts}],
        "generationConfig": {
            "responseMimeType": "application/json",
        },
    }
    req = urllib.request.Request(
        url=url,
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Content-Type": "application/json",
            "x-goog-api-key": api_key,
        },
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        raw = resp.read().decode("utf-8")

    data = json.loads(raw)
    candidates = data.get("candidates") or []
    if not candidates:
        raise RuntimeError(f"Gemini ({model}) returned no candidates: {raw[:400]}")

    response_parts = candidates[0].get("content", {}).get("parts") or []
    text = "".join(p.get("text", "") for p in response_parts if "text" in p).strip()
    if not text:
        raise RuntimeError(f"Gemini ({model}) returned empty text content.")

    return json.loads(_strip_json_fences(text))


def call_gemini_json_with_meta(
    parts: list[dict[str, Any]],
    pass1_timeout: float = PASS1_TIMEOUT_SECONDS,
    pass2_timeout: float = PASS2_TIMEOUT_SECONDS,
    total_budget: float = DEFAULT_TOTAL_BUDGET_SECONDS,
) -> tuple[dict[str, Any], str]:
    """Rotate rapidly across distinct Gemini models in 2 passes within a wall-clock budget.

    Pass 1: 1 attempt per distinct model (timeout=12s); immediately advances on transient errors
            and excludes 404 models from Pass 2.
    Pass 2: 1 retry per surviving model (timeout=15s) if Pass 1 exhausted all models.
    """
    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not api_key:
        raise RuntimeError("GEMINI_API_KEY environment variable is not configured.")

    model_chain = _build_model_chain()
    start_time = time.monotonic()
    errors: list[str] = []
    surviving_models: list[str] = []

    def _run_pass(
        models: list[str], timeout_sec: float, pass_label: str, track_survivors: bool
    ) -> tuple[dict[str, Any], str] | None:
        for idx, model in enumerate(models):
            elapsed = time.monotonic() - start_time
            remaining = total_budget - elapsed
            if remaining <= 1.0:
                raise RuntimeError(
                    f"Gemini failover budget ({total_budget:.0f}s) exhausted: {'; '.join(errors)}"
                )

            call_timeout = min(timeout_sec, max(1.0, remaining))
            try:
                result = _call_gemini_model(
                    model=model,
                    api_key=api_key,
                    parts=parts,
                    timeout=call_timeout,
                )
                return result, model
            except urllib.error.HTTPError as exc:
                err_body = exc.read().decode("utf-8", errors="replace")[:220]
                errors.append(f"{model}({pass_label}): HTTP {exc.code} ({err_body})")

                if exc.code == 404:
                    # Drop 404 model from Pass 2 and advance immediately.
                    continue
                if exc.code not in TRANSIENT_HTTP_CODES:
                    raise RuntimeError(
                        f"Gemini API non-retryable HTTP {exc.code} on {model}: {err_body}"
                    ) from exc
                if track_survivors:
                    surviving_models.append(model)
            except (urllib.error.URLError, TimeoutError) as exc:
                errors.append(f"{model}({pass_label}): {type(exc).__name__} ({exc})")
                if track_survivors:
                    surviving_models.append(model)

            has_more_after = idx < len(models) - 1 or (
                track_survivors and len(surviving_models) > 0
            )
            if has_more_after:
                delay = random.uniform(0.5, 1.0)
                if (time.monotonic() - start_time + delay) < total_budget:
                    time.sleep(delay)
        return None

    # Pass 1: rapid rotation across all distinct models
    p1 = _run_pass(model_chain, pass1_timeout, "p1", track_survivors=True)
    if p1 is not None:
        return p1

    # Pass 2: retry surviving models if budget remains
    if surviving_models and (total_budget - (time.monotonic() - start_time)) > 2.0:
        p2 = _run_pass(surviving_models, pass2_timeout, "p2", track_survivors=False)
        if p2 is not None:
            return p2

    raise RuntimeError(
        f"All Gemini failover models failed ({len(errors)} attempts): {'; '.join(errors)}"
    )


def call_gemini_json(
    parts: list[dict[str, Any]],
    total_budget: float = DEFAULT_TOTAL_BUDGET_SECONDS,
) -> dict[str, Any]:
    """Backward-compatible wrapper returning only the parsed Gemini JSON object."""
    parsed, _model = call_gemini_json_with_meta(
        parts=parts,
        total_budget=total_budget,
    )
    return parsed
