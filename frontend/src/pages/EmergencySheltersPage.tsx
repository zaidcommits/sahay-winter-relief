import { useEffect, useState } from "react";
import {
  AlertTriangle,
  ExternalLink,
  Flame,
  HeartPulse,
  MapPin,
  MessageCircle,
  PhoneCall,
  ShieldAlert,
  Sprout,
} from "lucide-react";
import {
  NATIONAL_HELPLINES,
  STATE_DISASTER_CONTROL_ROOMS,
} from "../constants";
import { useI18n } from "../i18n/translations";
import type { LanguageCode } from "../types";

interface EmergencySheltersPageProps {
  language: LanguageCode;
  defaultState?: string;
  defaultDistrict?: string;
}

const ALL_INDIA_VALUE = "__ALL_INDIA__";

function matchInitialState(rawState?: string): string {
  const s = (rawState || "").trim().toLowerCase();
  if (!s) return ALL_INDIA_VALUE;
  const found = STATE_DISASTER_CONTROL_ROOMS.find(
    (entry) =>
      entry.state.toLowerCase() === s ||
      s.includes(entry.state.toLowerCase()) ||
      entry.state.toLowerCase().includes(s)
  );
  return found ? found.state : ALL_INDIA_VALUE;
}

export function EmergencySheltersPage({
  language,
  defaultState,
  defaultDistrict,
}: EmergencySheltersPageProps) {
  const t = useI18n(language);
  const [selectedState, setSelectedState] = useState<string>(() =>
    matchInitialState(defaultState)
  );

  useEffect(() => {
    const matched = matchInitialState(defaultState);
    if (matched !== ALL_INDIA_VALUE) {
      setSelectedState(matched);
    }
  }, [defaultState]);

  const visibleControlRooms =
    selectedState === ALL_INDIA_VALUE
      ? STATE_DISASTER_CONTROL_ROOMS
      : STATE_DISASTER_CONTROL_ROOMS.filter((c) => c.state === selectedState);

  const shelterSearchLocation =
    defaultDistrict &&
    selectedState !== ALL_INDIA_VALUE &&
    defaultState?.toLowerCase().includes(selectedState.toLowerCase())
      ? `${defaultDistrict}, ${selectedState}`
      : selectedState !== ALL_INDIA_VALUE
      ? selectedState
      : defaultDistrict || "India";

  const mapsShelterUrl = `https://www.google.com/maps/search/${encodeURIComponent(
    `Rain Basera night shelter near ${shelterSearchLocation}`
  )}`;

  return (
    <div className="space-y-8">
      <section className="arctic-card p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.2px] text-[#BF0715]">
            <ShieldAlert className="w-4 h-4" />
            {t.emHeaderTag}
          </div>
          <h2 className="text-[24px] sm:text-[28px] font-bold tracking-[-0.4px] leading-[34px] text-[#181C21]">
            {t.emTitle}
          </h2>
          <p className="text-[14px] text-[#44474D] leading-[21px]">
            {t.emSubtitle}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3">
          <div>
            <label
              htmlFor="emergency-state-select"
              className="block text-[11px] font-semibold uppercase tracking-[0.2px] text-[#44474D] mb-1.5"
            >
              {t.emStateLabel}
            </label>
            <select
              id="emergency-state-select"
              value={selectedState}
              onChange={(e) => setSelectedState(e.target.value)}
              className="w-full sm:w-60 rounded-[8px] border border-[#B8CAE0] bg-white px-3.5 py-2.5 text-[14px] font-semibold text-[#181C21] focus:border-[#00668A] outline-none"
            >
              <option value={ALL_INDIA_VALUE}>{t.emAllIndia}</option>
              {STATE_DISASTER_CONTROL_ROOMS.map((item) => (
                <option key={item.state} value={item.state}>
                  {item.state}
                </option>
              ))}
            </select>
          </div>

          <a
            href={mapsShelterUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-[8px] text-[13px] font-semibold bg-[#0C223B] hover:bg-[#050D1A] text-white transition-colors duration-150"
          >
            <MapPin className="w-4 h-4 text-[#38BDF8]" />
            {t.emRainBaseraBtn(shelterSearchLocation)}
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </section>

      <section className="rounded-[16px] bg-gradient-to-r from-[#050D1A] to-[#0C223B] text-[#F8FAFC] border border-[#38BDF8]/20 p-5">
        <div className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.2px] text-[#38BDF8] mb-3">
          <PhoneCall className="w-4 h-4" />
          {t.emNationalTitle}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {NATIONAL_HELPLINES.map((item) => (
            <div
              key={item.id}
              className="rounded-[12px] bg-white/8 border border-white/15 p-3.5 flex flex-col justify-between gap-2.5"
            >
              <div>
                <p className="text-[12px] font-semibold text-[#F8FAFC]">
                  {item.label}
                </p>
                <p className="text-[11px] text-[#B4C8E8] mt-0.5">{item.note}</p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <a
                  href={`tel:${item.tel}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] bg-[#E3F3FF] text-[#00354A] font-mono font-semibold text-[12px] tabular-nums hover:bg-white transition-colors duration-150"
                >
                  <PhoneCall className="w-3.5 h-3.5" />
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
      </section>

      <section className="space-y-3">
        <h3 className="text-[18px] sm:text-[20px] font-semibold tracking-[-0.2px] text-[#181C21]">
          {selectedState === ALL_INDIA_VALUE
            ? t.emStateRoomsTitle
            : `${selectedState} — ${t.emStateRoomsTitle}`}
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {visibleControlRooms.map((room) => (
            <div
              key={room.state}
              className="arctic-card p-4 flex flex-col justify-between gap-3"
            >
              <div>
                <h4 className="text-[16px] font-semibold text-[#181C21]">
                  {room.state}
                </h4>
                <p className="text-[12px] text-[#44474D] mt-0.5">
                  {room.agency}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <a
                  href={`tel:${room.primaryTel}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] bg-[#BF0715] hover:bg-[#93000A] text-white text-[12px] font-mono font-semibold tabular-nums transition-colors duration-150"
                >
                  <PhoneCall className="w-3.5 h-3.5" />
                  {room.primaryNumber}
                </a>
                <a
                  href={`tel:${room.secondaryTel}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] bg-[#F7FAFD] hover:bg-[#EBF1F8] text-[#181C21] border border-[#DCE6F2] text-[12px] font-mono font-semibold tabular-nums transition-colors duration-150"
                >
                  <PhoneCall className="w-3.5 h-3.5 text-[#00668A]" />
                  {room.secondaryNumber}
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="arctic-card border-l-4 border-l-[#BF0715] p-5 space-y-2.5">
          <div className="flex items-center gap-2 text-[#93000A] font-semibold text-[15px]">
            <HeartPulse className="w-5 h-5 text-[#BF0715]" />
            {t.emFirstAidTitle1}
          </div>
          <ul className="text-[13px] text-[#44474D] space-y-1.5 list-disc pl-4 leading-[20px]">
            <li>Uncontrollable shivering, slurred speech, confusion, or drowsiness.</li>
            <li>Move person indoors, replace wet clothes with dry woollen layers.</li>
            <li>Warm chest/neck gradually and call <strong className="text-[#181C21]">112</strong> immediately.</li>
          </ul>
        </div>

        <div className="arctic-card border-l-4 border-l-[#D97706] p-5 space-y-2.5">
          <div className="flex items-center gap-2 text-[#6E3900] font-semibold text-[15px]">
            <Flame className="w-5 h-5 text-[#904D00]" />
            {t.emFirstAidTitle2}
          </div>
          <ul className="text-[13px] text-[#44474D] space-y-1.5 list-disc pl-4 leading-[20px]">
            <li>
              <strong className="text-[#181C21]">Never</strong> sleep with burning coal sigri or wood fire
              inside a closed room.
            </li>
            <li>Ensure cross-ventilation if using LPG/kerosene heaters.</li>
            <li>Use Ujjwala subsidized LPG rather than indoor biomass smoke.</li>
          </ul>
        </div>

        <div className="arctic-card border-l-4 border-l-[#006C4A] p-5 space-y-2.5">
          <div className="flex items-center gap-2 text-[#005137] font-semibold text-[15px]">
            <Sprout className="w-5 h-5 text-[#006C4A]" />
            {t.emFirstAidTitle3}
          </div>
          <ul className="text-[13px] text-[#44474D] space-y-1.5 list-disc pl-4 leading-[20px]">
            <li>Photograph frost-damaged Rabi wheat, mustard, or apple orchards.</li>
            <li>
              Report within <strong className="text-[#181C21]">72 hours</strong> on{" "}
              <strong className="text-[#181C21] font-mono">14447</strong> or Crop Insurance app.
            </li>
            <li>
              Keep Aadhaar, Khatauni/LPC land record, and bank passbook ready.
            </li>
          </ul>
        </div>
      </section>

      <div className="arctic-nested px-4 py-3 text-[12px] text-[#44474D] flex items-center gap-2">
        <AlertTriangle className="w-4 h-4 text-[#904D00] shrink-0" />
        <span>
          Helpline directory compiled from NDMA SACHET, Ministry of Agriculture
          (PMFBY KRPH), and national emergency services (112 / 1070 / 1077).
        </span>
      </div>
    </div>
  );
}
