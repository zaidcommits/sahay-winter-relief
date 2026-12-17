"""Lambda handler for Step Functions State 2: SchemeMatcherFn."""

from __future__ import annotations

import json
import urllib.request
from typing import Any

from common import call_gemini_json, get_jobs_table, to_dynamodb_safe, utc_now_iso

DEFAULT_COORDS = ("Patna", 25.5941, 85.1376)

# Case-insensitive coordinates for major North & East Indian districts/cities/states.
LOCATION_COORDS: dict[str, tuple[str, float, float]] = {
    "patna": ("Patna", 25.5941, 85.1376),
    "bhagalpur": ("Bhagalpur", 25.2425, 86.9842),
    "bhojpur": ("Bhojpur (Arrah)", 25.5560, 84.6644),
    "arrah": ("Bhojpur (Arrah)", 25.5560, 84.6644),
    "ara": ("Bhojpur (Arrah)", 25.5560, 84.6644),
    "gaya": ("Gaya", 24.7914, 85.0002),
    "muzaffarpur": ("Muzaffarpur", 26.1197, 85.3910),
    "darbhanga": ("Darbhanga", 26.1542, 85.8918),
    "nalanda": ("Nalanda", 25.1367, 85.4437),
    "begusarai": ("Begusarai", 25.4182, 86.1272),
    "purnia": ("Purnia", 25.7771, 87.4753),
    "lucknow": ("Lucknow", 26.8467, 80.9462),
    "varanasi": ("Varanasi", 25.3176, 82.9739),
    "banaras": ("Varanasi", 25.3176, 82.9739),
    "kanpur": ("Kanpur", 26.4499, 80.3319),
    "prayagraj": ("Prayagraj", 25.4358, 81.8463),
    "allahabad": ("Prayagraj", 25.4358, 81.8463),
    "gorakhpur": ("Gorakhpur", 26.7606, 83.3732),
    "agra": ("Agra", 27.1767, 78.0081),
    "meerut": ("Meerut", 28.9845, 77.7064),
    "jaipur": ("Jaipur", 26.9124, 75.7873),
    "jodhpur": ("Jodhpur", 26.2389, 73.0243),
    "delhi": ("Delhi", 28.6139, 77.2090),
    "new delhi": ("New Delhi", 28.6139, 77.2090),
    "ranchi": ("Ranchi", 23.3441, 85.3096),
    "dhanbad": ("Dhanbad", 23.7957, 86.4304),
    "jamshedpur": ("Jamshedpur", 22.8046, 86.2029),
    "kolkata": ("Kolkata", 22.5726, 88.3639),
    "siliguri": ("Siliguri", 26.7271, 88.3953),
    "bhopal": ("Bhopal", 23.2599, 77.4126),
    "indore": ("Indore", 22.7196, 75.8577),
    "chandigarh": ("Chandigarh", 30.7333, 76.7794),
    "amritsar": ("Amritsar", 31.6340, 74.8723),
    "ludhiana": ("Ludhiana", 30.9010, 75.8573),
    "dehradun": ("Dehradun", 30.3165, 78.0322),
    "shimla": ("Shimla", 31.1048, 77.1734),
    "raipur": ("Raipur", 21.2514, 81.6296),
    "guwahati": ("Guwahati", 26.1445, 91.7362),
    # State-level fallbacks
    "bihar": ("Patna, Bihar", 25.5941, 85.1376),
    "uttar pradesh": ("Lucknow, Uttar Pradesh", 26.8467, 80.9462),
    "jharkhand": ("Ranchi, Jharkhand", 23.3441, 85.3096),
    "rajasthan": ("Jaipur, Rajasthan", 26.9124, 75.7873),
    "madhya pradesh": ("Bhopal, Madhya Pradesh", 23.2599, 77.4126),
    "west bengal": ("Kolkata, West Bengal", 22.5726, 88.3639),
    "punjab": ("Amritsar, Punjab", 31.6340, 74.8723),
    "haryana": ("Chandigarh, Haryana", 30.7333, 76.7794),
}


def _resolve_coordinates(profile: dict[str, Any]) -> tuple[str, float, float]:
    """Match district, city, or state against built-in coordinates, defaulting to Patna."""
    candidates = [
        str(profile.get("district") or "").strip().lower(),
        str(profile.get("city") or "").strip().lower(),
        str(profile.get("state") or "").strip().lower(),
    ]
    for raw in candidates:
        if not raw:
            continue
        if raw in LOCATION_COORDS:
            return LOCATION_COORDS[raw]
        for key, coords in LOCATION_COORDS.items():
            if key in raw:
                return coords
    return DEFAULT_COORDS


def _fetch_live_weather(location_name: str, lat: float, lon: float) -> dict[str, Any]:
    """Fetch live Open-Meteo temperature and wind speed, with timeout fallback."""
    url = (
        "https://api.open-meteo.com/v1/forecast"
        f"?latitude={lat}&longitude={lon}"
        "&current=temperature_2m,wind_speed_10m"
        "&daily=temperature_2m_min,temperature_2m_max"
        "&timezone=Asia/Kolkata&forecast_days=1"
    )
    try:
        req = urllib.request.Request(url, method="GET")
        with urllib.request.urlopen(req, timeout=8) as resp:
            payload = json.loads(resp.read().decode("utf-8"))

        current = payload.get("current") or {}
        daily = payload.get("daily") or {}

        current_temp_c = float(current["temperature_2m"])
        wind_speed_kmh = float(current["wind_speed_10m"])
        min_temp_c = float((daily.get("temperature_2m_min") or [current_temp_c])[0])
        max_temp_c = float((daily.get("temperature_2m_max") or [current_temp_c])[0])

        return {
            "location": location_name,
            "latitude": lat,
            "longitude": lon,
            "current_temp_c": current_temp_c,
            "min_temp_c": min_temp_c,
            "max_temp_c": max_temp_c,
            "wind_speed_kmh": wind_speed_kmh,
            "cold_wave_alert": min_temp_c <= 10.0,
            "source": "open-meteo",
        }
    except Exception as exc:
        return {
            "location": location_name,
            "latitude": lat,
            "longitude": lon,
            "current_temp_c": 12.0,
            "min_temp_c": 9.0,
            "max_temp_c": 19.0,
            "wind_speed_kmh": 8.0,
            "cold_wave_alert": True,
            "source": "fallback",
            "fallback_reason": str(exc)[:200],
        }


def _build_scheme_prompt(
    parsed_profile: dict[str, Any],
    weather: dict[str, Any],
    language: str,
) -> str:
    """Construct the Gemini prompt for cold-wave relief scheme matching."""
    lang_label = (
        "Hindi (Devanagari script, simple respectful everyday Hindi)"
        if language == "hi"
        else "English (clear, accessible Indian English)"
    )
    return f"""You are Sahay.AI, an Indian Cold-Wave & Winter Relief welfare assistant.

Citizen Profile:
{json.dumps(parsed_profile, ensure_ascii=False)}

Live Weather Data for {weather["location"]}:
{json.dumps(weather, ensure_ascii=False)}

cold_wave_alert: {weather["cold_wave_alert"]}
Target output language for user-facing text: {lang_label} (code: "{language}")

Task:
Recommend 3 to 4 real, actionable Indian winter & cold-wave relief schemes relevant to this citizen and current weather conditions.
Prioritize:
1. State Cold-Wave / Sheet Lahar Relief & Rain Basera Night Shelters (and blanket/bonfire/shelter helpline relief)
2. Rabi PMFBY (Pradhan Mantri Fasal Bima Yojana) & RWBCIS (Restructured Weather Based Crop Insurance Scheme) — explicitly include 72-hour crop-loss / frost-damage reporting guidance
3. PM Ujjwala Yojana Winter LPG Refill / Subsidy Support
4. PM-KISAN / State Social Security Pensions (Old-Age, Widow, Disability winter support)

Return STRICT JSON matching this exact schema:
{{
  "winter_advisory": "...",
  "schemes": [
    {{
      "title": "...",
      "urgency": "HIGH" | "MEDIUM",
      "why_eligible": "...",
      "winter_tip": "...",
      "steps": ["...", "...", "..."],
      "spoken_summary": "..."
    }}
  ]
}}

Rules:
- Write "winter_advisory", "why_eligible", "winter_tip", "steps", and "spoken_summary" in {lang_label}.
- Keep "urgency" strictly "HIGH" or "MEDIUM" (set "HIGH" when cold_wave_alert is true or immediate action like 72-hour crop loss / night shelter applies).
- Each scheme must have 3 concrete, practical "steps" the citizen can take locally (CSC, Block Office, Agriculture Officer, toll-free helpline, or portal).
- Keep "spoken_summary" concise (2-3 natural spoken sentences suitable for Amazon Polly text-to-speech).
"""


def handler(event: dict[str, Any], _context: Any) -> dict[str, Any]:
    """Match winter relief schemes with live weather and mark job COMPLETED."""
    job_id = str(event.get("job_id") or "").strip()
    if not job_id:
        raise ValueError("Missing 'job_id' in SchemeMatcherFn input.")

    parsed_profile = event.get("parsed_profile") or {}
    language = str(event.get("language") or "hi").strip().lower() or "hi"

    location_name, lat, lon = _resolve_coordinates(parsed_profile)
    weather = _fetch_live_weather(location_name, lat, lon)

    prompt = _build_scheme_prompt(parsed_profile, weather, language)
    gemini_result = call_gemini_json(parts=[{"text": prompt}], temperature=0.2)

    winter_advisory = str(gemini_result.get("winter_advisory") or "").strip()
    schemes = gemini_result.get("schemes") or []

    table = get_jobs_table()
    table.update_item(
        Key={"job_id": job_id},
        UpdateExpression=(
            "SET #st = :st, weather = :weather, winter_advisory = :advisory, "
            "schemes = :schemes, updated_at = :ts"
        ),
        ExpressionAttributeNames={"#st": "status"},
        ExpressionAttributeValues={
            ":st": "COMPLETED",
            ":weather": to_dynamodb_safe(weather),
            ":advisory": winter_advisory,
            ":schemes": to_dynamodb_safe(schemes),
            ":ts": utc_now_iso(),
        },
    )

    return {
        "job_id": job_id,
        "status": "COMPLETED",
        "weather": weather,
        "schemes_count": len(schemes),
    }
