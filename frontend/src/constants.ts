import type { DemoPersona, LanguageCode } from "./types";

export interface LanguageOption {
  code: LanguageCode;
  label: string;
  shortLabel: string;
  speechLocale: string;
  supportsPolly: boolean;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  {
    code: "en",
    label: "English",
    shortLabel: "English",
    speechLocale: "en-IN",
    supportsPolly: true,
  },
  {
    code: "hi",
    label: "हिंदी (Hindi)",
    shortLabel: "हिंदी",
    speechLocale: "hi-IN",
    supportsPolly: true,
  },
  {
    code: "bn",
    label: "বাংলা (Bengali)",
    shortLabel: "বাংলা",
    speechLocale: "bn-IN",
    supportsPolly: false,
  },
  {
    code: "ta",
    label: "தமிழ் (Tamil)",
    shortLabel: "தமிழ்",
    speechLocale: "ta-IN",
    supportsPolly: false,
  },
  {
    code: "te",
    label: "తెలుగు (Telugu)",
    shortLabel: "తెలుగు",
    speechLocale: "te-IN",
    supportsPolly: false,
  },
  {
    code: "mr",
    label: "मराठी (Marathi)",
    shortLabel: "मराठी",
    speechLocale: "mr-IN",
    supportsPolly: false,
  },
];

export const ACCEPTED_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp", ".pdf"];
export const ACCEPTED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
]);

export interface WatchCityConfig {
  id: string;
  name: string;
  stateShort: string;
  lat: number;
  lon: number;
  fallbackCurrent: number;
  fallbackMin: number;
  fallbackMax: number;
  fallbackWind: number;
}

export const COLD_WAVE_CITIES: WatchCityConfig[] = [
  {
    id: "srinagar",
    name: "Srinagar",
    stateShort: "J&K",
    lat: 34.0837,
    lon: 74.7973,
    fallbackCurrent: 2.1,
    fallbackMin: -1.8,
    fallbackMax: 7.4,
    fallbackWind: 6.5,
  },
  {
    id: "shimla",
    name: "Shimla",
    stateShort: "HP",
    lat: 31.1048,
    lon: 77.1734,
    fallbackCurrent: 4.5,
    fallbackMin: 1.2,
    fallbackMax: 11.2,
    fallbackWind: 9.0,
  },
  {
    id: "dehradun",
    name: "Dehradun",
    stateShort: "UK",
    lat: 30.3165,
    lon: 78.0322,
    fallbackCurrent: 10.4,
    fallbackMin: 6.2,
    fallbackMax: 18.5,
    fallbackWind: 7.5,
  },
  {
    id: "amritsar",
    name: "Amritsar",
    stateShort: "PB",
    lat: 31.634,
    lon: 74.8723,
    fallbackCurrent: 9.2,
    fallbackMin: 5.1,
    fallbackMax: 17.3,
    fallbackWind: 10.2,
  },
  {
    id: "delhi",
    name: "New Delhi",
    stateShort: "DL",
    lat: 28.6139,
    lon: 77.209,
    fallbackCurrent: 10.8,
    fallbackMin: 6.9,
    fallbackMax: 18.7,
    fallbackWind: 11.4,
  },
  {
    id: "lucknow",
    name: "Lucknow",
    stateShort: "UP",
    lat: 26.8467,
    lon: 80.9462,
    fallbackCurrent: 11.4,
    fallbackMin: 7.5,
    fallbackMax: 19.1,
    fallbackWind: 10.1,
  },
  {
    id: "patna",
    name: "Patna",
    stateShort: "BR",
    lat: 25.5941,
    lon: 85.1376,
    fallbackCurrent: 12.2,
    fallbackMin: 8.6,
    fallbackMax: 20.0,
    fallbackWind: 9.2,
  },
  {
    id: "jaipur",
    name: "Jaipur",
    stateShort: "RJ",
    lat: 26.9124,
    lon: 75.7873,
    fallbackCurrent: 12.6,
    fallbackMin: 8.1,
    fallbackMax: 21.4,
    fallbackWind: 8.7,
  },
];

export const DEMO_PERSONAS: DemoPersona[] = [
  {
    id: "apple-rabi-jk",
    title: "Apple & Rabi Farmer · Baramulla, J&K",
    subtitle: "Snow/Frost Crop Protection · Horticulture Slip",
    badge: "J&K Snow & Frost",
    tempBadge: "2.4°C",
    roleLine: "Ghulam Nabi Lone · Apple & Rabi Farmer",
    locationNeedLine: "Baramulla, Jammu & Kashmir · Snow & Frost Crop Cover",
    filename: "demo_apple_farmer_baramulla_jk.png",
    refId: "JK-HORT-2026-1904",
    citizenName: "Ghulam Nabi Lone",
    district: "Baramulla",
    state: "Jammu & Kashmir",
    occupation: "Apple & Rabi Farmer",
    annualIncomeInr: "72,000",
    category: "Small & Marginal Orchard Farmer",
    documentType: "Horticulture & Rabi Kisan Slip",
    extraNote: "Sopore Block · Snowfall & Sub-Zero Frost Risk · Apple + Mustard",
  },
  {
    id: "rabi-farmer-bihar",
    title: "Rabi Wheat Farmer · Bhagalpur, Bihar",
    subtitle: "Income ₹68,000 · Kisan Slip",
    badge: "Rabi Crop & Sheet Lahar",
    tempBadge: "5.8°C",
    roleLine: "Rameshwar Prasad · Rabi Wheat Farmer",
    locationNeedLine: "Bhagalpur, Bihar · Crop Insurance & PM-KISAN",
    filename: "demo_rabi_farmer_bhagalpur_bihar.png",
    refId: "KISAN-BH-2026-4419",
    citizenName: "Rameshwar Prasad Mandal",
    district: "Bhagalpur",
    state: "Bihar",
    occupation: "Rabi Wheat Farmer",
    annualIncomeInr: "68,000",
    category: "Small & Marginal Farmer (OBC)",
    documentType: "Rabi Kisan Crop Slip / LPC",
    extraNote: "Sabour Block · Khata 118 · Wheat & Maize · Rabi 2026",
  },
  {
    id: "worker-lucknow-up",
    title: "Daily-Wage Worker · Lucknow, UP",
    subtitle: "BPL / Night Shelter & LPG Need",
    badge: "Rain Basera & Ujjwala",
    tempBadge: "6.1°C",
    roleLine: "Ramkali Devi · Daily-Wage Worker",
    locationNeedLine: "Lucknow, Uttar Pradesh · Night Shelter & LPG Subsidy",
    filename: "demo_worker_lucknow_up.png",
    refId: "BPL-UP-2026-7742",
    citizenName: "Ramkali Devi",
    district: "Lucknow",
    state: "Uttar Pradesh",
    occupation: "Daily-Wage Construction Worker",
    annualIncomeInr: "82,000",
    category: "BPL / Antyodaya Household",
    documentType: "BPL Ration & Labour Card",
    extraNote: "Alambagh Ward · Migrant Worker · Night Shelter & LPG Refill Need",
  },
];

export const INDIAN_STATES_UTS: string[] = [
  "Jammu & Kashmir",
  "Himachal Pradesh",
  "Uttarakhand",
  "Punjab",
  "Haryana",
  "Delhi",
  "Uttar Pradesh",
  "Bihar",
  "Jharkhand",
  "Rajasthan",
  "Madhya Pradesh",
  "West Bengal",
  "Assam",
  "Odisha",
  "Maharashtra",
  "Ladakh",
  "Chhattisgarh",
  "Gujarat",
];

export interface NationalHelpline {
  id: string;
  label: string;
  number: string;
  tel: string;
  note: string;
  whatsappBadge?: string;
}

export const NATIONAL_HELPLINES: NationalHelpline[] = [
  {
    id: "national-112",
    label: "National Emergency Response",
    number: "112",
    tel: "112",
    note: "Police, Medical & Cold-Wave Distress",
  },
  {
    id: "seoc-1070",
    label: "State Disaster Control Room (SEOC)",
    number: "1070",
    tel: "1070",
    note: "Toll-Free State Relief & Blankets",
  },
  {
    id: "deoc-1077",
    label: "District Disaster Control (DEOC)",
    number: "1077",
    tel: "1077",
    note: "District Shelter & Local Administration",
  },
  {
    id: "pmfby-14447",
    label: "PMFBY Krishi Rakshak Insurance",
    number: "14447",
    tel: "14447",
    note: "Report Frost Crop Loss within 72h",
    whatsappBadge: "WhatsApp 7065514447",
  },
  {
    id: "kisan-1800",
    label: "Kisan Call Centre (Toll-Free)",
    number: "1800-180-1551",
    tel: "18001801551",
    note: "Agri Advisory & Rabi Frost Guidance",
  },
];

export interface StateControlRoom {
  state: string;
  primaryNumber: string;
  primaryTel: string;
  secondaryNumber: string;
  secondaryTel: string;
  agency: string;
}

export const STATE_DISASTER_CONTROL_ROOMS: StateControlRoom[] = [
  {
    state: "Jammu & Kashmir",
    primaryNumber: "0191-2542001",
    primaryTel: "01912542001",
    secondaryNumber: "0194-2303399",
    secondaryTel: "01942303399",
    agency: "J&K SDMA Emergency Operations Centre (Jammu / Srinagar)",
  },
  {
    state: "Himachal Pradesh",
    primaryNumber: "0177-2628940",
    primaryTel: "01772628940",
    secondaryNumber: "1070",
    secondaryTel: "1070",
    agency: "HP SDMA State Emergency Operations Centre, Shimla",
  },
  {
    state: "Uttarakhand",
    primaryNumber: "0135-2710334",
    primaryTel: "01352710334",
    secondaryNumber: "1070",
    secondaryTel: "1070",
    agency: "USDMA State Emergency Operations Centre, Dehradun",
  },
  {
    state: "Punjab",
    primaryNumber: "0172-2740298",
    primaryTel: "01722740298",
    secondaryNumber: "1070",
    secondaryTel: "1070",
    agency: "Punjab State Disaster Management Control Room",
  },
  {
    state: "Delhi",
    primaryNumber: "011-23831077",
    primaryTel: "01123831077",
    secondaryNumber: "1077",
    secondaryTel: "1077",
    agency: "DDMA Delhi Emergency & Shelter Control Room",
  },
  {
    state: "Uttar Pradesh",
    primaryNumber: "0522-2235083",
    primaryTel: "05222235083",
    secondaryNumber: "1070",
    secondaryTel: "1070",
    agency: "UP Relief Commissioner & SDMA Control Room, Lucknow",
  },
  {
    state: "Bihar",
    primaryNumber: "0612-2294204",
    primaryTel: "06122294204",
    secondaryNumber: "1070",
    secondaryTel: "1070",
    agency: "Bihar Disaster Management Control Room, Patna",
  },
  {
    state: "Jharkhand",
    primaryNumber: "0651-2446923",
    primaryTel: "06512446923",
    secondaryNumber: "1070",
    secondaryTel: "1070",
    agency: "Jharkhand SDMA Control Room, Ranchi",
  },
  {
    state: "Rajasthan",
    primaryNumber: "0141-2227084",
    primaryTel: "01412227084",
    secondaryNumber: "1070",
    secondaryTel: "1070",
    agency: "Rajasthan Disaster Management & Relief Control Room",
  },
  {
    state: "Madhya Pradesh",
    primaryNumber: "0755-2441419",
    primaryTel: "07552441419",
    secondaryNumber: "1070",
    secondaryTel: "1070",
    agency: "MP State Emergency Operations Centre, Bhopal",
  },
  {
    state: "West Bengal",
    primaryNumber: "033-22535185",
    primaryTel: "03322535185",
    secondaryNumber: "1070",
    secondaryTel: "1070",
    agency: "West Bengal Disaster Management Control Room, Nabanna",
  },
  {
    state: "Maharashtra",
    primaryNumber: "022-22027990",
    primaryTel: "02222027990",
    secondaryNumber: "1070",
    secondaryTel: "1070",
    agency: "Maharashtra State Emergency Operations Centre, Mumbai",
  },
  {
    state: "Odisha",
    primaryNumber: "0674-2534177",
    primaryTel: "06742534177",
    secondaryNumber: "1070",
    secondaryTel: "1070",
    agency: "OSDMA State Emergency Operations Centre, Bhubaneswar",
  },
  {
    state: "Assam",
    primaryNumber: "0361-2237219",
    primaryTel: "03612237219",
    secondaryNumber: "1070",
    secondaryTel: "1070",
    agency: "ASDMA State Emergency Operations Centre, Guwahati",
  },
];

export const VOICE_EXAMPLE_PROMPTS: Record<LanguageCode, string[]> = {
  hi: [
    "मैं भागलपुर बिहार से गेहूं किसान हूं, पाला से फसल को नुकसान हुआ है।",
    "मैं लखनऊ में दिहाड़ी मजदूर हूं, ठंड में रैन बसेरा और गैस सब्सिडी चाहिए।",
    "मेरी उम्र 68 साल है, गया बिहार से हूं, सर्दियों के लिए पेंशन और कंबल सहायता चाहिए।",
  ],
  en: [
    "I am an apple farmer from Baramulla, Jammu & Kashmir facing snow frost.",
    "I am a daily-wage worker in Lucknow needing night shelter and Ujjwala LPG.",
    "I am a small wheat farmer in Bhagalpur, Bihar with annual income around 65000.",
  ],
  bn: [
    "আমি কৃষক, শীতলহরে ফসলের ক্ষতি হয়েছে, সরকারি সাহায্য চাই।",
  ],
  ta: [
    "நான் விவசாயி, குளிர்கால பயிர் காப்பீடு மற்றும் நிவாரண உதவி தேவை.",
  ],
  te: [
    "నేను రైతును, చలిగాలుల వల్ల పంట నష్టం జరిగింది, సహాయం కావాలి.",
  ],
  mr: [
    "मी शेतकरी आहे, थंडीमुळे पिकांचे नुकसान झाले आहे, मदत हवी आहे.",
  ],
};
