import { COLD_WAVE_CITIES, type WatchCityConfig } from "../constants";
import type { DailyForecastPoint, WatchLocationWeather } from "../types";

function toFallbackWatch(city: WatchCityConfig): WatchLocationWeather {
  return {
    id: city.id,
    name: city.name,
    stateShort: city.stateShort,
    lat: city.lat,
    lon: city.lon,
    currentTempC: city.fallbackCurrent,
    minTempC: city.fallbackMin,
    maxTempC: city.fallbackMax,
    windSpeedKmh: city.fallbackWind,
    isColdWave: city.fallbackMin <= 10.0,
    isFreezing: city.fallbackMin <= 2.0,
    isFallback: true,
  };
}

export async function fetchWatchLocationsWeather(): Promise<
  WatchLocationWeather[]
> {
  const results = await Promise.allSettled(
    COLD_WAVE_CITIES.map(async (city) => {
      const url =
        `https://api.open-meteo.com/v1/forecast` +
        `?latitude=${city.lat}&longitude=${city.lon}` +
        `&current=temperature_2m,wind_speed_10m` +
        `&daily=temperature_2m_min,temperature_2m_max` +
        `&timezone=Asia/Kolkata&forecast_days=1`;

      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), 7000);
      try {
        const resp = await fetch(url, { signal: controller.signal });
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        const data = (await resp.json()) as {
          current?: { temperature_2m?: number; wind_speed_10m?: number };
          daily?: {
            temperature_2m_min?: number[];
            temperature_2m_max?: number[];
          };
        };

        const currentTempC = Number(
          data.current?.temperature_2m ?? city.fallbackCurrent
        );
        const windSpeedKmh = Number(
          data.current?.wind_speed_10m ?? city.fallbackWind
        );
        const minTempC = Number(
          data.daily?.temperature_2m_min?.[0] ?? currentTempC
        );
        const maxTempC = Number(
          data.daily?.temperature_2m_max?.[0] ?? currentTempC
        );

        return {
          id: city.id,
          name: city.name,
          stateShort: city.stateShort,
          lat: city.lat,
          lon: city.lon,
          currentTempC,
          minTempC,
          maxTempC,
          windSpeedKmh,
          isColdWave: minTempC <= 10.0,
          isFreezing: minTempC <= 2.0,
          isFallback: false,
        } satisfies WatchLocationWeather;
      } finally {
        window.clearTimeout(timer);
      }
    })
  );

  return results.map((res, idx) =>
    res.status === "fulfilled" ? res.value : toFallbackWatch(COLD_WAVE_CITIES[idx])
  );
}

export async function fetchPointWeather(
  lat: number,
  lon: number,
  label = "Your Current Location"
): Promise<WatchLocationWeather> {
  const url =
    `https://api.open-meteo.com/v1/forecast` +
    `?latitude=${lat}&longitude=${lon}` +
    `&current=temperature_2m,wind_speed_10m` +
    `&daily=temperature_2m_min,temperature_2m_max` +
    `&timezone=Asia/Kolkata&forecast_days=1`;

  const resp = await fetch(url);
  if (!resp.ok) {
    throw new Error(`Open-Meteo returned HTTP ${resp.status}`);
  }
  const data = (await resp.json()) as {
    current?: { temperature_2m?: number; wind_speed_10m?: number };
    daily?: { temperature_2m_min?: number[]; temperature_2m_max?: number[] };
  };

  const currentTempC = Number(data.current?.temperature_2m ?? 12.0);
  const windSpeedKmh = Number(data.current?.wind_speed_10m ?? 8.0);
  const minTempC = Number(data.daily?.temperature_2m_min?.[0] ?? currentTempC);
  const maxTempC = Number(data.daily?.temperature_2m_max?.[0] ?? currentTempC);

  return {
    id: "gps-location",
    name: label,
    stateShort: "GPS",
    lat,
    lon,
    currentTempC,
    minTempC,
    maxTempC,
    windSpeedKmh,
    isColdWave: minTempC <= 10.0,
    isFreezing: minTempC <= 2.0,
    isFallback: false,
  };
}

function formatShortDay(isoDate: string): string {
  const dt = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(dt.getTime())) return isoDate;
  return dt.toLocaleDateString("en-IN", { weekday: "short", day: "numeric" });
}

function buildFallbackSevenDay(baseMin = 8.8, baseMax = 19.8): DailyForecastPoint[] {
  const today = new Date();
  return Array.from({ length: 7 }, (_, i) => {
    const dt = new Date(today);
    dt.setDate(today.getDate() + i);
    const iso = dt.toISOString().slice(0, 10);
    const waveOffset = Math.sin(i * 0.9) * 1.2;
    return {
      date: iso,
      dayLabel: formatShortDay(iso),
      minTempC: Number((baseMin + waveOffset).toFixed(1)),
      maxTempC: Number((baseMax + waveOffset * 0.8).toFixed(1)),
    };
  });
}

export async function fetchSevenDayForecast(
  lat = 25.5941,
  lon = 85.1376
): Promise<{ points: DailyForecastPoint[]; isFallback: boolean }> {
  const url =
    `https://api.open-meteo.com/v1/forecast` +
    `?latitude=${lat}&longitude=${lon}` +
    `&daily=temperature_2m_min,temperature_2m_max` +
    `&timezone=Asia/Kolkata&forecast_days=7`;

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 7000);
  try {
    const resp = await fetch(url, { signal: controller.signal });
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const data = (await resp.json()) as {
      daily?: {
        time?: string[];
        temperature_2m_min?: number[];
        temperature_2m_max?: number[];
      };
    };

    const dates = data.daily?.time || [];
    const mins = data.daily?.temperature_2m_min || [];
    const maxs = data.daily?.temperature_2m_max || [];

    if (dates.length === 0) {
      return { points: buildFallbackSevenDay(), isFallback: true };
    }

    const points = dates.map((date, idx) => ({
      date,
      dayLabel: formatShortDay(date),
      minTempC: Number(mins[idx] ?? 9.0),
      maxTempC: Number(maxs[idx] ?? 20.0),
    }));

    return { points, isFallback: false };
  } catch {
    return { points: buildFallbackSevenDay(), isFallback: true };
  } finally {
    window.clearTimeout(timer);
  }
}
