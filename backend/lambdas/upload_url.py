"""Lambda handler for POST /upload-url."""

from __future__ import annotations

import os
import re
import traceback
import uuid
from typing import Any

import boto3
from botocore.config import Config

from common import (
    get_jobs_table,
    json_response,
    parse_json_body,
    to_dynamodb_safe,
    utc_now_iso,
)

REGION = os.environ.get("AWS_REGION", "ap-southeast-2")
S3_REGIONAL_ENDPOINT = f"https://s3.{REGION}.amazonaws.com"
VALID_LANGUAGES = {"hi", "en", "bn", "ta", "te", "mr"}
ALLOWED_HINT_KEYS = ("source", "role", "need", "state", "district", "transcript")

_s3_client = boto3.client(
    "s3",
    region_name=REGION,
    endpoint_url=S3_REGIONAL_ENDPOINT,
    config=Config(signature_version="s3v4"),
)


def _sanitize_filename(filename: str) -> str:
    """Sanitize a user-supplied filename into an ASCII-safe S3 key leaf."""
    base = os.path.basename((filename or "").strip())
    if not base:
        return "intake.jpg"
    stem, ext = os.path.splitext(base)
    clean_stem = re.sub(r"[^a-zA-Z0-9_-]", "_", stem).strip("._-")
    clean_ext = re.sub(r"[^a-zA-Z0-9.]", "", ext).lower()
    if clean_ext and not clean_ext.startswith("."):
        clean_ext = f".{clean_ext}"
    if not clean_stem:
        clean_stem = "intake"
    if not clean_ext or clean_ext == ".":
        clean_ext = ".jpg"
    return f"{clean_stem[:64]}{clean_ext[:12]}"


def _normalize_language(raw_lang: Any) -> str:
    """Normalize and validate requested UI language code."""
    code = str(raw_lang or "hi").strip().lower()
    return code if code in VALID_LANGUAGES else "hi"


def _sanitize_intake_hints(raw_hints: Any) -> dict[str, Any]:
    """Extract clean, DynamoDB-safe intake_hints if supplied by Voice/Picture intake."""
    if not isinstance(raw_hints, dict):
        return {}
    clean: dict[str, Any] = {}
    for key in ALLOWED_HINT_KEYS:
        raw_val = raw_hints.get(key)
        if raw_val is None:
            continue
        val = str(raw_val).strip()
        if not val:
            continue
        max_len = 2000 if key == "transcript" else 500
        clean[key] = val[:max_len]
    return to_dynamodb_safe(clean)


def handler(event: dict[str, Any], _context: Any) -> dict[str, Any]:
    """Create a PENDING job in DynamoDB and return a presigned S3 PUT URL."""
    try:
        try:
            body = parse_json_body(event)
        except (ValueError, TypeError) as exc:
            return json_response(400, {"error": f"Invalid JSON body: {exc}"})

        raw_filename = body.get("filename")
        if not raw_filename or not isinstance(raw_filename, str):
            return json_response(400, {"error": "Field 'filename' is required."})

        safe_filename = _sanitize_filename(raw_filename)
        language = _normalize_language(body.get("language"))
        intake_hints = _sanitize_intake_hints(body.get("intake_hints"))

        job_id = str(uuid.uuid4())
        s3_key = f"uploads/{job_id}/{safe_filename}"
        bucket_name = os.environ["UPLOADS_BUCKET_NAME"]

        item: dict[str, Any] = {
            "job_id": job_id,
            "status": "PENDING",
            "language": language,
            "filename": safe_filename,
            "s3_key": s3_key,
            "created_at": utc_now_iso(),
        }
        if intake_hints:
            item["intake_hints"] = intake_hints

        table = get_jobs_table()
        table.put_item(Item=to_dynamodb_safe(item))

        # Intentionally omit ContentType from signed params so browser PUT uploads
        # never fail with SignatureDoesNotMatch when Content-Type varies.
        upload_url = _s3_client.generate_presigned_url(
            ClientMethod="put_object",
            Params={"Bucket": bucket_name, "Key": s3_key},
            ExpiresIn=600,
        )

        return json_response(
            200,
            {
                "job_id": job_id,
                "upload_url": upload_url,
                "s3_key": s3_key,
            },
        )
    except Exception as exc:
        traceback.print_exc()
        return json_response(
            500,
            {
                "error": "Failed to generate upload URL.",
                "detail": str(exc),
            },
        )
