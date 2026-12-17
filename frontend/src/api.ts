import type {
  IntakeHints,
  JobRecord,
  LanguageCode,
  SpeakResponse,
  UploadUrlResponse,
} from "./types";

function getApiBaseUrl(): string {
  const raw = import.meta.env.VITE_API_BASE_URL;
  if (!raw) {
    throw new Error(
      "VITE_API_BASE_URL is not configured. Check frontend/.env."
    );
  }
  return raw.replace(/\/+$/, "");
}

async function parseErrorMessage(resp: Response): Promise<string> {
  try {
    const data = (await resp.json()) as { error?: string; message?: string };
    return data.error || data.message || `Request failed (${resp.status})`;
  } catch {
    return `Request failed with HTTP ${resp.status}`;
  }
}

export async function requestUploadUrl(
  filename: string,
  contentType: string,
  language: LanguageCode,
  intakeHints?: IntakeHints
): Promise<UploadUrlResponse> {
  const baseUrl = getApiBaseUrl();
  const payload: Record<string, unknown> = {
    filename,
    content_type: contentType || "application/octet-stream",
    language,
  };
  if (intakeHints) {
    payload.intake_hints = intakeHints;
  }

  const resp = await fetch(`${baseUrl}/upload-url`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!resp.ok) {
    throw new Error(await parseErrorMessage(resp));
  }
  return (await resp.json()) as UploadUrlResponse;
}

export async function uploadFileToS3(
  uploadUrl: string,
  file: File
): Promise<void> {
  // Intentionally omit extra auth or custom headers so S3 SigV4 signature stays valid.
  const resp = await fetch(uploadUrl, {
    method: "PUT",
    body: file,
  });

  if (!resp.ok) {
    throw new Error(`Direct S3 upload failed (HTTP ${resp.status}).`);
  }
}

export async function getJobStatus(jobId: string): Promise<JobRecord> {
  const baseUrl = getApiBaseUrl();
  const resp = await fetch(`${baseUrl}/status/${encodeURIComponent(jobId)}`, {
    method: "GET",
  });

  if (!resp.ok) {
    throw new Error(await parseErrorMessage(resp));
  }
  return (await resp.json()) as JobRecord;
}

export async function synthesizeSpeech(
  text: string,
  language: "hi" | "en"
): Promise<SpeakResponse> {
  const baseUrl = getApiBaseUrl();
  const resp = await fetch(`${baseUrl}/speak`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, language }),
  });

  if (!resp.ok) {
    throw new Error(await parseErrorMessage(resp));
  }
  return (await resp.json()) as SpeakResponse;
}
