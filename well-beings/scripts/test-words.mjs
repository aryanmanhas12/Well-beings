/**
 * Tests for the words of Home in its three languages (lib/homeWords.ts).
 *
 * Run: node --test scripts/test-words.mjs   (part of npm run verify)
 *
 * These lines are read by people in the worst hour of their week, and most
 * of whoever checks this code reads one or two of the three languages. So
 * the rules that a person would check by eye are checked here instead:
 * nothing missing, nothing guessed about the reader, nothing promised that
 * is not true, and the direct question held word for word.
 */
import assert from "node:assert/strict";
import { test } from "node:test";
import { HOME_STRINGS, allHomeWords, dayPart, homeLang } from "../lib/homeWords.ts";

const LANGS = ["en", "hinglish", "hi"];
const words = allHomeWords().map((w) => ({ ...w, from: "home" }));
const each = (fn, langs = LANGS) => {
  for (const w of words) for (const lang of langs) fn(w[lang], `${w.from}/${lang}: ${w[lang]}   (en: ${w.en})`);
};
const DEVANAGARI = /[ऀ-ॿ]/;

test("every line exists in all three languages", () => {
  assert.ok(words.length >= 80, `only ${words.length} lines found`);
  each((t, where) => assert.ok(typeof t === "string" && t.trim().length > 0, where));
});

test("each language is written in its own script", () => {
  each((t, where) => assert.ok(!DEVANAGARI.test(t), where), ["en", "hinglish"]);
  each((t, where) => assert.ok(DEVANAGARI.test(t), where), ["hi"]);
});

test("no em dashes, no hype, nothing cute with the punctuation", () => {
  each((t, where) => {
    assert.ok(!/[—–]/.test(t), where);
    assert.ok(!/\s{2,}|\s[.,?!।]|!!|\.\.\./.test(t), where);
  });
  each((t, where) => assert.ok(!/\b(seamless|elevate|unlock|empower|delve|robust|leverage|journey|game-?chang)/i.test(t), where), ["en"]);
});

/* Hindi verbs carry gender. "Aap kar sakte hain" is what one says to a man;
   to a woman it is "sakti". The page cannot know, so no line may put the
   reader in front of a verb that has to choose: it says "ho sakta hai",
   "aapka aana achha laga", or uses the request form (karo, करें). The
   answers a person taps are in their own voice, so "main ... raha hoon" is
   out for the same reason. */
test("Hinglish and Hindi never guess anyone's gender", () => {
  const roman = [
    /\b\w+(oge|ogi)\b/i,
    /\b\w+(unga|ungi|oonga|oongi)\b/i,
    /\b(aap|tum)\b[^.?!]*\b(rahe|rahi|\w+te|\w+ti|gaye|gayi) (ho|hain|the|thi)\b/i,
    /\bmain\b[^.?!]*\b(raha|rahi|\w+ta|\w+ti|gaya|gayi) (hoon|hu|tha|thi)\b/i,
    /\bkais[ei] (ho|hain)\b/i,
  ];
  const deva = [
    /[ऀ-ॿ]+(ोगे|ोगी)(?![ऀ-ॿ])/,
    /(ऊँगा|ऊँगी|ूँगा|ूँगी)(?![ऀ-ॿ])/,
    /(^|[^ऀ-ॿ])(आप|तुम)(?![ऀ-ॿ])[^।?!]*[ऀ-ॿ]*(रहे|रही|ते|ती|गए|गई) (हो|हैं|थे|थीं)(?![ऀ-ॿ])/,
    /(^|[^ऀ-ॿ])मैं(?![ऀ-ॿ])[^।?!]*(रहा|रही|ता|ती|गया|गई) (हूँ|था|थी)(?![ऀ-ॿ])/,
    /कैस[ेी] (हो|हैं)(?![ऀ-ॿ])/,
  ];
  /* The check itself is checked: it has to see the lines it is for. */
  for (const bad of ["aap kya karoge", "main theek ho jaunga", "aap kaise hain", "aap kar sakte hain", "main thak gaya hoon"]) assert.ok(roman.some((r) => r.test(bad)), `missed: ${bad}`);
  for (const bad of ["आप क्या करोगे", "मैं ठीक हो जाऊँगा", "आप कैसे हैं", "आप कर सकते हैं", "मैं थक गया हूँ"]) assert.ok(deva.some((r) => r.test(bad)), `missed: ${bad}`);
  each((t, where) => roman.forEach((r) => assert.ok(!r.test(t), `${r} in ${where}`)), ["hinglish"]);
  each((t, where) => deva.forEach((r) => assert.ok(!r.test(t), `${r} in ${where}`)), ["hi"]);
});

/* lib/care.ts acts on these four answers and nothing else, so their words
   are a safety matter, not copy. Changing one means changing it on purpose,
   here and in all three languages at once. */
test("the direct question and its answers are held word for word", () => {
  const held = {
    en: [
      "When things feel like this, some people have thoughts of ending their life. Has that been on your mind?",
      "No",
      "Yes, but I'm safe right now",
      "Yes, and I don't feel safe",
    ],
    hinglish: [
      "Jab sab aisa lagta hai, toh kuch logon ko apni zindagi khatam karne ke khayal aate hain. Kya aapke mann mein bhi aisa kuch aaya hai?",
      "Nahi",
      "Haan, par abhi main safe hoon",
      "Haan, aur mujhe safe nahi lag raha",
    ],
    hi: [
      "जब सब कुछ ऐसा लगता है, तो कुछ लोगों को अपनी ज़िंदगी ख़त्म करने के ख़याल आते हैं। क्या आपके मन में भी ऐसा कुछ आया है?",
      "नहीं",
      "हाँ, पर अभी मैं सुरक्षित हूँ",
      "हाँ, और मुझे सुरक्षित नहीं लग रहा",
    ],
  };
  for (const lang of LANGS) {
    const s = HOME_STRINGS[lang];
    assert.deepEqual([s.safetyQ, s.safetyNo, s.safetyThoughts, s.safetyUnsafe], held[lang], lang);
  }
});

test("nothing says that anyone is watching, or that a line never closes", () => {
  each((t, where) => {
    assert.ok(!/\b(we|I|they|someone|somebody)('ll| will| is| are| can)? (see|sees|seeing|watch|watching|monitor|know when|be told|be alerted|notified)\b/i.test(t), where);
    assert.ok(!/\b(alert|notif(y|ied)|monitor)/i.test(t), where);
    assert.ok(!/24\s*[x/]\s*7|24 hours|24 ghante|24 घंटे|round the clock|any hour|any time|open right now/i.test(t), where);
  });
});

/* The five answers stand under five suns, about 55px each on the smallest
   phone, on two lines (e2e/fold.e2e.mjs measures it on the real screen). */
test("the words under the suns are short enough to stand there", () => {
  for (const lang of LANGS) {
    for (const v of [1, 2, 3, 4, 5]) {
      const t = HOME_STRINGS[lang].mood[v];
      assert.ok(t.length <= 18, `${lang}: ${t}`);
      for (const word of t.split(" ")) assert.ok(word.length <= 11, `${lang}: "${word}" would break`);
    }
  }
});

test("the app's language decides Home's, and the clock its greeting", () => {
  assert.equal(homeLang("en"), "en");
  assert.equal(homeLang("hi"), "hi");
  assert.equal(homeLang("hinglish"), "hinglish");
  assert.equal(dayPart(null), "hello");
  const at = (h) => dayPart(new Date(2026, 11, 27, h));
  assert.deepEqual([1, 4, 5, 11, 12, 16, 17, 21, 22, 23].map(at), ["small", "small", "morning", "morning", "afternoon", "afternoon", "evening", "evening", "late", "late"]);
});
