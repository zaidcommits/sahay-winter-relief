export type LanguageCode = "hi" | "en" | "bn" | "ta" | "te" | "mr";

export type RoutePath = "/" | "/cold-wave" | "/emergency";

export type JobStatus = "PENDING" | "PARSED" | "COMPLETED" | "FAILED";

export type SchemeCategory =
  | "crop"
  | "cash"
  | "shelter_fuel"
  | "pension_health";

export type SchemeStatusTag = "CLOSING SOON" | "ACTIVE" | "WINTER 24x7";

export interface IntakeHints {
  source: "upload" | "voice" | "visual";
  role?: string;
  need?: string;
  state?: string;
  district?: string;
  transcript?: string;
}

export interface ParsedProfile {
  name?: string;
  state?: string;
  district?: string;
  occupation?: string;
  annual_income_inr?: string;
  category?: string;
  document_type?: string;
  summary?: string;
}

export interface WeatherData {
  location?: string;
  latitude?: number;
  longitude?: number;
  current_temp_c?: number;
  min_temp_c?: number;
  max_temp_c?: number;
  wind_speed_kmh?: number;
  cold_wave_alert?: boolean;
  source?: string;
}

export interface ReliefScheme {
  title: string;
  ministry?: string;
  category?: SchemeCategory | string;
  status_tag?: SchemeStatusTag | string;
  urgency: "HIGH" | "MEDIUM" | string;
  benefit_amount?: string;
  deadline_or_validity?: string;
  official_portal_url?: string;
  helpline?: string;
  why_eligible: string;
  winter_tip: string;
  required_docs?: string[];
  steps: string[];
  spoken_summary: string;
  spoken_summary_hi?: string;
}

export interface JobRecord {
  job_id: string;
  status: JobStatus;
  language?: string;
  filename?: string;
  s3_key?: string;
  created_at?: string;
  updated_at?: string;
  intake_hints?: IntakeHints;
  parser_source?: string;
  parsed_profile?: ParsedProfile;
  weather?: WeatherData;
  winter_advisory?: string;
  schemes?: ReliefScheme[];
  matcher_source?: string;
  error?: string;
}

export interface UploadUrlResponse {
  job_id: string;
  upload_url: string;
  s3_key: string;
}

export interface SpeakResponse {
  audio_base64: string;
  content_type: string;
  voice_used?: string;
  engine_used?: string;
}

export interface WatchLocationWeather {
  id: string;
  name: string;
  stateShort: string;
  lat: number;
  lon: number;
  currentTempC: number;
  minTempC: number;
  maxTempC: number;
  windSpeedKmh: number;
  isColdWave: boolean;
  isFreezing: boolean;
  isFallback: boolean;
}

export interface DailyForecastPoint {
  date: string;
  dayLabel: string;
  minTempC: number;
  maxTempC: number;
}

export type AssistedRoleId =
  | "farmer"
  | "worker"
  | "senior"
  | "widow"
  | "homeless";

export type AssistedNeedId =
  | "frost"
  | "blanket"
  | "shelter"
  | "pension_fuel";

export interface AssistedExamplePreset {
  id: string;
  name: string;
  state: string;
  district: string;
  roleId: AssistedRoleId;
  needId: AssistedNeedId;
  note: string;
}

export interface AssistedCitizenSubmission {
  name?: string;
  state: string;
  district?: string;
  roleValue: string;
  needValue: string;
  note?: string;
}

export interface SavedReliefEntry {
  job: JobRecord;
  savedAt: string;
  durationSec?: number;
}
