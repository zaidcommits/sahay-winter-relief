import { useEffect, useState } from "react";
import {
  CheckSquare,
  LocateFixed,
  Loader2,
  MapPin,
  ShieldAlert,
  Snowflake,
  ThermometerSnowflake,
  Wind,
} from "lucide-react";
import { SevenDayChart } from "../components/SevenDayChart";
import { useI18n } from "../i18n/translations";
import type {
  DailyForecastPoint,
  LanguageCode,
  WatchLocationWeather,
} from "../types";
import {
  fetchPointWeather,
  fetchSevenDayForecast,
  fetchWatchLocationsWeather,
} from "../utils/openMeteo";

interface ColdWaveWatchPageProps {
  language: LanguageCode;
}

const PREPAREDNESS_CHECKLIST = [
  "Keep multiple dry layers, woollen cap, socks, and windproof outer layer ready before sunset.",
  "Never burn coal, charcoal sigri, or wood inside an unventilated room (prevents fatal carbon monoxide poisoning).",
  "For Rabi wheat, mustard, potato, or orchards: give light evening irrigation and use smoke/mulch covers on frost-warning nights.",
  "If frost or cold-wave damages crops, take geo-tagged photos and report within 72 hours on PMFBY 14447.",
  "Check on elderly neighbours, infants, and outdoor workers; locate the nearest Rain Basera shelter before dark.",
];

export function ColdWaveWatchPage({ language }: ColdWaveWatchPageProps) {
  const t = useI18n(language);
  const [cities, setCities] = useState<WatchLocationWeather[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCity, setSelectedCity] = useState<WatchLocationWeather | null>(
    null
  );
  const [forecastPoints, setForecastPoints] = useState<DailyForecastPoint[]>(
    []
  );
  const [forecastFallback, setForecastFallback] = useState(false);
  const [forecastLoading, setForecastLoading] = useState(false);

  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchWatchLocationsWeather()
      .then((list) => {
        if (!active) return;
        setCities(list);
        if (list.length > 0) {
          setSelectedCity(list[0]);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedCity) return;
    let active = true;
    setForecastLoading(true);
    fetchSevenDayForecast(selectedCity.lat, selectedCity.lon)
      .then((res) => {
        if (!active) return;
        setForecastPoints(res.points);
        setForecastFallback(res.isFallback);
      })
      .finally(() => {
        if (active) setForecastLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedCity]);

  const handleCheckGps = () => {
    setGpsError(null);
    if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
      setGpsError("Geolocation is not supported by your browser.");
      return;
    }

    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const lat = Number(pos.coords.latitude.toFixed(4));
          const lon = Number(pos.coords.longitude.toFixed(4));
          const gpsWeather = await fetchPointWeather(
            lat,
            lon,
            `My GPS (${lat}°, ${lon}°)`
          );
          setSelectedCity(gpsWeather);
        } catch (err) {
          setGpsError(
            err instanceof Error
              ? err.message
              : "Could not fetch live weather for your GPS coordinates."
          );
        } finally {
          setGpsLoading(false);
        }
      },
      (err) => {
        setGpsLoading(false);
        setGpsError(`Location permission error: ${err.message}`);
      },
      { timeout: 10000 }
    );
  };

  return (
    <div className="space-y-8">
      <section className="arctic-card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.2px] text-[#00668A]">
            <ThermometerSnowflake className="w-4 h-4" />
            {t.cwHeaderTag}
          </div>
          <h2 className="text-[24px] sm:text-[28px] font-bold tracking-[-0.4px] leading-[34px] text-[#181C21] mt-1">
            {t.cwTitle}
          </h2>
          <p className="text-[14px] text-[#44474D] mt-1 leading-[21px]">
            {t.cwSubtitle}
          </p>
        </div>

        <button
          type="button"
          disabled={gpsLoading}
          onClick={handleCheckGps}
          className="shrink-0 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-[8px] text-[14px] font-semibold text-white bg-[#0C223B] hover:bg-[#050D1A] disabled:opacity-60 transition-colors duration-150 cursor-pointer"
        >
          {gpsLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              {t.cwGpsLoading}
            </>
          ) : (
            <>
              <LocateFixed className="w-4 h-4 text-[#38BDF8]" />
              {t.cwGpsBtn}
            </>
          )}
        </button>
      </section>

      {gpsError && (
        <div className="rounded-[12px] border border-[#D97706]/40 bg-[#FFEDE3] px-4 py-3 text-[13px] text-[#6E3900]">
          {gpsError}
        </div>
      )}

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {loading
          ? Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="h-32 arctic-card animate-pulse"
              />
            ))
          : cities.map((city) => {
              const selected = selectedCity?.id === city.id;
              return (
                <button
                  key={city.id}
                  type="button"
                  onClick={() => setSelectedCity(city)}
                  className={`text-left rounded-[16px] border p-4 transition-all duration-150 ease-out cursor-pointer ${
                    selected
                      ? "bg-[#E3F3FF]/65 border-[#00668A] ring-1 ring-[#00668A]"
                      : "bg-[#FFFFFF] border-[#DCE6F2] hover:border-[#B8CAE0] shadow-[0_1px_2px_rgba(12,34,59,0.04)]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-mono font-semibold text-[#5B5E65]">
                        {city.stateShort}
                      </span>
                      <h3 className="text-[16px] font-semibold text-[#181C21]">
                        {city.name}
                      </h3>
                    </div>

                    {city.isFreezing ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#BF0715] text-white">
                        <span className="relative flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FFEDEA] opacity-80" />
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-[#FFEDE3]" />
                        </span>
                        {t.cwFreezingBadge}
                      </span>
                    ) : city.isColdWave ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#FFEDE3] text-[#6E3900] border border-[#D97706]/40">
                        <span className="relative flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#BF0715] opacity-75" />
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-[#BF0715]" />
                        </span>
                        {t.cwColdWaveBadge}
                      </span>
                    ) : (
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#E6F7F0] text-[#005137] border border-[#006C4A]/20">
                        {t.cwNormalBadge}
                      </span>
                    )}
                  </div>

                  <div className="mt-3 flex items-end justify-between">
                    <div>
                      <p className="text-[11px] text-[#44474D]">
                        {t.weatherCurrent}
                      </p>
                      <p className="text-[24px] font-bold font-mono tabular-nums text-[#181C21]">
                        {city.currentTempC.toFixed(1)}°C
                      </p>
                    </div>
                    <div className="text-right text-[12px] font-mono tabular-nums">
                      <p
                        className={`font-semibold ${
                          city.isColdWave ? "text-[#BF0715]" : "text-[#00668A]"
                        }`}
                      >
                        {t.weatherLow}: {city.minTempC.toFixed(1)}°C
                      </p>
                      <p className="text-[#44474D] inline-flex items-center gap-1 mt-0.5">
                        <Wind className="w-3 h-3" />
                        {city.windSpeedKmh.toFixed(0)} km/h
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
      </section>

      {selectedCity && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 arctic-card p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#00668A]" />
                <h3 className="text-[18px] font-semibold text-[#181C21]">
                  {selectedCity.name} — {t.chartTitle}
                </h3>
              </div>
              {(selectedCity.isFreezing || selectedCity.isColdWave) && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[12px] font-semibold bg-[#FFEDEA] text-[#93000A] border border-[#BF0715]/25">
                  <ShieldAlert className="w-3.5 h-3.5" />
                  {selectedCity.isFreezing
                    ? t.cwFreezingBadge
                    : t.cwColdWaveBadge}
                </span>
              )}
            </div>

            {forecastLoading ? (
              <div className="h-48 rounded-[12px] bg-[#EBF1F8] animate-pulse" />
            ) : (
              <SevenDayChart
                language={language}
                points={forecastPoints}
                isFallback={forecastFallback}
              />
            )}
          </div>

          <div className="lg:col-span-4 arctic-card p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Snowflake className="w-4 h-4 text-[#00668A]" />
              <h3 className="text-[16px] font-semibold text-[#181C21]">
                {t.cwChecklistTitle}
              </h3>
            </div>
            <ul className="space-y-2.5">
              {PREPAREDNESS_CHECKLIST.map((tip, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2.5 text-[13px] text-[#44474D] leading-[20px]"
                >
                  <CheckSquare className="w-4 h-4 text-[#006C4A] shrink-0 mt-0.5" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </div>
  );
}
