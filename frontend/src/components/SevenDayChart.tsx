import { useState } from "react";
import { useI18n } from "../i18n/translations";
import type { DailyForecastPoint, LanguageCode } from "../types";

interface SevenDayChartProps {
  language?: LanguageCode;
  points: DailyForecastPoint[];
  isFallback?: boolean;
}

export function SevenDayChart({
  language = "en",
  points,
  isFallback = false,
}: SevenDayChartProps) {
  const t = useI18n(language);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  if (!points || points.length === 0) return null;

  const width = 640;
  const height = 190;
  const padLeft = 36;
  const padRight = 20;
  const padTop = 20;
  const padBottom = 34;

  const allTemps = points.flatMap((p) => [p.minTempC, p.maxTempC]).concat([10]);
  const rawMin = Math.min(...allTemps);
  const rawMax = Math.max(...allTemps);
  const minY = Math.floor(rawMin - 2);
  const maxY = Math.ceil(rawMax + 2);
  const spanY = Math.max(1, maxY - minY);

  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const getX = (idx: number) =>
    points.length === 1
      ? padLeft + plotW / 2
      : padLeft + (idx / (points.length - 1)) * plotW;

  const getY = (temp: number) =>
    padTop + ((maxY - temp) / spanY) * plotH;

  const maxLinePoints = points.map((p, i) => `${getX(i)},${getY(p.maxTempC)}`).join(" ");
  const minLinePoints = points.map((p, i) => `${getX(i)},${getY(p.minTempC)}`).join(" ");

  const minAreaPath =
    `M ${getX(0)},${getY(points[0].minTempC)} ` +
    points.slice(1).map((p, i) => `L ${getX(i + 1)},${getY(p.minTempC)}`).join(" ") +
    ` L ${getX(points.length - 1)},${padTop + plotH} L ${getX(0)},${padTop + plotH} Z`;

  const thresholdY = getY(10);
  const activeIdx = hoverIdx !== null ? hoverIdx : 0;
  const activePoint = points[activeIdx];

  return (
    <div className="arctic-nested p-3.5 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-3 text-[13px]">
          <span className="font-semibold text-[#181C21]">{t.chartTitle}</span>
          {isFallback && (
            <span className="text-[11px] text-[#904D00] font-medium">
              (Est.)
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 text-[11px] font-medium text-[#44474D]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#D97706] inline-block" />
            Max °C
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#00668A] inline-block" />
            Min °C
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 border-t-2 border-dashed border-[#BF0715] inline-block" />
            {t.chartThreshold}
          </span>
        </div>
      </div>

      {activePoint && (
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#44474D] bg-white rounded-[8px] px-3 py-1.5 border border-[#DCE6F2] tabular-nums">
          <span className="font-semibold text-[#181C21]">
            {activePoint.dayLabel} ({activePoint.date})
          </span>
          <div className="flex items-center gap-3 font-mono">
            <span>
              Min:{" "}
              <strong
                className={
                  activePoint.minTempC <= 10 ? "text-[#BF0715]" : "text-[#00668A]"
                }
              >
                {activePoint.minTempC.toFixed(1)}°C
              </strong>
            </span>
            <span>
              Max:{" "}
              <strong className="text-[#904D00]">
                {activePoint.maxTempC.toFixed(1)}°C
              </strong>
            </span>
          </div>
        </div>
      )}

      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto min-w-[440px]"
          role="img"
          aria-label="7-day minimum and maximum temperature forecast chart"
        >
          <defs>
            <linearGradient id="minTempGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#00668A" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#00668A" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {[minY, Math.round((minY + maxY) / 2), maxY].map((tick) => {
            const y = getY(tick);
            return (
              <g key={tick}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke="#DCE6F2"
                  strokeWidth="1"
                />
                <text
                  x={padLeft - 6}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="10"
                  fill="#5B5E65"
                >
                  {tick}°
                </text>
              </g>
            );
          })}

          <line
            x1={padLeft}
            y1={thresholdY}
            x2={width - padRight}
            y2={thresholdY}
            stroke="#BF0715"
            strokeWidth="1.5"
            strokeDasharray="5 4"
          />
          <text
            x={width - padRight}
            y={thresholdY - 5}
            textAnchor="end"
            fontSize="10"
            fontWeight="700"
            fill="#93000A"
          >
            {t.chartThreshold}
          </text>

          <path d={minAreaPath} fill="url(#minTempGrad)" />

          <polyline
            fill="none"
            stroke="#D97706"
            strokeWidth="2.5"
            strokeLinejoin="round"
            strokeLinecap="round"
            points={maxLinePoints}
          />
          <polyline
            fill="none"
            stroke="#00668A"
            strokeWidth="2.75"
            strokeLinejoin="round"
            strokeLinecap="round"
            points={minLinePoints}
          />

          {points.map((p, idx) => {
            const cx = getX(idx);
            const cyMin = getY(p.minTempC);
            const cyMax = getY(p.maxTempC);
            const isHovered = hoverIdx === idx;
            const cold = p.minTempC <= 10;

            return (
              <g
                key={p.date}
                onMouseEnter={() => setHoverIdx(idx)}
                onFocus={() => setHoverIdx(idx)}
                tabIndex={0}
                className="cursor-pointer outline-none"
              >
                <rect
                  x={cx - 24}
                  y={padTop}
                  width={48}
                  height={plotH + padBottom}
                  fill="transparent"
                />
                {isHovered && (
                  <line
                    x1={cx}
                    y1={padTop}
                    x2={cx}
                    y2={padTop + plotH}
                    stroke="#B8CAE0"
                    strokeDasharray="3 3"
                  />
                )}

                <circle
                  cx={cx}
                  cy={cyMax}
                  r={isHovered ? 5 : 3.5}
                  fill="#D97706"
                  stroke="#FFFFFF"
                  strokeWidth="1.5"
                />
                <circle
                  cx={cx}
                  cy={cyMin}
                  r={isHovered ? 5.5 : 4}
                  fill={cold ? "#BF0715" : "#00668A"}
                  stroke="#FFFFFF"
                  strokeWidth="1.5"
                />

                <text
                  x={cx}
                  y={cyMax - 8}
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="600"
                  fill="#6E3900"
                >
                  {p.maxTempC.toFixed(0)}°
                </text>
                <text
                  x={cx}
                  y={cyMin + 14}
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="700"
                  fill={cold ? "#93000A" : "#00354A"}
                >
                  {p.minTempC.toFixed(0)}°
                </text>

                <text
                  x={cx}
                  y={height - 8}
                  textAnchor="middle"
                  fontSize="10.5"
                  fontWeight={isHovered ? "700" : "500"}
                  fill={isHovered ? "#181C21" : "#44474D"}
                >
                  {p.dayLabel}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
