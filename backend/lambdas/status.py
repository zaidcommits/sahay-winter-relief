"""Lambda handler for GET /status/{job_id}."""

from __future__ import annotations

from typing import Any

from common import get_jobs_table, json_response


def handler(event: dict[str, Any], _context: Any) -> dict[str, Any]:
    """Fetch job status and results from DynamoDB by job_id."""
    path_params = event.get("pathParameters") or {}
    job_id = (path_params.get("job_id") or "").strip()
    if not job_id:
        return json_response(400, {"error": "Path parameter 'job_id' is required."})

    table = get_jobs_table()
    resp = table.get_item(Key={"job_id": job_id})
    item = resp.get("Item")
    if not item:
        return json_response(404, {"error": "Job not found", "job_id": job_id})

    return json_response(200, item)
