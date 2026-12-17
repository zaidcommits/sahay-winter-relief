"""Lambda handler for Step Functions Catch fallback: MarkFailedFn."""

from __future__ import annotations

import json
import urllib.parse
from typing import Any

from common import get_jobs_table, utc_now_iso


def _resolve_job_id(event: dict[str, Any]) -> str:
    """Resolve job_id either directly from state input or from EventBridge S3 key."""
    if event.get("job_id"):
        return str(event["job_id"]).strip()

    detail = event.get("detail") or {}
    raw_key = (detail.get("object") or {}).get("key") or ""
    key = urllib.parse.unquote_plus(raw_key)
    parts = key.split("/")
    if len(parts) >= 3 and parts[0] == "uploads" and parts[1]:
        return parts[1]

    raise ValueError("Unable to determine job_id in MarkFailedFn.")


def handler(event: dict[str, Any], _context: Any) -> dict[str, Any]:
    """Persist FAILED status and error details to DynamoDB."""
    job_id = _resolve_job_id(event)
    error_obj = event.get("error") or {}
    if isinstance(error_obj, dict):
        error_type = error_obj.get("Error") or "WorkflowError"
        cause = error_obj.get("Cause") or ""
        error_message = f"{error_type}: {cause}" if cause else str(error_type)
    else:
        error_message = json.dumps(error_obj, ensure_ascii=False)

    table = get_jobs_table()
    table.update_item(
        Key={"job_id": job_id},
        UpdateExpression="SET #st = :st, #err = :err, updated_at = :ts",
        ExpressionAttributeNames={"#st": "status", "#err": "error"},
        ExpressionAttributeValues={
            ":st": "FAILED",
            ":err": error_message[:2000],
            ":ts": utc_now_iso(),
        },
    )

    return {
        "job_id": job_id,
        "status": "FAILED",
        "error": error_message[:500],
    }
