"""Lambda Function URL handler serving the built React SPA from private S3."""

from __future__ import annotations

import base64
import mimetypes
import os
import posixpath
import urllib.parse
from typing import Any

import boto3
from botocore.exceptions import ClientError

_s3_client = boto3.client("s3")

# Warm-invocation in-memory cache: key -> (raw_bytes, content_type)
_FILE_CACHE: dict[str, tuple[bytes, str]] = {}
_MAX_CACHE_ENTRIES = 128

EXPLICIT_MIME_TYPES: dict[str, str] = {
    ".html": "text/html; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".mjs": "application/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".svg": "image/svg+xml",
    ".json": "application/json",
    ".map": "application/json",
    ".txt": "text/plain; charset=utf-8",
    ".webp": "image/webp",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".ico": "image/x-icon",
    ".woff": "font/woff",
    ".woff2": "font/woff2",
    ".ttf": "font/ttf",
}

BINARY_EXTENSIONS = {
    ".png",
    ".jpg",
    ".jpeg",
    ".webp",
    ".gif",
    ".ico",
    ".woff",
    ".woff2",
    ".ttf",
    ".otf",
    ".eot",
    ".pdf",
}


def _detect_content_type(key: str) -> str:
    """Return an accurate Content-Type header for a static asset key."""
    _, ext = posixpath.splitext(key.lower())
    if ext in EXPLICIT_MIME_TYPES:
        return EXPLICIT_MIME_TYPES[ext]
    guessed, _ = mimetypes.guess_type(key)
    return guessed or "application/octet-stream"


def _is_binary_key(key: str, content_type: str) -> bool:
    """Determine whether the response body should be base64-encoded."""
    _, ext = posixpath.splitext(key.lower())
    if ext in BINARY_EXTENSIONS:
        return True
    if ext in {".html", ".js", ".mjs", ".css", ".svg", ".json", ".map", ".txt"}:
        return False
    return not (
        content_type.startswith("text/")
        or content_type.startswith("application/javascript")
        or content_type.startswith("application/json")
        or content_type.startswith("image/svg+xml")
    )


def _sanitize_s3_key(raw_path: str) -> str:
    """Normalize URL path safely, block traversal, and map routes to index.html."""
    decoded = urllib.parse.unquote(raw_path or "/")
    # Reject or collapse any backslashes and dot-segments safely
    cleaned = decoded.replace("\\", "/").lstrip("/")
    if not cleaned:
        return "index.html"

    normalized = posixpath.normpath(cleaned)
    if (
        normalized in ("", ".", "/")
        or normalized.startswith("..")
        or normalized.startswith("/")
        or "/../" in f"/{normalized}/"
    ):
        return "index.html"

    # Paths without an extension represent SPA client routes
    if "." not in posixpath.basename(normalized):
        return "index.html"

    return normalized


def _get_s3_object_cached(bucket: str, key: str) -> tuple[bytes, str] | None:
    """Read an object from memory cache or S3, returning None if missing."""
    cached = _FILE_CACHE.get(key)
    if cached is not None:
        return cached

    try:
        resp = _s3_client.get_object(Bucket=bucket, Key=key)
        data = resp["Body"].read()
        content_type = _detect_content_type(key)
        if len(_FILE_CACHE) < _MAX_CACHE_ENTRIES and len(data) <= 4 * 1024 * 1024:
            _FILE_CACHE[key] = (data, content_type)
        return data, content_type
    except ClientError as exc:
        code = (exc.response.get("Error") or {}).get("Code", "")
        if code in {"NoSuchKey", "404", "AccessDenied"}:
            return None
        raise


def handler(event: dict[str, Any], _context: Any) -> dict[str, Any]:
    """Serve built frontend files from private S3 via Lambda Function URL."""
    bucket = os.environ["FRONTEND_BUCKET_NAME"]
    raw_path = event.get("rawPath") or "/"
    target_key = _sanitize_s3_key(raw_path)

    fetched = _get_s3_object_cached(bucket, target_key)
    served_key = target_key

    if fetched is None and target_key != "index.html":
        fetched = _get_s3_object_cached(bucket, "index.html")
        served_key = "index.html"

    if fetched is None:
        return {
            "statusCode": 404,
            "headers": {"Content-Type": "text/plain; charset=utf-8"},
            "body": "Frontend build not found in bucket.",
        }

    data, content_type = fetched
    if served_key.startswith("assets/"):
        cache_control = "public, max-age=31536000, immutable"
    elif served_key == "index.html":
        cache_control = "no-cache"
    else:
        cache_control = "public, max-age=300"

    headers = {
        "Content-Type": content_type,
        "Cache-Control": cache_control,
    }

    if _is_binary_key(served_key, content_type):
        return {
            "statusCode": 200,
            "headers": headers,
            "isBase64Encoded": True,
            "body": base64.b64encode(data).decode("ascii"),
        }

    return {
        "statusCode": 200,
        "headers": headers,
        "isBase64Encoded": False,
        "body": data.decode("utf-8"),
    }
