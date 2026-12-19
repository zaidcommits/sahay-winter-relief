# Sahay.AI — Multilingual Serverless Winter Relief Navigator

**Live App (AWS):** https://law5nej6k2hjwgqfrxbptakolq0atoem.lambda-url.ap-southeast-2.on.aws/  
**Demo Video:** _[Add Public/Unlisted YouTube Link (<3 min)]_  
**Built For:** WeMakeDevs × AWS Winter Hacks (Dec 17–20, 2026) | **Team:** IAM ELITE

Sahay.AI connects citizens affected by severe winter cold waves across India—farmers facing crop frost, daily-wage workers, senior citizens, and unhoused households—with live district weather alerts, active government relief schemes, required document checklists, and spoken regional audio guides. The entire application runs serverless on AWS from a single AWS CDK stack (`SahayWinterStack` in `ap-southeast-2`).

---

## Why Sahay.AI?

Every winter, cold waves and frost trigger emergency relief drives, crop insurance windows (such as PMFBY Rabi), night shelters, blanket distribution, and winter pensions. Yet the people who need them most rarely access them because portals are fragmented across state websites, written in dense English bureaucracy, and inaccessible to low-literacy or mobile-first citizens.

Sahay.AI turns a 30-second interaction—by **voice**, **document/photo upload**, or a **guided Citizen Details form**—into localized, actionable winter relief guidance that citizens or ward/ASHA volunteers can listen to aloud in natural Hindi.

---

## Key Features

- **Citizen-First Intake (3 Modes):**
  - **Voice Intake (`Speak Problem`):** Browser Web Speech API capture served over HTTPS so users can describe their winter situation naturally in Hindi or English.
  - **Quick Citizen Details (Assisted Entry):** Editable form for state, district, occupation/role, urgent winter need, and optional notes—with subtle 1-click example prefills that populate editable fields for first-time visitors.
  - **Document / Photo Upload:** Direct-to-S3 presigned uploads for certificates, IDs, or handwritten requests.
- **District-Accurate Cold-Wave Context:** Extracts the user's exact state, district, and need from both visual inputs and structured UTF-8 `intake_hints`, then fetches real-time local temperature and forecast data via Open-Meteo.
- **Active Scheme Matching & Document Guidance:** Returns relevant central and state winter relief schemes with eligibility context, active validity details, and required document checklists.
- **Audio-First Accessibility (Amazon Polly):** Converts matched scheme instructions into natural spoken Hindi using Amazon Polly's generative `Kiara` voice.
- **Live 3-Step Processing Tracker:** Transparent client-side polling (`Reading your request → Checking local cold-wave weather → Matching active relief schemes`) with friendly localized retry states and emergency helpline visibility.

---

## Architecture (100% Serverless AWS CDK)

```text
                       ┌─────────────────────────────────────────────┐
                       │          Citizen / Volunteer Browser        │
                       │        (React + TypeScript + Vite SPA)      │
                       └──────────┬────────────────────────┬─────────┘
                                  │ HTTPS (Static UI)      │ HTTPS (REST API + Direct S3 PUT)
                                  ▼                        ▼
              ┌───────────────────────────┐   ┌─────────────────────────────────┐
              │   AWS Lambda Function URL │   │   Amazon API Gateway (HTTP v2)  │
              │     (FrontendHostFn)      │   │  POST /upload-url               │
              └─────────────┬─────────────┘   │  GET  /status/{job_id}          │
                            │                 │  POST /speak                    │
                            ▼                 └───────┬──────────┬──────────┬───┘
              ┌───────────────────────────┐           │          │          │
              │ Private Amazon S3 Bucket  │           ▼          ▼          ▼
              │  (SahayFrontendBucket)    │   ┌────────────┐ ┌────────┐ ┌──────────────┐
              └───────────────────────────┘   │UploadUrlFn │ │StatusFn│ │AudioGuideFn  │
                                              └─────┬──────┘ └───┬────┘ └──────┬───────┘
                                                    │            │             │
                                        Presigned PUT            │             ▼
                                                    ▼            │      ┌──────────────┐
                                              ┌───────────┐      │      │ Amazon Polly │
                                              │ Amazon S3 │      │      │(Kiara Gen AI)│
                                              │ (Uploads) │      │      └──────────────┘
                                              └─────┬─────┘      │
                                                    │ S3 Event   │
                                                    ▼            │
                                              ┌──────────────┐   │
                                              │ EventBridge  │   │
                                              └──────┬───────┘   │
                                                     ▼           │
                                              ┌──────────────┐   │
                                              │Step Functions│   │
                                              └──────┬───────┘   │
                                                     │           │
                         ┌───────────────────────────┼───────────┘
                         ▼                           ▼
              ┌────────────────────┐      ┌──────────────────────┐      ┌───────────────┐
              │    DocParserFn     │─────▶│   SchemeMatcherFn    │─────▶│   DynamoDB    │
              │ (Gemini + hints)   │      │ (Open-Meteo + Gemini)│      │(SahayWinter   │
              └────────────────────┘      └──────────┬───────────┘      │    Jobs)      │
                         │                           │ On Error         └───────────────┘
                         └──────────────┬────────────┘
                                        ▼
                               ┌────────────────┐
                               │  MarkFailedFn  │
                               └────────────────┘
```

### AWS Services Breakdown

| AWS Service | Component in `SahayWinterStack` | Role |
| :--- | :--- | :--- |
| **AWS CDK (Python)** | `backend/sahay_winter_stack.py` | Provisions the entire frontend hosting, API, storage, workflow, and IAM permissions as Infrastructure as Code. |
| **AWS Lambda Function URL** | `FrontendHostFn` | Serves `frontend/dist` over HTTPS with warm in-memory caching, MIME/base64 handling, and SPA fallback (enabling Web Speech API mic access). |
| **Amazon S3** | `SahayFrontendBucket` & `SahayWinterUploads` | Private static asset storage (all public access blocked) and presigned intake upload storage with EventBridge notifications enabled. |
| **Amazon API Gateway (HTTP API v2)** | `SahayHttpApi` | Exposes CORS-enabled `POST /upload-url`, `GET /status/{job_id}`, and `POST /speak` endpoints. |
| **AWS Lambda (Python 3.12)** | 8 specialized functions | Handles upload presigning, UTF-8 intake parsing, scheme/weather matching, job polling, error capture, Polly audio synthesis, and static frontend hosting. |
| **Amazon EventBridge** | Upload trigger rule | Captures S3 `Object Created` events under `uploads/` and launches asynchronous processing automatically. |
| **AWS Step Functions** | `SahayWinterWorkflow` | Orchestrates `DocParserFn → SchemeMatcherFn` with catch-and-fail routing into `MarkFailedFn`. |
| **Amazon DynamoDB** | `SahayWinterJobs` | Persists job lifecycle (`PENDING` → `PROCESSING` → `COMPLETED` / `FAILED`), extracted citizen profiles, weather context, and matched schemes. |
| **Amazon Polly** | `AudioGuideFn` | Generates natural regional audio guidance using the `Kiara` generative voice engine. |

---

## Repository Structure

```text
sahay-winter-relief/
├── backend/
│   ├── app.py                        # AWS CDK app entry point
│   ├── sahay_winter_stack.py         # Full AWS infrastructure stack (ap-southeast-2)
│   └── lambdas/
│       ├── common.py                 # Shared CORS, base64/UTF-8 parsing, DynamoDB helpers
│       ├── upload_url.py             # Generates presigned S3 upload URLs & stores intake_hints
│       ├── doc_parser.py             # Extracts district/state/occupation/need via Gemini + hints
│       ├── scheme_matcher.py         # Fetches Open-Meteo weather & matches active winter schemes
│       ├── status.py                 # Returns job status and matched results from DynamoDB
│       ├── audio_guide.py            # Synthesizes regional guidance via Amazon Polly
│       ├── mark_failed.py            # Step Functions failure handler
│       └── frontend_host.py          # Serves private S3 SPA build over HTTPS via Function URL
└── frontend/
    └── src/
        ├── App.tsx                   # Intake orchestration, polling, and language state
        ├── components/               # Citizen intake form, 3-step progress view, scheme cards
        ├── i18n/translations.ts      # English & Hindi (multi-language) UI copy
        ├── services/api.ts           # Typed API Gateway client
        └── utils/demoCertificate.ts  # Client-side voice/visual intake image packaging
```

---

## Local Development & AWS Deployment

### Prerequisites
- Node.js 20+ and npm
- Python 3.12+ and AWS CDK CLI (`npm install -g aws-cdk`)
- AWS CLI configured with credentials for your target region (deployed in `ap-southeast-2`)
- A Gemini API key set as `GEMINI_API_KEY`

### 1. Run Frontend Locally
```bash
cd frontend
npm install
# Create frontend/.env with:
# VITE_API_BASE_URL=[https://ag92gv700f.execute-api.ap-southeast-2.amazonaws.com](https://ag92gv700f.execute-api.ap-southeast-2.amazonaws.com)
npm run dev
```

### 2. Build Frontend & Deploy Full Stack via AWS CDK
```bash
# Build production SPA bundle pointing to your API Gateway URL
cd frontend
npm run build

# Deploy full serverless stack (API, S3, DynamoDB, Step Functions, Polly, and HTTPS Frontend URL)
cd ../backend
python -m venv .venv
# Activate .venv (Windows: .venv\Scripts\activate | macOS/Linux: source .venv/bin/activate)
pip install -r requirements.txt
cdk bootstrap
cdk deploy
```
After deployment, CDK prints `FrontendUrl` (your live HTTPS app URL) and `ApiEndpointUrl`.

---

## AI Tools Used

Per WeMakeDevs AWS Winter Hacks disclosure guidelines, the following AI tools were used during development and runtime:
- **Google Antigravity:** AI-assisted coding, AWS CDK deployment troubleshooting, Lambda hardening, and end-to-end smoke testing.
- **Gemini API (`gemini-3.5-flash-lite` with fallback routing):** Runtime structured extraction of citizen profiles/intake hints and localized winter scheme matching.
- **Google Stitch:** Early visual layout and UI design system exploration.
