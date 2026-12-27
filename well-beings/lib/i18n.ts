/**
 * The app's language, and the words that belong to no one room: the header,
 * the Help dialog, the crisis card in the wellbeing check, the footer.
 *
 * Each room's own words live in lib/words (see core.ts there), Home's in
 * lib/homeWords.ts, the minute's and the five cards' in lib/minute.ts and
 * lib/reel.ts.
 *
 * WHAT IS NOT TRANSLATED, AND SAYS SO
 *
 * The wellbeing check's questions stay in English, because a half-translated
 * screener is worse than an English one: the PHQ-9 and GAD-7 wordings are
 * validated instruments, and paraphrasing them quietly invalidates the
 * scores they produce. `screenerItemsEnglish` is shown there, rather than
 * letting someone discover the mismatch three questions in. Ronak has
 * properly translated ones; we link to it. The daily plan the check builds
 * is English too, and `appContentEnglish` says that.
 *
 * Adding a language is a data change: extend `Lang`, add one object to
 * `STRINGS`, and the type checker names every string still missing.
 */

export type Lang = "en" | "hinglish" | "hi";

/* Hinglish (Hindi in Roman letters, the way it is typed on a phone) was
   added in November 2026 at the owner's request: naming a feeling works
   mainly in a person's own language (Vives et al. 2021), and for a great
   many people here that language is this mix, not either of its halves. It
   sits between the two so the switcher reads English, Hinglish, हिन्दी. */
export const LANGS: { value: Lang; label: string; native: string }[] = [
  { value: "en", label: "English", native: "English" },
  { value: "hinglish", label: "Hinglish", native: "Hinglish" },
  { value: "hi", label: "Hindi", native: "हिन्दी" },
];

export interface Strings {
  /* chrome */
  brandTag: string;
  helpNow: string;
  language: string;
  footerDisclaimer: string;
  footerPrivacy: string;

  /* help */
  helpTitle: string;
  helpSub: string;
  helpClose: string;
  emergencyNote: string;
  moreResources: string;

  /* the crisis card in the wellbeing check */
  crisisTitle: string;
  crisisBody: string;
  crisisFooter: string;

  /* the daily plan's tabs, looked up by key in AppScreen */
  tabToday: string;
  tabJournal: string;
  tabPlan: string;
  tabBurnout: string;
  tabLibrary: string;
  tabHelp: string;

  /* results */
  resultsKicker: string;
  resultsTitle: string;
  resultsTitleNamed: (name: string) => string;
  resultsLead: string;
  buildSystem: string;
  whichScreener: string;

  /* around the check's questions */
  changeLastAnswer: string;
  whyAsked: string;
  hideWhy: string;
  typeHere: string;
  send: string;
  partOf: (n: number, total: number) => string;

  /* honesty */
  checkinEnglishOnly: string;
  screenerItemsEnglish: string;
  appContentEnglish: string;
}

const en: Strings = {
  brandTag: "On-device · nothing sent anywhere",
  helpNow: "Help now",
  language: "Language",
  footerDisclaimer:
    "Arun is a self-guidance prototype. Not a medical device; screeners signal, they don’t diagnose.",
  footerPrivacy: "All data stays on this device.",

  helpTitle: "Help, right now",
  /* This said "24/7" over every line, and iCALL closes at 8pm. Now each of
     India's lines prints its hours, and the rule covers the rest. */
  helpSub: "Free and confidential, for any level of “not okay”. Open day and night, unless a line shows its hours.",
  helpClose: "Close",
  emergencyNote: "In immediate danger → your local emergency number.",
  moreResources: "More places to look",

  crisisTitle: "You matter, and support exists right now.",
  crisisBody:
    "Thanks for being honest. That answer isn’t stored anywhere but this device, and it deserves a human rather than an app. If these thoughts get heavy, please reach out:",
  crisisFooter: "Free · confidential. If you’re in immediate danger, call your local emergency number.",

  tabToday: "Today",
  tabJournal: "Journal",
  tabPlan: "My system",
  tabBurnout: "Burnout radar",
  tabLibrary: "Evidence",
  tabHelp: "Help & privacy",

  resultsKicker: "Your read-out",
  resultsTitle: "Here’s your read-out",
  resultsTitleNamed: (name) => `${name}, here’s your read-out`,
  resultsLead:
    "Screener scores are signals, not diagnoses. Here’s what flagged, what didn’t, and what your system will focus on.",
  buildSystem: "Build my system →",
  whichScreener: "Which screener?",

  changeLastAnswer: "← Change my last answer",
  whyAsked: "Why am I being asked this?",
  hideWhy: "Hide",
  typeHere: "Type here… (or just send to skip)",
  send: "Send",
  partOf: (n, total) => `part ${n} of ${total}`,

  checkinEnglishOnly:
    "The wellbeing check itself stays in English: PHQ-9 and GAD-7 are validated word for word, and a loose translation would quietly break the scores. For properly translated ones, use Ronak.",
  screenerItemsEnglish:
    "The buttons and headings around the questions follow your language. The screener questions themselves stay in English, because they're validated word-for-word.",
  appContentEnglish: "Your daily plan is written in English for now.",
};

const hinglish: Strings = {
  brandTag: "Isi device par · kuch bahar nahi jaata",
  helpNow: "Abhi help",
  language: "Bhasha",
  footerDisclaimer: "Arun ek self-help prototype hai. Medical device nahi hai; iske sawaal ishaara dete hain, diagnosis nahi.",
  footerPrivacy: "Saara data isi device par rehta hai.",

  helpTitle: "Help, abhi",
  helpSub: "Free aur confidential. Thoda sa bhi “theek nahi” lage, tab bhi. Din-raat khuli hain, jab tak line ke saath uska samay na likha ho.",
  helpClose: "Band karo",
  emergencyNote: "Turant khatra ho → apne desh ke emergency number par call karo.",
  moreResources: "Madad dhoondhne ki aur jagahein",

  crisisTitle: "Aap zaroori ho, aur madad abhi maujood hai.",
  crisisBody:
    "Sach batane ke liye shukriya. Woh jawab isi device par rehta hai, aur uske liye app nahi, ek insaan chahiye. Agar yeh khayal bhaari hone lagein, toh please inse baat karo:",
  crisisFooter: "Free · confidential. Turant khatra ho, toh apne desh ke emergency number par call karo.",

  tabToday: "Aaj",
  tabJournal: "Journal",
  tabPlan: "Mera plan",
  tabBurnout: "Burnout radar",
  tabLibrary: "Research",
  tabHelp: "Help aur privacy",

  resultsKicker: "Aapka result",
  resultsTitle: "Yeh raha aapka result",
  resultsTitleNamed: (name) => `${name}, yeh raha aapka result`,
  resultsLead: "Score ishaare hain, diagnosis nahi. Yahan hai ki kis par dhyaan chahiye, kis par nahi, aur aapka plan kis par tikega.",
  buildSystem: "Mera plan banao →",
  whichScreener: "Kaun sa test?",

  changeLastAnswer: "← Pichhla jawab badlo",
  whyAsked: "Yeh sawaal kyun?",
  hideWhy: "Chhupao",
  typeHere: "Yahan likho… (ya chhodne ke liye bas bhej do)",
  send: "Bhejo",
  partOf: (n, total) => `hissa ${n} / ${total}`,

  checkinEnglishOnly:
    "Wellbeing check ke sawaal English mein hi rehte hain: PHQ-9 aur GAD-7 shabd-dar-shabd jaanche hue hain, aur dheela translation unke score bigaad deta hai. Theek se translate kiye hue sawaalon ke liye Ronak kholo.",
  screenerItemsEnglish:
    "Sawaalon ke aas-paas ke button aur heading aapki bhasha mein hain. Sawaal khud English mein rehte hain, kyunki woh shabd-dar-shabd jaanche hue hain.",
  appContentEnglish: "Aapka daily plan abhi English mein hai.",
};

const hi: Strings = {
  brandTag: "इसी डिवाइस पर · कुछ भी बाहर नहीं भेजा जाता",
  helpNow: "अभी मदद",
  language: "भाषा",
  footerDisclaimer: "अरुण एक स्व-मार्गदर्शन प्रोटोटाइप है। यह कोई चिकित्सा उपकरण नहीं है; इसके सवाल संकेत देते हैं, निदान नहीं करते।",
  footerPrivacy: "सारा डेटा इसी डिवाइस पर रहता है।",

  helpTitle: "मदद, अभी",
  helpSub: "मुफ़्त और गोपनीय। थोड़ा भी “ठीक नहीं” लगे, तब भी। दिन-रात खुली हैं, जब तक लाइन के साथ उसका समय न लिखा हो।",
  helpClose: "बंद करें",
  emergencyNote: "तुरंत ख़तरा हो → अपने देश के आपातकालीन नंबर पर फ़ोन करें।",
  moreResources: "मदद ढूँढने की और जगहें",

  crisisTitle: "आपकी अहमियत है, और मदद अभी मौजूद है।",
  crisisBody:
    "सच बताने के लिए शुक्रिया। वह जवाब इसी डिवाइस पर रहता है, और उसके लिए एक ऐप नहीं, एक इंसान चाहिए। अगर ये ख़याल भारी पड़ने लगें, तो कृपया इनसे बात करें:",
  crisisFooter: "मुफ़्त · गोपनीय। तुरंत ख़तरा हो, तो अपने देश के आपातकालीन नंबर पर फ़ोन करें।",

  tabToday: "आज",
  tabJournal: "जर्नल",
  tabPlan: "मेरी व्यवस्था",
  tabBurnout: "बर्नआउट रडार",
  tabLibrary: "प्रमाण",
  tabHelp: "मदद और निजता",

  resultsKicker: "आपका ब्यौरा",
  resultsTitle: "यह रहा आपका ब्यौरा",
  resultsTitleNamed: (name) => `${name}, यह रहा आपका ब्यौरा`,
  resultsLead:
    "स्क्रीनर के अंक संकेत हैं, निदान नहीं। यहाँ देखिए किन बातों पर ध्यान चाहिए, किन पर नहीं, और आपकी व्यवस्था किस पर टिकेगी।",
  buildSystem: "मेरी व्यवस्था बनाएँ →",
  whichScreener: "कौन-सा स्क्रीनर?",

  changeLastAnswer: "← पिछला उत्तर बदलें",
  whyAsked: "यह सवाल क्यों पूछा जा रहा है?",
  hideWhy: "छिपाएँ",
  typeHere: "यहाँ लिखें… (या छोड़ने के लिए भेजें)",
  send: "भेजें",
  partOf: (n, total) => `भाग ${n} / ${total}`,

  checkinEnglishOnly:
    "जाँच के सवाल अंग्रेज़ी में ही रहते हैं: PHQ-9 और GAD-7 शब्द-दर-शब्द प्रमाणित हैं, और ढीला अनुवाद चुपचाप उनके स्कोर बिगाड़ देगा। ठीक से अनूदित सवालों के लिए Ronak खोलें।",
  screenerItemsEnglish:
    "सवालों के आस-पास के बटन और शीर्षक आपकी भाषा में हैं। स्क्रीनर के सवाल स्वयं अंग्रेज़ी में रहते हैं, क्योंकि वे शब्द-दर-शब्द प्रमाणित हैं।",
  appContentEnglish: "आपका रोज़ का प्लान अभी अंग्रेज़ी में है।",
};

export const STRINGS: Record<Lang, Strings> = { en, hinglish, hi };

/** The value for the html lang attribute. Hinglish is Hindi in Latin
    script, which has its own tag; "hinglish" is not a language code, and a
    screen reader given one falls back to guessing. */
export function htmlLang(lang: Lang): string {
  return lang === "hinglish" ? "hi-Latn" : lang;
}

export function t(lang: Lang): Strings {
  return STRINGS[lang] ?? STRINGS.en;
}

/** Devanagari needs a different type stack; components ask rather than guess. */
export function isDevanagari(lang: Lang): boolean {
  return lang === "hi";
}
