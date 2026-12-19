"""Lambda handler for Step Functions State 1: DocParserFn."""

from __future__ import annotations

import base64
import urllib.parse
from typing import Any

import boto3

from common import (
    call_gemini_json_with_meta,
    get_jobs_table,
    to_dynamodb_safe,
    utc_now_iso,
)

_s3_client = boto3.client("s3")

SUPPORTED_MIME_BY_EXT = {
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
    ".webp": "image/webp",
    ".pdf": "application/pdf",
}

DOC_PARSER_PROMPT = """You are an expert Indian welfare & identity document parser for Sahay.AI.
Inspect the attached citizen document (such as Aadhaar card, Ration card, Income certificate, Farmer ID/Kisan card, Caste certificate, BPL card, Pension passbook, or Citizen Voice/Visual Intake Card).
Extract the citizen profile strictly into the following JSON schema with all string values (use "" if a field is not visible or unreadable; never invent ID numbers):
{
  "name": "",
  "state": "",
  "district": "",
  "occupation": "",
  "annual_income_inr": "",
  "category": "",
  "document_type": "",
  "summary": ""
}
Guidelines:
- Infer "occupation" or "category" only when clearly indicated by the document (e.g., Farmer, Daily Wage Worker, BPL, Antyodaya, Senior Citizen, SC/ST/OBC/General).
- Keep "summary" to 1-2 concise English sentences describing the citizen and document context for downstream welfare matching.
"""


def _detect_mime_type(key: str, content_type: str | None, payload: bytes) -> str:
    """Detect supported Gemini inline_data MIME type from bytes, ContentType, and key."""
    if payload.startswith(b"%PDF"):
        return "application/pdf"
    if payload.startswith(b"\x89PNG\r\n\x1a\n"):
        return "image/png"
    if payload.startswith(b"\xff\xd8\xff"):
        return "image/jpeg"
    if len(payload) >= 12 and payload[:4] == b"RIFF" and payload[8:12] == b"WEBP":
        return "image/webp"

    if content_type:
        normalized_ct = content_type.split(";")[0].strip().lower()
        if normalized_ct in SUPPORTED_MIME_BY_EXT.values():
            return normalized_ct

    lower_key = key.lower()
    for ext, mime in SUPPORTED_MIME_BY_EXT.items():
        if lower_key.endswith(ext):
            return mime

    return "image/jpeg"


def _extract_job_id(key: str) -> str:
    """Extract job_id from S3 object key of form uploads/{job_id}/..."""
    parts = key.split("/")
    if len(parts) < 3 or parts[0] != "uploads" or not parts[1]:
        raise ValueError(f"Unexpected S3 object key format: {key}")
    return parts[1]


def _normalize_profile(raw: dict[str, Any]) -> dict[str, str]:
    """Ensure every expected key exists as a clean string."""
    fields = (
        "name",
        "state",
        "district",
        "occupation",
        "annual_income_inr",
        "category",
        "document_type",
        "summary",
    )
    return {field: str(raw.get(field) or "").strip() for field in fields}


def _profile_from_intake_hints(hints: dict[str, Any]) -> dict[str, str]:
    """Build a structured profile directly from intake_hints if Gemini fails."""
    source = str(hints.get("source") or "citizen_intake").strip()
    role = str(hints.get("role") or "").strip()
    need = str(hints.get("need") or "").strip()
    state = str(hints.get("state") or "").strip()
    district = str(hints.get("district") or "").strip()
    transcript = str(hints.get("transcript") or "").strip()

    doc_type = (
        "Citizen Voice Intake Statement"
        if source == "voice"
        else "Citizen Visual Intake Card"
    )
    summary_parts = [p for p in (role, need, district, state, transcript) if p]
    summary = " | ".join(summary_parts)[:400] or "Citizen winter relief request."

    return _normalize_profile(
        {
            "name": "",
            "state": state,
            "district": district,
            "occupation": role,
            "annual_income_inr": "",
            "category": need,
            "document_type": doc_type,
            "summary": summary,
        }
    )


def _build_doc_parser_prompt(intake_hints: Any) -> str:
    """Append structured voice/visual intake_hints context to DOC_PARSER_PROMPT when present."""
    if not isinstance(intake_hints, dict) or not intake_hints:
        return DOC_PARSER_PROMPT

    hint_lines: list[str] = []
    for key in ("source", "role", "need", "district", "state", "transcript"):
        val = str(intake_hints.get(key) or "").strip()
        if val:
            hint_lines.append(f"- {key}: {val}")
    if not hint_lines:
        return DOC_PARSER_PROMPT

    return (
        f"{DOC_PARSER_PROMPT}\n"
        "Additional structured citizen intake context (use this together with the attached image; "
        "if the image text is stylized or low-contrast, extract district, state, occupation, category, "
        "and summary from this intake context accurately):\n"
        + "\n".join(hint_lines)
        + "\n"
    )


def handler(event: dict[str, Any], _context: Any) -> dict[str, Any]:
    """Download uploaded document from S3, parse via Gemini (with intake_hints fallback), and update DynamoDB."""
    detail = event.get("detail") or {}
    bucket = (detail.get("bucket") or {}).get("name")
    raw_key = (detail.get("object") or {}).get("key")
    if not bucket or not raw_key:
        raise ValueError("Missing S3 bucket or object key in EventBridge event.")

    key = urllib.parse.unquote_plus(raw_key)
    job_id = _extract_job_id(key)

    table = get_jobs_table()
    existing = table.get_item(Key={"job_id": job_id}).get("Item") or {}
    language = str(existing.get("language") or "hi").strip().lower() or "hi"
    intake_hints = existing.get("intake_hints") or {}

    s3_obj = _s3_client.get_object(Bucket=bucket, Key=key)
    file_bytes = s3_obj["Body"].read()
    mime_type = _detect_mime_type(key, s3_obj.get("ContentType"), file_bytes)
    b64_payload = base64.b64encode(file_bytes).decode("utf-8")

    prompt_text = _build_doc_parser_prompt(intake_hints)

    try:
        raw_profile, model_used = call_gemini_json_with_meta(
            parts=[
                {"text": prompt_text},
                {"inline_data": {"mime_type": mime_type, "data": b64_payload}},
            ],
        )
        parsed_profile = _normalize_profile(raw_profile)
        parser_source = f"gemini:{model_used}"

        # Enrich any blank fields from structured intake_hints if present
        if isinstance(intake_hints, dict) and intake_hints:
            if not parsed_profile["state"] and intake_hints.get("state"):
                parsed_profile["state"] = str(intake_hints["state"]).strip()
            if not parsed_profile["district"] and intake_hints.get("district"):
                parsed_profile["district"] = str(intake_hints["district"]).strip()
            if not parsed_profile["occupation"] and intake_hints.get("role"):
                parsed_profile["occupation"] = str(intake_hints["role"]).strip()
            if not parsed_profile["document_type"]:
                source = str(intake_hints.get("source") or "").strip()
                if source == "voice":
                    parsed_profile["document_type"] = "Citizen Voice Intake Statement"
                elif source == "visual":
                    parsed_profile["document_type"] = "Citizen Visual Intake Card"
    except Exception as exc:
        if isinstance(intake_hints, dict) and intake_hints:
            print(
                f"[DocParserFn] Gemini failed for job_id={job_id}; "
                f"using intake_hints_fallback. Reason: {exc}"
            )
            parsed_profile = _profile_from_intake_hints(intake_hints)
            parser_source = "intake_hints_fallback"
        else:
            raise

    table.update_item(
        Key={"job_id": job_id},
        UpdateExpression=(
            "SET #st = :st, parsed_profile = :profile, "
            "parser_source = :ps, updated_at = :ts"
        ),
        ExpressionAttributeNames={"#st": "status"},
        ExpressionAttributeValues={
            ":st": "PARSED",
            ":profile": to_dynamodb_safe(parsed_profile),
            ":ps": parser_source,
            ":ts": utc_now_iso(),
        },
    )

    return {
        "job_id": job_id,
        "parsed_profile": parsed_profile,
        "language": language,
    }
