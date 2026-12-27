/** The words of Settings, which also holds "Delete all my data". */
import type { Words } from "./core";

export interface SettingsWords {
  title: string;
  theme: string;
  auto: string;
  light: string;
  dark: string;
  size: string;
  intensity: string;
  gentle: string;
  balanced: string;
  driven: string;

  contrast: string;
  contrastHint: string;
  calm: string;
  calmHint: string;
  music: string;
  musicHint: string;
  sounds: string;
  soundsHint: string;
  ooh: string;
  oohHint: string;
  vibration: string;
  vibrationHint: string;
  sources: string;
  sourcesHint: string;

  replay: string;
  deleteData: string;
  confirmLabel: string;
  confirm: string;
  deleteAll: string;
  keep: string;
  deleted: string;
}

export const SETTINGS: Words<SettingsWords> = {
  en: {
    title: "Settings",
    theme: "Theme",
    auto: "Auto",
    light: "Light",
    dark: "Dark",
    size: "Text size",
    intensity: "Plan intensity",
    gentle: "Gentle",
    balanced: "Balanced",
    driven: "Driven",

    contrast: "High contrast",
    contrastHint: "Maximum separation between text and background.",
    calm: "Calm mode",
    calmHint: "Scores and streak numbers become words.",
    music: "Music",
    musicHint: "Soft, slow music made on this phone. It pauses for videos and the microphone.",
    sounds: "Sounds",
    soundsHint: "Soft clicks when you tap, and Ooh's little voice. Never on the helpline screen.",
    ooh: "Ooh, your guide",
    oohHint: "The little character who says what each page is for.",
    vibration: "Vibration",
    vibrationHint: "A light tick on taps and as new sections arrive, on phones that allow it.",
    sources: "Always show sources",
    sourcesHint: "Off keeps citations one tap away instead of under every card.",

    replay: "Replay the opening sunrise",
    deleteData: "Delete all my data",
    confirmLabel: "Confirm deletion",
    confirm:
      "This removes your check-ins, hope box, photos, safety plan, wellbeing check and everything else this app keeps on this device. It can't be undone.",
    deleteAll: "Delete everything",
    keep: "Keep it",
    deleted: "Everything has been deleted from this browser.",
  },
  hinglish: {
    title: "Settings",
    theme: "Theme",
    auto: "Auto",
    light: "Light",
    dark: "Dark",
    size: "Text ka size",
    intensity: "Plan ki raftaar",
    gentle: "Halki",
    balanced: "Beech ki",
    driven: "Tez",

    contrast: "High contrast",
    contrastHint: "Text aur background mein sabse zyada farq.",
    calm: "Calm mode",
    calmHint: "Score aur streak ke number shabdon mein dikhte hain.",
    music: "Music",
    musicHint: "Isi phone par bana dheema, halka music. Video aur mic ke waqt ruk jaata hai.",
    sounds: "Sounds",
    soundsHint: "Tap par halki si click, aur Ooh ki chhoti awaaz. Helpline wali screen par kabhi nahi.",
    ooh: "Ooh, aapka guide",
    oohHint: "Chhota sa saathi jo batata hai ki har page kis liye hai.",
    vibration: "Vibration",
    vibrationHint: "Tap par, aur naye hisse aane par, halki si tick. Un phones par jo yeh kar sakein.",
    sources: "Sources hamesha dikhao",
    sourcesHint: "Band rahe toh research ek tap door rehti hai, har card ke neeche nahi.",

    replay: "Opening ka sunrise phir se dekho",
    deleteData: "Mera saara data delete karo",
    confirmLabel: "Delete karna hai?",
    confirm:
      "Isse aapke check-ins, hope box, photos, safety plan, wellbeing check aur is app ka rakha hua sab kuch is device se hat jayega. Yeh wapas nahi aa sakta.",
    deleteAll: "Sab delete karo",
    keep: "Rehne do",
    deleted: "Is browser se sab kuch delete ho gaya.",
  },
  hi: {
    title: "सेटिंग",
    theme: "रंग",
    auto: "अपने आप",
    light: "हल्का",
    dark: "गहरा",
    size: "अक्षरों का आकार",
    intensity: "प्लान की रफ़्तार",
    gentle: "हल्की",
    balanced: "बीच की",
    driven: "तेज़",

    contrast: "गहरा कंट्रास्ट",
    contrastHint: "अक्षरों और पीछे के रंग में सबसे ज़्यादा फ़र्क़।",
    calm: "शांत मोड",
    calmHint: "अंक और सिलसिले के नंबर शब्दों में दिखते हैं।",
    music: "संगीत",
    musicHint: "इसी फ़ोन पर बना धीमा, हल्का संगीत। वीडियो और माइक के समय रुक जाता है।",
    sounds: "आवाज़ें",
    soundsHint: "छूने पर हल्की-सी क्लिक, और ऊह की छोटी आवाज़। हेल्पलाइन वाली स्क्रीन पर कभी नहीं।",
    ooh: "ऊह, आपका गाइड",
    oohHint: "छोटा-सा साथी जो बताता है कि हर पेज किस लिए है।",
    vibration: "कंपन",
    vibrationHint: "छूने पर, और नए हिस्से आने पर, हल्की-सी थरथराहट। उन फ़ोनों पर जो यह कर सकें।",
    sources: "स्रोत हमेशा दिखाएँ",
    sourcesHint: "बंद रहे तो शोध एक टैप दूर रहता है, हर कार्ड के नीचे नहीं।",

    replay: "शुरुआत का सूर्योदय फिर से देखें",
    deleteData: "मेरा सारा डेटा मिटाएँ",
    confirmLabel: "क्या मिटाना है?",
    confirm:
      "इससे आपके चेक-इन, होप बॉक्स, फ़ोटो, सुरक्षा प्लान, जाँच और इस ऐप का रखा हुआ सब कुछ इस डिवाइस से हट जाएगा। यह वापस नहीं आ सकता।",
    deleteAll: "सब मिटाएँ",
    keep: "रहने दें",
    deleted: "इस ब्राउज़र से सब कुछ मिट गया।",
  },
};
