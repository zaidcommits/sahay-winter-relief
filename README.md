# Sahay.AI

**A multilingual winter relief navigator built on serverless AWS.**

[Live App (AWS)](https://law5nej6k2hjwgqfrxbptakolq0atoem.lambda-url.ap-southeast-2.on.aws/) · [Demo Video (https://www.youtube.com/watch?v=dYDK9_aqbxc)*](#) · Built for **WeMakeDevs × AWS Winter Hacks 2026** by **IAM ELITE**

---

## The Problem

Every December and January, severe cold waves sweep across North and Eastern India. When frost damages Rabi crops in Bihar or nighttime temperatures drop across Uttar Pradesh and Kashmir, relief schemes *do* exist—crop insurance windows under PMFBY, district blanket drives, night shelters, and winter pensions.

The gap is rarely the absence of schemes. It is access. Eligibility rules live inside scattered state portals and dense English PDFs, which leaves the people who need help most—farmers, daily-wage workers, senior citizens, and local ward volunteers—with no straightforward way to find out what they qualify for right now.

**Sahay.AI** bridges that gap. A citizen or volunteer can speak their situation, upload a document photo, or fill in a short form in Hindi or English. Within seconds, the app pulls live weather for their exact district, matches active winter relief schemes with required documents, and reads the next steps aloud in natural Hindi.

---

## What Users Can Do

1. **Share their situation in the way that feels easiest**
   - **Speak directly:** Use browser voice capture (over HTTPS) in Hindi or English without typing.
   - **Quick Citizen Details:** Enter state, district, occupation, and urgent winter need in an editable form—useful for family members or community volunteers helping someone apply. Subtle prefill examples are included at the bottom so first-time visitors can test the flow without guessing.
   - **Upload a document or photo:** Send an ID, ration card, or handwritten note directly to Amazon S3 via presigned URLs.

2. **See local cold-wave context & active schemes**
   - Tracks progress cleanly in three steps (*Reading your request → Checking local cold-wave weather → Matching active relief schemes*).
   - Pulls live temperature and minimum forecast data for the user's actual district via Open-Meteo rather than generic state averages.
   - Lists matched winter schemes alongside eligibility criteria, active validity status, and required documents.

3. **Listen instead of reading**
   - Generates natural spoken Hindi guidance using **Amazon Polly** (`Kiara` generative voice) so low-literacy users can hear their relief steps clearly on any phone.

---

## Architecture

Everything—including the React frontend, API layer, async workflow, storage, and IAM policies—deploys from a single **AWS CDK** stack (`SahayWinterStack`) in `ap-southeast-2`.

```text
Browser (React + TypeScript + Vite)
 ├── HTTPS (UI)  ──▶ Lambda Function URL (FrontendHostFn) ──▶ Private S3 (frontend/dist)
 └── HTTPS (API) ──▶ API Gateway (HTTP API v2)
                       ├── POST /upload-url  ──▶ UploadUrlFn  ──▶ Presigned S3 PUT
                       ├── GET  /status/{id} ──▶ StatusFn     ──▶ DynamoDB (SahayWinterJobs)
                       └── POST /speak       ──▶ AudioGuideFn ──▶ Amazon Polly (Kiara)

Async Processing Pipeline:
S3 Upload (uploads/*) ──▶ EventBridge ──▶ Step Functions
                                            ├── 1. DocParserFn (Gemini + UTF-8 intake hints)
                                            ├── 2. SchemeMatcherFn (Open-Meteo + Gemini)
                                            └── On Error ──▶ MarkFailedFn
                                                   └── Updates DynamoDB job state
```

### AWS Services Used

| Service | Purpose in Sahay.AI |
| :--- | :--- |
| **AWS CDK (Python)** | Defines the full stack reproducibly in `backend/sahay_winter_stack.py`. |
| **AWS Lambda Function URL** | Serves the built SPA over HTTPS with warm in-memory caching and SPA fallback routing—giving us HTTPS for the browser microphone without exposing a public S3 bucket. |
| **Amazon S3** | Two private buckets: one for static frontend assets and one for citizen uploads (with EventBridge notifications enabled). |
| **Amazon API Gateway (HTTP v2)** | Low-latency CORS-enabled routes for presigned uploads, status polling, and audio synthesis. |
| **AWS Lambda (Python 3.12)** | Eight focused handlers for uploads, document/hint parsing, scheme matching, polling, failure tracking, Polly synthesis, and static hosting. |
| **Amazon EventBridge & Step Functions** | Decouples file upload from AI extraction and weather lookups so slow regional networks or model latency never time out API Gateway. |
| **Amazon DynamoDB** | Stores job lifecycle states (`PENDING`, `PROCESSING`, `COMPLETED`, `FAILED`), parsed profiles, district weather, and matched schemes. |
| **Amazon Polly** | Synthesizes natural Hindi speech (`Kiara` generative engine) on demand. |

---

## Key Engineering Decisions

A few practical challenges came up while building and testing real Hindi flows end-to-end:

- **Passing structured `intake_hints` alongside visual uploads:** Early voice tests showed that relying solely on an uploaded canvas image could miss regional district names in Devanagari and fall back to a default city. We updated `DocParserFn` to combine the uploaded image with sanitized UTF-8 `intake_hints` (district, state, role, need, and spoken transcript), ensuring district-accurate weather and scheme results (for example, Bhagalpur wheat frost relief).
- **Hardening Indic UTF-8 & base64 payloads:** API Gateway can base64-encode non-ASCII payloads, and Hindi filenames can break naive S3 key sanitization. We added UTF-8-safe decoding in `common.py`, separate stem/extension filename sanitization in `upload_url.py`, and DynamoDB `Decimal`/null normalization.
- **HTTPS static hosting inside CDK:** Browser Web Speech API requires HTTPS, and plain S3 static website endpoints are HTTP-only. Serving `frontend/dist` from a private S3 bucket through `FrontendHostFn` + a Lambda Function URL keeps the entire app 100% inside AWS CDK with HTTPS, immutable `/assets/*` caching, and zero public bucket exposure.

---

## Project Structure

```text
sahay-winter-relief/
├── backend/
│   ├── app.py                     # CDK entry point
│   ├── sahay_winter_stack.py      # Complete AWS infrastructure definition
│   └── lambdas/
│       ├── common.py              # CORS, UTF-8/base64 parsing, DynamoDB sanitization
│       ├── upload_url.py          # Presigned S3 upload URLs & intake hint validation
│       ├── doc_parser.py          # Profile extraction (Gemini + intake_hints)
│       ├── scheme_matcher.py      # Open-Meteo weather lookup & active scheme matching
│       ├── status.py              # Job status and result retrieval
│       ├── audio_guide.py         # Amazon Polly Hindi voice synthesis
│       ├── mark_failed.py         # Step Functions error handler
│       └── frontend_host.py       # Private S3 SPA server via Lambda Function URL
└── frontend/
    └── src/
        ├── App.tsx                # Intake orchestration, polling, language state
        ├── components/            # Citizen intake form, 3-step tracker, scheme cards
        ├── i18n/translations.ts   # English & Hindi localization
        ├── services/api.ts        # Typed API Gateway client
        └── utils/                 # Voice/visual intake packaging helpers
```

---

## Running Locally & Deploying

### Prerequisites
- Node.js 20+
- Python 3.12+ and AWS CDK (`npm install -g aws-cdk`)
- Configured AWS CLI credentials (`aws sts get-caller-identity`)
- `GEMINI_API_KEY` set in your environment

### Local Frontend Development
```bash
cd frontend
npm install
# Add frontend/.env:
# VITE_API_BASE_URL=[https://ag92gv700f.execute-api.ap-southeast-2.amazonaws.com](https://ag92gv700f.execute-api.ap-southeast-2.amazonaws.com)
npm run dev
```

### Full Serverless Deployment (AWS CDK)
```bash
# 1. Build the production React bundle
cd frontend
npm run build

# 2. Deploy backend + HTTPS frontend hosting in one command
cd ../backend
python -m venv .venv
# Windows: .venv\Scripts\activate  |  macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
cdk bootstrap
cdk deploy
```

CDK outputs `FrontendUrl` (the live HTTPS application) and `ApiEndpointUrl` upon completion.

---

## AI Tools Disclosure

In accordance with WeMakeDevs AWS Winter Hacks guidelines:
- **Google Antigravity:** Used for AI-assisted implementation, CDK debugging, Lambda unit tests, and end-to-end live verification.
- **Gemini API (`gemini-3.5-flash-lite` with fallback routing):** Used at runtime for structured citizen intake extraction and localized winter scheme matching.
- **Google Stitch:** Used during early UI layout and color-system exploration.
