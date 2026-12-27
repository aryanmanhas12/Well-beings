/**
 * The words around a video, once one is open. A video's own title stays as
 * it is on YouTube, because that is what someone would search for.
 *
 * The sentence about Google seeing the request is a privacy promise, so it
 * is written in every language the app speaks.
 */
import type { Words } from "./core";

export interface VideoWords {
  offline: string;
  consent: (app: string, company: string) => string;
  play: string;
  playHere: string;
  open: (app: string) => string;
  notNow: string;
  done: string;
  find: (app: string) => string;
}

export const VIDEO: Words<VideoWords> = {
  en: {
    offline: "You're offline, so this can't load right now. Breathing and grounding on the Watch screen work without a connection.",
    consent: (app, company) =>
      `This plays from ${app}, so ${company} will see your IP address and may set cookies. Nothing you've written here goes with it.`,
    play: "Play",
    playHere: "Play it here",
    open: (app) => `Open on ${app}`,
    notNow: "Not now",
    done: "Done",
    find: (app) => `Won't play? Find it on ${app}`,
  },
  hinglish: {
    offline: "Abhi internet nahi hai, isliye yeh nahi chalega. Dekho wale page par saans lena aur grounding bina internet ke chalte hain.",
    consent: (app, company) =>
      `Yeh ${app} se chalta hai, isliye ${company} ko aapka IP address dikhega aur woh cookies rakh sakta hai. Aapka yahan likha kuch bhi saath nahi jaata.`,
    play: "Chalao",
    playHere: "Yahin chalao",
    open: (app) => `${app} par kholo`,
    notNow: "Abhi nahi",
    done: "Ho gaya",
    find: (app) => `Nahi chal raha? ${app} par dhoondho`,
  },
  hi: {
    offline: "अभी इंटरनेट नहीं है, इसलिए यह नहीं चलेगा। देखें वाले पेज पर साँस और ग्राउंडिंग बिना इंटरनेट के चलते हैं।",
    consent: (app, company) =>
      `यह ${app} से चलता है, इसलिए ${company} को आपका IP पता दिखेगा और वह कुकी रख सकता है। आपका यहाँ लिखा कुछ भी साथ नहीं जाता।`,
    play: "चलाएँ",
    playHere: "यहीं चलाएँ",
    open: (app) => `${app} पर खोलें`,
    notNow: "अभी नहीं",
    done: "हो गया",
    find: (app) => `नहीं चल रहा? ${app} पर ढूँढें`,
  },
};
