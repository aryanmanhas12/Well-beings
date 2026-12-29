/**
 * The rules for anything Arun says, in its three languages, in one place:
 * scripts/test-words.mjs holds every screen to them and
 * scripts/test-listener.mjs every reply.
 *
 * Most of whoever checks this code reads one or two of the three languages,
 * and these lines are read by people in the worst hour of their week. So what
 * a person would check by eye is checked here.
 */
import assert from "node:assert/strict";

export const LANGS = ["en", "hinglish", "hi"];
export const DEVANAGARI = /[\u0900-\u097f]/;

/* Hindi verbs carry gender. "Aap kar sakte hain" is what one says to a man;
   to a woman it is "sakti". The page cannot know, so no line may put the
   reader in front of a verb that has to choose: it says "ho sakta hai",
   "aapka aana achha laga", or uses the request form (karo, करें). The
   answers a person taps, and the app speaking of itself, are in the first
   person, so "main ... raha hoon" is out for the same reason. */
const ROMAN = [
  /\b(?!hogi\b)\w+(oge|ogi)\b/i, // \"subah hogi\" is the morning, not the reader
  /\b\w+(unga|ungi|oonga|oongi)\b/i,
  /\b(aap|tum)\b(?! (tak|ko|se|par|mein|ka|ki|ke|ne)\b)[^.?!]*\b(rahe|rahi|\w+te|\w+ti|gaye|gayi) (ho|hain|the|thi)\b/i, // not \"aap tak\": there the verb is somebody else's
  /\bmain\b[^.?!]*\b(raha|rahi|\w+ta|\w+ti|gaya|gayi) (hoon|hu|tha|thi)\b/i,
  /\bkais[ei] (ho|hain)\b/i,
  /\b(sakt[ei]|rah[ei]|akel[ei]|thak[ei]|gay[ei]) ho\b|\b(sakt[ai]|rah[ai]|akel[ai]|thak[ai]|gay[ai]) (hoon|hu)\b/i, // but \"itna bhaari chal raha ho\" is about the day
];
const DEVA = [
  /(^|[^\u0900-\u097f])(?!होगी(?![\u0900-\u097f]))[\u0900-\u097f]+(ोगे|ोगी)(?![\u0900-\u097f])/,
  /(ऊँगा|ऊँगी|ूँगा|ूँगी)(?![\u0900-\u097f])/,
  /(^|[^\u0900-\u097f])(आप|तुम)(?![\u0900-\u097f]| (तक|को|से|पर|में|का|की|के|ने) )[^।?!]*[\u0900-\u097f]*(रहे|रही|ते|ती|गए|गई) (हो|हैं|थे|थीं)(?![\u0900-\u097f])/,
  /(^|[^\u0900-\u097f])मैं(?![\u0900-\u097f])[^।?!]*(रहा|रही|ता|ती|गया|गई) (हूँ|था|थी)(?![\u0900-\u097f])/,
  /कैस[ेी] (हो|हैं)(?![\u0900-\u097f])/,
  /(सकत[ेी]|रह[ेी]|अकेल[ेी]|थक[ेी]|गए|गई) हो(?![\u0900-\u097f])|(सकत[ाी]|रह[ाी]|अकेल[ाी]|थक[ाी]|गया|गई) हूँ(?![\u0900-\u097f])/,
];

/** Why a line guesses somebody's gender, or null. */
export const guessesGender = (t, lang) => (lang === "hinglish" ? ROMAN : lang === "hi" ? DEVA : []).find((r) => r.test(t)) ?? null;

/** Written in its own script, with the house's punctuation and no hype. */
export function plainAndWhole(t, lang, where) {
  assert.ok(typeof t === "string" && t.trim().length > 0 && t.trim() === t, where);
  if (lang === "hi") assert.ok(DEVANAGARI.test(t), `not in Hindi: ${where}`);
  else assert.ok(!DEVANAGARI.test(t), `Hindi script in it: ${where}`);
  assert.ok(!/[—–]/.test(t), `a dash: ${where}`);
  assert.ok(!/\s{2,}|\s[.,?!।]|!!|\.\.\./.test(t), `punctuation: ${where}`);
  assert.ok(!/\b(seamless|elevate|unlock|empower|delve|robust|leverage|journey|game-?chang)/i.test(t), `hype: ${where}`);
}

/* The same promises in Hindi, one sentence at a time, because "koi nahi
   dekhta" (nobody sees it) is the true thing and only the "nahi" makes it so. */
const NOT_TRUE = [
  /\bhum(ein|e)?\b.*\b(dekh|nazar|pata chal|bata diya|call kar|phone kar|yahan h|saath h|aa rah|sun rah)/i,
  /\b(koi|kisi)\b.*\b(dekh rah|sun rah|nazar|aa rah[ai] hai|madad aa)/i,
  /\bmain\b.*\b(yah[ai]n|saath) (hi )?(hoon|hu)\b/i,
  /\bnazar rakh/i,
  /\b(kabhi bhi|har waqt|hamesha|kisi bhi waqt)\b.*\b(call kar|phone kar|phone lag|khul)/i, // not \"is phone se\", this phone
  /(^|[^\u0900-\u097f])(हम|हमें)(?![\u0900-\u097f]).*(देख|नज़र|पता चल|बता दिया|कॉल कर|फ़ोन कर|यहाँ है|साथ है|आ रह|सुन रह)/,
  /(कोई|किसी)(?![\u0900-\u097f]).*(देख रह|सुन रह|नज़र|आ रह[ाी] है|मदद आ)/,
  /मैं(?![\u0900-\u097f]).*(यहाँ|यहीं|साथ) (ही )?हूँ/,
  /नज़र रख/,
  /(कभी भी|हर वक़्त|हमेशा|किसी भी वक़्त).*(कॉल कर|फ़ोन कर|फ़ोन लग|खुल)/,
];
const NOT = /\b(nahi|na|mat)\b|नहीं|(^|[^\u0900-\u097f])(न|मत)(?![\u0900-\u097f])/i;

/** Nobody is watching, nobody is told, and no line is said never to close. */
export function promisesNothingFalse(t, where) {
  for (const s of t.split(/[.?!।]/)) if (!NOT.test(s)) for (const r of NOT_TRUE) assert.ok(!r.test(s), `${r} in ${where}`);
  assert.ok(!/\b(i'?m|i am|we'?re|we are) (right |always |still )?here\b/i.test(t), `someone here: ${where}`);
  assert.ok(!/\b(we|I|they|someone|somebody)('ll| will| is| are| can)? (see|sees|seeing|watch|watching|monitor|know when|be told|be alerted|notified)\b/i.test(t), `someone watching: ${where}`);
  assert.ok(!/\b(alert|notif(y|ied)|monitor)/i.test(t), `someone told: ${where}`);
  assert.ok(!/24\s*[x/]\s*7|24 hours|24 ghante|24 घंटे|round the clock|any hour(?! you)|any time|open right now/i.test(t), `always open: ${where}`);
}
