import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AlertCircle, Languages, RefreshCw, RotateCcw } from "lucide-react";
import {
  getJobStatus,
  requestUploadUrl,
  synthesizeSpeech,
  uploadFileToS3,
} from "./api";
import { ActionAndHelplinesBar } from "./components/ActionAndHelplinesBar";
import { CitizenProcessingView } from "./components/CitizenProcessingView";
import { IntakeWorkbench } from "./components/IntakeWorkbench";
import { Navbar } from "./components/Navbar";
import { type AudioState, SchemeCard } from "./components/SchemeCard";
import { WeatherBanner } from "./components/WeatherBanner";
import { LANGUAGE_OPTIONS } from "./constants";
import { type Translations, useI18n } from "./i18n/translations";
import { ColdWaveWatchPage } from "./pages/ColdWaveWatchPage";
import { EmergencySheltersPage } from "./pages/EmergencySheltersPage";
import type {
  AssistedCitizenSubmission,
  IntakeHints,
  JobRecord,
  LanguageCode,
  ReliefScheme,
  RoutePath,
  SavedReliefEntry,
} from "./types";
import {
  generateVisualIntakeFile,
  generateVoiceIntakeFile,
} from "./utils/demoCertificate";

const POLL_INTERVAL_MS = 2500;
const HISTORY_STORAGE_KEY = "sahay_recent_relief_v1";
const MAX_HISTORY_ITEMS = 5;

type SchemeFilterKey =
  | "all"
  | "closing_soon"
  | "crop"
  | "cash"
  | "shelter_fuel"
  | "pension_health";

interface ActiveAudioInfo {
  target: string;
  state: AudioState;
  progress: number;
  voiceLabel: string;
}

function parseHashRoute(): RoutePath {
  if (typeof window === "undefined") return "/";
  const raw = window.location.hash.replace(/^#/, "") || "/";
  if (raw === "/cold-wave" || raw === "/emergency") {
    return raw;
  }
  return "/";
}

function loadSavedHistory(): SavedReliefEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SavedReliefEntry[];
    return Array.isArray(parsed) ? parsed.slice(0, MAX_HISTORY_ITEMS) : [];
  } catch {
    return [];
  }
}

function saveHistoryEntry(
  prev: SavedReliefEntry[],
  job: JobRecord,
  durationSec?: number
): SavedReliefEntry[] {
  const filtered = prev.filter((item) => item.job.job_id !== job.job_id);
  const next: SavedReliefEntry[] = [
    { job, savedAt: new Date().toISOString(), durationSec },
    ...filtered,
  ].slice(0, MAX_HISTORY_ITEMS);
  try {
    window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
  return next;
}

function findRegionalBrowserVoice(
  locale: string
): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return null;
  }
  const voices = window.speechSynthesis.getVoices();
  if (!voices || voices.length === 0) return null;
  const target = locale.toLowerCase();
  const prefix = target.split("-")[0];
  return (
    voices.find((v) => v.lang.toLowerCase() === target) ||
    voices.find((v) => v.lang.toLowerCase().startsWith(`${prefix}-`)) ||
    voices.find((v) => v.lang.toLowerCase() === prefix) ||
    null
  );
}

function matchesFilter(scheme: ReliefScheme, filter: SchemeFilterKey): boolean {
  if (filter === "all") return true;
  if (filter === "closing_soon") {
    return String(scheme.status_tag || "").toUpperCase() === "CLOSING SOON";
  }
  return String(scheme.category || "").toLowerCase() === filter;
}

function formatFriendlyError(rawMessage: string, t: Translations): string {
  const lower = rawMessage.toLowerCase();
  if (
    lower.includes("failed to fetch") ||
    lower.includes("networkerror") ||
    lower.includes("load failed") ||
    lower.includes("network request failed") ||
    lower.includes("err_network")
  ) {
    return t.errConnection;
  }
  if (
    lower.includes("internal server error") ||
    lower.includes("500") ||
    lower.includes("502") ||
    lower.includes("503") ||
    lower.includes("504") ||
    lower.includes("timeout")
  ) {
    return t.errServer;
  }
  return rawMessage || t.errServer;
}

export function App() {
  const [route, setRoute] = useState<RoutePath>(() => parseHashRoute());
  const [language, setLanguage] = useState<LanguageCode>("en");
  const [autoVoiceGuide, setAutoVoiceGuide] = useState<boolean>(false);
  const [largeText, setLargeText] = useState<boolean>(false);

  const t = useI18n(language);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [submittingSource, setSubmittingSource] = useState<
    "voice" | "upload" | "visual" | "assisted" | null
  >(null);
  const [isPreparingIntake, setIsPreparingIntake] = useState<boolean>(false);
  const [uploadPhase, setUploadPhase] = useState<
    "idle" | "requesting" | "uploading" | "polling"
  >("idle");
  const [job, setJob] = useState<JobRecord | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const [schemeFilter, setSchemeFilter] = useState<SchemeFilterKey>("all");
  const [recentHistory, setRecentHistory] = useState<SavedReliefEntry[]>(() =>
    loadSavedHistory()
  );

  const [audioError, setAudioError] = useState<string | null>(null);
  const [activeAudio, setActiveAudio] = useState<ActiveAudioInfo | null>(null);

  const lastSubmissionRef = useRef<{
    file: File;
    intakeHints?: IntakeHints;
  } | null>(null);
  const pollTimerRef = useRef<number | null>(null);
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const speechTimerRef = useRef<number | null>(null);
  const isMountedRef = useRef(true);
  const autoSpokenJobRef = useRef<string | null>(null);

  useEffect(() => {
    document.documentElement.style.fontSize = largeText ? "112%" : "100%";
  }, [largeText]);

  useEffect(() => {
    const syncHash = () => {
      const next = parseHashRoute();
      if (
        window.location.hash &&
        window.location.hash !== `#${next}`
      ) {
        window.location.hash = next;
      }
      setRoute(next);
    };
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, []);

  const navigate = useCallback((target: RoutePath) => {
    const targetHash = `#${target}`;
    if (window.location.hash !== targetHash) {
      window.location.hash = target;
    }
    setRoute(target);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const stopPolling = useCallback(() => {
    if (pollTimerRef.current !== null) {
      window.clearTimeout(pollTimerRef.current);
      pollTimerRef.current = null;
    }
  }, []);

  const stopAudio = useCallback(() => {
    if (speechTimerRef.current !== null) {
      window.clearInterval(speechTimerRef.current);
      speechTimerRef.current = null;
    }
    if (audioElRef.current) {
      audioElRef.current.pause();
      audioElRef.current.currentTime = 0;
      audioElRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setActiveAudio(null);
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      stopPolling();
      stopAudio();
    };
  }, [stopPolling, stopAudio]);

  const handleResetHome = useCallback(() => {
    stopPolling();
    stopAudio();
    setSelectedFile(null);
    setSubmittingSource(null);
    setIsPreparingIntake(false);
    setUploadPhase("idle");
    setJob(null);
    setSubmitError(null);
    setAudioError(null);
    setSchemeFilter("all");
    navigate("/");
  }, [navigate, stopAudio, stopPolling]);

  const handlePlayOrPauseTarget = useCallback(
    async (
      target: string,
      primaryText: string,
      hindiFallbackText: string | undefined,
      allowPauseResume: boolean
    ) => {
      setAudioError(null);
      const text = (primaryText || "").trim();
      const hiText = (hindiFallbackText || "").trim();
      if (!text && !hiText) return;

      if (activeAudio?.target === target) {
        if (allowPauseResume && audioElRef.current) {
          if (activeAudio.state === "playing") {
            audioElRef.current.pause();
            setActiveAudio((prev) =>
              prev ? { ...prev, state: "paused" } : null
            );
            return;
          }
          if (activeAudio.state === "paused") {
            setActiveAudio((prev) =>
              prev ? { ...prev, state: "playing" } : null
            );
            await audioElRef.current.play();
            return;
          }
        }
        stopAudio();
        return;
      }

      stopAudio();

      const langOpt = LANGUAGE_OPTIONS.find((opt) => opt.code === language);

      const playViaSpeechApi = async (
        speakText: string,
        speakLang: "hi" | "en",
        displayLabel: string
      ) => {
        try {
          setActiveAudio({
            target,
            state: "loading",
            progress: 0,
            voiceLabel: displayLabel,
          });
          const res = await synthesizeSpeech(speakText, speakLang);
          if (!isMountedRef.current) return;

          const audio = new Audio(`data:audio/mpeg;base64,${res.audio_base64}`);
          audioElRef.current = audio;

          audio.ontimeupdate = () => {
            if (!isMountedRef.current || !audio.duration) return;
            const pct = (audio.currentTime / audio.duration) * 100;
            setActiveAudio((prev) =>
              prev && prev.target === target ? { ...prev, progress: pct } : prev
            );
          };

          audio.onended = () => {
            if (isMountedRef.current) {
              audioElRef.current = null;
              setActiveAudio(null);
            }
          };

          audio.onerror = () => {
            if (isMountedRef.current) {
              audioElRef.current = null;
              setActiveAudio(null);
              setAudioError("Could not play audio guide.");
            }
          };

          setActiveAudio({
            target,
            state: "playing",
            progress: 0,
            voiceLabel: displayLabel,
          });
          await audio.play();
        } catch (err) {
          if (!isMountedRef.current) return;
          setActiveAudio(null);
          setAudioError(
            err instanceof Error
              ? formatFriendlyError(err.message, t)
              : t.errServer
          );
        }
      };

      if (langOpt?.supportsPolly && (language === "hi" || language === "en")) {
        await playViaSpeechApi(
          text || hiText,
          language,
          language === "hi" ? t.audioPlayingHindiLabel : t.audioPlayingLabel
        );
        return;
      }

      const regionalVoice = findRegionalBrowserVoice(
        langOpt?.speechLocale || "en-IN"
      );

      if (regionalVoice && "speechSynthesis" in window && text) {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.voice = regionalVoice;
        utterance.lang = regionalVoice.lang;
        const estimatedMs = Math.max(2500, text.length * 65);
        const started = Date.now();

        speechTimerRef.current = window.setInterval(() => {
          const pct = Math.min(
            95,
            ((Date.now() - started) / estimatedMs) * 100
          );
          setActiveAudio((prev) =>
            prev && prev.target === target ? { ...prev, progress: pct } : prev
          );
        }, 200);

        utterance.onend = () => {
          if (isMountedRef.current) stopAudio();
        };
        utterance.onerror = () => {
          if (isMountedRef.current) {
            stopAudio();
            setAudioError("Audio readout was interrupted.");
          }
        };

        setActiveAudio({
          target,
          state: "playing",
          progress: 5,
          voiceLabel: t.audioPlayingLabel,
        });
        window.speechSynthesis.speak(utterance);
        return;
      }

      const fallbackText = hiText || text;
      const fallbackLang: "hi" | "en" = hiText ? "hi" : "en";
      await playViaSpeechApi(
        fallbackText,
        fallbackLang,
        hiText ? t.audioPlayingHindiLabel : t.audioPlayingLabel
      );
    },
    [
      activeAudio,
      language,
      stopAudio,
      t,
      t.audioPlayingHindiLabel,
      t.audioPlayingLabel,
    ]
  );

  useEffect(() => {
    if (
      !autoVoiceGuide ||
      job?.status !== "COMPLETED" ||
      autoSpokenJobRef.current === job.job_id
    ) {
      return;
    }
    autoSpokenJobRef.current = job.job_id;
    const topScheme = job.schemes?.[0];
    const combinedText = [job.winter_advisory, topScheme?.spoken_summary]
      .filter(Boolean)
      .join(" ");
    const combinedHi = [
      language === "hi" ? job.winter_advisory : "",
      topScheme?.spoken_summary_hi,
    ]
      .filter(Boolean)
      .join(" ");

    if (combinedText || combinedHi) {
      handlePlayOrPauseTarget(
        "brief",
        combinedText,
        combinedHi || undefined,
        false
      );
    }
  }, [autoVoiceGuide, handlePlayOrPauseTarget, job, language]);

  const schedulePoll = useCallback(
    (jobId: string, startTimeMs: number) => {
      stopPolling();
      pollTimerRef.current = window.setTimeout(async () => {
        try {
          const latest = await getJobStatus(jobId);
          if (!isMountedRef.current) return;
          setJob(latest);

          if (latest.status === "COMPLETED") {
            const elapsed = (Date.now() - startTimeMs) / 1000;
            setUploadPhase("idle");
            setSubmittingSource(null);
            setRecentHistory((prev) => saveHistoryEntry(prev, latest, elapsed));
            return;
          }
          if (latest.status === "FAILED") {
            setUploadPhase("idle");
            setSubmittingSource(null);
            return;
          }
          schedulePoll(jobId, startTimeMs);
        } catch (err) {
          if (!isMountedRef.current) return;
          console.warn("Status poll error:", err);
          schedulePoll(jobId, startTimeMs);
        }
      }, POLL_INTERVAL_MS);
    },
    [stopPolling]
  );

  const runUploadPipeline = useCallback(
    async (
      fileToUpload: File,
      intakeHints?: IntakeHints,
      langOverride?: LanguageCode
    ) => {
      const targetLang = langOverride || language;
      lastSubmissionRef.current = { file: fileToUpload, intakeHints };

      stopPolling();
      stopAudio();
      setSubmitError(null);
      setAudioError(null);
      setSchemeFilter("all");
      setJob(null);
      const startMs = Date.now();
      setIsPreparingIntake(false);

      try {
        setUploadPhase("requesting");
        const { job_id, upload_url, s3_key } = await requestUploadUrl(
          fileToUpload.name,
          fileToUpload.type,
          targetLang,
          intakeHints
        );

        setUploadPhase("uploading");
        await uploadFileToS3(upload_url, fileToUpload);

        if (!isMountedRef.current) return;
        setUploadPhase("polling");
        setJob({
          job_id,
          status: "PENDING",
          language: targetLang,
          filename: fileToUpload.name,
          s3_key,
          intake_hints: intakeHints,
        });

        schedulePoll(job_id, startMs);
      } catch (err) {
        if (!isMountedRef.current) return;
        setUploadPhase("idle");
        setSubmittingSource(null);
        const raw = err instanceof Error ? err.message : "";
        setSubmitError(formatFriendlyError(raw, t));
      }
    },
    [language, schedulePoll, stopAudio, stopPolling, t]
  );

  const handleSubmitFile = async () => {
    if (!selectedFile) return;
    setSubmittingSource("upload");
    await runUploadPipeline(selectedFile, { source: "upload" }, language);
  };

  const handleSubmitVoice = async (transcript: string) => {
    const cleanTranscript = transcript.trim();
    if (!cleanTranscript) {
      setSubmitError(t.errValidationVoice);
      return;
    }
    try {
      setSubmitError(null);
      setSubmittingSource("voice");
      setIsPreparingIntake(true);
      const voiceFile = await generateVoiceIntakeFile(cleanTranscript, language);
      if (!isMountedRef.current) return;
      setSelectedFile(voiceFile);
      await runUploadPipeline(
        voiceFile,
        { source: "voice", transcript: cleanTranscript },
        language
      );
    } catch (err) {
      if (!isMountedRef.current) return;
      setIsPreparingIntake(false);
      setSubmittingSource(null);
      const raw = err instanceof Error ? err.message : "";
      setSubmitError(formatFriendlyError(raw, t));
    }
  };

  const handleSubmitVisual = async (params: {
    roleLabel: string;
    needLabel: string;
    stateName: string;
    districtHint?: string;
  }) => {
    try {
      setSubmitError(null);
      setSubmittingSource("visual");
      setIsPreparingIntake(true);
      const visualFile = await generateVisualIntakeFile(params);
      if (!isMountedRef.current) return;
      setSelectedFile(visualFile);
      const visualHints: IntakeHints = {
        source: "visual",
        role: params.roleLabel,
        need: params.needLabel,
        state: params.stateName,
      };
      if (params.districtHint?.trim()) {
        visualHints.district = params.districtHint.trim();
      }
      await runUploadPipeline(visualFile, visualHints, language);
    } catch (err) {
      if (!isMountedRef.current) return;
      setIsPreparingIntake(false);
      setSubmittingSource(null);
      const raw = err instanceof Error ? err.message : "";
      setSubmitError(formatFriendlyError(raw, t));
    }
  };

  const handleSubmitAssisted = async (details: AssistedCitizenSubmission) => {
    try {
      setSubmitError(null);
      setSubmittingSource("assisted");
      setIsPreparingIntake(true);
      const assistedFile = await generateVisualIntakeFile({
        citizenName: details.name,
        roleLabel: details.roleValue,
        needLabel: details.needValue,
        stateName: details.state,
        districtHint: details.district,
        note: details.note,
      });
      if (!isMountedRef.current) return;
      setSelectedFile(assistedFile);

      const transcriptParts: string[] = [];
      if (details.name) transcriptParts.push(`Citizen Name: ${details.name}`);
      transcriptParts.push(`Role: ${details.roleValue}`);
      transcriptParts.push(`Need: ${details.needValue}`);
      if (details.district) transcriptParts.push(`District: ${details.district}`);
      transcriptParts.push(`State: ${details.state}`);
      if (details.note) transcriptParts.push(`Note: ${details.note}`);

      const assistedHints: IntakeHints = {
        source: "visual",
        role: details.roleValue,
        need: details.needValue,
        state: details.state,
        transcript: transcriptParts.join(" | "),
      };
      if (details.district) {
        assistedHints.district = details.district;
      }

      await runUploadPipeline(assistedFile, assistedHints, language);
    } catch (err) {
      if (!isMountedRef.current) return;
      setIsPreparingIntake(false);
      setSubmittingSource(null);
      const raw = err instanceof Error ? err.message : "";
      setSubmitError(formatFriendlyError(raw, t));
    }
  };

  const handleRetryLastSubmission = async () => {
    if (lastSubmissionRef.current) {
      await runUploadPipeline(
        lastSubmissionRef.current.file,
        lastSubmissionRef.current.intakeHints,
        language
      );
      return;
    }
    handleResetHome();
  };

  const handleRerunInNewLanguage = async () => {
    if (lastSubmissionRef.current) {
      await runUploadPipeline(
        lastSubmissionRef.current.file,
        lastSubmissionRef.current.intakeHints,
        language
      );
      return;
    }

    if (job?.parsed_profile) {
      const p = job.parsed_profile;
      const reconstructedFile = await generateVisualIntakeFile({
        roleLabel: p.occupation || "Citizen",
        needLabel: p.category || "Winter Relief",
        stateName: p.state || "Bihar",
        districtHint: p.district || undefined,
      });
      await runUploadPipeline(
        reconstructedFile,
        {
          source: "visual",
          role: p.occupation,
          need: p.category,
          state: p.state,
          district: p.district,
        },
        language
      );
    }
  };

  const handleLoadHistoryEntry = (entry: SavedReliefEntry) => {
    stopPolling();
    stopAudio();
    setSubmitError(null);
    setSchemeFilter("all");
    setJob(entry.job);
    setUploadPhase("idle");
    navigate("/");
  };

  const handleClearHistory = () => {
    setRecentHistory([]);
    try {
      window.localStorage.removeItem(HISTORY_STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const langOption = LANGUAGE_OPTIONS.find((opt) => opt.code === language);
  const currentLangDisplay = langOption?.label || language;

  const isRunning = uploadPhase !== "idle";
  const showHomeResultsOrProcessing = isRunning || job !== null;
  const schemes = job?.schemes || [];
  const filteredSchemes = schemes.filter((s) => matchesFilter(s, schemeFilter));

  const briefTarget = "brief";
  const briefAudioState: AudioState =
    activeAudio?.target === briefTarget ? activeAudio.state : "idle";

  const latestCompletedOrCurrent = job || recentHistory[0]?.job || null;
  const languageMismatch =
    job?.status === "COMPLETED" &&
    Boolean(job.language) &&
    job.language !== language;

  const filterOptions: Array<{ key: SchemeFilterKey; label: string }> = [
    { key: "all", label: t.filterAll },
    { key: "closing_soon", label: t.filterClosingSoon },
    { key: "crop", label: t.filterCrop },
    { key: "cash", label: t.filterCash },
    { key: "shelter_fuel", label: t.filterShelterFuel },
    { key: "pension_health", label: t.filterPensionHealth },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F2F6FB] text-[#181C21]">
      <Navbar
        currentRoute={route}
        onNavigate={navigate}
        onBrandHomeClick={handleResetHome}
        language={language}
        onSelectLanguage={(lang) => {
          stopAudio();
          setLanguage(lang);
        }}
        autoVoiceGuide={autoVoiceGuide}
        onToggleAutoVoiceGuide={() => setAutoVoiceGuide((v) => !v)}
        largeText={largeText}
        onToggleLargeText={() => setLargeText((v) => !v)}
        languageDisabled={isRunning}
      />

      <main className="flex-1 w-full">
        <AnimatePresence mode="wait">
          {route === "/" && !showHomeResultsOrProcessing && (
            <motion.div
              key="page-home-hero"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
            >
              <IntakeWorkbench
                language={language}
                selectedFile={selectedFile}
                onFileChange={setSelectedFile}
                onSubmitFile={handleSubmitFile}
                onSubmitVoice={handleSubmitVoice}
                onSubmitVisual={handleSubmitVisual}
                onSubmitAssisted={handleSubmitAssisted}
                isSubmitting={isPreparingIntake || isRunning}
                submittingSource={submittingSource}
                errorMessage={submitError}
                onRetryLast={handleRetryLastSubmission}
                canRetryLast={Boolean(lastSubmissionRef.current)}
                recentHistory={recentHistory}
                onLoadHistoryEntry={handleLoadHistoryEntry}
                onClearHistory={handleClearHistory}
              />
            </motion.div>
          )}

          {route === "/" && showHomeResultsOrProcessing && (
            <motion.div
              key="page-home-results"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
              className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-8"
            >
                  <CitizenProcessingView
                    language={language}
                    job={job}
                    uploadPhase={uploadPhase === "idle" ? "polling" : uploadPhase}
                    onRetry={handleRetryLastSubmission}
                    onStartOver={handleResetHome}
                  />

                  {languageMismatch && (
                    <div className="no-print rounded-[12px] border border-[#00668A]/35 bg-[#E3F3FF] px-4 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                      <div className="flex items-center gap-2.5 text-sm font-semibold text-[#00354A]">
                        <Languages className="w-4 h-4 text-[#00668A] shrink-0" />
                        <span>{t.langSwitchBanner(currentLangDisplay)}</span>
                      </div>
                      <button
                        type="button"
                        onClick={handleRerunInNewLanguage}
                        className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-[8px] text-xs font-semibold bg-[#0C223B] hover:bg-[#050D1A] text-white transition-colors duration-150 cursor-pointer shrink-0"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        {t.langSwitchRerunBtn(currentLangDisplay)}
                      </button>
                    </div>
                  )}

                  {job?.status === "COMPLETED" && job.weather && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
                    >
                      <WeatherBanner
                        language={language}
                        weather={job.weather}
                        profile={job.parsed_profile}
                        winterAdvisory={job.winter_advisory}
                        briefAudioState={briefAudioState}
                        onToggleBriefAudio={() =>
                          handlePlayOrPauseTarget(
                            briefTarget,
                            job.winter_advisory || "",
                            language === "hi"
                              ? job.winter_advisory
                              : schemes[0]?.spoken_summary_hi,
                            false
                          )
                        }
                      />
                    </motion.div>
                  )}

                  {job?.status === "COMPLETED" && schemes.length > 0 && (
                    <section className="space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                        <h2 className="text-xl font-semibold tracking-[-0.2px] text-[#181C21]">
                          {t.schemesMatchedHeading(filteredSchemes.length)}
                        </h2>
                        <span className="no-print text-xs font-medium text-[#44474D]">
                          {t.schemesHint}
                        </span>
                      </div>

                      <div className="no-print flex flex-wrap items-center gap-2">
                        {filterOptions.map((opt) => {
                          const count = schemes.filter((s) =>
                            matchesFilter(s, opt.key)
                          ).length;
                          if (opt.key !== "all" && count === 0) return null;
                          const active = schemeFilter === opt.key;
                          return (
                            <button
                              key={opt.key}
                              type="button"
                              onClick={() => setSchemeFilter(opt.key)}
                              className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all duration-150 ease-out cursor-pointer tabular-nums ${
                                active
                                  ? "bg-[#0C223B] text-white border-[#0C223B]"
                                  : "bg-white text-[#44474D] border-[#DCE6F2] hover:bg-[#E3F3FF]/60 hover:border-[#B8CAE0]"
                              }`}
                            >
                              {opt.label} ({count})
                            </button>
                          );
                        })}
                      </div>

                      {audioError && (
                        <div className="no-print flex items-start gap-2.5 rounded-[12px] border border-[#BF0715]/30 bg-[#FFEDEA] px-4 py-3 text-sm text-[#93000A]">
                          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-[#BF0715]" />
                          <span>{audioError}</span>
                        </div>
                      )}

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        {filteredSchemes.map((scheme, idx) => {
                          const targetKey = `scheme-${idx}`;
                          const isThis = activeAudio?.target === targetKey;
                          return (
                            <motion.div
                              key={`${scheme.title}-${idx}`}
                              initial={{ opacity: 0, y: 12 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{
                                duration: 0.2,
                                ease: [0.2, 0, 0, 1],
                                delay: idx * 0.05,
                              }}
                              className="flex"
                            >
                              <div className="w-full flex flex-col">
                                <SchemeCard
                                  language={language}
                                  scheme={scheme}
                                  index={idx}
                                  audioState={
                                    isThis ? activeAudio.state : "idle"
                                  }
                                  audioProgress={
                                    isThis ? activeAudio.progress : 0
                                  }
                                  voiceLabel={
                                    isThis
                                      ? activeAudio.voiceLabel
                                      : t.audioGuideLabel
                                  }
                                  onToggleAudio={() =>
                                    handlePlayOrPauseTarget(
                                      targetKey,
                                      scheme.spoken_summary,
                                      scheme.spoken_summary_hi,
                                      true
                                    )
                                  }
                                  onStopAudio={stopAudio}
                                />
                              </div>
                            </motion.div>
                          );
                        })}
                      </div>
                    </section>
                  )}

                  {job?.status === "COMPLETED" && (
                    <ActionAndHelplinesBar
                      language={language}
                      job={job}
                      onNavigate={navigate}
                      onStartNewCheck={handleResetHome}
                    />
                  )}
            </motion.div>
          )}

          {route === "/cold-wave" && (
            <motion.div
              key="page-cold-wave"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
              className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8"
            >
              <ColdWaveWatchPage language={language} />
            </motion.div>
          )}

          {route === "/emergency" && (
            <motion.div
              key="page-emergency"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
              className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8"
            >
              <EmergencySheltersPage
                language={language}
                defaultState={latestCompletedOrCurrent?.parsed_profile?.state}
                defaultDistrict={
                  latestCompletedOrCurrent?.parsed_profile?.district
                }
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="no-print border-t border-[#DCE6F2] bg-white mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#44474D]">
          <p>{t.footerText}</p>

          <button
            type="button"
            onClick={handleResetHome}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[8px] border border-[#B8CAE0] bg-[#F7FAFD] hover:bg-[#EBF1F8] text-[#181C21] font-semibold text-xs transition-colors duration-150 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {t.footerReset}
          </button>
        </div>
      </footer>
    </div>
  );
}

export default App;
