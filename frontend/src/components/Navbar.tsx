import { useEffect, useRef, useState } from "react";
import {
  Check,
  ChevronDown,
  CloudSnow,
  Compass,
  Globe,
  PhoneCall,
  ThermometerSnowflake,
  Volume2,
  VolumeX,
} from "lucide-react";
import { LANGUAGE_OPTIONS } from "../constants";
import { useI18n } from "../i18n/translations";
import type { LanguageCode, RoutePath } from "../types";

interface NavbarProps {
  currentRoute: RoutePath;
  onNavigate: (route: RoutePath) => void;
  onBrandHomeClick: () => void;
  language: LanguageCode;
  onSelectLanguage: (lang: LanguageCode) => void;
  autoVoiceGuide: boolean;
  onToggleAutoVoiceGuide: () => void;
  largeText: boolean;
  onToggleLargeText: () => void;
  languageDisabled?: boolean;
}

function getDaysUntilRabiCutoff(): number {
  const cutoff = new Date("2026-12-31T23:59:59+05:30").getTime();
  const diff = cutoff - Date.now();
  return Math.max(0, Math.ceil(diff / 86_400_000));
}

export function Navbar({
  currentRoute,
  onNavigate,
  onBrandHomeClick,
  language,
  onSelectLanguage,
  autoVoiceGuide,
  onToggleAutoVoiceGuide,
  largeText,
  onToggleLargeText,
  languageDisabled = false,
}: NavbarProps) {
  const t = useI18n(language);
  const daysLeft = getDaysUntilRabiCutoff();
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleOutside = (ev: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(ev.target as Node)
      ) {
        setLangMenuOpen(false);
      }
    };
    const handleKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") setLangMenuOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const navItems: Array<{
    path: RoutePath;
    label: string;
    icon: React.ReactNode;
  }> = [
    { path: "/", label: t.navFinder, icon: <Compass className="w-3.5 h-3.5" /> },
    {
      path: "/cold-wave",
      label: t.navColdWave,
      icon: <ThermometerSnowflake className="w-3.5 h-3.5" />,
    },
    {
      path: "/emergency",
      label: t.navEmergency,
      icon: <PhoneCall className="w-3.5 h-3.5" />,
    },
  ];

  const activeLang =
    LANGUAGE_OPTIONS.find((opt) => opt.code === language) || LANGUAGE_OPTIONS[0];

  return (
    <header className="no-print sticky top-0 z-40">
      {/* 1. Slim Split Top Alert Bar */}
      <div className="bg-[#030914] border-b border-white/10 text-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-1.5 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-500/15 text-amber-200 border border-rose-400/30">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-80" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500" />
              </span>
              {t.alertPillLabel}
            </span>
            <span className="text-slate-300 font-medium tabular-nums">
              {t.countdownBanner(daysLeft)}
            </span>
          </div>

          <div className="flex items-center gap-1.5 font-mono tabular-nums text-slate-300">
            <PhoneCall className="w-3 h-3 text-sky-400 shrink-0" />
            <span className="font-sans text-slate-400">{t.helplineTopLabel}</span>
            <a
              href="tel:112"
              className="font-semibold text-sky-300 hover:text-white transition-colors"
            >
              112
            </a>
            <span className="text-slate-500">/</span>
            <a
              href="tel:1070"
              className="font-semibold text-sky-300 hover:text-white transition-colors"
            >
              1070
            </a>
          </div>
        </div>
      </div>

      {/* 2. Compact Single-Row Navbar */}
      <div className="bg-[#040C18]/95 backdrop-blur-md border-b border-white/10 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap lg:flex-nowrap items-center justify-between gap-3">
          {/* Left: Brand Emblem + Title + 1-line Tagline */}
          <button
            type="button"
            onClick={onBrandHomeClick}
            className="flex items-center gap-2.5 text-left group cursor-pointer shrink-0"
            title="Return to Sahay.AI Home"
          >
            <div className="p-2 rounded-xl bg-sky-400/15 border border-sky-300/25 text-sky-300 group-hover:bg-sky-400/25 transition-colors duration-150">
              <CloudSnow className="w-5 h-5" />
            </div>
            <div>
              <span className="block text-lg font-bold tracking-tight leading-none text-white group-hover:text-sky-200 transition-colors">
                Sahay.AI
              </span>
              <span className="block text-[11px] text-slate-300/90 mt-1 leading-none">
                {t.brandTagline}
              </span>
            </div>
          </button>

          {/* Center: 3-Tab Pill Navigation */}
          <nav
            aria-label="Primary navigation"
            className="order-3 lg:order-2 w-full lg:w-auto flex items-center justify-center"
          >
            <div className="inline-flex flex-wrap sm:flex-nowrap items-center gap-1 bg-white/5 border border-white/10 rounded-full p-1">
              {navItems.map((item) => {
                const active = currentRoute === item.path;
                return (
                  <a
                    key={item.path}
                    href={`#${item.path}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(item.path);
                    }}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs sm:text-sm transition-all duration-150 ease-out whitespace-nowrap ${
                      active
                        ? "bg-white text-slate-950 font-semibold shadow-sm"
                        : "text-slate-300 hover:text-white hover:bg-white/10 font-medium"
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </a>
                );
              })}
            </div>
          </nav>

          {/* Right: Compact Utility Group */}
          <div className="order-2 lg:order-3 flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleLargeText}
              aria-pressed={largeText}
              title={t.textSizeLabel}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-semibold border transition-all duration-150 cursor-pointer ${
                largeText
                  ? "bg-white text-slate-950 border-white"
                  : "bg-white/5 text-slate-200 border-white/15 hover:bg-white/10"
              }`}
            >
              <span className={largeText ? "opacity-60" : "font-bold"}>A</span>
              <span className="opacity-40">/</span>
              <span className={largeText ? "font-extrabold" : "opacity-85"}>
                A+
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleAutoVoiceGuide}
              aria-pressed={autoVoiceGuide}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-semibold border transition-all duration-150 cursor-pointer whitespace-nowrap ${
                autoVoiceGuide
                  ? "bg-emerald-400/20 text-emerald-200 border-emerald-400/40"
                  : "bg-white/5 text-slate-200 border-white/15 hover:bg-white/10"
              }`}
            >
              {autoVoiceGuide ? (
                <Volume2 className="w-3.5 h-3.5 text-emerald-300" />
              ) : (
                <VolumeX className="w-3.5 h-3.5 text-slate-300" />
              )}
              <span className="hidden sm:inline">
                {autoVoiceGuide ? t.voiceGuideOn : t.voiceGuideOff}
              </span>
            </button>

            {/* Language Dropdown Button */}
            <div ref={dropdownRef} className="relative">
              <button
                type="button"
                disabled={languageDisabled}
                aria-expanded={langMenuOpen}
                aria-haspopup="listbox"
                onClick={() => setLangMenuOpen((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-white/10 hover:bg-white/15 text-white border border-white/15 transition-all duration-150 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap"
              >
                <Globe className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                <span>
                  {activeLang.code.toUpperCase()} · {activeLang.shortLabel}
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-slate-300 transition-transform duration-150 ${
                    langMenuOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {langMenuOpen && (
                <div
                  role="listbox"
                  aria-label="Select language"
                  className="absolute right-0 mt-2 w-56 rounded-xl bg-white text-slate-900 border border-[#DCE6F2] shadow-xl p-1.5 grid grid-cols-2 gap-1 z-50"
                >
                  {LANGUAGE_OPTIONS.map((opt) => {
                    const selected = opt.code === language;
                    return (
                      <button
                        key={opt.code}
                        type="button"
                        role="option"
                        aria-selected={selected}
                        onClick={() => {
                          onSelectLanguage(opt.code);
                          setLangMenuOpen(false);
                        }}
                        className={`w-full px-2.5 py-1.5 rounded-lg text-left text-xs font-semibold flex items-center justify-between gap-1 transition-colors cursor-pointer ${
                          selected
                            ? "bg-[#E3F3FF] text-[#00354A]"
                            : "text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        <span className="truncate">{opt.shortLabel}</span>
                        {selected && (
                          <Check className="w-3.5 h-3.5 text-[#00668A] shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
