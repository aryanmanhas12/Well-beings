/**
 * The words around the phone numbers: the strip at the top, the urgent
 * screen, and the notes beside each line.
 *
 * All three languages, Devanagari included, because these are read in the
 * worst minute of somebody's week. The urgent screen's first two sentences
 * are Home's own reply to "I don't feel safe" (lib/homeWords.ts), so the two
 * can never say different things.
 */
import type { Lang } from "../i18n";
import type { HelplineEntry } from "../types";
import type { Words } from "./core";

export interface StripWords {
  lead: string;
  label: string;
}

export const STRIP: Words<StripWords> = {
  en: { lead: "Need to talk now?", label: "Crisis lines" },
  /* Not "Abhi baat karni hai?": 14px too wide for an iPhone, and what ran
     off the edge was the emergency number. */
  hinglish: { lead: "Baat karni hai?", label: "Crisis lines" },
  hi: { lead: "अभी बात करनी है?", label: "मुश्किल घड़ी की हेल्पलाइन" },
};

export interface UrgentWords {
  call: (name: string, number: string) => string;
  open: (name: string) => string;
  planPeople: string;
  callPerson: (name: string) => string;
  danger: string;
  nobody: string;
  breathe: string;
  plan: string;
  close: string;
}

export const URGENT: Words<UrgentWords> = {
  en: {
    call: (name, number) => `Call ${name}, ${number}`,
    open: (name) => `Open ${name}`,
    planPeople: "People from your own plan:",
    callPerson: (name) => `Call ${name || "them"}`,
    danger:
      "If you're in danger right now, the emergency number is the fastest help there is. If you can, go to where other people are, or ask someone to come to you.",
    nobody:
      "This app can't call anyone for you, and nobody has been alerted. You don't need the right words when you call. “I'm not safe right now” is enough.",
    breathe: "Breathe with me while I call",
    plan: "Open my safety plan",
    close: "I'm safe for now, take me back",
  },
  hinglish: {
    call: (name, number) => `${name} ko call karo, ${number}`,
    open: (name) => `${name} kholo`,
    planPeople: "Aapke apne plan ke log:",
    callPerson: (name) => (name ? `${name} ko call karo` : "Inhe call karo"),
    danger:
      "Agar abhi khatra hai, toh emergency number sabse tez madad hai. Ho sake toh wahan jao jahan aur log hon, ya kisi ko apne paas bulao.",
    nobody:
      "Yeh app aapke liye call nahi kar sakta, aur kisi ko khabar nahi gayi hai. Call par sahi shabd dhoondhne ki zaroorat nahi. “Main abhi safe nahi hoon” itna kehna kaafi hai.",
    breathe: "Call karte waqt mere saath saans lo",
    plan: "Mera safety plan kholo",
    close: "Abhi main safe hoon, wapas le chalo",
  },
  hi: {
    call: (name, number) => `${name} को फ़ोन करें, ${number}`,
    open: (name) => `${name} खोलें`,
    planPeople: "आपके अपने प्लान के लोग:",
    callPerson: (name) => (name ? `${name} को फ़ोन करें` : "इन्हें फ़ोन करें"),
    danger:
      "अगर अभी ख़तरा है, तो आपातकालीन नंबर सबसे तेज़ मदद है। हो सके तो वहाँ जाएँ जहाँ और लोग हों, या किसी को अपने पास बुलाएँ।",
    nobody:
      "यह ऐप आपके लिए फ़ोन नहीं कर सकता, और किसी को ख़बर नहीं गई है। फ़ोन पर सही शब्द ढूँढने की ज़रूरत नहीं। “मैं अभी सुरक्षित नहीं हूँ” इतना कहना काफ़ी है।",
    breathe: "फ़ोन करते समय मेरे साथ साँस लें",
    plan: "मेरा सुरक्षा प्लान खोलें",
    close: "अभी मैं सुरक्षित हूँ, वापस ले चलें",
  },
};

/**
 * The notes beside the lines, by their English text in lib/helplines.ts.
 *
 * India's lines and what every region shares are here; the notes on lines
 * that answer in English, in another country, stay in English. A note with
 * no translation is shown as it is, never dropped, and the test holds every
 * one of India's to having both.
 */
export const LINE_NOTES: Record<string, { hinglish: string; hi: string }> = {
  Emergency: { hinglish: "Emergency", hi: "आपातकाल" },
  India: { hinglish: "India", hi: "भारत" },
  "Day and night": { hinglish: "Din-raat", hi: "दिन-रात" },
  "Govt. of India · 20 languages": { hinglish: "Bharat sarkar · 20 bhashayein", hi: "भारत सरकार · 20 भाषाएँ" },
  "Call or WhatsApp · 11 languages": { hinglish: "Call ya WhatsApp · 11 bhashayein", hi: "फ़ोन या वॉट्सऐप · 11 भाषाएँ" },
  "Mon-Sat, 10am-8pm": { hinglish: "Somvaar se shanivaar, subah 10 se raat 8", hi: "सोमवार से शनिवार, सुबह 10 से रात 8" },
  "Counselling by phone, email and chat": { hinglish: "Phone, email aur chat par counselling", hi: "फ़ोन, ईमेल और चैट पर काउंसलिंग" },
  "Women Helpline": { hinglish: "Women Helpline", hi: "महिला हेल्पलाइन" },
  "For women: violence or harassment, at home or outside": {
    hinglish: "Mahilaon ke liye: hinsa ya harassment, ghar mein ya bahar",
    hi: "महिलाओं के लिए: हिंसा या उत्पीड़न, घर में या बाहर",
  },
  "Child Helpline": { hinglish: "Child Helpline", hi: "चाइल्ड हेल्पलाइन" },
  "Under 18, or worried about a child": {
    hinglish: "18 se kam umar, ya kisi bachche ki fikar ho toh",
    hi: "18 से कम उम्र, या किसी बच्चे की फ़िक्र हो तो",
  },
  "Anti-Ragging Helpline": { hinglish: "Anti-Ragging Helpline", hi: "एंटी-रैगिंग हेल्पलाइन" },
  "College students: ragging or bullying on campus": {
    hinglish: "College students ke liye: campus par ragging ya bullying",
    hi: "कॉलेज के छात्रों के लिए: कैंपस में रैगिंग या बुलिंग",
  },
  "SC/ST Helpline": { hinglish: "SC/ST Helpline", hi: "SC/ST हेल्पलाइन" },
  "Caste abuse or violence · Hindi, English and your state's language": {
    hinglish: "Jaati ke naam par gaali ya hinsa · Hindi, English aur aapke rajya ki bhasha",
    hi: "जाति के नाम पर गाली या हिंसा · हिंदी, अंग्रेज़ी और आपके राज्य की भाषा",
  },
  "Your local number": { hinglish: "Aapke desh ka number", hi: "आपके देश का नंबर" },
  "Verified lines in 130+ countries": { hinglish: "130 se zyada deshon ki jaanchi hui lines", hi: "130 से ज़्यादा देशों की जाँची हुई लाइनें" },
  "Verified lines in 130+ countries, filtered by what you're going through.": {
    hinglish: "130 se zyada deshon ki jaanchi hui lines, aapki mushkil ke hisaab se.",
    hi: "130 से ज़्यादा देशों की जाँची हुई लाइनें, आपकी मुश्किल के हिसाब से।",
  },
  "Emotional-support centres across ~30 countries, run by trained volunteers.": {
    hinglish: "Kareeb 30 deshon mein sahara dene wale centre, trained volunteers ke saath.",
    hi: "क़रीब 30 देशों में सहारा देने वाले केंद्र, प्रशिक्षित स्वयंसेवकों के साथ।",
  },
  "The International Association for Suicide Prevention's directory, by country.": {
    hinglish: "International Association for Suicide Prevention ki list, desh ke hisaab se.",
    hi: "International Association for Suicide Prevention की सूची, देश के हिसाब से।",
  },
  "Plain-language explainers on conditions, treatment and where care comes from.": {
    hinglish: "Mental health, ilaaj aur madad kahan milti hai, seedhi bhasha mein. English mein.",
    hi: "मानसिक स्वास्थ्य, इलाज और मदद कहाँ मिलती है, सीधी भाषा में। अंग्रेज़ी में।",
  },
  "A state-by-state helpline directory, kept current.": {
    hinglish: "Har rajya ki helplines ki list, jo update hoti rehti hai.",
    hi: "हर राज्य की हेल्पलाइनों की सूची, जो अपडेट होती रहती है।",
  },
  "India's national mental-health institute: services and public resources.": {
    hinglish: "India ka national mental health institute: services aur sabke liye jaankari.",
    hi: "भारत का राष्ट्रीय मानसिक स्वास्थ्य संस्थान: सेवाएँ और सबके लिए जानकारी।",
  },
};

/** Over the second part of a whole list (components/HelplineList.tsx). */
export const HURT_LINES: Record<Lang, string> = {
  en: "If someone is hurting you",
  hinglish: "Agar koi aapko hurt kar raha hai",
  hi: "अगर कोई आपको चोट पहुँचा रहा है",
};

/** A note in the reader's language, or as it stands. */
export function lineNote(text: string, lang: Lang): string {
  return lang === "en" ? text : (LINE_NOTES[text]?.[lang] ?? text);
}

/**
 * The small print of one line, hours first: at two in the morning whether
 * it answers now matters more than who runs it.
 */
export function lineSmall(h: Pick<HelplineEntry, "who" | "hours">, lang: Lang, before: string[] = []): string {
  return [...before, h.hours, h.who]
    .filter((s): s is string => !!s)
    .map((s) => lineNote(s, lang))
    .join(" · ");
}
