"""Shared utilities for Sahay.AI AWS Lambda functions."""

from __future__ import annotations

import base64
import json
import os
import urllib.error
import urllib.request
from datetime import datetime, timezone
from decimal import Decimal
from typing import Any

import boto3

PRIMARY_GEMINI_MODEL = "gemini-2.5-flash"
FALLBACK_GEMINI_MODEL = "gemini-2.5-flash-lite"
GEMINI_API_BASE = "https://generativelanguage.googleapis.com/v1beta/models"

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
    """Recursively convert Python floats into Decimal(str(val)) for DynamoDB."""
    if isinstance(value, bool):
        return value
    if isinstance(value, float):
        return Decimal(str(value))
    if isinstance(value, dict):
        return {k: to_dynamodb_safe(v) for k, v in value.items()}
    if isinstance(value, list):
        return [to_dynamodb_safe(item) for item in value]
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
    """Parse JSON body from an API Gateway v2 event, handling base64 encoding."""
    raw_body = event.get("body")
    if not raw_body:
        return {}
    if event.get("isBase64Encoded"):
        raw_body = base64.b64decode(raw_body).decode("utf-8")
    if isinstance(raw_body, dict):
        return raw_body
    parsed = json.loads(raw_body)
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


def _call_gemini_model(
    model: str,
    api_key: str,
    parts: list[dict[str, Any]],
    temperature: float = 0.2,
    timeout: int = 45,
) -> dict[str, Any]:
    """Invoke a single Gemini generateContent model and parse its JSON text response."""
    url = f"{GEMINI_API_BASE}/{model}:generateContent"
    payload = {
        "contents": [{"parts": parts}],
        "generationConfig": {
            "responseMimeType": "application/json",
            "temperature": temperature,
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


def call_gemini_json(
    parts: list[dict[str, Any]],
    temperature: float = 0.2,
    timeout: int = 45,
) -> dict[str, Any]:
    """Call Gemini 2.5 Flash for strict JSON, falling back to Flash-Lite on 429/5xx."""
    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not api_key:
        raise RuntimeError("GEMINI_API_KEY environment variable is not configured.")

    try:
        return _call_gemini_model(
            model=PRIMARY_GEMINI_MODEL,
            api_key=api_key,
            parts=parts,
            temperature=temperature,
            timeout=timeout,
        )
    except urllib.error.HTTPError as exc:
        if exc.code == 429 or 500 <= exc.code < 600:
            return _call_gemini_model(
                model=FALLBACK_GEMINI_MODEL,
                api_key=api_key,
                parts=parts,
                temperature=temperature,
                timeout=timeout,
            )
        error_body = exc.read().decode("utf-8", errors="replace")
        raise RuntimeError(
            f"Gemini API HTTP {exc.code}: {error_body[:500]}"
        ) from exc
    except urllib.error.URLError as exc:
        # Network/transient failure on primary: attempt fallback once
        return _call_gemini_model(
            model=FALLBACK_GEMINI_MODEL,
            api_key=api_key,
            parts=parts,
            temperature=temperature,
            timeout=timeout,
        )
