"""Lambda handler for Step Functions State 2: SchemeMatcherFn."""

from __future__ import annotations

import json
import urllib.parse
import urllib.request
from typing import Any

from common import (
    call_gemini_json_with_meta,
    get_jobs_table,
    to_dynamodb_safe,
    utc_now_iso,
)

DEFAULT_COORDS = ("Patna", 25.5941, 85.1376)

# Case-insensitive coordinates for major Indian winter & cold-wave cities/districts.
LOCATION_COORDS: dict[str, tuple[str, float, float]] = {
    "srinagar": ("Srinagar", 34.0837, 74.7973),
    "jammu": ("Jammu", 32.7266, 74.8570),
    "baramulla": ("Baramulla", 34.2090, 74.3428),
    "leh": ("Leh", 34.1526, 77.5771),
    "shimla": ("Shimla", 31.1048, 77.1734),
    "manali": ("Manali", 32.2432, 77.1892),
    "dehradun": ("Dehradun", 30.3165, 78.0322),
    "nainital": ("Nainital", 29.3919, 79.4542),
    "amritsar": ("Amritsar", 31.6340, 74.8723),
    "ludhiana": ("Ludhiana", 30.9010, 75.8573),
    "chandigarh": ("Chandigarh", 30.7333, 76.7794),
    "delhi": ("Delhi", 28.6139, 77.2090),
    "new delhi": ("New Delhi", 28.6139, 77.2090),
    "jaipur": ("Jaipur", 26.9124, 75.7873),
    "jodhpur": ("Jodhpur", 26.2389, 73.0243),
    "lucknow": ("Lucknow", 26.8467, 80.9462),
    "varanasi": ("Varanasi", 25.3176, 82.9739),
    "banaras": ("Varanasi", 25.3176, 82.9739),
    "kanpur": ("Kanpur", 26.4499, 80.3319),
    "prayagraj": ("Prayagraj", 25.4358, 81.8463),
    "allahabad": ("Prayagraj", 25.4358, 81.8463),
    "gorakhpur": ("Gorakhpur", 26.7606, 83.3732),
    "agra": ("Agra", 27.1767, 78.0081),
    "meerut": ("Meerut", 28.9845, 77.7064),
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
    "ranchi": ("Ranchi", 23.3441, 85.3096),
    "dhanbad": ("Dhanbad", 23.7957, 86.4304),
    "jamshedpur": ("Jamshedpur", 22.8046, 86.2029),
    "kolkata": ("Kolkata", 22.5726, 88.3639),
    "siliguri": ("Siliguri", 26.7271, 88.3953),
    "bhopal": ("Bhopal", 23.2599, 77.4126),
    "indore": ("Indore", 22.7196, 75.8577),
    "raipur": ("Raipur", 21.2514, 81.6296),
    "guwahati": ("Guwahati", 26.1445, 91.7362),
}

STATE_FALLBACK_COORDS: dict[str, tuple[str, float, float]] = {
    "jammu & kashmir": ("Srinagar, Jammu & Kashmir", 34.0837, 74.7973),
    "jammu and kashmir": ("Srinagar, Jammu & Kashmir", 34.0837, 74.7973),
    "ladakh": ("Leh, Ladakh", 34.1526, 77.5771),
    "himachal pradesh": ("Shimla, Himachal Pradesh", 31.1048, 77.1734),
    "uttarakhand": ("Dehradun, Uttarakhand", 30.3165, 78.0322),
    "punjab": ("Amritsar, Punjab", 31.6340, 74.8723),
    "haryana": ("Chandigarh, Haryana", 30.7333, 76.7794),
    "delhi": ("New Delhi, Delhi", 28.6139, 77.2090),
    "uttar pradesh": ("Lucknow, Uttar Pradesh", 26.8467, 80.9462),
    "bihar": ("Patna, Bihar", 25.5941, 85.1376),
    "jharkhand": ("Ranchi, Jharkhand", 23.3441, 85.3096),
    "rajasthan": ("Jaipur, Rajasthan", 26.9124, 75.7873),
    "madhya pradesh": ("Bhopal, Madhya Pradesh", 23.2599, 77.4126),
    "west bengal": ("Kolkata, West Bengal", 22.5726, 88.3639),
    "assam": ("Guwahati, Assam", 26.1445, 91.7362),
    "odisha": ("Bhubaneswar, Odisha", 20.2961, 85.8245),
    "maharashtra": ("Nagpur, Maharashtra", 21.1458, 79.0882),
    "chhattisgarh": ("Raipur, Chhattisgarh", 21.2514, 81.6296),
    "gujarat": ("Ahmedabad, Gujarat", 23.0225, 72.5714),
}

LANGUAGE_LABELS = {
    "hi": "Hindi (Devanagari script — simple, clear, respectful everyday Hindi)",
    "en": "English (clear, accessible Indian English)",
    "bn": "Bengali (Bangla script — simple, natural everyday Bengali)",
    "ta": "Tamil (Tamil script — clear, natural everyday Tamil)",
    "te": "Telugu (Telugu script — clear, natural everyday Telugu)",
    "mr": "Marathi (Devanagari script — simple, natural everyday Marathi)",
}


def _match_local_coords(
    raw_query: str, table: dict[str, tuple[str, float, float]]
) -> tuple[str, float, float] | None:
    """Return exact or substring match from a local coordinate dictionary."""
    q = raw_query.strip().lower()
    if not q:
        return None
    if q in table:
        return table[q]
    for key, coords in table.items():
        if key in q:
            return coords
    return None


def _geocode_open_meteo(
    query: str, preferred_state: str = ""
) -> tuple[str, float, float] | None:
    """Query Open-Meteo's India geocoding API for cities/districts missing locally."""
    clean_query = query.strip()
    if not clean_query:
        return None

    encoded = urllib.parse.quote(clean_query)
    url = (
        "https://geocoding-api.open-meteo.com/v1/search"
        f"?name={encoded}&count=3&language=en&format=json&countryCode=IN"
    )
    try:
        req = urllib.request.Request(url, method="GET")
        with urllib.request.urlopen(req, timeout=6) as resp:
            payload = json.loads(resp.read().decode("utf-8"))
        results = payload.get("results") or []
        if not results:
            return None

        chosen = results[0]
        state_lower = preferred_state.strip().lower()
        if state_lower:
            for item in results:
                admin1 = str(item.get("admin1") or "").strip().lower()
                if admin1 and (state_lower in admin1 or admin1 in state_lower):
                    chosen = item
                    break

        name = str(chosen.get("name") or clean_query)
        admin1 = str(chosen.get("admin1") or "").strip()
        label = f"{name}, {admin1}" if admin1 else name
        return (label, float(chosen["latitude"]), float(chosen["longitude"]))
    except Exception:
        return None


def _resolve_coordinates(profile: dict[str, Any]) -> tuple[str, float, float]:
    """Resolve district/city/state via local lookup, then Open-Meteo geocoding, else Patna."""
    district = str(profile.get("district") or "").strip()
    city = str(profile.get("city") or "").strip()
    state = str(profile.get("state") or "").strip()

    for place in (district, city):
        local_match = _match_local_coords(place, LOCATION_COORDS)
        if local_match:
            return local_match

    for place in (district, city):
        if place:
            geo_match = _geocode_open_meteo(place, preferred_state=state)
            if geo_match:
                return geo_match

    state_match = _match_local_coords(state, STATE_FALLBACK_COORDS)
    if state_match:
        return state_match

    if state:
        geo_state = _geocode_open_meteo(state)
        if geo_state:
            return geo_state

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
    """Construct the Gemini prompt with verified Dec 2026 Indian schemes & strict language rules."""
    lang_label = LANGUAGE_LABELS.get(language, LANGUAGE_LABELS["en"])
    state_name = str(parsed_profile.get("state") or "").strip() or "India"
    return f"""You are Sahay.AI, a Pan-India Cold-Wave & Winter Relief welfare assistant.

Citizen Profile:
{json.dumps(parsed_profile, ensure_ascii=False)}

Live Weather Data for {weather["location"]}:
{json.dumps(weather, ensure_ascii=False)}

cold_wave_alert: {weather["cold_wave_alert"]}
Citizen State/UT: {state_name}
TARGET_LANGUAGE: {lang_label} (code: "{language}")

CRITICAL: Write winter_advisory, title, ministry, benefit_amount, deadline_or_validity, why_eligible, winter_tip, required_docs, steps, and spoken_summary STRICTLY in {lang_label}. Never reply in another language even if the input document is in English.

Verified Active Indian Schemes Reference (as of December 2026 — use these exact benefits, deadlines, portals & helplines):
1. PMFBY (Rabi 2026-27) & RWBCIS Weather-Based Crop Insurance:
   - Ministry: Ministry of Agriculture & Farmers Welfare
   - Category: "crop" | Status tag: "CLOSING SOON"
   - Benefit: Full crop-loss & frost/hail insurance cover (1.5% farmer premium for Rabi grains/oilseeds, 5% for horticulture/commercial crops like apples/vegetables)
   - Deadline: 31 Dec 2026 (Rabi Cut-off; varies by state notification); report localized frost/hail loss within 72 hours
   - Portal: https://pmfby.gov.in | Helpline: 14447
2. PM-KISAN Samman Nidhi:
   - Ministry: Ministry of Agriculture & Farmers Welfare
   - Category: "cash" | Status tag: "ACTIVE"
   - Benefit: ₹6,000/year (₹2,000 × 3 DBT installments; 24th installment released 30 Oct 2026)
   - Deadline: Rolling registration (e-KYC & Farmer ID where applicable)
   - Portal: https://pmkisan.gov.in | Helpline: 155261
3. PM Ujjwala Yojana (PMUY 2.0) & LPG Subsidy:
   - Ministry: Ministry of Petroleum & Natural Gas
   - Category: "shelter_fuel" | Status tag: "ACTIVE"
   - Benefit: Deposit-free LPG connection (₹2,050 central support) + targeted ₹300/cylinder subsidy
   - Deadline: Ongoing (Biometric Aadhaar Authentication mandatory since 1 Oct 2026 for subsidized refills)
   - Portal: https://pmuy.gov.in | Helpline: 14438
4. PM Garib Kalyan Anna Yojana (PMGKAY):
   - Ministry: Ministry of Consumer Affairs, Food & Public Distribution
   - Category: "cash" | Status tag: "ACTIVE"
   - Benefit: Free 35 kg/month (AAY family) or 5 kg/person/month (PHH) foodgrains
   - Deadline: Valid till 31 Dec 2028
   - Portal: https://dfpd.gov.in | Helpline: 1967
5. NSAP — Indira Gandhi National Old Age Pension (IGNOAPS):
   - Ministry: Ministry of Rural Development
   - Category: "pension_health" | Status tag: "ACTIVE"
   - Benefit: ₹200/month (age 60–79) / ₹500/month (age 80+) central share + State top-up
   - Deadline: Rolling year-round (apply via UMANG https://web.umang.gov.in or BDO)
   - Portal: https://www.myscheme.gov.in/schemes/nsap-ignoaps | Helpline: 1070
6. DAY-NULM Shelter for Urban Homeless (Rain Basera) & State Sheet Lahar Relief:
   - Ministry: Ministry of Housing & Urban Affairs / State Disaster Management Authority ({state_name})
   - Category: "shelter_fuel" | Status tag: "WINTER 24x7"
   - Benefit: Free 24×7 winter night shelter, bedding, blankets & food linkage
   - Deadline: Active 24×7 Winter Season
   - Portal: https://nulm.gov.in | Helpline: 112
7. e-Shram + PMSBY / PM-SYM / PM-JAY (Unorganized Workers Welfare):
   - Ministry: Ministry of Labour & Employment / National Health Authority
   - Category: "pension_health" | Status tag: "ACTIVE"
   - Benefit: ₹2 lakh accidental cover at ₹20/yr (PMSBY), ₹3,000/mo pension at 60 (PM-SYM), ₹5 lakh/yr hospitalization (Ayushman Bharat PM-JAY)
   - Deadline: Rolling registration
   - Portal: https://eshram.gov.in | Helpline: 14434

Task:
Select the 3 to 4 most relevant schemes from the verified reference above tailored specifically to the citizen's profile, occupation, state ({state_name}), and live weather.

Return STRICT JSON matching this exact schema:
{{
  "winter_advisory": "...",
  "schemes": [
    {{
      "title": "...",
      "ministry": "...",
      "category": "crop" | "cash" | "shelter_fuel" | "pension_health",
      "status_tag": "CLOSING SOON" | "ACTIVE" | "WINTER 24x7",
      "urgency": "HIGH" | "MEDIUM",
      "benefit_amount": "...",
      "deadline_or_validity": "...",
      "official_portal_url": "https://...",
      "helpline": "...",
      "why_eligible": "...",
      "winter_tip": "...",
      "required_docs": ["...", "...", "..."],
      "steps": ["...", "...", "..."],
      "spoken_summary": "...",
      "spoken_summary_hi": "..."
    }}
  ]
}}

Rules:
- Keep "category" strictly one of: "crop", "cash", "shelter_fuel", "pension_health".
- Keep "status_tag" strictly one of: "CLOSING SOON", "ACTIVE", "WINTER 24x7".
- Keep "urgency" strictly "HIGH" or "MEDIUM" (set "HIGH" when cold_wave_alert is true or deadline is 31 Dec 2026).
- Keep "official_portal_url" strictly a valid https://...gov.in URL from the reference above.
- ALWAYS write "spoken_summary_hi" in simple Hindi (Devanagari script, 2 sentences) so Amazon Polly can read it aloud even when a regional device voice is unavailable.
- Include 2 to 4 items in "required_docs" and 3 practical local items in "steps".
"""


def _build_emergency_fallback(
    parsed_profile: dict[str, Any],
    weather: dict[str, Any],
    language: str,
) -> tuple[str, list[dict[str, Any]]]:
    """Return a verified Dec-2026 cold-wave relief catalog if all Gemini models fail."""
    location = str(weather.get("location") or parsed_profile.get("district") or "your area")
    min_temp = weather.get("min_temp_c")
    cold_wave = bool(weather.get("cold_wave_alert"))
    primary_urgency = "HIGH" if cold_wave else "MEDIUM"

    if language == "hi":
        advisory = (
            f"{location} में न्यूनतम तापमान {min_temp}°C रहने से शीतलहर (पाला) की चेतावनी है। "
            "रबी फसल बीमा (PMFBY) की अंतिम तिथि 31 दिसंबर 2026 है; पाला नुकसान की सूचना 72 घंटे में 14447 पर दें और रैन बसेरा के लिए 112/1070 पर कॉल करें।"
            if cold_wave
            else f"{location} में शीतकालीन तापमान (न्यूनतम {min_temp}°C) को देखते हुए पात्र केंद्रीय व राज्य राहत योजनाओं का समय पर लाभ उठाएं।"
        )
        schemes = [
            {
                "title": "रबी PMFBY 2026–27 एवं RWBCIS मौसम आधारित फसल बीमा",
                "ministry": "कृषि एवं किसान कल्याण मंत्रालय",
                "category": "crop",
                "status_tag": "CLOSING SOON",
                "urgency": "HIGH",
                "benefit_amount": "1.5% प्रीमियम पर रबी फसल व 5% पर बागवानी (पाला/ओलावृष्टि) बीमा सुरक्षा",
                "deadline_or_validity": "31 दिसंबर 2026 (रबी कट-ऑफ; पाला नुकसान सूचना 72 घंटे के भीतर)",
                "official_portal_url": "https://pmfby.gov.in",
                "helpline": "14447",
                "why_eligible": "रबी मौसम 2026–27 में गेहूं, सरसों, आलू व बागवानी फसलों को पाला और शीतलहर से सुरक्षा प्रदान करता है।",
                "winter_tip": "पाला या शीतलहर से फसल क्षति होने पर 72 घंटे के अंदर टोल-फ्री नंबर 14447 या क्रॉप इंश्योरेंस ऐप पर क्लेम दर्ज करें।",
                "required_docs": ["आधार कार्ड", "खसरा / खतौनी भूमि रिकॉर्ड", "बैंक पासबुक", "बुवाई प्रमाणपत्र"],
                "steps": [
                    "31 दिसंबर 2026 से पहले pmfby.gov.in या नज़दीकी बैंक/CSC केंद्र से रबी बीमा पंजीकरण कराएं।",
                    "फसल नुकसान होने पर 72 घंटे के भीतर 14447 पर कॉल करके या ऐप से फोटो अपलोड कर सूचना दें।",
                    "कृषि समन्वयक या पटवारी से संयुक्त क्षति सर्वेक्षण की पुष्टि कराएं।",
                ],
                "spoken_summary": (
                    "रबी फसल बीमा योजना PMFBY 2026-27 की अंतिम तिथि 31 दिसंबर 2026 है। "
                    "पाला या शीतलहर से फसल नुकसान होने पर 72 घंटे के भीतर हेल्पलाइन 14447 पर सूचना जरूर दर्ज कराएं।"
                ),
                "spoken_summary_hi": (
                    "रबी फसल बीमा योजना PMFBY 2026-27 की अंतिम तिथि 31 दिसंबर 2026 है। "
                    "पाला से फसल नुकसान होने पर 72 घंटे में 14447 पर सूचना दें।"
                ),
            },
            {
                "title": "DAY-NULM रैन बसेरा (रात्रि आश्रय) एवं राज्य शीतलहर राहत",
                "ministry": "आवासन और शहरी कार्य मंत्रालय / राज्य आपदा प्राधिकरण",
                "category": "shelter_fuel",
                "status_tag": "WINTER 24x7",
                "urgency": primary_urgency,
                "benefit_amount": "नि:शुल्क 24×7 शीतकालीन आश्रय, गर्म कंबल, बिस्तर एवं भोजन सहायता",
                "deadline_or_validity": "संपूर्ण शीत ऋतु में 24×7 सक्रिय",
                "official_portal_url": "https://nulm.gov.in",
                "helpline": "1070",
                "why_eligible": "शीतलहर के दौरान सभी जरूरतमंद नागरिकों, प्रवासी श्रमिकों व आश्रयहीन व्यक्तियों के लिए तत्काल सुरक्षित आश्रय उपलब्ध है।",
                "winter_tip": "रात में खुले में न सोएं; नज़दीकी नगर निगम या ब्लॉक रैन बसेरा में नि:शुल्क बिस्तर व कंबल लें या 112/1070 पर कॉल करें।",
                "required_docs": ["आधार कार्ड / स्थानीय पहचान पत्र (आपात आश्रय हेतु अनिवार्य नहीं)"],
                "steps": [
                    "नज़दीकी रैन बसेरा, नगर निकाय या पंचायत राहत केंद्र पर पहुंचें।",
                    "पहचान के लिए आधार दिखाएं (दस्तावेज़ न होने पर भी आपात आश्रय मिलता है)।",
                    "कंबल या अलाव सहायता के लिए राज्य आपदा हेल्पलाइन 1070 या 112 पर कॉल करें।",
                ],
                "spoken_summary": (
                    f"{location} में ठंड और शीतलहर से बचाव के लिए 24 घंटे रैन बसेरा और कंबल सहायता सक्रिय है। "
                    "तुरंत आश्रय के लिए आपदा हेल्पलाइन 1070 या 112 पर कॉल करें।"
                ),
                "spoken_summary_hi": (
                    f"{location} में ठंड से बचाव के लिए 24 घंटे रैन बसेरा और कंबल सहायता सक्रिय है। "
                    "तुरंत मदद के लिए 1070 या 112 पर कॉल करें।"
                ),
            },
            {
                "title": "प्रधानमंत्री उज्ज्वला योजना (PMUY 2.0) एवं ₹300 एलपीजी सब्सिडी",
                "ministry": "पेट्रोलियम एवं प्राकृतिक गैस मंत्रालय",
                "category": "shelter_fuel",
                "status_tag": "ACTIVE",
                "urgency": primary_urgency,
                "benefit_amount": "नि:शुल्क कनेक्शन (₹2,050 सहायता) + ₹300 प्रति सिलेंडर लक्षित सब्सिडी",
                "deadline_or_validity": "निरंतर (1 अक्टूबर 2026 से सब्सिडी रीफिल हेतु बायोमेट्रिक आधार अनिवार्य)",
                "official_portal_url": "https://pmuy.gov.in",
                "helpline": "14438",
                "why_eligible": "पात्र गरीब एवं राशन कार्ड धारक परिवारों को सर्दियों में सुरक्षित, धुआं-रहित ईंधन व सब्सिडी युक्त गैस मिलती है।",
                "winter_tip": "बंद कमरे में कोयला या लकड़ी न जलाएं; 1 अक्टूबर 2026 से ₹300 सब्सिडी के लिए गैस एजेंसी पर बायोमेट्रिक आधार सत्यापन जरूर पूरा रखें।",
                "required_docs": ["आधार कार्ड (बायोमेट्रिक ई-केवाईसी)", "राशन कार्ड", "बैंक पासबुक"],
                "steps": [
                    "नज़दीकी एलपीजी वितरक के पास जाकर बायोमेट्रिक आधार प्रमाणीकरण (e-KYC) पूरा करें।",
                    "pmuy.gov.in या एजेंसी काउंटर पर उज्ज्वला कनेक्शन/रीफिल सब्सिडी स्टेटस जांचें।",
                    "14438 या 1800-2333-555 हेल्पलाइन से सब्सिडी युक्त रीफिल बुक करें।",
                ],
                "spoken_summary": (
                    "उज्ज्वला योजना में पात्र परिवारों को प्रति सिलेंडर 300 रुपये की सब्सिडी मिलती है। "
                    "1 अक्टूबर 2026 से सब्सिडी के लिए गैस एजेंसी पर बायोमेट्रिक आधार सत्यापन जरूर करा लें।"
                ),
                "spoken_summary_hi": (
                    "उज्ज्वला योजना में प्रति सिलेंडर 300 रुपये की सब्सिडी मिलती है। "
                    "सब्सिडी के लिए गैस एजेंसी पर बायोमेट्रिक आधार सत्यापन जरूर कराएं।"
                ),
            },
            {
                "title": "PM-KISAN सम्मान निधि / PMGKAY मुफ्त राशन सहायता",
                "ministry": "कृषि मंत्रालय / खाद्य एवं सार्वजनिक वितरण विभाग",
                "category": "cash",
                "status_tag": "ACTIVE",
                "urgency": "MEDIUM",
                "benefit_amount": "₹6,000/वर्ष DBT सहायता (PM-KISAN) + 5 किग्रा/व्यक्ति या 35 किग्रा/परिवार मुफ्त राशन",
                "deadline_or_validity": "PM-KISAN निरंतर · PMGKAY 31 दिसंबर 2028 तक वैध",
                "official_portal_url": "https://pmkisan.gov.in",
                "helpline": "155261",
                "why_eligible": "छोटे किसान और राशन कार्ड धारक परिवार सर्दियों में नियमित नकद सहायता व मुफ्त खाद्यान्न के पात्र हैं।",
                "winter_tip": "24वीं किस्त (30 अक्टूबर 2026 को जारी) और आगामी किस्तों के लिए pmkisan.gov.in पर e-KYC व फार्मर आईडी सक्रिय रखें।",
                "required_docs": ["आधार कार्ड", "बैंक पासबुक (DBT सक्रिय)", "राशन कार्ड / भूमि अभिलेख"],
                "steps": [
                    "pmkisan.gov.in या CSC केंद्र पर जाकर e-KYC व लाभार्थी स्टेटस जांचें।",
                    "राशन के लिए नज़दीकी उचित मूल्य दुकान (FPS) पर आधार से खाद्यान्न प्राप्त करें।",
                    "समस्या होने पर PM-KISAN हेल्पलाइन 155261 या राशन हेल्पलाइन 1967 पर कॉल करें।",
                ],
                "spoken_summary": (
                    "PM-KISAN से सालाना 6000 रुपये और PMGKAY के तहत 31 दिसंबर 2028 तक मुफ्त राशन मिलता है। "
                    "नज़दीकी CSC केंद्र पर अपना आधार ई-केवाईसी जांच लें।"
                ),
                "spoken_summary_hi": (
                    "PM-KISAN से सालाना 6000 रुपये और PMGKAY में 2028 तक मुफ्त राशन मिलता है। "
                    "CSC केंद्र पर अपना ई-केवाईसी जांच लें।"
                ),
            },
        ]
        return advisory, schemes

    advisory = (
        f"Cold-wave alert active for {location} (low around {min_temp}°C). "
        "PMFBY Rabi 2026–27 enrollment closes 31 Dec 2026 — report frost crop loss within 72 hours on 14447, and dial 112/1070 for 24x7 Rain Basera shelter."
        if cold_wave
        else f"Winter advisory for {location} (low around {min_temp}°C). Review verified December 2026 central & state winter relief schemes below."
    )
    schemes = [
        {
            "title": "PMFBY (Rabi 2026–27) & RWBCIS Weather-Based Crop Insurance",
            "ministry": "Ministry of Agriculture & Farmers Welfare",
            "category": "crop",
            "status_tag": "CLOSING SOON",
            "urgency": "HIGH",
            "benefit_amount": "Full crop-loss & frost cover at 1.5% Rabi grain / 5% horticulture premium",
            "deadline_or_validity": "31 Dec 2026 (Rabi Cut-off; 72-hour frost-loss reporting)",
            "official_portal_url": "https://pmfby.gov.in",
            "helpline": "14447",
            "why_eligible": "Covers Rabi 2026–27 crops and horticulture against frost, hail, and cold-wave stress.",
            "winter_tip": "Report localized frost or hail damage within 72 hours via helpline 14447 or the Crop Insurance app.",
            "required_docs": ["Aadhaar Card", "Land Record (Khatauni / LPC)", "Bank Passbook", "Sowing Certificate"],
            "steps": [
                "Enroll before 31 Dec 2026 via pmfby.gov.in, your bank branch, or nearest CSC.",
                "If frost damages crops, report loss within 72 hours on 14447 or the Crop Insurance app.",
                "Complete joint loss inspection with your local Agriculture Officer.",
            ],
            "spoken_summary": (
                "PMFBY Rabi 2026-27 enrollment closes on 31 December 2026 with 1.5 percent farmer premium for Rabi crops. "
                "Report any cold-wave frost damage within 72 hours on helpline 14447."
            ),
            "spoken_summary_hi": (
                "रबी फसल बीमा PMFBY 2026-27 की अंतिम तिथि 31 दिसंबर 2026 है। "
                "पाला से फसल नुकसान की सूचना 72 घंटे में 14447 पर दें।"
            ),
        },
        {
            "title": "DAY-NULM Shelter for Urban Homeless (Rain Basera) & Sheet Lahar Relief",
            "ministry": "Ministry of Housing & Urban Affairs / State SDMA",
            "category": "shelter_fuel",
            "status_tag": "WINTER 24x7",
            "urgency": primary_urgency,
            "benefit_amount": "Free 24x7 winter night shelter, bedding, blankets & food linkage",
            "deadline_or_validity": "Active 24x7 Winter Season",
            "official_portal_url": "https://nulm.gov.in",
            "helpline": "1070",
            "why_eligible": "Provides immediate winter shelter and blankets to vulnerable citizens, migrant workers, and travellers.",
            "winter_tip": "Reach the nearest Rain Basera before nightfall or dial 112 / 1070 for immediate blanket & shelter rescue.",
            "required_docs": ["Aadhaar or Local ID (optional for emergency shelter)"],
            "steps": [
                "Locate your nearest Municipal or Block Rain Basera shelter.",
                "Provide Aadhaar if available (emergency winter shelter is never denied without ID).",
                "Call State Disaster Helpline 1070 or 112 for blanket distribution or rescue.",
            ],
            "spoken_summary": (
                f"Free 24 by 7 Rain Basera night shelters, blankets, and food support are active in {location}. "
                "Call disaster helpline 1070 or 112 for immediate cold-wave shelter assistance."
            ),
            "spoken_summary_hi": (
                f"{location} में 24 घंटे रैन बसेरा और कंबल सहायता सक्रिय है। "
                "तुरंत सहायता के लिए 1070 या 112 पर कॉल करें।"
            ),
        },
        {
            "title": "PM Ujjwala Yojana (PMUY 2.0) & ₹300 LPG Subsidy",
            "ministry": "Ministry of Petroleum & Natural Gas",
            "category": "shelter_fuel",
            "status_tag": "ACTIVE",
            "urgency": primary_urgency,
            "benefit_amount": "Deposit-free connection (₹2,050 support) + ₹300/cylinder targeted subsidy",
            "deadline_or_validity": "Ongoing (Biometric Aadhaar Auth mandatory since 1 Oct 2026)",
            "official_portal_url": "https://pmuy.gov.in",
            "helpline": "14438",
            "why_eligible": "Eligible BPL and ration-card households receive subsidized clean LPG fuel during winter.",
            "winter_tip": "Avoid indoor coal/wood fires; ensure Biometric Aadhaar Authentication (mandatory since 1 Oct 2026) is completed at your distributor for ₹300 refills.",
            "required_docs": ["Aadhaar Card (Biometric e-KYC)", "Ration Card", "Bank Passbook"],
            "steps": [
                "Visit your LPG distributor to complete Biometric Aadhaar Authentication.",
                "Verify Ujjwala eligibility and DBT bank linkage at pmuy.gov.in.",
                "Book subsidized refills via your agency or helpline 14438 / 1800-2333-555.",
            ],
            "spoken_summary": (
                "PM Ujjwala Yojana provides a 300 rupee per cylinder subsidy for eligible households. "
                "Complete biometric Aadhaar authentication at your gas agency to keep receiving subsidized refills."
            ),
            "spoken_summary_hi": (
                "प्रधानमंत्री उज्ज्वला योजना में प्रति सिलेंडर 300 रुपये सब्सिडी मिलती है। "
                "1 अक्टूबर 2026 से सब्सिडी के लिए बायोमेट्रिक आधार सत्यापन जरूरी है।"
            ),
        },
        {
            "title": "PM-KISAN Samman Nidhi & PMGKAY Free Ration",
            "ministry": "Ministry of Agriculture / Dept. of Food & Public Distribution",
            "category": "cash",
            "status_tag": "ACTIVE",
            "urgency": "MEDIUM",
            "benefit_amount": "₹6,000/year DBT (PM-KISAN) + 5 kg/person or 35 kg/family free grain",
            "deadline_or_validity": "PM-KISAN Rolling · PMGKAY valid till 31 Dec 2028",
            "official_portal_url": "https://pmkisan.gov.in",
            "helpline": "155261",
            "why_eligible": "Supports small farmers and ration-card families with direct income transfers and free foodgrains.",
            "winter_tip": "Verify e-KYC & Farmer ID at pmkisan.gov.in (24th installment released 30 Oct 2026) and collect monthly PMGKAY rations via e-POS.",
            "required_docs": ["Aadhaar Card", "DBT-enabled Bank Passbook", "Ration Card / Land Record"],
            "steps": [
                "Verify PM-KISAN beneficiary & e-KYC status at pmkisan.gov.in or local CSC.",
                "Collect free monthly foodgrains at your Fair Price Shop under PMGKAY.",
                "Call 155261 (PM-KISAN) or 1967 (Ration) for grievance resolution.",
            ],
            "spoken_summary": (
                "PM-KISAN provides 6,000 rupees yearly in three installments and PMGKAY offers free monthly rations through December 2028. "
                "Check your e-KYC status at pmkisan.gov.in or your nearest CSC."
            ),
            "spoken_summary_hi": (
                "PM-KISAN से सालाना 6000 रुपये और PMGKAY से 31 दिसंबर 2028 तक मुफ्त राशन मिलता है। "
                "अपने नजदीकी CSC पर ई-केवाईसी जांचें।"
            ),
        },
    ]
    return advisory, schemes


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
    try:
        gemini_result, succeeded_model = call_gemini_json_with_meta(
            parts=[{"text": prompt}]
        )
        winter_advisory = str(gemini_result.get("winter_advisory") or "").strip()
        schemes = gemini_result.get("schemes") or []
        matcher_source = f"gemini:{succeeded_model}"
        if not schemes:
            raise RuntimeError(f"Gemini ({succeeded_model}) returned empty schemes list.")
    except Exception as exc:
        print(
            f"[SchemeMatcherFn] Gemini failover exhausted for job_id={job_id}; "
            f"activating emergency_fallback. Reason: {exc}"
        )
        winter_advisory, schemes = _build_emergency_fallback(
            parsed_profile=parsed_profile,
            weather=weather,
            language=language,
        )
        matcher_source = "emergency_fallback"

    table = get_jobs_table()
    table.update_item(
        Key={"job_id": job_id},
        UpdateExpression=(
            "SET #st = :st, weather = :weather, winter_advisory = :advisory, "
            "schemes = :schemes, matcher_source = :ms, updated_at = :ts"
        ),
        ExpressionAttributeNames={"#st": "status"},
        ExpressionAttributeValues={
            ":st": "COMPLETED",
            ":weather": to_dynamodb_safe(weather),
            ":advisory": winter_advisory,
            ":schemes": to_dynamodb_safe(schemes),
            ":ms": matcher_source,
            ":ts": utc_now_iso(),
        },
    )

    return {
        "job_id": job_id,
        "status": "COMPLETED",
        "weather": weather,
        "schemes_count": len(schemes),
        "matcher_source": matcher_source,
    }
