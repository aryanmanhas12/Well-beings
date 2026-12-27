/**
 * The words that go with the sun as it grows and settles.
 *
 * In all three languages and never split off: the urgent screen has a
 * breath on it, and someone following it cannot stop to translate.
 */
import type { Words } from "./core";

export interface BreatheWords {
  in: string;
  out: string;
  done: string;
  start: string;
  stop: string;
  again: string;
}

export const BREATHE: Words<BreatheWords> = {
  en: {
    in: "Breathe in…",
    out: "…and slowly out",
    done: "That's a minute. Well done.",
    start: "Start breathing",
    stop: "Stop",
    again: "Again",
  },
  hinglish: {
    in: "Saans andar lo…",
    out: "…aur dheere se chhodo",
    done: "Ek minute ho gaya. Bahut achha.",
    start: "Saans lena shuru karo",
    stop: "Roko",
    again: "Phir se",
  },
  hi: {
    in: "साँस अंदर लें…",
    out: "…और धीरे से छोड़ें",
    done: "एक मिनट हो गया। बहुत अच्छा।",
    start: "साँस लेना शुरू करें",
    stop: "रोकें",
    again: "फिर से",
  },
};
