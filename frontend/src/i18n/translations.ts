import type { LanguageCode } from "../types";

export interface Translations {
  alertPillLabel: string;
  helplineTopLabel: string;
  countdownBanner: (days: number) => string;
  brandTagline: string;
  navFinder: string;
  navColdWave: string;
  navEmergency: string;
  voiceGuideOn: string;
  voiceGuideOff: string;
  textSizeLabel: string;
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  howWorksTitle: string;
  howStep1Title: string;
  howStep1Desc: string;
  howStep2Title: string;
  howStep2Desc: string;
  howStep3Title: string;
  howStep3Desc: string;
  tabUpload: string;
  tabVoice: string;
  tabVisual: string;
  uploadHeading: string;
  uploadSubheading: string;
  uploadDropText: string;
  uploadTakePhoto: string;
  uploadFormats: string;
  uploadChange: string;
  uploadRemove: string;
  uploadSubmit: string;
  uploadSubmitting: string;
  privacyNote: string;
  voiceHeading: string;
  voiceSubheading: string;
  voiceTapMic: string;
  voiceListening: string;
  voiceUnsupported: string;
  voiceLabel: string;
  voicePlaceholder: string;
  voiceExamplesLabel: string;
  voiceQuickChips: string[];
  voiceSubmit: string;
  visualHeading: string;
  visualSubheading: string;
  visualStepA: string;
  visualStepB: string;
  visualStepC: string;
  visualDistrictLabel: string;
  visualDistrictPlaceholder: string;
  visualSubmit: string;
  roleFarmer: string;
  roleWorker: string;
  roleSenior: string;
  roleStudent: string;
  needFrost: string;
  needShelter: string;
  needHeating: string;
  needPension: string;
  demoHeading: string;
  demoTapHint: string;
  demoSubheading: string;
  demoFootnote: string;
  historyHeading: string;
  historyClear: string;
  historySchemesCount: (count: number) => string;
  procTitleRunning: string;
  procTitleReady: string;
  procTitleFailed: string;
  procSubtitle: string;
  procStep1Title: string;
  procStep1Done: string;
  procStep1Active: string;
  procStep2Title: string;
  procStep2Done: string;
  procStep2Active: string;
  procStep2Error: string;
  procStep2Wait: string;
  procStep3Title: string;
  procStep3Done: string;
  procStep3Active: string;
  procStep3Error: string;
  procStep3Wait: string;
  procFailedTitle: string;
  procFriendlyError: string;
  procTechnicalDetails: string;
  procTryAgain: string;
  langSwitchBanner: (langLabel: string) => string;
  langSwitchRerunBtn: (langLabel: string) => string;
  resultsProfileHeading: string;
  weatherHeading: string;
  weatherColdWaveBadge: string;
  weatherCurrent: string;
  weatherLow: string;
  weatherWind: string;
  weatherHigh: string;
  weatherAdvisoryLabel: string;
  weatherBriefBtn: string;
  weatherBriefStop: string;
  weatherBriefLoading: string;
  chartTitle: string;
  chartThreshold: string;
  schemesMatchedHeading: (count: number) => string;
  schemesHint: string;
  filterAll: string;
  filterClosingSoon: string;
  filterCrop: string;
  filterCash: string;
  filterShelterFuel: string;
  filterPensionHealth: string;
  factBenefit: string;
  factDeadline: string;
  factHelpline: string;
  winterTipLabel: string;
  docsReadinessLabel: string;
  docsReadyCounter: (ready: number, total: number) => string;
  stepsLabel: string;
  stepsReadyCounter: (done: number, total: number) => string;
  applyPortalBtn: string;
  audioListen: string;
  audioPause: string;
  audioResume: string;
  audioSynthesizing: string;
  audioGuideLabel: string;
  audioPlayingLabel: string;
  audioPlayingHindiLabel: string;
  actionTitle: string;
  actionSubtitle: string;
  actionWhatsApp: string;
  actionCopySms: string;
  actionCopiedSms: string;
  actionPrint: string;
  actionNewCheck: string;
  helplinesStripTitle: string;
  helplinesMoreLink: string;
  cwHeaderTag: string;
  cwTitle: string;
  cwSubtitle: string;
  cwGpsBtn: string;
  cwGpsLoading: string;
  cwFreezingBadge: string;
  cwColdWaveBadge: string;
  cwNormalBadge: string;
  cwChecklistTitle: string;
  emHeaderTag: string;
  emTitle: string;
  emSubtitle: string;
  emStateLabel: string;
  emAllIndia: string;
  emRainBaseraBtn: (loc: string) => string;
  emNationalTitle: string;
  emStateRoomsTitle: string;
  emFirstAidTitle1: string;
  emFirstAidTitle2: string;
  emFirstAidTitle3: string;
  footerText: string;
  footerReset: string;
}

const EN: Translations = {
  alertPillLabel: "Cold-Wave Alert",
  helplineTopLabel: "24×7 Helpline:",
  countdownBanner: (days) =>
    `PMFBY Rabi enrollment closes 31 Dec 2026 (${days} days left)`,
  brandTagline: "Pan-India Cold-Wave & Winter Relief",
  navFinder: "Relief Finder",
  navColdWave: "Cold-Wave Watch",
  navEmergency: "Emergency & Shelters",
  voiceGuideOn: "Voice Guide: ON",
  voiceGuideOff: "Voice Guide: OFF",
  textSizeLabel: "Text size",
  heroEyebrow: "Pan-India Cold-Wave & Winter Relief Navigator",
  heroTitle:
    "Find winter relief, heated shelters & government aid in under 60 seconds.",
  heroSubtitle:
    "Instant local cold-wave alerts, verified government relief schemes, and voice guidance across India.",
  howWorksTitle: "How Sahay Works",
  howStep1Title: "1. Upload, Speak, or Tap",
  howStep1Desc: "Share a document, speak your need, or tap simple pictures.",
  howStep2Title: "2. Live Cold-Wave Weather Check",
  howStep2Desc: "Checks tonight's low temperature and frost risk for your area.",
  howStep3Title: "3. Verified Schemes & Voice Steps",
  howStep3Desc: "Get official benefits, deadlines, helplines, and spoken steps.",
  tabUpload: "Upload Document",
  tabVoice: "Speak Problem",
  tabVisual: "Tap Pictures",
  uploadHeading: "Upload or Snap Citizen Document",
  uploadSubheading:
    "Ration Card, Aadhaar, Kisan Crop Slip, Pension or Income Certificate (.jpg, .png, .webp, .pdf).",
  uploadDropText: "Drag & drop, browse files, or",
  uploadTakePhoto: "take a photo",
  uploadFormats: "JPG, PNG, WEBP, or PDF supported",
  uploadChange: "Change",
  uploadRemove: "Remove",
  uploadSubmit: "Find Winter Relief Schemes",
  uploadSubmitting: "Checking...",
  privacyNote:
    "Private & secure · No login required · Used only to match eligible relief schemes",
  voiceHeading: "Speak Your Winter Relief Need",
  voiceSubheading:
    "No document needed. Tap the microphone and tell us your city/state, occupation, and winter need.",
  voiceTapMic: "Tap microphone and speak in Hindi, English, or 6 Indian languages",
  voiceListening: "Listening... Tap microphone to stop",
  voiceUnsupported:
    "Voice input is unavailable in this browser — type or tap an example below.",
  voiceLabel: "Spoken / Editable Statement",
  voicePlaceholder:
    "Example: I am a wheat farmer in Bhagalpur, Bihar facing crop frost...",
  voiceExamplesLabel: "Quick Examples (Tap to fill):",
  voiceQuickChips: [
    "Need blanket & pension",
    "Crop frost damage",
    "Need night shelter",
  ],
  voiceSubmit: "Find Relief From My Voice",
  visualHeading: "Easy Picture Mode (Tap Choices)",
  visualSubheading:
    "No reading required — tap who you are, what winter help you need, and your State/UT.",
  visualStepA: "Step A · Who are you?",
  visualStepB: "Step B · Main Winter Need?",
  visualStepC: "Step C · Select State / UT",
  visualDistrictLabel: "District / City (Optional)",
  visualDistrictPlaceholder: "e.g. Baramulla, Gaya, Shimla...",
  visualSubmit: "Find Winter Relief Schemes",
  roleFarmer: "Farmer",
  roleWorker: "Daily-Wage Worker",
  roleSenior: "Senior Citizen (60+)",
  roleStudent: "Student / Unhoused",
  needFrost: "Crop Frost Damage",
  needShelter: "Night Shelter & Blankets",
  needHeating: "Heating & LPG Subsidy",
  needPension: "Pension or Free Ration",
  demoHeading: "Try a Sample Profile",
  demoTapHint: "Tap to load profile",
  demoSubheading:
    "No document handy? Preview instant cold-wave relief matching with a sample citizen case.",
  demoFootnote:
    "Works across all Indian States & UTs with live local weather and audio guidance.",
  historyHeading: "Recent Saved Relief Checks",
  historyClear: "Clear",
  historySchemesCount: (c) => `${c} schemes`,
  procTitleRunning: "Finding Your Winter Relief Schemes...",
  procTitleReady: "Your Winter Relief Plan is Ready",
  procTitleFailed: "We couldn't finish this check",
  procSubtitle: "Checking eligibility with live local weather",
  procStep1Title: "Uploading securely",
  procStep1Done: "Your request was received safely.",
  procStep1Active: "Sending your information securely...",
  procStep2Title: "Reading your details",
  procStep2Done: "Profile and location identified.",
  procStep2Active: "Reading district, state, and occupation...",
  procStep2Error: "Processing interrupted",
  procStep2Wait: "Waiting to begin...",
  procStep3Title: "Checking weather & matching relief",
  procStep3Done: "Verified schemes and voice brief are ready!",
  procStep3Active: "Checking live local weather and matching official schemes...",
  procStep3Error: "Processing interrupted",
  procStep3Wait: "Waiting for your profile...",
  procFailedTitle: "Check Temporarily Unavailable",
  procFriendlyError:
    "We couldn't complete the check right now due to temporary high demand. Please tap Try Again.",
  procTechnicalDetails: "Technical details",
  procTryAgain: "Try Again",
  langSwitchBanner: (l) => `Switched display language to ${l}.`,
  langSwitchRerunBtn: (l) => `Re-run schemes in ${l}`,
  resultsProfileHeading: "Citizen Profile",
  weatherHeading: "Live Local Weather",
  weatherColdWaveBadge: "Sheet Lahar Priority",
  weatherCurrent: "Current Temp",
  weatherLow: "Tonight's Low",
  weatherWind: "Wind Speed",
  weatherHigh: "Daytime High",
  weatherAdvisoryLabel: "Winter Safety Advisory",
  weatherBriefBtn: "Listen to Full Brief",
  weatherBriefStop: "Stop Brief",
  weatherBriefLoading: "Loading Audio...",
  chartTitle: "7-Day Cold-Wave Temperature Forecast",
  chartThreshold: "10°C Cold-Wave Threshold",
  schemesMatchedHeading: (c) => `Matched Winter Relief Schemes (${c})`,
  schemesHint: "Tap documents you have, check steps, or listen to audio guidance",
  filterAll: "All",
  filterClosingSoon: "Closing Soon",
  filterCrop: "Crop Protection",
  filterCash: "Cash & DBT",
  filterShelterFuel: "Shelter & Fuel",
  filterPensionHealth: "Pension & Health",
  factBenefit: "Benefit",
  factDeadline: "Last Date / Validity",
  factHelpline: "Helpline",
  winterTipLabel: "Winter Tip",
  docsReadinessLabel: "Am I Ready? Tap Docs You Have",
  docsReadyCounter: (r, t) => `Readiness: ${r}/${t} docs ready`,
  stepsLabel: "Action Steps",
  stepsReadyCounter: (d, t) => `${d}/${t} ready`,
  applyPortalBtn: "Apply on Official Portal",
  audioListen: "Listen",
  audioPause: "Pause",
  audioResume: "Resume",
  audioSynthesizing: "Preparing Audio...",
  audioGuideLabel: "Audio Guide",
  audioPlayingLabel: "Playing Audio Guide",
  audioPlayingHindiLabel: "Playing Hindi Audio",
  actionTitle: "Save, Share, or Print Relief Pass",
  actionSubtitle:
    "Share via WhatsApp, copy plain-text SMS for any phone, or print an offline Relief Pass.",
  actionWhatsApp: "Share on WhatsApp",
  actionCopySms: "Copy Plain-Text SMS",
  actionCopiedSms: "Copied SMS!",
  actionPrint: "Print Relief Pass",
  actionNewCheck: "Start New Check",
  helplinesStripTitle: "Verified National & Crop Emergency Helplines (One-Tap Call)",
  helplinesMoreLink: "State Control Rooms & Night Shelters →",
  cwHeaderTag: "Pan-India Cold-Wave Watch",
  cwTitle: "8-City Winter & Freezing Alert Monitor",
  cwSubtitle:
    "Tap any city to view its 7-day temperature forecast, or check your exact GPS location anywhere in India.",
  cwGpsBtn: "Check My Exact Location (GPS)",
  cwGpsLoading: "Locating...",
  cwFreezingBadge: "Freezing Alert",
  cwColdWaveBadge: "Cold Wave",
  cwNormalBadge: "Normal",
  cwChecklistTitle: "Sheet Lahar & Frost Checklist",
  emHeaderTag: "Verified Disaster Helplines & Rain Basera Locator",
  emTitle: "Pan-India Emergency & Night Shelters",
  emSubtitle:
    "One-tap disaster control room numbers across 14 winter-affected States/UTs plus night shelter directions.",
  emStateLabel: "Select State / UT",
  emAllIndia: "All India (National)",
  emRainBaseraBtn: (loc) => `Find Rain Basera Near ${loc}`,
  emNationalTitle: "National Emergency & Farmer Helplines (Always Active)",
  emStateRoomsTitle: "State Disaster Management Control Rooms",
  emFirstAidTitle1: "Hypothermia Warning Signs",
  emFirstAidTitle2: "Safe Indoor Heating (No CO Poisoning)",
  emFirstAidTitle3: "72-Hour Rabi Crop-Frost Reporting",
  footerText:
    "Sahay.AI · Pan-India Winter Relief Assistant · Weather data by Open-Meteo.com (CC BY 4.0)",
  footerReset: "Start Over",
};

const HI: Translations = {
  ...EN,
  alertPillLabel: "शीतलहर अलर्ट",
  helplineTopLabel: "24×7 हेल्पलाइन:",
  countdownBanner: (days) =>
    `PMFBY रबी नामांकन 31 दिसंबर 2026 को बंद होगा (${days} दिन शेष)`,
  brandTagline: "पैन-इंडिया शीतलहर एवं शीतकालीन राहत",
  navFinder: "राहत खोजें",
  navColdWave: "शीतलहर निगरानी",
  navEmergency: "आपातकाल एवं रैन बसेरा",
  voiceGuideOn: "वॉइस गाइड: चालू",
  voiceGuideOff: "वॉइस गाइड: बंद",
  textSizeLabel: "अक्षर आकार",
  heroEyebrow: "पैन-इंडिया शीतलहर एवं शीतकालीन राहत नेविगेटर",
  heroTitle:
    "60 सेकंड में शीतकालीन राहत, रैन बसेरा और सरकारी सहायता योजनाएं खोजें।",
  heroSubtitle:
    "पूरे भारत में तुरंत स्थानीय शीतलहर चेतावनी, सत्यापित सरकारी राहत योजनाएं और आवाज़ में मार्गदर्शन।",
  howWorksTitle: "सहाय कैसे काम करता है",
  howStep1Title: "1. अपलोड करें, बोलें या चित्र चुनें",
  howStep1Desc: "दस्तावेज़ अपलोड करें, अपनी ज़रूरत बोलें या आसान चित्र दबाएं।",
  howStep2Title: "2. लाइव शीतलहर मौसम जांच",
  howStep2Desc: "आपके क्षेत्र में आज रात का न्यूनतम तापमान व पाला जोखिम जांचता है।",
  howStep3Title: "3. सत्यापित योजनाएं व वॉइस कदम",
  howStep3Desc: "आधिकारिक लाभ, अंतिम तिथि, हेल्पलाइन व बोलकर चरण पाएं।",
  tabUpload: "दस्तावेज़ अपलोड",
  tabVoice: "बोलकर पूछें",
  tabVisual: "चित्र चुनें",
  uploadHeading: "दस्तावेज़ अपलोड करें या फोटो लें",
  uploadSubheading:
    "राशन कार्ड, आधार, किसान पर्ची, पेंशन या आय प्रमाणपत्र (.jpg, .png, .webp, .pdf)।",
  uploadDropText: "यहाँ फ़ाइल खींचें, चुनें, या",
  uploadTakePhoto: "फोटो लें",
  uploadFormats: "JPG, PNG, WEBP या PDF समर्थित",
  uploadChange: "बदलें",
  uploadRemove: "हटाएं",
  uploadSubmit: "शीतकालीन राहत योजनाएं खोजें",
  uploadSubmitting: "जांच हो रही है...",
  privacyNote:
    "निजी एवं सुरक्षित · लॉगिन आवश्यक नहीं · केवल पात्र राहत योजनाएं खोजने हेतु उपयोग",
  voiceHeading: "बोलकर पूछें · अपनी समस्या बताएं",
  voiceSubheading:
    "दस्तावेज़ की ज़रूरत नहीं। माइक दबाएं और अपना जिला, राज्य, काम और ठंड की समस्या बताएं।",
  voiceTapMic: "माइक दबाएं और हिंदी, अंग्रेज़ी या 6 भारतीय भाषाओं में बोलें",
  voiceListening: "सुन रहे हैं... रोकने के लिए फिर दबाएं",
  voiceUnsupported:
    "इस ब्राउज़र में वॉइस इनपुट उपलब्ध नहीं है — नीचे लिखें या उदाहरण चुनें।",
  voiceLabel: "बोला गया / संपादन योग्य विवरण",
  voicePlaceholder:
    "उदाहरण: मैं भागलपुर बिहार से गेहूं किसान हूं, पाला से फसल को नुकसान हुआ है...",
  voiceExamplesLabel: "त्वरित उदाहरण (दबाकर भरें):",
  voiceQuickChips: [
    "कंबल और पेंशन चाहिए",
    "पाला से फसल नुकसान",
    "रैन बसेरा आश्रय चाहिए",
  ],
  voiceSubmit: "मेरी आवाज़ से राहत योजना खोजें",
  visualHeading: "चित्र चुनें · आसान विज़ुअल मोड",
  visualSubheading:
    "पढ़ने की ज़रूरत नहीं — अपनी श्रेणी, मुख्य शीतकालीन ज़रूरत और राज्य चुनें।",
  visualStepA: "चरण A · आप कौन हैं?",
  visualStepB: "चरण B · मुख्य शीतकालीन ज़रूरत?",
  visualStepC: "चरण C · राज्य / केंद्रशासित प्रदेश चुनें",
  visualDistrictLabel: "जिला / शहर (वैकल्पिक)",
  visualDistrictPlaceholder: "जैसे: बारामूला, गया, शिमला...",
  visualSubmit: "शीतकालीन राहत योजनाएं खोजें",
  roleFarmer: "किसान",
  roleWorker: "दिहाड़ी मजदूर / श्रमिक",
  roleSenior: "वरिष्ठ नागरिक (60+)",
  roleStudent: "छात्र / आश्रयहीन",
  needFrost: "पाला से फसल नुकसान",
  needShelter: "रैन बसेरा एवं कंबल",
  needHeating: "अलाव / उज्ज्वला LPG गैस",
  needPension: "पेंशन या मुफ्त राशन",
  demoHeading: "नमूना प्रोफ़ाइल आज़माएं",
  demoTapHint: "प्रोफ़ाइल लोड करने के लिए दबाएं",
  demoSubheading:
    "अभी दस्तावेज़ पास नहीं है? किसी नमूना नागरिक केस के साथ तुरंत शीतलहर राहत मिलान देखें।",
  demoFootnote:
    "सभी भारतीय राज्यों व केंद्रशासित प्रदेशों में लाइव मौसम व ऑडियो गाइड के साथ उपलब्ध।",
  historyHeading: "हाल ही में सहेजी गई जांच",
  historyClear: "साफ़ करें",
  historySchemesCount: (c) => `${c} योजनाएं`,
  procTitleRunning: "आपकी शीतकालीन राहत योजनाएं खोजी जा रही हैं...",
  procTitleReady: "आपकी शीतकालीन राहत योजना तैयार है",
  procTitleFailed: "यह जांच अभी पूरी नहीं हो सकी",
  procSubtitle: "स्थानीय लाइव मौसम के साथ पात्रता की जांच",
  procStep1Title: "सुरक्षित अपलोड",
  procStep1Done: "आपका अनुरोध सुरक्षित प्राप्त हुआ।",
  procStep1Active: "आपका विवरण सुरक्षित भेजा जा रहा है...",
  procStep2Title: "विवरण पढ़ा जा रहा है",
  procStep2Done: "प्रोफ़ाइल और स्थान की पहचान हो गई।",
  procStep2Active: "जिला, राज्य और व्यवसाय पढ़ा जा रहा है...",
  procStep2Error: "प्रोसेसिंग रुक गई",
  procStep2Wait: "प्रारंभ होने की प्रतीक्षा...",
  procStep3Title: "मौसम और योजनाओं का मिलान",
  procStep3Done: "सत्यापित योजनाएं और ऑडियो गाइड तैयार हैं!",
  procStep3Active: "लाइव मौसम जांचकर आधिकारिक योजनाएं चुनी जा रही हैं...",
  procStep3Error: "प्रोसेसिंग रुक गई",
  procStep3Wait: "प्रोफ़ाइल की प्रतीक्षा...",
  procFailedTitle: "जांच अस्थायी रूप से उपलब्ध नहीं",
  procFriendlyError:
    "अस्थायी अधिक मांग के कारण हम अभी यह जांच पूरी नहीं कर सके। कृपया 'पुनः प्रयास करें' दबाएं।",
  procTechnicalDetails: "तकनीकी विवरण",
  procTryAgain: "पुनः प्रयास करें",
  langSwitchBanner: (l) => `प्रदर्शन भाषा ${l} में बदल दी गई है।`,
  langSwitchRerunBtn: (l) => `${l} में योजनाएं फिर से प्राप्त करें`,
  resultsProfileHeading: "नागरिक प्रोफ़ाइल",
  weatherHeading: "लाइव स्थानीय मौसम",
  weatherColdWaveBadge: "शीतलहर प्राथमिकता",
  weatherCurrent: "वर्तमान तापमान",
  weatherLow: "आज रात न्यूनतम",
  weatherWind: "हवा की गति",
  weatherHigh: "दिन का अधिकतम",
  weatherAdvisoryLabel: "शीतकालीन सुरक्षा सलाह",
  weatherBriefBtn: "पूरा सारांश सुनें",
  weatherBriefStop: "बंद करें",
  weatherBriefLoading: "ऑडियो लोड हो रहा है...",
  chartTitle: "7-दिवसीय शीतलहर तापमान पूर्वानुमान",
  chartThreshold: "10°C शीतलहर सीमा",
  schemesMatchedHeading: (c) => `उपयुक्त शीतकालीन राहत योजनाएं (${c})`,
  schemesHint: "उपलब्ध दस्तावेज़ चुनें, चरण टिक करें या ऑडियो गाइड सुनें",
  filterAll: "सभी",
  filterClosingSoon: "शीघ्र समाप्त",
  filterCrop: "फसल सुरक्षा",
  filterCash: "नकद एवं DBT",
  filterShelterFuel: "आश्रय एवं गैस",
  filterPensionHealth: "पेंशन एवं स्वास्थ्य",
  factBenefit: "लाभ",
  factDeadline: "अंतिम तिथि / वैधता",
  factHelpline: "हेल्पलाइन",
  winterTipLabel: "शीतकालीन सुझाव",
  docsReadinessLabel: "क्या आप तैयार हैं? उपलब्ध दस्तावेज़ चुनें",
  docsReadyCounter: (r, t) => `तैयारी: ${r}/${t} दस्तावेज़ तैयार`,
  stepsLabel: "आवेदन के चरण",
  stepsReadyCounter: (d, t) => `${d}/${t} पूर्ण`,
  applyPortalBtn: "आधिकारिक पोर्टल पर आवेदन करें",
  audioListen: "सुनें",
  audioPause: "रोकें",
  audioResume: "जारी रखें",
  audioSynthesizing: "ऑडियो तैयार हो रहा है...",
  audioGuideLabel: "ऑडियो गाइड",
  audioPlayingLabel: "ऑडियो गाइड चल रहा है",
  audioPlayingHindiLabel: "हिंदी ऑडियो चल रहा है",
  actionTitle: "राहत पास सहेजें, साझा करें या प्रिंट करें",
  actionSubtitle:
    "WhatsApp पर भेजें, सामान्य फोन के लिए SMS कॉपी करें, या ऑफ़लाइन राहत पास प्रिंट करें।",
  actionWhatsApp: "WhatsApp पर भेजें",
  actionCopySms: "SMS टेक्स्ट कॉपी करें",
  actionCopiedSms: "SMS कॉपी हुआ!",
  actionPrint: "राहत पास प्रिंट करें",
  actionNewCheck: "नई जांच शुरू करें",
  helplinesStripTitle: "सत्यापित राष्ट्रीय एवं फसल आपातकालीन हेल्पलाइन (1-टैप कॉल)",
  helplinesMoreLink: "राज्य नियंत्रण कक्ष एवं रैन बसेरा →",
  cwHeaderTag: "पैन-इंडिया शीतलहर निगरानी",
  cwTitle: "8-शहर शीतलहर एवं पाला चेतावनी मॉनिटर",
  cwSubtitle:
    "7-दिवसीय तापमान देखने के लिए किसी भी शहर को चुनें, या GPS से अपना सटीक स्थान जांचें।",
  cwGpsBtn: "मेरा सटीक स्थान जांचें (GPS)",
  cwGpsLoading: "स्थान खोज रहे हैं...",
  cwFreezingBadge: "जमने की चेतावनी",
  cwColdWaveBadge: "शीतलहर",
  cwNormalBadge: "सामान्य",
  cwChecklistTitle: "शीतलहर एवं पाला बचाव चेकलिस्ट",
  emHeaderTag: "सत्यापित आपदा हेल्पलाइन एवं रैन बसेरा खोजक",
  emTitle: "पैन-इंडिया आपातकाल एवं रात्रि आश्रय",
  emSubtitle:
    "14 शीतलहर प्रभावित राज्यों के आपदा नियंत्रण कक्ष नंबर और नज़दीकी रैन बसेरा दिशा-निर्देश।",
  emStateLabel: "राज्य / केंद्रशासित प्रदेश चुनें",
  emAllIndia: "संपूर्ण भारत (राष्ट्रीय)",
  emRainBaseraBtn: (loc) => `${loc} के पास रैन बसेरा खोजें`,
  emNationalTitle: "राष्ट्रीय आपातकालीन एवं किसान हेल्पलाइन (24×7)",
  emStateRoomsTitle: "राज्य आपदा प्रबंधन नियंत्रण कक्ष",
  emFirstAidTitle1: "हाइपोथर्मिया के चेतावनी संकेत",
  emFirstAidTitle2: "सुरक्षित हीटिंग (कार्बन मोनोऑक्साइड से बचाव)",
  emFirstAidTitle3: "72 घंटे में रबी फसल पाला नुकसान रिपोर्ट",
  footerText:
    "Sahay.AI · पैन-इंडिया शीतकालीन राहत सहायक · मौसम डेटा: Open-Meteo.com (CC BY 4.0)",
  footerReset: "फिर से शुरू करें",
};

const BN: Translations = {
  ...EN,
  alertPillLabel: "শৈত্যপ্রবাহ সতর্কতা",
  helplineTopLabel: "২৪×৭ হেল্পলাইন:",
  countdownBanner: (days) =>
    `PMFBY রবি শেষ তারিখ ৩১ ডিসেম্বর ২০২৬ (${days} দিন বাকি)`,
  brandTagline: "সর্বভারতীয় শৈত্যপ্রবাহ ও শীতকালীন ত্রাণ",
  navFinder: "ত্রাণ খুঁজুন",
  navColdWave: "শৈত্যপ্রবাহ নজরদারি",
  navEmergency: "জরুরি ও আশ্রয়",
  voiceGuideOn: "ভয়েস গাইড: চালু",
  voiceGuideOff: "ভয়েস গাইড: বন্ধ",
  heroEyebrow: "সর্বভারতীয় শৈত্যপ্রবাহ ও শীতকালীন ত্রাণ সহায়িকা",
  heroTitle:
    "৬০ সেকেন্ডের মধ্যে শীতকালীন ত্রাণ, রাত্রি আশ্রয় ও সরকারি সাহায্য খুঁজুন।",
  heroSubtitle:
    "সারা ভারতে তাৎক্ষণিক স্থানীয় শৈত্যপ্রবাহ সতর্কতা, যাচাইকৃত সরকারি ত্রাণ প্রকল্প এবং ভয়েস নির্দেশনা।",
  howWorksTitle: "সহায় কীভাবে কাজ করে",
  howStep1Title: "১. আপলোড, কথা বা ছবি",
  howStep1Desc: "নথি দিন, মুখে বলুন বা সহজ ছবি বেছে নিন।",
  howStep2Title: "২. লাইভ শীতের আবহাওয়া যাচাই",
  howStep2Desc: "আপনার এলাকার রাতের সর্বনিম্ন তাপমাত্রা ও শৈত্যপ্রবাহ দেখে।",
  howStep3Title: "৩. প্রকল্প ও ভয়েস নির্দেশনা",
  howStep3Desc: "সরকারি সুবিধা, শেষ তারিখ, হেল্পলাইন ও ধাপ জানুন।",
  tabUpload: "নথি আপলোড",
  tabVoice: "মুখে বলুন",
  tabVisual: "ছবি বেছে নিন",
  uploadHeading: "নথি আপলোড করুন বা ছবি তুলুন",
  uploadSubmit: "শীতকালীন ত্রাণ খুঁজুন",
  privacyNote:
    "ব্যক্তিগত ও নিরাপদ · লগইন প্রয়োজন নেই · শুধুমাত্র যোগ্য প্রকল্প খুঁজতে ব্যবহৃত",
  voiceHeading: "মুখে আপনার সমস্যার কথা বলুন",
  voiceTapMic: "বলতে মাইক্রোফোন চাপুন",
  voiceListening: "শুনছি... থামতে আবার চাপুন",
  voiceSubmit: "আমার কথা থেকে প্রকল্প খুঁজুন",
  visualHeading: "সহজ ছবি মোড (ট্যাপ করে বেছে নিন)",
  visualStepA: "ধাপ A · আপনি কে?",
  visualStepB: "ধাপ B · প্রধান শীতকালীন প্রয়োজন?",
  visualStepC: "ধাপ C · রাজ্য / কেন্দ্রশাসিত অঞ্চল",
  visualSubmit: "শীতকালীন ত্রাণ খুঁজুন",
  roleFarmer: "কৃষক",
  roleWorker: "দিনমজুর / শ্রমিক",
  roleSenior: "প্রবীণ নাগরিক (৬০+)",
  roleStudent: "ছাত্র / গৃহহীন",
  needFrost: "শীতে ফসলের ক্ষতি",
  needShelter: "রাত্রি আশ্রয় ও কম্বল",
  needHeating: "হিট ও উজ্জ্বলা LPG",
  needPension: "পেনশন বা বিনামূল্যে রেশন",
  demoHeading: "একটি নমুনা প্রোফাইল দেখুন",
  demoSubheading:
    "হাতে নথি নেই? একটি নমুনা নাগরিক কেস দিয়ে তাৎক্ষণিক শৈত্যপ্রবাহ প্রকল্প মিলিয়ে দেখুন।",
  procFriendlyError:
    "সাময়িক অতিরিক্ত চাহিদার কারণে এখনই যাচাই সম্পন্ন করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।",
  procTechnicalDetails: "প্রযুক্তিগত বিবরণ",
  langSwitchBanner: (l) => `ভাষা ${l}-এ পরিবর্তিত হয়েছে।`,
  langSwitchRerunBtn: (l) => `${l}-এ প্রকল্প পুনরায় খুঁজুন`,
  weatherBriefBtn: "সম্পূর্ণ বিবরণ শুনুন",
  audioListen: "শুনুন",
  audioGuideLabel: "অডিও গাইড",
  audioPlayingLabel: "অডিও গাইড চলছে",
  audioPlayingHindiLabel: "হিন্দি অডিও চলছে",
  applyPortalBtn: "অফিশিয়াল পোর্টালে আবেদন",
  actionWhatsApp: "WhatsApp-এ শেয়ার",
  actionCopySms: "SMS কপি করুন",
  actionPrint: "ত্রাণ কার্ড প্রিন্ট",
  actionNewCheck: "নতুন যাচাই শুরু",
  cwTitle: "৮-শহরের শীত ও শৈত্যপ্রবাহ মনিটর",
  cwGpsBtn: "আমার অবস্থান যাচাই (GPS)",
  emTitle: "জরুরি হেল্পলাইন ও নাইট শেল্টার",
  emStateLabel: "রাজ্য / কেন্দ্রশাসিত অঞ্চল",
  footerText:
    "Sahay.AI · সর্বভারতীয় শীতকালীন ত্রাণ সহায়ক · আবহাওয়া তথ্য: Open-Meteo.com (CC BY 4.0)",
  footerReset: "আবার শুরু করুন",
};

const TA: Translations = {
  ...EN,
  alertPillLabel: "குளிரலை எச்சரிக்கை",
  helplineTopLabel: "24×7 உதவி எண்:",
  countdownBanner: (days) =>
    `PMFBY ரபி கடைசி தேதி 31 டிசம்பர் 2026 (${days} நாட்கள் உள்ளன)`,
  brandTagline: "இந்தியா முழுவதும் குளிர்கால நிவாரணம்",
  navFinder: "நிவாரணம் தேடுக",
  navColdWave: "குளிரலை கண்காணிப்பு",
  navEmergency: "அவசர உதவி & தங்குமிடம்",
  voiceGuideOn: "குரல் வழிகாட்டி: இயக்கம்",
  voiceGuideOff: "குரல் வழிகாட்டி: நிறுத்தம்",
  heroEyebrow: "இந்திய குளிரலை & குளிர்கால நிவாரண வழிகாட்டி",
  heroTitle:
    "60 வினாடிகளுக்குள் குளிர்கால நிவாரணம், தங்குமிடம் மற்றும் அரசு உதவியைக் கண்டறியுங்கள்.",
  heroSubtitle:
    "இந்தியா முழுவதும் உடனடி உள்ளூர் குளிரலை எச்சரிக்கைகள், அங்கீகரிக்கப்பட்ட அரசு நிவாரணத் திட்டங்கள் மற்றும் குரல் வழிகாட்டுதல்.",
  howWorksTitle: "சஹாய் எவ்வாறு செயல்படுகிறது",
  howStep1Title: "1. பதிவேற்று, பேசு அல்லது தட்டு",
  howStep1Desc: "ஆவணத்தைப் பதிவேற்றவும், பேசவும் அல்லது படங்களைத் தட்டவும்.",
  howStep2Title: "2. நேரடி குளிரலை வானிலை சரிபார்ப்பு",
  howStep2Desc: "உங்கள் பகுதியின் இரவு குறைந்தபட்ச வெப்பநிலையை சரிபார்க்கிறது.",
  howStep3Title: "3. திட்டங்கள் & குரல் படிகள்",
  howStep3Desc: "அரசு உதவிகள், கடைசி தேதி, உதவி எண்கள் மற்றும் படிகளைப் பெறுங்கள்.",
  tabUpload: "ஆவணம் பதிவேற்றம்",
  tabVoice: "பேசி கேளுங்கள்",
  tabVisual: "படங்களைத் தட்டவும்",
  uploadHeading: "ஆவணம் பதிவேற்றவும் அல்லது புகைப்படம் எடுக்கவும்",
  uploadSubmit: "குளிர்கால திட்டங்களைக் கண்டறியவும்",
  privacyNote:
    "தனிப்பட்டது & பாதுகாப்பானது · உள்நுழைவு தேவையில்லை · தகுதியான திட்டங்களைக் கண்டறிய மட்டுமே",
  voiceHeading: "உங்கள் குளிர்காலத் தேவையைப் பேசுங்கள்",
  voiceTapMic: "பேச மைக்ரோஃபோனைத் தட்டவும்",
  voiceListening: "கேட்கிறது... நிறுத்த தட்டவும்",
  voiceSubmit: "குரல் மூலம் நிவாரணம் தேடுக",
  visualHeading: "எளிய பட முறை (தட்டித் தேர்ந்தெடுக்கவும்)",
  visualStepA: "படி A · நீங்கள் யார்?",
  visualStepB: "படி B · முக்கிய குளிர்கால தேவை?",
  visualStepC: "படி C · மாநிலம் / யூனியன் பிரதேசம்",
  visualSubmit: "திட்டங்களைக் கண்டறியவும்",
  roleFarmer: "விவசாயி",
  roleWorker: "தினக்கூலி தொழிலாளர்",
  roleSenior: "மூத்த குடிமகன் (60+)",
  roleStudent: "மாணவர் / வீடற்றவர்",
  needFrost: "பனி பயிர் சேதம்",
  needShelter: "இரவு தங்குமிடம் & போர்வை",
  needHeating: "சூடு & உஜ்வாலா LPG",
  needPension: "ஓய்வூதியம் / இலவச ரேஷன்",
  demoHeading: "மாதிரி சுயவிவரத்தை முயற்சிக்கவும்",
  demoSubheading:
    "ஆவணம் கையில் இல்லையா? மாதிரி குடிமகன் விவரத்துடன் உடனடி நிவாரணத் திட்டங்களைப் பாருங்கள்.",
  procFriendlyError:
    "தற்காலிக அதிக தேவையின் காரணமாக இந்த சரிபார்ப்பை முடிக்க முடியவில்லை. தயவுசெய்து மீண்டும் முயற்சிக்கவும்.",
  procTechnicalDetails: "தொழில்நுட்ப விவரங்கள்",
  langSwitchBanner: (l) => `மொழி ${l} ஆக மாற்றப்பட்டது.`,
  langSwitchRerunBtn: (l) => `${l} மொழியில் மீண்டும் பெறவும்`,
  weatherBriefBtn: "முழு விவரம் கேட்கவும்",
  audioListen: "கேளுங்கள்",
  audioGuideLabel: "ஒலி வழிகாட்டி",
  audioPlayingLabel: "ஒலி வழிகாட்டி இயங்குகிறது",
  audioPlayingHindiLabel: "இந்தி ஒலி இயங்குகிறது",
  applyPortalBtn: "அதிகாரப்பூர்வ தளத்தில் விண்ணப்பிக்கவும்",
  actionWhatsApp: "WhatsApp பகிர்வு",
  actionCopySms: "SMS நகலெடு",
  actionPrint: "நிவாரண அட்டை அச்சிடு",
  actionNewCheck: "புதிய சோதனை",
  cwTitle: "8-நகர குளிரலை கண்காணிப்பு",
  cwGpsBtn: "என் இருப்பிடத்தைச் சரிபார் (GPS)",
  emTitle: "அவசர உதவி எண்கள் & இரவு தங்குமிடம்",
  emStateLabel: "மாநிலம் தேர்ந்தெடுக்கவும்",
  footerText:
    "Sahay.AI · இந்திய குளிர்கால நிவாரண உதவியாளர் · வானிலை தகவல்: Open-Meteo.com (CC BY 4.0)",
  footerReset: "மீண்டும் தொடங்கு",
};

const TE: Translations = {
  ...EN,
  alertPillLabel: "చలిగాలుల హెచ్చరిక",
  helplineTopLabel: "24×7 హెల్ప్‌లైన్:",
  countdownBanner: (days) =>
    `PMFBY రబీ చివరి తేదీ 31 డిసెంబర్ 2026 (${days} రోజులు మిగిలాయి)`,
  brandTagline: "అఖిల భారత శీతాకాల సహాయం",
  navFinder: "సహాయం వెతకండి",
  navColdWave: "చలిగాలుల వాచ్",
  navEmergency: "అత్యవసర & ఆశ్రయాలు",
  voiceGuideOn: "వాయిస్ గైడ్: ఆన్",
  voiceGuideOff: "వాయిస్ గైడ్: ఆఫ్",
  heroEyebrow: "అఖిల భారత చలిగాలుల & శీతాకాల సహాయ మార్గదర్శి",
  heroTitle:
    "60 సెకన్లలో శీతాకాల సహాయం, ఆశ్రయాలు & ప్రభుత్వ పథకాలను కనుగొనండి.",
  heroSubtitle:
    "భారతదేశం అంతటా తక్షణ స్థానిక చలిగాలుల హెచ్చరికలు, ధృవీకరించబడిన ప్రభుత్వ పథకాలు మరియు వాయిస్ మార్గదర్శకత్వం.",
  howWorksTitle: "సహాయ్ ఎలా పనిచేస్తుంది",
  howStep1Title: "1. అప్‌లోడ్, మాట్లాడండి లేదా నొక్కండి",
  howStep1Desc: "పత్రాన్ని అప్‌లోడ్ చేయండి, మాట్లాడండి లేదా చిత్రాలు ఎంచుకోండి.",
  howStep2Title: "2. లైవ్ చలిగాలుల వాతావరణ తనిఖీ",
  howStep2Desc: "మీ ప్రాంతంలో రాత్రి కనిష్ట ఉష్ణోగ్రతను తనిఖీ చేస్తుంది.",
  howStep3Title: "3. పథకాలు & వాయిస్ దశలు",
  howStep3Desc: "ప్రభుత్వ ప్రయోజనాలు, గడువు, హెల్ప్‌లైన్లు పొందండి.",
  tabUpload: "పత్రం అప్‌లోడ్",
  tabVoice: "మాట్లాడి అడగండి",
  tabVisual: "చిత్రాలు ఎంచుకోండి",
  uploadHeading: "పత్రాన్ని అప్‌లోడ్ చేయండి లేదా ఫోటో తీయండి",
  uploadSubmit: "శీతాకాల పథకాలను కనుగొనండి",
  privacyNote:
    "సురక్షితమైనది · లాగిన్ అవసరం లేదు · అర్హమైన పథకాలను గుర్తించడానికి మాత్రమే",
  voiceHeading: "మీ శీతాకాల అవసరాన్ని మాట్లాడండి",
  voiceTapMic: "మాట్లాడటానికి మైక్ నొక్కండి",
  voiceListening: "వింటున్నాము... ఆపడానికి నొక్కండి",
  voiceSubmit: "నా మాటల ద్వారా పథకాలు వెతకండి",
  visualHeading: "సులభ చిత్ర విధానం (నొక్కి ఎంచుకోండి)",
  visualStepA: "దశ A · మీరు ఎవరు?",
  visualStepB: "దశ B · ప్రధాన శీతాకాల అవసరం?",
  visualStepC: "దశ C · రాష్ట్రం / కేంద్రపాలిత ప్రాంతం",
  visualSubmit: "పథకాలను కనుగొనండి",
  roleFarmer: "రైతు",
  roleWorker: "రోజువారీ కూలీ",
  roleSenior: "సీనియర్ సిటిజన్ (60+)",
  roleStudent: "విద్యార్థి / నిరాశ్రయులు",
  needFrost: "మంచు పంట నష్టం",
  needShelter: "రాత్రి ఆశ్రయం & దుప్పట్లు",
  needHeating: "వెచ్చదనం & ఉజ్వల LPG",
  needPension: "పెన్షన్ లేదా ఉచిత రేషన్",
  demoHeading: "నమూనా ప్రొఫైల్‌ను ప్రయత్నించండి",
  demoSubheading:
    "చేతిలో పత్రం లేదా? నమూనా పౌర కేసుతో తక్షణ శీతాకాల సహాయ పథకాలను చూడండి.",
  procFriendlyError:
    "తాత్కాలిక అధిక డిమాండ్ కారణంగా ఇప్పుడు ఈ తనిఖీని పూర్తి చేయలేకపోయాము. దయచేసి మళ్ళీ ప్రయత్నించండి.",
  procTechnicalDetails: "సాంకేతిక వివరాలు",
  langSwitchBanner: (l) => `భాష ${l} కు మార్చబడింది.`,
  langSwitchRerunBtn: (l) => `${l} లో పథకాలను మళ్ళీ పొందండి`,
  weatherBriefBtn: "పూర్తి వివరాలు వినండి",
  audioListen: "వినండి",
  audioGuideLabel: "ఆడియో గైడ్",
  audioPlayingLabel: "ఆడియో గైడ్ నడుస్తోంది",
  audioPlayingHindiLabel: "హిందీ ఆడియో నడుస్తోంది",
  applyPortalBtn: "అధికారిక పోర్టల్‌లో దరఖాస్తు",
  actionWhatsApp: "WhatsApp షేర్",
  actionCopySms: "SMS కాపీ",
  actionPrint: "రిలీఫ్ కార్డ్ ప్రింట్",
  actionNewCheck: "కొత్త తనిఖీ",
  cwTitle: "8-నగరాల చలిగాలుల మానిటర్",
  cwGpsBtn: "నా స్థానాన్ని తనిఖీ చేయండి (GPS)",
  emTitle: "అత్యవసర హెల్ప్‌లైన్లు & రాత్రి ఆశ్రయాలు",
  emStateLabel: "రాష్ట్రం ఎంచుకోండి",
  footerText:
    "Sahay.AI · అఖిల భారత శీతాకాల సహాయకారి · వాతావరణ డేటా: Open-Meteo.com (CC BY 4.0)",
  footerReset: "మళ్ళీ ప్రారంభించండి",
};

const MR: Translations = {
  ...EN,
  alertPillLabel: "थंडीची लाट सतर्कता",
  helplineTopLabel: "24×7 हेल्पलाइन:",
  countdownBanner: (days) =>
    `PMFBY रब्बी अंतिम मुदत 31 डिसेंबर 2026 (${days} दिवस बाकी)`,
  brandTagline: "अखिल भारतीय थंडी व हिवाळी मदत",
  navFinder: "मदत शोधा",
  navColdWave: "थंडीची लाट स्थिती",
  navEmergency: "आपत्कालीन व निवारा",
  voiceGuideOn: "व्हॉईस गाइड: चालू",
  voiceGuideOff: "व्हॉईस गाइड: बंद",
  heroEyebrow: "अखिल भारतीय थंडी व हिवाळी मदत मार्गदर्शक",
  heroTitle:
    "60 सेकंदांत हिवाळी मदत, निवारा केंद्रे आणि सरकारी योजना शोधा.",
  heroSubtitle:
    "संपूर्ण भारतात तात्काळ स्थानिक थंडीचे अलर्ट, प्रमाणित सरकारी मदत योजना आणि आवाजातून मार्गदर्शन.",
  howWorksTitle: "सहाय कसे काम करते",
  howStep1Title: "1. अपलोड, बोला किंवा चित्रे निवडा",
  howStep1Desc: "कागदपत्र द्या, बोलून सांगा किंवा सोपी चित्रे निवडा.",
  howStep2Title: "2. थेट थंडीचे हवामान तपासणी",
  howStep2Desc: "तुमच्या भागातील आज रात्रीचे किमान तापमान तपासते.",
  howStep3Title: "3. प्रमाणित योजना व व्हॉईस टप्पे",
  howStep3Desc: "सरकारी लाभ, अंतिम मुदत, हेल्पलाइन व पायऱ्या मिळवा.",
  tabUpload: "कागदपत्र अपलोड",
  tabVoice: "बोलून विचारा",
  tabVisual: "चित्रे निवडा",
  uploadHeading: "कागदपत्र अपलोड करा किंवा फोटो काढा",
  uploadSubmit: "हिवाळी योजना शोधा",
  privacyNote:
    "खाजगी आणि सुरक्षित · लॉगिन आवश्यक नाही · केवळ पात्र योजना शोधण्यासाठी वापर",
  voiceHeading: "बोलून तुमची समस्या सांगा",
  voiceTapMic: "बोलण्यासाठी माइक दाबा",
  voiceListening: "ऐकत आहोत... थांबवण्यासाठी पुन्हा दाबा",
  voiceSubmit: "माझ्या आवाजातून योजना शोधा",
  visualHeading: "सोपा चित्र पर्याय (स्पर्श करून निवडा)",
  visualStepA: "टप्पा A · तुम्ही कोण आहात?",
  visualStepB: "टप्पा B · मुख्य हिवाळी गरज?",
  visualStepC: "टप्पा C · राज्य / केंद्रशासित प्रदेश निवडा",
  visualSubmit: "हिवाळी मदत योजना शोधा",
  roleFarmer: "शेतकरी",
  roleWorker: "रोजंदारी कामगार",
  roleSenior: "ज्येष्ठ नागरिक (60+)",
  roleStudent: "विद्यार्थी / बेघर",
  needFrost: "थंडीमुळे पीक नुकसान",
  needShelter: "रात्र निवारा व ब्लँकेट",
  needHeating: "उबदारपणा व उज्ज्वला LPG",
  needPension: "पेन्शन किंवा मोफत रेशन",
  demoHeading: "नमुना प्रोफाइल वापरून पहा",
  demoSubheading:
    "कागदपत्र जवळ नाही का? नमुना नागरिक माहितीसह तात्काळ हिवाळी मदत योजना पहा.",
  procFriendlyError:
    "तात्पुरत्या जास्त मागणीमुळे ही तपासणी पूर्ण होऊ शकली नाही. कृपया पुन्हा प्रयत्न करा.",
  procTechnicalDetails: "तांत्रिक तपशील",
  langSwitchBanner: (l) => `प्रदर्शन भाषा ${l} मध्ये बदलली आहे.`,
  langSwitchRerunBtn: (l) => `${l} मध्ये योजना पुन्हा मिळवा`,
  weatherBriefBtn: "संपूर्ण माहिती ऐका",
  audioListen: "ऐका",
  audioGuideLabel: "ऑडिओ गाइड",
  audioPlayingLabel: "ऑडिओ गाइड सुरू आहे",
  audioPlayingHindiLabel: "हिंदी ऑडिओ सुरू आहे",
  applyPortalBtn: "अधिकृत पोर्टलवर अर्ज करा",
  actionWhatsApp: "WhatsApp वर शेअर",
  actionCopySms: "SMS मजकूर कॉपी",
  actionPrint: "मदत कार्ड प्रिंट",
  actionNewCheck: "नवीन तपासणी",
  cwTitle: "8-शहर थंडी व गोठण अलर्ट मॉनिटर",
  cwGpsBtn: "माझे अचूक स्थान तपासा (GPS)",
  emTitle: "आपत्कालीन हेल्पलाइन व रात्र निवारा",
  emStateLabel: "राज्य निवडा",
  footerText:
    "Sahay.AI · अखिल भारतीय हिवाळी मदत सहाय्यक · हवामान डेटा: Open-Meteo.com (CC BY 4.0)",
  footerReset: "पुन्हा सुरू करा",
};

const DICTIONARY: Record<LanguageCode, Translations> = {
  en: EN,
  hi: HI,
  bn: BN,
  ta: TA,
  te: TE,
  mr: MR,
};

export function useI18n(language: LanguageCode): Translations {
  return DICTIONARY[language] || EN;
}
