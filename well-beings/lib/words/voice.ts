/**
 * The words of the microphone button, wherever there is a box to talk into.
 *
 * `ask` is the consent question: on most phones speech is turned into text by
 * the browser maker's own service, and the audio goes there. The app never
 * hides that, so every language names who gets it.
 */
import type { Words } from "./core";

/** Why it stopped, from hooks/useSpeech.ts. */
export type SpeechProblem = "blocked" | "stopped" | "nostart";

export interface VoiceWords {
  speak: string;
  stop: string;
  /** For a screen reader, before the words heard so far. */
  heardLocal: string;
  heardCloud: string;
  local: string;
  cloud: string;
  tapStop: string;
  askLabel: string;
  ask: string;
  yes: string;
  no: string;
  problem: Record<SpeechProblem, string>;
}

export const VOICE: Words<VoiceWords> = {
  en: {
    speak: "Speak instead of typing",
    stop: "Stop listening",
    heardLocal: "Listening on this device.",
    heardCloud: "Listening.",
    local: "Listening on this phone. Nothing is sent.",
    cloud: "Listening through your browser's speech service.",
    tapStop: "Tap the square to stop.",
    askLabel: "Before you speak",
    ask: "This browser cannot turn speech into text on the phone itself. If you go ahead, it sends the audio to its own speech service (Google in Chrome, Apple in Safari) to write it out. Arun never receives the audio. Your keyboard's microphone key is another way to dictate.",
    yes: "Use voice anyway",
    no: "I'll type",
    problem: {
      blocked:
        "The microphone is blocked for this site, or dictation is off. You can allow it in the browser's settings (on iPhone and iPad: Settings, then Siri, then allow dictation).",
      stopped: "Voice stopped working just now. Typing still works, and so does your keyboard's mic key.",
      nostart: "Voice could not start. Typing still works, and so does your keyboard's mic key.",
    },
  },
  hinglish: {
    speak: "Likhne ke bajay bolo",
    stop: "Sunna band karo",
    heardLocal: "Ab bolo. Isi phone par suna ja raha hai.",
    heardCloud: "Ab bolo.",
    local: "Isi phone par suna ja raha hai. Kuch bhi bheja nahi jaata.",
    cloud: "Aapke browser ki speech service sun rahi hai.",
    tapStop: "Rokne ke liye chaukor button dabao.",
    askLabel: "Bolne se pehle",
    ask: "Yeh browser phone par hi awaaz ko shabdon mein nahi badal sakta. Aage badhne par aapki awaaz browser ki apni speech service ko jaayegi (Chrome mein Google, Safari mein Apple), jo use likh deti hai. Arun tak awaaz kabhi nahi pahunchti. Keyboard ka mic button bhi bolkar likhne ka ek tareeka hai.",
    yes: "Phir bhi bolna hai",
    no: "Nahi, likhna hai",
    problem: {
      blocked:
        "Is site ke liye mic band hai, ya phone ki dictation band hai. Browser ki settings mein ise on karo (iPhone aur iPad par: Settings, phir Siri, phir dictation ki permission).",
      stopped: "Awaaz abhi ruk gayi. Likhna ab bhi chalta hai, aur keyboard ka mic button bhi.",
      nostart: "Awaaz shuru nahi hui. Likhna ab bhi chalta hai, aur keyboard ka mic button bhi.",
    },
  },
  hi: {
    speak: "लिखने के बजाय बोलें",
    stop: "सुनना बंद करें",
    heardLocal: "अब बोलें। इसी फ़ोन पर सुना जा रहा है।",
    heardCloud: "अब बोलें।",
    local: "इसी फ़ोन पर सुना जा रहा है। कुछ भी भेजा नहीं जाता।",
    cloud: "आपके ब्राउज़र की स्पीच सर्विस सुन रही है।",
    tapStop: "रोकने के लिए चौकोर बटन दबाएँ।",
    askLabel: "बोलने से पहले",
    ask: "यह ब्राउज़र फ़ोन पर ही आवाज़ को शब्दों में नहीं बदल सकता। आगे बढ़ने पर आपकी आवाज़ ब्राउज़र की अपनी स्पीच सर्विस को जाएगी (Chrome में Google, Safari में Apple), जो उसे लिख देती है। Arun तक आवाज़ कभी नहीं पहुँचती। कीबोर्ड का माइक बटन भी बोलकर लिखने का एक तरीक़ा है।",
    yes: "फिर भी बोलना है",
    no: "नहीं, लिखना है",
    problem: {
      blocked:
        "इस साइट के लिए माइक बंद है, या फ़ोन की डिक्टेशन बंद है। ब्राउज़र की सेटिंग में इसे चालू करें (iPhone और iPad पर: Settings, फिर Siri, फिर डिक्टेशन की अनुमति)।",
      stopped: "आवाज़ अभी रुक गई। लिखना अब भी चलता है, और कीबोर्ड का माइक बटन भी।",
      nostart: "आवाज़ शुरू नहीं हुई। लिखना अब भी चलता है, और कीबोर्ड का माइक बटन भी।",
    },
  },
};
