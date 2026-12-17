"""Lambda handler for POST /speak using Amazon Polly."""

from __future__ import annotations

import base64
import traceback
from typing import Any

import boto3
from botocore.exceptions import ClientError

from common import json_response, parse_json_body

_polly_client = boto3.client("polly")
MAX_POLLY_CHARS = 2500

POLLY_VOICE_CHAIN: list[tuple[str, str]] = [
    ("generative", "Kiara"),
    ("neural", "Kajal"),
    ("standard", "Aditi"),
]


def handler(event: dict[str, Any], _context: Any) -> dict[str, Any]:
    """Synthesize speech via Amazon Polly (Kiara -> Kajal -> Aditi) and return base64 MP3."""
    try:
        try:
            body = parse_json_body(event)
        except (ValueError, TypeError) as exc:
            return json_response(400, {"error": f"Invalid JSON body: {exc}"})

        text = str(body.get("text") or "").strip()
        if not text:
            return json_response(400, {"error": "Field 'text' is required."})

        language = str(body.get("language") or "hi").strip().lower()
        language_code = "hi-IN" if language == "hi" else "en-IN"
        safe_text = text[:MAX_POLLY_CHARS]

        last_error: Exception | None = None
        for engine, voice_id in POLLY_VOICE_CHAIN:
            try:
                response = _polly_client.synthesize_speech(
                    Text=safe_text,
                    VoiceId=voice_id,
                    Engine=engine,
                    OutputFormat="mp3",
                    LanguageCode=language_code,
                )
                audio_bytes = response["AudioStream"].read()
                audio_b64 = base64.b64encode(audio_bytes).decode("utf-8")
                return json_response(
                    200,
                    {
                        "audio_base64": audio_b64,
                        "content_type": "audio/mpeg",
                        "voice_used": voice_id,
                        "engine_used": engine,
                    },
                )
            except ClientError as exc:
                last_error = exc
                continue

        return json_response(
            502,
            {
                "error": f"Amazon Polly synthesis failed across all voices: {last_error}",
            },
        )
    except Exception as exc:
        traceback.print_exc()
        return json_response(
            500,
            {
                "error": "Audio guide synthesis failed unexpectedly.",
                "detail": str(exc),
            },
        )
