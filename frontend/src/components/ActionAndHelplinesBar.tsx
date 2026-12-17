import { useState } from "react";
import {
  Check,
  Copy,
  MessageCircle,
  PhoneCall,
  Printer,
  RotateCcw,
  Share2,
} from "lucide-react";
import { NATIONAL_HELPLINES } from "../constants";
import { useI18n } from "../i18n/translations";
import type { JobRecord, LanguageCode, RoutePath } from "../types";

interface ActionAndHelplinesBarProps {
  language: LanguageCode;
  job: JobRecord;
  onNavigate: (route: RoutePath) => void;
  onStartNewCheck: () => void;
}

export function ActionAndHelplinesBar({
  language,
  job,
  onNavigate,
  onStartNewCheck,
}: ActionAndHelplinesBarProps) {
  const t = useI18n(language);
  const [copiedSms, setCopiedSms] = useState(false);

  const district =
    [job.parsed_profile?.district, job.parsed_profile?.state]
      .filter(Boolean)
      .join(", ") ||
    job.weather?.location ||
    "India";

  const minTemp = job.weather?.min_temp_c ?? "--";
  const schemeLines = (job.schemes || [])
    .map((s, idx) => {
      const parts = [
        `${idx + 1}. ${s.title}`,
        s.benefit_amount ? `Benefit: ${s.benefit_amount}` : "",
        s.deadline_or_validity ? `Valid/Last Date: ${s.deadline_or_validity}` : "",
        s.helpline ? `Helpline: ${s.helpline}` : "",
      ].filter(Boolean);
      return parts.join(" | ");
    })
    .join("\n");

  const plainSmsSummary = [
    `Sahay.AI Winter Relief (${district}, Low: ${minTemp}C)`,
    schemeLines,
    `Helplines: 112 (Emergency), 1070 (Disaster), 14447 (PMFBY Crop Loss 72h), 1800-180-1551 (Kisan)`,
  ].join("\n");

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(
    plainSmsSummary
  )}`;

  const handleCopySms = async () => {
    try {
      await navigator.clipboard.writeText(plainSmsSummary);
      setCopiedSms(true);
      window.setTimeout(() => setCopiedSms(false), 2500);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = plainSmsSummary;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      setCopiedSms(true);
      window.setTimeout(() => setCopiedSms(false), 2500);
    }
  };

  return (
    <section className="space-y-4">
      <div className="no-print arctic-card flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 p-4 sm:px-6">
        <div>
          <h3 className="text-sm font-semibold text-[#181C21]">
            {t.actionTitle}
          </h3>
          <p className="text-xs text-[#44474D] mt-0.5">{t.actionSubtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[8px] text-xs font-semibold bg-[#006C4A] hover:bg-[#005137] text-white transition-colors duration-150"
          >
            <Share2 className="w-3.5 h-3.5" />
            {t.actionWhatsApp}
          </a>

          <button
            type="button"
            onClick={handleCopySms}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[8px] text-xs font-semibold border border-[#006C4A]/30 bg-[#E6F7F0] hover:bg-[#D4F0E4] text-[#005137] transition-colors duration-150 cursor-pointer"
          >
            {copiedSms ? (
              <Check className="w-3.5 h-3.5" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            {copiedSms ? t.actionCopiedSms : t.actionCopySms}
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[8px] text-xs font-semibold border border-[#B8CAE0] bg-[#F7FAFD] hover:bg-[#EBF1F8] text-[#181C21] transition-colors duration-150 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5 text-[#00668A]" />
            {t.actionPrint}
          </button>

          <button
            type="button"
            onClick={onStartNewCheck}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[8px] text-xs font-semibold bg-[#0C223B] hover:bg-[#050D1A] text-white transition-colors duration-150 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {t.actionNewCheck}
          </button>
        </div>
      </div>

      <div className="print-card rounded-[16px] bg-gradient-to-r from-[#050D1A] to-[#0C223B] text-[#F8FAFC] border border-[#38BDF8]/20 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2px] text-[#38BDF8]">
            <PhoneCall className="w-4 h-4" />
            {t.helplinesStripTitle}
          </div>
          <button
            type="button"
            onClick={() => onNavigate("/emergency")}
            className="no-print text-xs font-semibold text-[#E3F3FF] hover:text-white underline underline-offset-2 cursor-pointer"
          >
            {t.helplinesMoreLink}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          {NATIONAL_HELPLINES.map((item) => (
            <div
              key={item.id}
              className="rounded-[12px] bg-white/8 border border-white/15 p-3 flex flex-col justify-between gap-2"
            >
              <div>
                <p className="text-xs font-semibold text-[#F8FAFC] leading-snug">
                  {item.label}
                </p>
                <p className="text-[11px] text-[#B4C8E8] mt-0.5">{item.note}</p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <a
                  href={`tel:${item.tel}`}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[8px] bg-[#E3F3FF] text-[#00354A] font-mono font-semibold text-xs tabular-nums hover:bg-white transition-colors duration-150"
                >
                  <PhoneCall className="w-3 h-3" />
                  {item.number}
                </a>
                {item.whatsappBadge && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#E6F7F0]/20 border border-[#006C4A]/40 text-[#E6F7F0] text-[10px] font-semibold tabular-nums">
                    <MessageCircle className="w-3 h-3" />
                    {item.whatsappBadge}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
