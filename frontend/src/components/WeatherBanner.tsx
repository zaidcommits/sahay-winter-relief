import { useEffect, useState } from "react";
import {
  Loader2,
  MapPin,
  ShieldAlert,
  Snowflake,
  Square,
  Thermometer,
  UserCheck,
  Volume2,
  Wind,
} from "lucide-react";
import { useI18n } from "../i18n/translations";
import { fetchSevenDayForecast } from "../utils/openMeteo";
import type {
  DailyForecastPoint,
  LanguageCode,
  ParsedProfile,
  WeatherData,
} from "../types";
import type { AudioState } from "./SchemeCard";
import { SevenDayChart } from "./SevenDayChart";

interface WeatherBannerProps {
  language: LanguageCode;
  weather: WeatherData;
  profile?: ParsedProfile;
  winterAdvisory?: string;
  briefAudioState: AudioState;
  onToggleBriefAudio: () => void;
}

export function WeatherBanner({
  language,
  weather,
  profile,
  winterAdvisory,
  briefAudioState,
  onToggleBriefAudio,
}: WeatherBannerProps) {
  const t = useI18n(language);
  const [forecastPoints, setForecastPoints] = useState<DailyForecastPoint[]>([]);
  const [forecastFallback, setForecastFallback] = useState(false);

  const lat = weather.latitude ?? 25.5941;
  const lon = weather.longitude ?? 85.1376;

  useEffect(() => {
    let active = true;
    fetchSevenDayForecast(lat, lon).then((res) => {
      if (!active) return;
      setForecastPoints(res.points);
      setForecastFallback(res.isFallback);
    });
    return () => {
      active = false;
    };
  }, [lat, lon]);

  const isColdWave = Boolean(weather.cold_wave_alert);
  const extractedLocation = [profile?.district, profile?.state]
    .filter(Boolean)
    .join(", ");
  const displayLocation =
    extractedLocation || weather.location || "Matched Region";

  const profileChips = [
    { label: "Name", value: profile?.name },
    { label: "District / State", value: extractedLocation },
    { label: "Occupation", value: profile?.occupation },
    { label: "Annual Income", value: profile?.annual_income_inr },
    { label: "Category", value: profile?.category },
    { label: "Document Type", value: profile?.document_type },
  ].filter((c) => Boolean(c.value));

  return (
    <section
      className={`print-card rounded-[16px] border overflow-hidden shadow-[0_1px_2px_rgba(12,34,59,0.04),0_6px_16px_rgba(12,34,59,0.035)] ${
        isColdWave
          ? "border-[#D97706] bg-gradient-to-br from-[#FFEDE3]/55 via-[#FFFFFF] to-[#FFEDEA]/45"
          : "border-[#DCE6F2] bg-[#FFFFFF]"
      }`}
    >
      <div className="p-5 sm:p-6 space-y-5">
        {profileChips.length > 0 && (
          <div className="arctic-nested p-4">
            <div className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.2px] text-[#44474D] mb-3">
              <UserCheck className="w-4 h-4 text-[#00668A]" />
              {t.resultsProfileHeading}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
              {profileChips.map((chip) => (
                <div
                  key={chip.label}
                  className="rounded-[8px] bg-white border border-[#DCE6F2] px-3 py-2"
                >
                  <p className="text-[11px] font-medium text-[#5B5E65]">
                    {chip.label}
                  </p>
                  <p className="text-[13px] font-semibold text-[#181C21] truncate mt-0.5">
                    {chip.value}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`p-2.5 rounded-[12px] border ${
                isColdWave
                  ? "bg-[#FFEDEA] text-[#BF0715] border-[#BF0715]/20"
                  : "bg-[#E3F3FF] text-[#00354A] border-[#DCE6F2]"
              }`}
            >
              <Snowflake className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-[12px] font-medium text-[#44474D]">
                <MapPin className="w-3.5 h-3.5" />
                <span>{t.weatherHeading}</span>
              </div>
              <h3 className="text-[20px] font-semibold tracking-[-0.2px] text-[#181C21]">
                {displayLocation}
                {weather.location &&
                extractedLocation &&
                weather.location.toLowerCase() !== extractedLocation.toLowerCase()
                  ? ` (${weather.location})`
                  : ""}
              </h3>
            </div>
          </div>

          {isColdWave && (
            <span className="inline-flex items-center gap-2 self-start sm:self-auto px-3.5 py-1.5 rounded-full text-[12px] font-semibold bg-[#BF0715] text-white">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FFEDEA] opacity-85" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#FFEDE3]" />
              </span>
              <ShieldAlert className="w-4 h-4" />
              {t.weatherColdWaveBadge}
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-[12px] bg-[#FFFFFF] border border-[#DCE6F2] p-3.5">
            <p className="text-[12px] font-medium text-[#44474D] flex items-center gap-1">
              <Thermometer className="w-3.5 h-3.5 text-[#00668A]" />
              {t.weatherCurrent}
            </p>
            <p className="text-[24px] font-bold font-mono tabular-nums text-[#181C21] mt-1">
              {weather.current_temp_c ?? "--"}°C
            </p>
          </div>

          <div className="rounded-[12px] bg-[#FFFFFF] border border-[#DCE6F2] p-3.5">
            <p className="text-[12px] font-medium text-[#44474D]">
              {t.weatherLow}
            </p>
            <p
              className={`text-[24px] font-bold font-mono tabular-nums mt-1 ${
                isColdWave ? "text-[#BF0715]" : "text-[#00668A]"
              }`}
            >
              {weather.min_temp_c ?? "--"}°C
            </p>
          </div>

          <div className="rounded-[12px] bg-[#FFFFFF] border border-[#DCE6F2] p-3.5">
            <p className="text-[12px] font-medium text-[#44474D] flex items-center gap-1">
              <Wind className="w-3.5 h-3.5 text-[#00668A]" />
              {t.weatherWind}
            </p>
            <p className="text-[24px] font-bold font-mono tabular-nums text-[#181C21] mt-1">
              {weather.wind_speed_kmh ?? "--"}{" "}
              <span className="text-[13px] font-semibold text-[#5B5E65]">
                km/h
              </span>
            </p>
          </div>

          <div className="rounded-[12px] bg-[#FFFFFF] border border-[#DCE6F2] p-3.5">
            <p className="text-[12px] font-medium text-[#44474D]">
              {t.weatherHigh}
            </p>
            <p className="text-[24px] font-bold font-mono tabular-nums text-[#181C21] mt-1">
              {weather.max_temp_c ?? "--"}°C
            </p>
          </div>
        </div>

        {forecastPoints.length > 0 && (
          <SevenDayChart
            language={language}
            points={forecastPoints}
            isFallback={forecastFallback}
          />
        )}

        {winterAdvisory && (
          <div
            className={`rounded-[12px] border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
              isColdWave
                ? "bg-[#FFEDE3] border-[#D97706] text-[#6E3900]"
                : "bg-[#E3F3FF] border-[#B8CAE0] text-[#00354A]"
            }`}
          >
            <div className="text-[14px] leading-[22px]">
              <span className="font-semibold uppercase tracking-[0.2px] text-[12px] block mb-1">
                {t.weatherAdvisoryLabel}
              </span>
              <p className="font-medium">{winterAdvisory}</p>
            </div>

            <button
              type="button"
              disabled={briefAudioState === "loading"}
              onClick={onToggleBriefAudio}
              className={`no-print shrink-0 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-[8px] text-[13px] font-semibold transition-colors duration-150 ease-out cursor-pointer disabled:opacity-60 ${
                briefAudioState === "playing"
                  ? "bg-[#BF0715] hover:bg-[#93000A] text-white"
                  : "bg-[#0C223B] hover:bg-[#050D1A] text-white"
              }`}
            >
              {briefAudioState === "loading" ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  {t.weatherBriefLoading}
                </>
              ) : briefAudioState === "playing" ? (
                <>
                  <Square className="w-3.5 h-3.5 fill-current" />
                  {t.weatherBriefStop}
                </>
              ) : (
                <>
                  <Volume2 className="w-4 h-4" />
                  {t.weatherBriefBtn}
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
