import { useState } from "react";
import {
  Building2,
  CalendarClock,
  CheckCircle2,
  CheckSquare,
  ExternalLink,
  FileCheck2,
  Flame,
  Home,
  IndianRupee,
  Landmark,
  Loader2,
  Pause,
  PhoneCall,
  Play,
  ShieldAlert,
  Snowflake,
  Square,
  Sprout,
} from "lucide-react";
import { useI18n } from "../i18n/translations";
import type { LanguageCode, ReliefScheme } from "../types";

export type AudioState = "idle" | "loading" | "playing" | "paused";

interface SchemeCardProps {
  language: LanguageCode;
  scheme: ReliefScheme;
  index: number;
  audioState: AudioState;
  audioProgress: number;
  voiceLabel: string;
  onToggleAudio: () => void;
  onStopAudio: () => void;
}

function getSchemeIcon(scheme: ReliefScheme) {
  const cat = String(scheme.category || "").toLowerCase();
  const lower = scheme.title.toLowerCase();
  if (
    cat === "crop" ||
    lower.includes("pmfby") ||
    lower.includes("rwbcis") ||
    lower.includes("फसल")
  ) {
    return <Sprout className="w-5 h-5 text-[#006C4A]" />;
  }
  if (
    cat === "shelter_fuel" &&
    (lower.includes("ujjwala") ||
      lower.includes("lpg") ||
      lower.includes("उज्ज्वला"))
  ) {
    return <Flame className="w-5 h-5 text-[#904D00]" />;
  }
  if (
    cat === "shelter_fuel" ||
    lower.includes("basera") ||
    lower.includes("shelter") ||
    lower.includes("रैन")
  ) {
    return <Home className="w-5 h-5 text-[#BF0715]" />;
  }
  return <Landmark className="w-5 h-5 text-[#00668A]" />;
}

function renderStatusBadge(statusTag?: string, urgency?: string) {
  const tag = String(statusTag || "").toUpperCase();
  if (tag === "CLOSING SOON") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold tracking-[0.2px] bg-[#FFEDEA] text-[#93000A] border border-[#BF0715]/25">
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#BF0715] opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-[#BF0715]" />
        </span>
        CLOSING SOON
      </span>
    );
  }
  if (tag === "WINTER 24X7" || tag === "WINTER 24×7") {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold tracking-[0.2px] bg-[#E3F3FF] text-[#00354A] border border-[#B8CAE0]">
        <Snowflake className="w-3 h-3" />
        WINTER 24×7
      </span>
    );
  }
  if (tag === "ACTIVE") {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold tracking-[0.2px] bg-[#E6F7F0] text-[#005137] border border-[#006C4A]/25">
        <CheckCircle2 className="w-3 h-3" />
        ACTIVE
      </span>
    );
  }
  const isHigh = String(urgency || "").toUpperCase() === "HIGH";
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold tracking-[0.2px] border ${
        isHigh
          ? "bg-[#FFEDEA] text-[#93000A] border-[#BF0715]/25"
          : "bg-[#E3F3FF] text-[#00354A] border-[#B8CAE0]"
      }`}
    >
      {isHigh && <ShieldAlert className="w-3 h-3" />}
      {isHigh ? "HIGH PRIORITY" : urgency || "ACTIVE"}
    </span>
  );
}

export function SchemeCard({
  language,
  scheme,
  index,
  audioState,
  audioProgress,
  voiceLabel,
  onToggleAudio,
  onStopAudio,
}: SchemeCardProps) {
  const t = useI18n(language);
  const steps = Array.isArray(scheme.steps) ? scheme.steps : [];
  const docs = Array.isArray(scheme.required_docs) ? scheme.required_docs : [];

  const [checkedSteps, setCheckedSteps] = useState<boolean[]>(() =>
    steps.map(() => false)
  );
  const [checkedDocs, setCheckedDocs] = useState<boolean[]>(() =>
    docs.map(() => false)
  );

  const toggleStep = (stepIdx: number) => {
    setCheckedSteps((prev) => {
      const next = steps.map((_, i) => Boolean(prev[i]));
      next[stepIdx] = !next[stepIdx];
      return next;
    });
  };

  const toggleDoc = (docIdx: number) => {
    setCheckedDocs((prev) => {
      const next = docs.map((_, i) => Boolean(prev[i]));
      next[docIdx] = !next[docIdx];
      return next;
    });
  };

  const completedSteps = checkedSteps.filter(Boolean).length;
  const readyDocs = checkedDocs.filter(Boolean).length;
  const isHigh = String(scheme.urgency || "").toUpperCase() === "HIGH";
  const isPlaying = audioState === "playing";
  const isActiveAudio = audioState === "playing" || audioState === "paused";
  const helplineClean = String(scheme.helpline || "").replace(/[^0-9+]/g, "");

  return (
    <article
      className={`print-card arctic-card border-l-4 ${
        isHigh ? "border-l-[#BF0715]" : "border-l-[#00668A]"
      } p-5 sm:p-6 flex flex-col justify-between gap-4 hover:border-[#B8CAE0] transition-colors duration-150`}
    >
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-[8px] bg-[#F7FAFD] border border-[#DCE6F2] shrink-0 mt-0.5">
              {getSchemeIcon(scheme)}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="text-[11px] font-mono font-semibold text-[#5B5E65]">
                  #{index + 1}
                </span>
                {renderStatusBadge(scheme.status_tag, scheme.urgency)}
              </div>
              <h3 className="text-[16px] sm:text-[18px] font-semibold tracking-[-0.1px] text-[#181C21] leading-[24px]">
                {scheme.title}
              </h3>
              {scheme.ministry && (
                <p className="text-[12px] font-medium text-[#44474D] inline-flex items-center gap-1 mt-1">
                  <Building2 className="w-3.5 h-3.5 shrink-0 text-[#5B5E65]" />
                  <span>{scheme.ministry}</span>
                </p>
              )}
            </div>
          </div>
        </div>

        {(scheme.benefit_amount ||
          scheme.deadline_or_validity ||
          scheme.helpline) && (
          <div className="arctic-nested grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2px] text-[#44474D] flex items-center gap-1">
                <IndianRupee className="w-3 h-3 text-[#006C4A]" />
                {t.factBenefit}
              </p>
              <p className="text-[13px] font-semibold text-[#181C21] tabular-nums mt-0.5 leading-snug">
                {scheme.benefit_amount || "—"}
              </p>
            </div>

            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2px] text-[#44474D] flex items-center gap-1">
                <CalendarClock className="w-3 h-3 text-[#904D00]" />
                {t.factDeadline}
              </p>
              <p className="text-[13px] font-semibold text-[#181C21] tabular-nums mt-0.5 leading-snug">
                {scheme.deadline_or_validity || "—"}
              </p>
            </div>

            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2px] text-[#44474D] flex items-center gap-1">
                <PhoneCall className="w-3 h-3 text-[#00668A]" />
                {t.factHelpline}
              </p>
              {helplineClean ? (
                <a
                  href={`tel:${helplineClean}`}
                  className="inline-flex items-center gap-1 text-[13px] font-mono font-semibold text-[#00668A] hover:text-[#0C223B] underline underline-offset-2 tabular-nums mt-0.5"
                >
                  {scheme.helpline}
                </a>
              ) : (
                <p className="text-[13px] font-mono font-semibold text-[#181C21] mt-0.5">
                  {scheme.helpline || "—"}
                </p>
              )}
            </div>
          </div>
        )}

        <p className="text-[14px] text-[#44474D] leading-[22px]">
          {scheme.why_eligible}
        </p>

        {scheme.winter_tip && (
          <div className="rounded-[12px] border border-[#D97706]/40 bg-[#FFEDE3] px-4 py-3 text-[13px] text-[#6E3900]">
            <div className="flex items-center gap-1.5 font-semibold text-[#904D00] mb-1">
              <Snowflake className="w-4 h-4 shrink-0" />
              {t.winterTipLabel}
            </div>
            <p className="leading-[20px]">{scheme.winter_tip}</p>
          </div>
        )}

        {docs.length > 0 && (
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <p className="text-[12px] font-semibold uppercase tracking-[0.2px] text-[#44474D] flex items-center gap-1.5">
                <FileCheck2 className="w-3.5 h-3.5 text-[#00668A]" />
                {t.docsReadinessLabel}
              </p>
              <span
                className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border tabular-nums ${
                  readyDocs === docs.length
                    ? "bg-[#E6F7F0] text-[#005137] border-[#006C4A]/30"
                    : "bg-[#EBF1F8] text-[#181C21] border-[#DCE6F2]"
                }`}
              >
                {t.docsReadyCounter(readyDocs, docs.length)}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {docs.map((doc, dIdx) => {
                const hasIt = Boolean(checkedDocs[dIdx]);
                return (
                  <button
                    key={dIdx}
                    type="button"
                    onClick={() => toggleDoc(dIdx)}
                    aria-pressed={hasIt}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[8px] text-[12px] font-semibold border transition-all duration-150 ease-out cursor-pointer ${
                      hasIt
                        ? "bg-[#E6F7F0] text-[#005137] border-[#006C4A]/40"
                        : "bg-[#F7FAFD] text-[#181C21] border-[#DCE6F2] hover:bg-[#E3F3FF]/60 hover:border-[#B8CAE0]"
                    }`}
                  >
                    <CheckCircle2
                      className={`w-3.5 h-3.5 shrink-0 ${
                        hasIt ? "text-[#006C4A]" : "text-[#5B5E65]"
                      }`}
                    />
                    <span>{doc}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {steps.length > 0 && (
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <p className="text-[12px] font-semibold uppercase tracking-[0.2px] text-[#44474D] flex items-center gap-1.5">
                <CheckSquare className="w-3.5 h-3.5 text-[#00668A]" />
                {t.stepsLabel}
              </p>
              <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#EBF1F8] text-[#181C21] border border-[#DCE6F2] tabular-nums">
                {t.stepsReadyCounter(completedSteps, steps.length)}
              </span>
            </div>
            <ul className="space-y-2">
              {steps.map((step, idx) => {
                const checked = Boolean(checkedSteps[idx]);
                return (
                  <li key={idx}>
                    <label
                      className={`flex items-start gap-2.5 text-[14px] rounded-[8px] p-2.5 border transition-colors duration-150 cursor-pointer ${
                        checked
                          ? "bg-[#E6F7F0]/60 border-[#006C4A]/30 text-[#5B5E65] line-through"
                          : "bg-[#F7FAFD] border-[#DCE6F2] text-[#181C21] hover:bg-[#E3F3FF]/40"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleStep(idx)}
                        className="mt-1 h-4 w-4 rounded border-[#B8CAE0] text-[#006C4A] focus:ring-[#00668A] cursor-pointer shrink-0"
                      />
                      <span className="leading-[21px]">{step}</span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>

      <div className="space-y-2.5 pt-3 border-t border-[#DCE6F2]">
        {scheme.official_portal_url && (
          <a
            href={scheme.official_portal_url}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-[8px] text-[13px] font-semibold border border-[#B8CAE0] bg-[#E3F3FF] hover:bg-[#D0EAFF] text-[#00354A] transition-colors duration-150"
          >
            <span>{t.applyPortalBtn}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        )}

        <div className="no-print arctic-nested p-3 space-y-2">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={
                  (!scheme.spoken_summary && !scheme.spoken_summary_hi) ||
                  audioState === "loading"
                }
                onClick={onToggleAudio}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[8px] text-[12px] font-semibold transition-colors duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                  isPlaying
                    ? "bg-[#904D00] hover:bg-[#6E3900] text-white"
                    : "bg-[#0C223B] hover:bg-[#050D1A] text-white"
                }`}
              >
                {audioState === "loading" ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    {t.audioSynthesizing}
                  </>
                ) : isPlaying ? (
                  <>
                    <Pause className="w-3.5 h-3.5" />
                    {t.audioPause}
                  </>
                ) : audioState === "paused" ? (
                  <>
                    <Play className="w-3.5 h-3.5 fill-current" />
                    {t.audioResume}
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 fill-current" />
                    {t.audioListen}
                  </>
                )}
              </button>

              {isActiveAudio && (
                <button
                  type="button"
                  onClick={onStopAudio}
                  title="Stop audio"
                  className="p-1.5 rounded-[8px] border border-[#B8CAE0] bg-white hover:bg-[#FFEDEA] text-[#44474D] hover:text-[#BF0715] transition-colors duration-150 cursor-pointer"
                >
                  <Square className="w-3.5 h-3.5 fill-current" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 min-w-0">
              {isPlaying && (
                <div
                  className="flex items-end gap-0.5 h-4 px-1 shrink-0"
                  aria-hidden="true"
                >
                  {[0, 0.15, 0.3, 0.1, 0.25].map((delay, i) => (
                    <span
                      key={i}
                      className="wave-bar w-1 h-full rounded-full bg-[#00668A]"
                      style={{ animationDelay: `${delay}s` }}
                    />
                  ))}
                </div>
              )}
              <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-white border border-[#DCE6F2] text-[#44474D] truncate">
                {voiceLabel}
              </span>
            </div>
          </div>

          <div className="h-1.5 w-full rounded-full bg-[#E0E8F2] overflow-hidden">
            <div
              className={`h-full transition-all duration-150 ${
                isPlaying ? "bg-[#00668A]" : "bg-[#5B5E65]"
              }`}
              style={{
                width: `${Math.min(100, Math.max(0, audioProgress))}%`,
              }}
            />
          </div>
        </div>
      </div>
    </article>
  );
}
