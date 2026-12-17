"""Lambda handler for POST /upload-url."""

from __future__ import annotations

import os
import re
import uuid
from typing import Any

import boto3
from botocore.config import Config

from common import get_jobs_table, json_response, parse_json_body, utc_now_iso

REGION = os.environ.get("AWS_REGION", "ap-southeast-2")
S3_REGIONAL_ENDPOINT = f"https://s3.{REGION}.amazonaws.com"

_s3_client = boto3.client(
    "s3",
    region_name=REGION,
    endpoint_url=S3_REGIONAL_ENDPOINT,
    config=Config(signature_version="s3v4"),
)


def _sanitize_filename(filename: str) -> str:
    """Sanitize a user-supplied filename for safe S3 key construction."""
    base = os.path.basename((filename or "").strip())
    cleaned = re.sub(r"[^a-zA-Z0-9._-]", "_", base).strip("._")
    return cleaned or "document.jpg"


def handler(event: dict[str, Any], _context: Any) -> dict[str, Any]:
    """Create a PENDING job in DynamoDB and return a presigned S3 PUT URL."""
    try:
        body = parse_json_body(event)
    except (ValueError, TypeError) as exc:
        return json_response(400, {"error": f"Invalid JSON body: {exc}"})

    raw_filename = body.get("filename")
    if not raw_filename or not isinstance(raw_filename, str):
        return json_response(400, {"error": "Field 'filename' is required."})

    safe_filename = _sanitize_filename(raw_filename)
    language = str(body.get("language") or "hi").strip().lower() or "hi"
    job_id = str(uuid.uuid4())
    s3_key = f"uploads/{job_id}/{safe_filename}"
    bucket_name = os.environ["UPLOADS_BUCKET_NAME"]

    table = get_jobs_table()
    table.put_item(
        Item={
            "job_id": job_id,
            "status": "PENDING",
            "language": language,
            "filename": safe_filename,
            "s3_key": s3_key,
            "created_at": utc_now_iso(),
        }
    )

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
