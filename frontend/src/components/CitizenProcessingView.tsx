import {
  AlertTriangle,
  CheckCircle2,
  CloudSun,
  FileSearch,
  Loader2,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";
import { useI18n } from "../i18n/translations";
import type { JobRecord, LanguageCode } from "../types";

interface CitizenProcessingViewProps {
  language: LanguageCode;
  job: JobRecord | null;
  uploadPhase: "requesting" | "uploading" | "polling";
  onRetry: () => void;
}

type StepState = "pending" | "active" | "done" | "error";

function getPlainStepStates(
  job: JobRecord | null,
  uploadPhase: "requesting" | "uploading" | "polling"
): { states: [StepState, StepState, StepState]; percent: number } {
  if (!job) {
    return {
      states: [
        uploadPhase === "requesting" || uploadPhase === "uploading"
          ? "active"
          : "done",
        "pending",
        "pending",
      ],
      percent: uploadPhase === "requesting" ? 16 : 32,
    };
  }

  switch (job.status) {
    case "PENDING":
      return { states: ["done", "active", "pending"], percent: 54 };
    case "PARSED":
      return { states: ["done", "done", "active"], percent: 82 };
    case "COMPLETED":
      return { states: ["done", "done", "done"], percent: 100 };
    case "FAILED":
      if (job.parsed_profile) {
        return { states: ["done", "done", "error"], percent: 100 };
      }
      return { states: ["done", "error", "pending"], percent: 54 };
    default:
      return { states: ["active", "pending", "pending"], percent: 25 };
  }
}

export function CitizenProcessingView({
  language,
  job,
  uploadPhase,
  onRetry,
}: CitizenProcessingViewProps) {
  const t = useI18n(language);
  const { states, percent } = getPlainStepStates(job, uploadPhase);
  const [s1, s2, s3] = states;

  const steps = [
    {
      title: t.procStep1Title,
      subtitle: s1 === "done" ? t.procStep1Done : t.procStep1Active,
      state: s1,
      icon: <ShieldCheck className="w-5 h-5" />,
    },
    {
      title: t.procStep2Title,
      subtitle:
        s2 === "done"
          ? t.procStep2Done
          : s2 === "active"
          ? t.procStep2Active
          : s2 === "error"
          ? t.procStep2Error
          : t.procStep2Wait,
      state: s2,
      icon: <FileSearch className="w-5 h-5" />,
    },
    {
      title: t.procStep3Title,
      subtitle:
        s3 === "done"
          ? t.procStep3Done
          : s3 === "active"
          ? t.procStep3Active
          : s3 === "error"
          ? t.procStep3Error
          : t.procStep3Wait,
      state: s3,
      icon: <CloudSun className="w-5 h-5" />,
    },
  ];

  const isFailed = job?.status === "FAILED";

  return (
    <section className="no-print arctic-card p-5 sm:p-6 space-y-5">
      <div>
        <h2 className="text-lg sm:text-xl font-semibold tracking-[-0.2px] text-[#181C21]">
          {isFailed
            ? t.procTitleFailed
            : job?.status === "COMPLETED"
            ? t.procTitleReady
            : t.procTitleRunning}
        </h2>
        <p className="text-xs sm:text-sm text-[#44474D] mt-0.5">
          {t.procSubtitle}
        </p>
      </div>

      <div className="h-2 w-full rounded-full bg-[#EBF1F8] overflow-hidden border border-[#DCE6F2]">
        <div
          className={`h-full transition-all duration-300 rounded-full ${
            isFailed
              ? "bg-[#BF0715]"
              : percent === 100
              ? "bg-[#006C4A]"
              : "bg-[#00668A]"
          }`}
          style={{ width: `${percent}%` }}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {steps.map((step) => (
          <div
            key={step.title}
            className={`rounded-[12px] border p-4 transition-all duration-150 ${
              step.state === "done"
                ? "border-[#006C4A]/30 bg-[#E6F7F0]/60"
                : step.state === "active"
                ? "border-[#00668A] bg-[#E3F3FF]/60"
                : step.state === "error"
                ? "border-[#BF0715]/30 bg-[#FFEDEA]"
                : "border-[#DCE6F2] bg-[#F7FAFD]"
            }`}
          >
            <div className="flex items-start gap-3">
              <div className="mt-0.5 shrink-0">
                {step.state === "done" ? (
                  <CheckCircle2 className="w-5 h-5 text-[#006C4A]" />
                ) : step.state === "active" ? (
                  <Loader2 className="w-5 h-5 text-[#00668A] animate-spin" />
                ) : step.state === "error" ? (
                  <AlertTriangle className="w-5 h-5 text-[#BF0715]" />
                ) : (
                  <span className="text-[#5B5E65]">{step.icon}</span>
                )}
              </div>
              <div>
                <p className="text-sm font-semibold text-[#181C21]">
                  {step.title}
                </p>
                <p
                  className={`text-xs mt-1 leading-relaxed ${
                    step.state === "error"
                      ? "text-[#93000A] font-semibold"
                      : "text-[#44474D]"
                  }`}
                >
                  {step.subtitle}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {isFailed && (
        <div className="rounded-[12px] border border-[#BF0715]/30 bg-[#FFEDEA] p-4 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-[#BF0715] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-[#93000A]">
                  {t.procFailedTitle}
                </p>
                <p className="text-sm text-[#93000A] mt-0.5 leading-relaxed">
                  {t.procFriendlyError}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-[8px] text-sm font-semibold bg-[#BF0715] hover:bg-[#93000A] text-white shrink-0 transition-colors duration-150 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              {t.procTryAgain}
            </button>
          </div>

          {job?.error && (
            <details className="text-xs text-[#93000A]/85 border-t border-[#BF0715]/20 pt-2">
              <summary className="cursor-pointer font-semibold select-none">
                {t.procTechnicalDetails}
              </summary>
              <p className="mt-1.5 font-mono break-words bg-white/60 rounded-[8px] p-2.5 border border-[#BF0715]/20">
                {job.error}
              </p>
            </details>
          )}
        </div>
      )}
    </section>
  );
}
