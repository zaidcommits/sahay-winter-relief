import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  Camera,
  CheckCircle2,
  CloudSun,
  FileText,
  Flame,
  Grid2x2,
  HardHat,
  HeartHandshake,
  History,
  Home,
  Image as ImageIcon,
  Loader2,
  Lock,
  Mic,
  MicOff,
  RotateCcw,
  Sparkles,
  Sprout,
  Tent,
  Trash2,
  Tractor,
  Upload,
  UserCheck,
  UserRound,
  Volume2,
  Wallet,
  X,
} from "lucide-react";
import {
  ACCEPTED_EXTENSIONS,
  ACCEPTED_MIME_TYPES,
  INDIAN_STATES_UTS,
  LANGUAGE_OPTIONS,
  QUICK_CITIZEN_EXAMPLES,
  VOICE_EXAMPLE_PROMPTS,
} from "../constants";
import { useI18n } from "../i18n/translations";
import type {
  AssistedCitizenSubmission,
  AssistedNeedId,
  AssistedRoleId,
  LanguageCode,
  SavedReliefEntry,
} from "../types";

type IntakeTab = "voice" | "upload" | "visual";

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionInstanceLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: ((ev: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface IntakeWorkbenchProps {
  language: LanguageCode;
  selectedFile: File | null;
  onFileChange: (file: File | null) => void;
  onSubmitFile: () => void;
  onSubmitVoice: (transcript: string) => void;
  onSubmitVisual: (params: {
    roleLabel: string;
    needLabel: string;
    stateName: string;
    districtHint?: string;
  }) => void;
  onSubmitAssisted: (details: AssistedCitizenSubmission) => void;
  isSubmitting: boolean;
  submittingSource: "voice" | "upload" | "visual" | "assisted" | null;
  errorMessage: string | null;
  onRetryLast?: () => void;
  canRetryLast?: boolean;
  recentHistory: SavedReliefEntry[];
  onLoadHistoryEntry: (entry: SavedReliefEntry) => void;
  onClearHistory: () => void;
}

const HERO_SNOW = [
  { left: "8%", size: 4, duration: "9.5s", delay: "0s" },
  { left: "21%", size: 3, duration: "11.2s", delay: "1.3s" },
  { left: "36%", size: 4, duration: "10.0s", delay: "0.6s" },
  { left: "54%", size: 3, duration: "12.0s", delay: "2.1s" },
  { left: "71%", size: 5, duration: "9.8s", delay: "0.9s" },
  { left: "87%", size: 3, duration: "10.8s", delay: "1.7s" },
];

function isSupportedFile(file: File): boolean {
  if (ACCEPTED_MIME_TYPES.has(file.type)) return true;
  const lower = file.name.toLowerCase();
  return ACCEPTED_EXTENSIONS.some((ext) => lower.endsWith(ext));
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function getSpeechRecognitionConstructor():
  | (new () => SpeechRecognitionInstanceLike)
  | null {
  if (typeof window === "undefined") return null;
  const win = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionInstanceLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionInstanceLike;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

function toTitleCase(value: string): string {
  return value
    .trim()
    .replace(/\b([a-z])/g, (_, ch: string) => ch.toUpperCase());
}

function formatSavedTime(iso: string): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return "Saved check";
  return dt.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function IntakeWorkbench({
  language,
  selectedFile,
  onFileChange,
  onSubmitFile,
  onSubmitVoice,
  onSubmitVisual,
  onSubmitAssisted,
  isSubmitting,
  submittingSource,
  errorMessage,
  onRetryLast,
  canRetryLast = false,
  recentHistory,
  onLoadHistoryEntry,
  onClearHistory,
}: IntakeWorkbenchProps) {
  const t = useI18n(language);
  const [activeTab, setActiveTab] = useState<IntakeTab>("voice");

  const assistedRoles: Array<{
    id: AssistedRoleId;
    label: string;
    value: string;
    icon: React.ReactNode;
  }> = [
    {
      id: "farmer",
      label: t.roleFarmer,
      value: "Farmer",
      icon: <Tractor className="w-3.5 h-3.5 shrink-0" />,
    },
    {
      id: "worker",
      label: t.roleWorker,
      value: "Daily Wage Worker",
      icon: <HardHat className="w-3.5 h-3.5 shrink-0" />,
    },
    {
      id: "senior",
      label: t.roleSenior,
      value: "Senior Citizen (60+)",
      icon: <UserRound className="w-3.5 h-3.5 shrink-0" />,
    },
    {
      id: "widow",
      label: t.roleWidow,
      value: "Widow / Vulnerable Household",
      icon: <HeartHandshake className="w-3.5 h-3.5 shrink-0" />,
    },
    {
      id: "homeless",
      label: t.roleHomeless,
      value: "Homeless / Night Shelter Seeker",
      icon: <Tent className="w-3.5 h-3.5 shrink-0" />,
    },
  ];

  const assistedNeeds: Array<{
    id: AssistedNeedId;
    label: string;
    value: string;
    icon: React.ReactNode;
  }> = [
    {
      id: "frost",
      label: t.needFrost,
      value: "Crop Frost Relief",
      icon: <Sprout className="w-3.5 h-3.5 shrink-0" />,
    },
    {
      id: "blanket",
      label: t.needBlanket,
      value: "Blanket & Warmth Aid",
      icon: <Flame className="w-3.5 h-3.5 shrink-0" />,
    },
    {
      id: "shelter",
      label: t.needShelter,
      value: "Night Shelter (Rain Basera)",
      icon: <Home className="w-3.5 h-3.5 shrink-0" />,
    },
    {
      id: "pension_fuel",
      label: t.needPensionFuel,
      value: "Pension / Ration / Heating Fuel",
      icon: <Wallet className="w-3.5 h-3.5 shrink-0" />,
    },
  ];

  const visualRoles = [
    {
      id: "farmer",
      label: t.roleFarmer,
      value: "Farmer / Agriculture Worker",
      bg: "bg-[#E6F7F0] text-[#005137] border-[#006C4A]/25",
      icon: <Tractor className="w-5 h-5" />,
    },
    {
      id: "worker",
      label: t.roleWorker,
      value: "Daily-Wage Worker",
      bg: "bg-[#E3F3FF] text-[#00354A] border-[#00668A]/25",
      icon: <HardHat className="w-5 h-5" />,
    },
    {
      id: "senior",
      label: t.roleSenior,
      value: "Senior Citizen (60+)",
      bg: "bg-[#FFEDE3] text-[#6E3900] border-[#D97706]/30",
      icon: <UserRound className="w-5 h-5" />,
    },
    {
      id: "homeless",
      label: t.roleHomeless,
      value: "Homeless / Night Shelter Seeker",
      bg: "bg-[#EBF1F8] text-[#0C223B] border-[#B8CAE0]",
      icon: <Tent className="w-5 h-5" />,
    },
  ];

  const visualNeeds = [
    {
      id: "frost",
      label: t.needFrost,
      value: "Crop Frost Relief",
      bg: "bg-[#E6F7F0] text-[#005137] border-[#006C4A]/25",
      icon: <Sprout className="w-5 h-5" />,
    },
    {
      id: "shelter",
      label: t.needShelter,
      value: "Night Shelter (Rain Basera) & Blankets",
      bg: "bg-[#FFEDEA] text-[#93000A] border-[#BF0715]/25",
      icon: <Home className="w-5 h-5" />,
    },
    {
      id: "blanket",
      label: t.needBlanket,
      value: "Blanket & Warmth Aid",
      bg: "bg-[#FFEDE3] text-[#6E3900] border-[#D97706]/30",
      icon: <Flame className="w-5 h-5" />,
    },
    {
      id: "pension_fuel",
      label: t.needPensionFuel,
      value: "Pension / Ration / Heating Fuel",
      bg: "bg-[#E3F3FF] text-[#00354A] border-[#00668A]/25",
      icon: <Wallet className="w-5 h-5" />,
    },
  ];

  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognitionInstanceLike | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [speechError, setSpeechError] = useState<string | null>(null);
  const speechSupported = Boolean(getSpeechRecognitionConstructor());

  const [visualRole, setVisualRole] = useState(visualRoles[0].value);
  const [visualNeed, setVisualNeed] = useState(visualNeeds[0].value);
  const [visualState, setVisualState] = useState(INDIAN_STATES_UTS[0]);
  const [visualDistrict, setVisualDistrict] = useState("");

  // Quick Citizen Details (Assisted Entry) form state
  const [assistedName, setAssistedName] = useState("");
  const [assistedState, setAssistedState] = useState("Bihar");
  const [assistedDistrict, setAssistedDistrict] = useState("");
  const [assistedRoleId, setAssistedRoleId] = useState<AssistedRoleId>("farmer");
  const [assistedNeedId, setAssistedNeedId] = useState<AssistedNeedId>("frost");
  const [assistedNote, setAssistedNote] = useState("");
  const [activePrefillId, setActivePrefillId] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedFile || !selectedFile.type.startsWith("image/")) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(selectedFile);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [selectedFile]);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  const handleCandidateFile = (file: File | undefined) => {
    if (!file) return;
    if (!isSupportedFile(file)) {
      setLocalError(t.errUnsupportedFile);
      return;
    }
    setLocalError(null);
    onFileChange(file);
  };

  const toggleListening = () => {
    setSpeechError(null);
    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    const RecognitionCtor = getSpeechRecognitionConstructor();
    if (!RecognitionCtor) {
      setSpeechError(t.voiceUnsupported);
      return;
    }

    const langOpt = LANGUAGE_OPTIONS.find((o) => o.code === language);
    const recognition = new RecognitionCtor();
    recognition.lang = langOpt?.speechLocale || "en-IN";
    recognition.interimResults = true;
    recognition.continuous = true;

    const baseText = transcript.trim();
    recognition.onresult = (event) => {
      let combined = "";
      for (let i = 0; i < event.results.length; i++) {
        combined += event.results[i][0].transcript + " ";
      }
      const clean = combined.trim();
      setTranscript(baseText ? `${baseText} ${clean}` : clean);
    };

    recognition.onerror = (ev) => {
      setIsListening(false);
      if (ev.error && ev.error !== "aborted") {
        setSpeechError(t.voiceUnsupported);
      }
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    setIsListening(true);
    recognition.start();
  };

  const handlePrefillExample = (presetId: string) => {
    const preset = QUICK_CITIZEN_EXAMPLES.find((p) => p.id === presetId);
    if (!preset) return;
    setAssistedName(preset.name);
    setAssistedState(preset.state);
    setAssistedDistrict(preset.district);
    setAssistedRoleId(preset.roleId);
    setAssistedNeedId(preset.needId);
    setAssistedNote(preset.note);
    setActivePrefillId(preset.id);
    setLocalError(null);
  };

  const handleAssistedFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const chosenRole =
      assistedRoles.find((r) => r.id === assistedRoleId) || assistedRoles[0];
    const chosenNeed =
      assistedNeeds.find((n) => n.id === assistedNeedId) || assistedNeeds[0];

    setLocalError(null);
    onSubmitAssisted({
      name: assistedName.trim() || undefined,
      state: assistedState,
      district: assistedDistrict.trim() || undefined,
      roleValue: chosenRole.value,
      needValue: chosenNeed.value,
      note: assistedNote.trim() || undefined,
    });
  };

  const prefillLabelMap: Record<string, string> = {
    "bhagalpur-farmer": t.prefillBhagalpurFarmer,
    "baramulla-senior": t.prefillBaramullaSenior,
    "lucknow-shelter": t.prefillLucknowShelter,
  };

  const displayError = localError || errorMessage;
  const quickVoiceChips =
    t.voiceQuickChips && t.voiceQuickChips.length > 0
      ? t.voiceQuickChips
      : VOICE_EXAMPLE_PROMPTS[language] || VOICE_EXAMPLE_PROMPTS.en;

  const howSteps = [
    {
      title: t.howStep1Title,
      desc: t.howStep1Desc,
      icon: <Upload className="w-4 h-4 text-[#00668A]" />,
    },
    {
      title: t.howStep2Title,
      desc: t.howStep2Desc,
      icon: <CloudSun className="w-4 h-4 text-[#904D00]" />,
    },
    {
      title: t.howStep3Title,
      desc: t.howStep3Desc,
      icon: <Volume2 className="w-4 h-4 text-[#006C4A]" />,
    },
  ];

  return (
    <div className="overflow-x-hidden">
      {/* Seamless Deep Arctic-Navy Hero Wrapping the 2-Column Relief Intake Grid */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#040C18] to-[#0B1F3A] text-white border-b border-white/10">
        {/* Frost radial glow + subtle grid + snow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/4 h-96 w-96 rounded-full bg-sky-400/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 right-1/5 h-80 w-80 rounded-full bg-cyan-400/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #E3F3FF 1px, transparent 1px), linear-gradient(to bottom, #E3F3FF 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          {HERO_SNOW.map((p, idx) => (
            <span
              key={idx}
              className="snow-particle"
              style={
                {
                  left: p.left,
                  width: `${p.size}px`,
                  height: `${p.size}px`,
                  "--snow-duration": p.duration,
                  "--snow-delay": p.delay,
                } as React.CSSProperties
              }
            />
          ))}
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-5 lg:py-6">
          {/* Hero Headline + Subheadline */}
          <div className="max-w-4xl">
            <h1 className="text-2xl sm:text-3xl lg:text-[34px] font-bold tracking-tight leading-snug text-white">
              {t.heroTitle}
            </h1>

            <p className="mt-1.5 text-sm text-[#B4C8E8] leading-relaxed">
              {t.heroSubtitle}
            </p>
          </div>

          {/* 2-Column Responsive Grid: Left = Self-Service Intake | Right = Quick Citizen Details */}
          <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Left 6 Cols: Floating Crisp White Self-Service Intake Card */}
            <div className="lg:col-span-6 min-w-0 bg-white rounded-2xl shadow-2xl border border-[#DCE6F2] p-4 sm:p-5 text-[#181C21]">
              {/* Clean Segmented 3-Tab Bar */}
              <div
                className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#EBF1F8] border border-[#DCE6F2] mb-4"
                role="tablist"
                aria-label="Citizen intake modes"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "voice"}
                  onClick={() => setActiveTab("voice")}
                  className={`min-w-0 flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-lg text-xs sm:text-sm font-semibold leading-relaxed transition-all duration-150 ease-out cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00668A] ${
                    activeTab === "voice"
                      ? "bg-white text-[#0C223B] shadow-xs border border-[#DCE6F2]"
                      : "text-[#44474D] hover:text-[#181C21]"
                  }`}
                >
                  <Mic className="w-4 h-4 text-[#BF0715] shrink-0" />
                  <span className="truncate">{t.tabVoice}</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "upload"}
                  onClick={() => setActiveTab("upload")}
                  className={`min-w-0 flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-lg text-xs sm:text-sm font-semibold leading-relaxed transition-all duration-150 ease-out cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00668A] ${
                    activeTab === "upload"
                      ? "bg-white text-[#0C223B] shadow-xs border border-[#DCE6F2]"
                      : "text-[#44474D] hover:text-[#181C21]"
                  }`}
                >
                  <Upload className="w-4 h-4 text-[#00668A] shrink-0" />
                  <span className="truncate">{t.tabUpload}</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "visual"}
                  onClick={() => setActiveTab("visual")}
                  className={`min-w-0 flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-lg text-xs sm:text-sm font-semibold leading-relaxed transition-all duration-150 ease-out cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00668A] ${
                    activeTab === "visual"
                      ? "bg-white text-[#0C223B] shadow-xs border border-[#DCE6F2]"
                      : "text-[#44474D] hover:text-[#181C21]"
                  }`}
                >
                  <Grid2x2 className="w-4 h-4 text-[#006C4A] shrink-0" />
                  <span className="truncate">{t.tabVisual}</span>
                </button>
              </div>

              {/* TAB 1: SPEAK YOUR PROBLEM */}
              {activeTab === "voice" && (
                <div className="space-y-3.5">
                  <div className="rounded-xl bg-[#F7FAFD] border border-[#DCE6F2] p-4 flex flex-col items-center justify-center text-center gap-2.5">
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={toggleListening}
                      aria-label={isListening ? t.voiceListening : t.voiceTapMic}
                      className={`relative flex items-center justify-center w-16 h-16 rounded-full text-white shadow-md transition-all duration-150 ease-out cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#00668A] ${
                        isListening
                          ? "bg-[#BF0715] hover:bg-[#93000A]"
                          : "bg-[#0C223B] hover:bg-[#040C18]"
                      }`}
                    >
                      {isListening && (
                        <span className="mic-breath-ring absolute inset-0 rounded-full border-4 border-[#BF0715]/50" />
                      )}
                      {isListening ? (
                        <MicOff className="w-7 h-7 relative z-10" />
                      ) : (
                        <Mic className="w-7 h-7 relative z-10" />
                      )}
                    </button>

                    <p className="text-xs sm:text-sm font-semibold text-[#181C21] max-w-md leading-relaxed">
                      {isListening
                        ? t.voiceListening
                        : speechSupported
                        ? t.voiceTapMic
                        : t.voiceUnsupported}
                    </p>
                  </div>

                  {speechError && (
                    <p className="text-xs text-[#6E3900] bg-[#FFEDE3] border border-[#D97706]/40 rounded-lg px-3 py-2 leading-relaxed">
                      {speechError}
                    </p>
                  )}

                  <div>
                    <label
                      htmlFor="voice-transcript"
                      className="block text-xs font-semibold text-[#44474D] mb-1.5 leading-relaxed"
                    >
                      {t.voiceLabel}
                    </label>
                    <textarea
                      id="voice-transcript"
                      rows={3}
                      value={transcript}
                      onChange={(e) => setTranscript(e.target.value)}
                      placeholder={t.voicePlaceholder}
                      className="w-full rounded-xl border border-[#B8CAE0] bg-white px-3.5 py-2.5 text-sm leading-relaxed text-[#181C21] focus:border-[#00668A] focus:ring-2 focus:ring-[#E3F3FF] outline-none"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs font-semibold text-[#44474D] mr-1 leading-relaxed">
                      {t.voiceExamplesLabel}
                    </span>
                    {quickVoiceChips.map((chip, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setTranscript(chip)}
                        className="text-xs font-medium leading-relaxed px-2.5 py-1 rounded-full bg-[#E3F3FF] hover:bg-[#D0EAFF] text-[#00354A] border border-[#B8CAE0] transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00668A]"
                      >
                        {chip}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 2: UPLOAD DOCUMENT */}
              {activeTab === "upload" && (
                <div>
                  <div className="mb-3.5">
                    <h2 className="text-base sm:text-lg font-semibold leading-relaxed text-[#181C21]">
                      {t.uploadHeading}
                    </h2>
                    <p className="text-xs sm:text-sm text-[#44474D] mt-1 leading-relaxed">
                      {t.uploadSubheading}
                    </p>
                  </div>

                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      if (!isSubmitting) setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDragging(false);
                      if (!isSubmitting) {
                        handleCandidateFile(e.dataTransfer.files?.[0]);
                      }
                    }}
                    onClick={() => {
                      if (!isSubmitting) inputRef.current?.click();
                    }}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if ((e.key === "Enter" || e.key === " ") && !isSubmitting) {
                        e.preventDefault();
                        inputRef.current?.click();
                      }
                    }}
                    className={`relative rounded-xl border-2 border-dashed p-6 text-center transition-all duration-150 ease-out cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00668A] ${
                      isDragging
                        ? "border-[#00668A] bg-[#E3F3FF]/60"
                        : "border-[#B8CAE0] bg-[#F7FAFD] hover:border-[#00668A] hover:bg-[#E3F3FF]/35"
                    } ${isSubmitting ? "opacity-60 pointer-events-none" : ""}`}
                  >
                    <input
                      ref={inputRef}
                      type="file"
                      accept=".jpg,.jpeg,.png,.webp,.pdf"
                      capture="environment"
                      className="hidden"
                      onChange={(e) => {
                        handleCandidateFile(e.target.files?.[0]);
                        e.target.value = "";
                      }}
                    />

                    {!selectedFile ? (
                      <div className="flex flex-col items-center gap-3 py-3">
                        <div className="p-3.5 rounded-full bg-[#E3F3FF] text-[#00354A] border border-[#DCE6F2]">
                          <Camera className="w-6 h-6" />
                        </div>
                        <div>
                          <p className="text-sm sm:text-base font-semibold text-[#181C21] leading-relaxed">
                            {t.uploadDropText}{" "}
                            <span className="text-[#00668A] underline underline-offset-2">
                              {t.uploadTakePhoto}
                            </span>
                          </p>
                          <p className="text-xs text-[#44474D] mt-1 leading-relaxed">
                            {t.uploadFormats}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div
                        className="flex flex-col sm:flex-row items-center gap-4 text-left"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {previewUrl ? (
                          <img
                            src={previewUrl}
                            alt="Document preview"
                            className="w-24 h-24 object-cover rounded-lg border border-[#DCE6F2] shrink-0 bg-white"
                          />
                        ) : (
                          <div className="w-20 h-20 rounded-lg border border-[#DCE6F2] bg-[#E3F3FF] flex flex-col items-center justify-center text-[#00354A] shrink-0">
                            <FileText className="w-7 h-7" />
                            <span className="text-xs font-semibold mt-1">PDF</span>
                          </div>
                        )}

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            {previewUrl ? (
                              <ImageIcon className="w-4 h-4 text-[#00668A] shrink-0" />
                            ) : (
                              <FileText className="w-4 h-4 text-[#00668A] shrink-0" />
                            )}
                            <p className="text-sm font-semibold text-[#181C21] truncate">
                              {selectedFile.name}
                            </p>
                          </div>
                          <p className="text-xs text-[#44474D] font-mono tabular-nums mt-1">
                            {formatBytes(selectedFile.size)}
                          </p>
                          <div className="mt-2.5 flex flex-wrap gap-2">
                            <button
                              type="button"
                              disabled={isSubmitting}
                              onClick={() => inputRef.current?.click()}
                              className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-[#B8CAE0] bg-white text-[#181C21] hover:bg-[#EBF1F8] transition-colors cursor-pointer"
                            >
                              {t.uploadChange}
                            </button>
                            <button
                              type="button"
                              disabled={isSubmitting}
                              onClick={() => {
                                setLocalError(null);
                                onFileChange(null);
                              }}
                              className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg border border-[#BF0715]/25 bg-[#FFEDEA] text-[#93000A] hover:bg-[#BF0715]/15 transition-colors cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                              {t.uploadRemove}
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 3: TAP PICTURES */}
              {activeTab === "visual" && (
                <div className="space-y-3.5">
                  <div>
                    <h2 className="text-base sm:text-lg font-semibold leading-relaxed text-[#181C21]">
                      {t.visualHeading}
                    </h2>
                    <p className="text-xs sm:text-sm text-[#44474D] mt-0.5 leading-relaxed">
                      {t.visualSubheading}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.2px] text-[#44474D] mb-2 leading-relaxed">
                      {t.visualStepA}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {visualRoles.map((r) => {
                        const active = visualRole === r.value;
                        return (
                          <button
                            key={r.id}
                            type="button"
                            onClick={() => setVisualRole(r.value)}
                            className={`relative flex items-center gap-2.5 p-2.5 rounded-xl border text-left transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00668A] ${
                              active
                                ? "border-[#0C223B] bg-[#E3F3FF]/70 ring-1 ring-[#00668A]"
                                : "border-[#DCE6F2] bg-[#F7FAFD] hover:bg-[#EBF1F8]"
                            }`}
                          >
                            <div
                              className={`p-2 rounded-lg border shrink-0 ${r.bg}`}
                            >
                              {r.icon}
                            </div>
                            <span className="text-xs sm:text-sm font-semibold text-[#181C21] leading-relaxed pr-4">
                              {r.label}
                            </span>
                            {active && (
                              <CheckCircle2 className="w-4 h-4 text-[#00668A] absolute top-2 right-2" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.2px] text-[#44474D] mb-2 leading-relaxed">
                      {t.visualStepB}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {visualNeeds.map((n) => {
                        const active = visualNeed === n.value;
                        return (
                          <button
                            key={n.id}
                            type="button"
                            onClick={() => setVisualNeed(n.value)}
                            className={`relative flex items-center gap-2.5 p-2.5 rounded-xl border text-left transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00668A] ${
                              active
                                ? "border-[#0C223B] bg-[#E3F3FF]/70 ring-1 ring-[#00668A]"
                                : "border-[#DCE6F2] bg-[#F7FAFD] hover:bg-[#EBF1F8]"
                            }`}
                          >
                            <div
                              className={`p-2 rounded-lg border shrink-0 ${n.bg}`}
                            >
                              {n.icon}
                            </div>
                            <span className="text-xs sm:text-sm font-semibold text-[#181C21] leading-relaxed pr-4">
                              {n.label}
                            </span>
                            {active && (
                              <CheckCircle2 className="w-4 h-4 text-[#00668A] absolute top-2 right-2" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label
                        htmlFor="visual-state"
                        className="block text-xs font-semibold text-[#44474D] mb-1 leading-relaxed"
                      >
                        {t.visualStepC}
                      </label>
                      <select
                        id="visual-state"
                        value={visualState}
                        onChange={(e) => setVisualState(e.target.value)}
                        className="w-full rounded-lg border border-[#B8CAE0] bg-white px-3 py-2 text-sm font-semibold text-[#181C21] focus:border-[#00668A] outline-none"
                      >
                        {INDIAN_STATES_UTS.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="visual-district"
                        className="block text-xs font-semibold text-[#44474D] mb-1 leading-relaxed"
                      >
                        {t.visualDistrictLabel}
                      </label>
                      <input
                        id="visual-district"
                        type="text"
                        value={visualDistrict}
                        onChange={(e) => setVisualDistrict(e.target.value)}
                        placeholder={t.visualDistrictPlaceholder}
                        className="w-full rounded-lg border border-[#B8CAE0] bg-white px-3 py-2 text-sm text-[#181C21] focus:border-[#00668A] outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              {displayError && (
                <div
                  role="alert"
                  className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 rounded-xl border border-[#BF0715]/25 bg-[#FFEDEA] px-3.5 py-3 text-sm text-[#93000A]"
                >
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-[#BF0715]" />
                    <span className="leading-relaxed">{displayError}</span>
                  </div>
                  {canRetryLast && onRetryLast && !localError && (
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={onRetryLast}
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#BF0715] hover:bg-[#93000A] text-white transition-colors cursor-pointer shrink-0"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      {t.errRetryBtn}
                    </button>
                  )}
                </div>
              )}

              {/* Left Card Footer: Privacy Note + Primary CTA */}
              <div className="mt-4 pt-3.5 border-t border-[#DCE6F2] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
                <p className="inline-flex items-center gap-1.5 text-xs text-[#44474D] leading-relaxed">
                  <Lock className="w-3.5 h-3.5 text-[#006C4A] shrink-0" />
                  <span>{t.privacyNote}</span>
                </p>

                {activeTab === "voice" && (
                  <button
                    type="button"
                    disabled={!transcript.trim() || isSubmitting}
                    onClick={() => {
                      if (isListening && recognitionRef.current) {
                        recognitionRef.current.stop();
                        setIsListening(false);
                      }
                      onSubmitVoice(transcript.trim());
                    }}
                    className="w-full sm:w-auto shrink-0 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg font-semibold text-sm text-white bg-[#0C223B] hover:bg-[#040C18] disabled:bg-[#E0E8F2] disabled:text-[#5B5E65] disabled:cursor-not-allowed transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00668A]"
                  >
                    {isSubmitting && submittingSource === "voice" ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        {t.uploadSubmitting}
                      </>
                    ) : (
                      <>
                        {t.voiceSubmit}
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                )}

                {activeTab === "upload" && (
                  <button
                    type="button"
                    disabled={!selectedFile || isSubmitting}
                    onClick={onSubmitFile}
                    className="w-full sm:w-auto shrink-0 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg font-semibold text-sm text-white bg-[#0C223B] hover:bg-[#040C18] disabled:bg-[#E0E8F2] disabled:text-[#5B5E65] disabled:cursor-not-allowed transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00668A]"
                  >
                    {isSubmitting && submittingSource === "upload" ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        {t.uploadSubmitting}
                      </>
                    ) : (
                      <>
                        {t.uploadSubmit}
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                )}

                {activeTab === "visual" && (
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() =>
                      onSubmitVisual({
                        roleLabel: visualRole,
                        needLabel: visualNeed,
                        stateName: visualState,
                        districtHint: visualDistrict.trim() || undefined,
                      })
                    }
                    className="w-full sm:w-auto shrink-0 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg font-semibold text-sm text-white bg-[#0C223B] hover:bg-[#040C18] disabled:bg-[#E0E8F2] disabled:text-[#5B5E65] disabled:cursor-not-allowed transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00668A]"
                  >
                    {isSubmitting && submittingSource === "visual" ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        {t.uploadSubmitting}
                      </>
                    ) : (
                      <>
                        {t.visualSubmit}
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>

            {/* Right 6 Cols: Quick Citizen Details (Assisted Entry) Editable Form */}
            <form
              onSubmit={handleAssistedFormSubmit}
              className="lg:col-span-6 min-w-0 bg-white rounded-2xl shadow-2xl border border-[#DCE6F2] p-4 sm:p-5 text-[#181C21] space-y-3.5"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <UserCheck className="w-4 h-4 text-[#00668A] shrink-0" />
                    <h2 className="text-base sm:text-lg font-semibold leading-snug text-[#181C21]">
                      {t.assistedHeading}
                    </h2>
                  </div>
                  <p className="text-xs text-[#44474D] mt-0.5 leading-relaxed">
                    {t.assistedSubheading}
                  </p>
                </div>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#E3F3FF] text-[#00354A] border border-[#B8CAE0] shrink-0">
                  {t.assistedBadge}
                </span>
              </div>

              {/* Row 1: Name (Optional) + District + State */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div>
                  <label
                    htmlFor="assisted-name"
                    className="block text-xs font-semibold text-[#44474D] mb-1 leading-relaxed"
                  >
                    {t.assistedNameLabel}
                  </label>
                  <input
                    id="assisted-name"
                    type="text"
                    value={assistedName}
                    onChange={(e) => {
                      setAssistedName(e.target.value);
                      setActivePrefillId(null);
                    }}
                    placeholder={t.assistedNamePlaceholder}
                    className="w-full rounded-lg border border-[#B8CAE0] bg-[#F7FAFD] focus:bg-white px-3 py-2 text-sm text-[#181C21] focus:border-[#00668A] focus:ring-2 focus:ring-[#E3F3FF] outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="assisted-state"
                    className="block text-xs font-semibold text-[#44474D] mb-1 leading-relaxed"
                  >
                    {t.assistedStateLabel}
                  </label>
                  <select
                    id="assisted-state"
                    value={assistedState}
                    onChange={(e) => {
                      setAssistedState(e.target.value);
                      setActivePrefillId(null);
                    }}
                    className="w-full rounded-lg border border-[#B8CAE0] bg-[#F7FAFD] focus:bg-white px-3 py-2 text-sm font-medium text-[#181C21] focus:border-[#00668A] focus:ring-2 focus:ring-[#E3F3FF] outline-none"
                  >
                    {INDIAN_STATES_UTS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="assisted-district"
                    className="block text-xs font-semibold text-[#44474D] mb-1 leading-relaxed"
                  >
                    {t.assistedDistrictLabel}
                  </label>
                  <input
                    id="assisted-district"
                    type="text"
                    value={assistedDistrict}
                    onChange={(e) => {
                      setAssistedDistrict(e.target.value);
                      setActivePrefillId(null);
                    }}
                    placeholder={t.assistedDistrictPlaceholder}
                    className="w-full rounded-lg border border-[#B8CAE0] bg-[#F7FAFD] focus:bg-white px-3 py-2 text-sm text-[#181C21] focus:border-[#00668A] focus:ring-2 focus:ring-[#E3F3FF] outline-none"
                  />
                </div>
              </div>

              {/* Row 2: Role / Situation Chips */}
              <div>
                <p className="text-xs font-semibold text-[#44474D] mb-1.5 leading-relaxed">
                  {t.assistedRoleLabel}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {assistedRoles.map((role) => {
                    const selected = assistedRoleId === role.id;
                    return (
                      <button
                        key={role.id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => {
                          setAssistedRoleId(role.id);
                          setActivePrefillId(null);
                        }}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold leading-relaxed border transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00668A] ${
                          selected
                            ? "bg-[#0C223B] text-white border-[#0C223B] shadow-xs"
                            : "bg-[#F7FAFD] text-[#181C21] border-[#DCE6F2] hover:bg-[#E3F3FF]/60 hover:border-[#B8CAE0]"
                        }`}
                      >
                        {role.icon}
                        <span>{role.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Row 3: Urgent Winter Need Chips */}
              <div>
                <p className="text-xs font-semibold text-[#44474D] mb-1.5 leading-relaxed">
                  {t.assistedNeedLabel}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {assistedNeeds.map((need) => {
                    const selected = assistedNeedId === need.id;
                    return (
                      <button
                        key={need.id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => {
                          setAssistedNeedId(need.id);
                          setActivePrefillId(null);
                        }}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold leading-relaxed border transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00668A] ${
                          selected
                            ? "bg-[#00668A] text-white border-[#00668A] shadow-xs"
                            : "bg-[#F7FAFD] text-[#181C21] border-[#DCE6F2] hover:bg-[#E3F3FF]/60 hover:border-[#B8CAE0]"
                        }`}
                      >
                        {need.icon}
                        <span>{need.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Row 4: Short Note (Optional) + Submit CTA */}
              <div className="flex flex-col sm:flex-row sm:items-end gap-2.5">
                <div className="flex-1 min-w-0">
                  <label
                    htmlFor="assisted-note"
                    className="block text-xs font-semibold text-[#44474D] mb-1 leading-relaxed"
                  >
                    {t.assistedNoteLabel}
                  </label>
                  <input
                    id="assisted-note"
                    type="text"
                    value={assistedNote}
                    onChange={(e) => {
                      setAssistedNote(e.target.value);
                      setActivePrefillId(null);
                    }}
                    placeholder={t.assistedNotePlaceholder}
                    className="w-full rounded-lg border border-[#B8CAE0] bg-[#F7FAFD] focus:bg-white px-3 py-2 text-sm text-[#181C21] focus:border-[#00668A] focus:ring-2 focus:ring-[#E3F3FF] outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full sm:w-auto shrink-0 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg font-semibold text-sm text-white bg-[#0C223B] hover:bg-[#040C18] disabled:bg-[#E0E8F2] disabled:text-[#5B5E65] disabled:cursor-not-allowed transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00668A]"
                >
                  {isSubmitting && submittingSource === "assisted" ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      {t.assistedSubmitting}
                    </>
                  ) : (
                    <>
                      {t.assistedSubmit}
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>

              {/* Bottom: 3 Subtle Prefill Pills (Populate Only, Never Auto-Submit) */}
              <div className="pt-2.5 border-t border-[#DCE6F2] flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#5B5E65] mr-1 leading-relaxed">
                  <Sparkles className="w-3 h-3 text-[#00668A]" />
                  {t.assistedPrefillLabel}
                </span>
                {QUICK_CITIZEN_EXAMPLES.map((preset) => {
                  const isFilled = activePrefillId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => handlePrefillExample(preset.id)}
                      className={`text-[11px] font-semibold leading-relaxed px-2.5 py-1 rounded-full border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00668A] ${
                        isFilled
                          ? "bg-[#E3F3FF] text-[#00354A] border-[#00668A]"
                          : "bg-[#F7FAFD] text-[#44474D] border-[#DCE6F2] hover:bg-[#EBF1F8] hover:text-[#181C21]"
                      }`}
                    >
                      {prefillLabelMap[preset.id] || preset.district}
                    </button>
                  );
                })}
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* Frost-Slate Canvas Below Hero: How Sahay Works + Recent History */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <section className="arctic-card p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.2px] text-[#5B5E65] mb-3 leading-relaxed">
            {t.howWorksTitle}
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {howSteps.map((step) => (
              <div
                key={step.title}
                className="arctic-nested p-3.5 flex items-start gap-3"
              >
                <div className="p-2 rounded-lg bg-white border border-[#DCE6F2] shrink-0 mt-0.5">
                  {step.icon}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#181C21] leading-relaxed">
                    {step.title}
                  </p>
                  <p className="text-xs text-[#44474D] mt-0.5 leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {recentHistory.length > 0 && (
          <section className="arctic-card p-5">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <History className="w-4 h-4 text-[#00668A]" />
                <h3 className="text-sm font-semibold text-[#181C21] leading-relaxed">
                  {t.historyHeading}
                </h3>
              </div>
              <button
                type="button"
                onClick={onClearHistory}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#44474D] hover:text-[#BF0715] transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                {t.historyClear}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {recentHistory.map((entry) => {
                const rawDistrict = entry.job.parsed_profile?.district || "";
                const rawState = entry.job.parsed_profile?.state || "";
                const formattedDistrict = rawDistrict
                  ? toTitleCase(rawDistrict)
                  : "";
                const formattedState = rawState ? toTitleCase(rawState) : "";
                const formattedLoc =
                  [formattedDistrict, formattedState]
                    .filter(Boolean)
                    .join(", ") ||
                  toTitleCase(entry.job.weather?.location || "") ||
                  "India";

                const primaryTitle =
                  entry.job.parsed_profile?.name ||
                  entry.job.parsed_profile?.document_type ||
                  formattedLoc;
                const secondaryLine =
                  primaryTitle === formattedLoc
                    ? formatSavedTime(entry.savedAt)
                    : formattedLoc;

                return (
                  <button
                    key={entry.job.job_id}
                    type="button"
                    onClick={() => onLoadHistoryEntry(entry)}
                    className="text-left rounded-xl border border-[#DCE6F2] bg-[#F7FAFD] hover:bg-[#E3F3FF]/60 hover:border-[#B8CAE0] p-3 transition-colors cursor-pointer"
                  >
                    <p className="text-xs font-semibold text-[#181C21] truncate leading-relaxed">
                      {primaryTitle}
                    </p>
                    <p className="text-xs text-[#44474D] truncate mt-0.5 leading-relaxed">
                      {secondaryLine}
                    </p>
                    <div className="mt-2 flex items-center justify-between text-[11px] text-[#5B5E65]">
                      <span>
                        {t.historySchemesCount((entry.job.schemes || []).length)}
                      </span>
                      {entry.job.weather?.cold_wave_alert && (
                        <span className="font-semibold text-[#BF0715]">
                          {t.cwColdWaveBadge}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
