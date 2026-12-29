/**
 * Tests for every word on every screen, in the three languages Arun speaks:
 * Home (lib/homeWords.ts), the tables in lib/words, the notes beside the
 * phone numbers, the videos and the daily lines. The minute and the reel
 * have their own suite (test-minute.mjs), and so do the listener's replies
 * (test-listener.mjs), the opening lines (test-intro-lines.mjs) and Ooh
 * (test-ooh.mjs). All of them use the same rules, in word-rules.mjs.
 *
 * Run: node --test scripts/test-words.mjs   (part of npm run verify)
 *
 * These lines are read by people in the worst hour of their week, and most
 * of whoever checks this code reads one or two of the three languages. So
 * the rules that a person would check by eye are checked here instead:
 * nothing missing, nothing guessed about the reader, nothing promised that
 * is not true, and the direct question held word for word.
 *
 * Until December 2026 this covered Home alone. The first run over everything
 * else found five lines in the release that asked a woman a question in the
 * masculine ("samjha sakte ho?").
 */
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { test } from "node:test";
import { EVERGREEN } from "../lib/daily-lines.ts";
import { MAKER_VIDEOS, VIDEOS } from "../lib/havenContent.ts";
import { GLOBAL_LINKS, HELPLINES } from "../lib/helplines.ts";
import { HOME_STRINGS, allHomeWords, dayPart, homeLang } from "../lib/homeWords.ts";
import { HURT_LINES, LINE_NOTES } from "../lib/words/safety.ts";
import { DEVANAGARI, LANGS, guessesGender, plainAndWhole, promisesNothingFalse } from "./word-rules.mjs";

/* ── Everything said, one line at a time ───────────────────────────────── */

const homeWords = allHomeWords();

/** A line that is built is built with one, with some, and with names, and
    where it has words for a missing name, with that too. */
const built = (fn) => {
  const ways = [[1, 1, 1], [3, 5, 2], ["Dr Rao", "3 Dec", "x"]];
  if (/\|\||\b(name|day|caption) \?/.test(String(fn))) ways.push(["", "", ""]);
  return ways.map((w) => w.slice(0, fn.length)).map((w) => [`(${w.join(", ")})`, fn(...w)]);
};
const lines = (o, path = "") =>
  Object.entries(o).flatMap(([k, v]) => {
    const at = path ? `${path}.${k}` : k;
    if (typeof v === "function") return built(v).map(([w, t]) => [at + w, t]);
    return v && typeof v === "object" ? lines(v, at) : [[at, v]];
  });

const TABLES = {};
for (const file of readdirSync(new URL("../lib/words/", import.meta.url))) {
  for (const [name, t] of Object.entries(await import(`../lib/words/${file}`))) if (t?.en && t?.hinglish && typeof t.en === "object") TABLES[name] = t;
}

const said = [];
const add = (where, lang, text) => said.push({ where: `${where} (${lang})`, lang, text });
for (const w of homeWords) for (const lang of LANGS) add(`home: ${w.en}`, lang, w[lang]);
for (const [name, t] of Object.entries(TABLES)) for (const lang of LANGS) if (t[lang]) for (const [k, text] of lines(t[lang])) add(`${name}.${k}`, lang, text);
for (const [en, note] of Object.entries(LINE_NOTES)) for (const lang of ["hinglish", "hi"]) add(`note: ${en}`, lang, note[lang]);
for (const lang of LANGS) add("HURT_LINES", lang, HURT_LINES[lang]);
for (const v of [...VIDEOS, ...MAKER_VIDEOS]) {
  /* The Hindi version of a film says so in Hindi, whatever the app speaks. */
  if (v.lang !== "hi") add(`video ${v.id}`, "en", v.when);
  for (const text of Object.values(v.hinglish)) add(`video ${v.id}`, "hinglish", text);
}
for (const l of EVERGREEN) {
  add("a daily line", "en", l.line);
  add("a daily line", "en", l.prompt);
  add("a daily line", "hinglish", l.hinglish);
}

/* On purpose, each with its reason. */
const EMPTY = new Set(["TALK.inEnglish (en)"]); // "this part is in English" has nothing to say in English
const TRUE_AS_IT_STANDS = new Set([
  "URGENT.nobody (en)", // "nobody has been alerted" is the promise itself
  "INSTALL.done (en)", // "open it from there any time" is about the app, not a line
]);

test("the whole app is here", () => {
  assert.ok(homeWords.length >= 80, `only ${homeWords.length} lines on Home`);
  assert.ok(Object.keys(TABLES).length >= 18, Object.keys(TABLES).join(", "));
  assert.ok(said.length > 1500, `only ${said.length} lines`);
  for (const w of [...EMPTY, ...TRUE_AS_IT_STANDS]) assert.ok(said.some((s) => s.where === w), `an exception for a line that is gone: ${w}`);
});

test("no screen has a line missing in a language", () => {
  for (const w of homeWords) for (const lang of LANGS) assert.ok(w[lang]?.trim(), `${w.en}: ${lang}`);
  /* Hindi in Devanagari borrows the Hinglish line where it has none. Not on
     the screens a person reaches for in trouble, or before they can read
     anything else. */
  const whole = ["STRIP", "URGENT", "PLAN", "TALK", "SHELL", "SETTINGS", "OPEN", "LISTENER", "REPLIES", "VOICE", "BREATHE", "VIDEO", "OOH"];
  const keys = (o) => lines(o).map(([k]) => k);
  for (const [name, t] of Object.entries(TABLES)) {
    /* How many ways a thing is said may differ. Which things are said may not. */
    const shape = (l) => [...new Set(keys(t[l]).map((k) => k.replace(/\.\d+$/, "")))].sort();
    assert.deepEqual(shape("hinglish"), shape("en"), name);
    if (whole.includes(name)) assert.deepEqual(shape("hi"), shape("en"), `${name} in Hindi`);
    else if (t.hi) for (const k of shape("hi")) assert.ok(shape("en").includes(k), `${name}.${k} is said in Hindi only`);
  }
  for (const name of whole) assert.ok(TABLES[name], `no table called ${name}`);
});

test("each language in its own script, with the house's punctuation and no hype", () => {
  for (const s of said) if (!EMPTY.has(s.where)) plainAndWhole(s.text, s.lang, `${s.where}: ${s.text}`);
});

test("Hinglish and Hindi never guess anyone's gender", () => {
  /* The check itself is checked: it has to see the lines it is for, and
     leave alone the ones about a day or a morning. */
  for (const bad of ["aap kya karoge", "main theek ho jaunga", "aap kaise hain", "aap kar sakte hain", "main thak gaya hoon", "samjha sakte ho?", "tum akele ho", "main akela hoon"]) assert.ok(guessesGender(bad, "hinglish"), `missed: ${bad}`);
  for (const bad of ["आप क्या करोगे", "मैं ठीक हो जाऊँगा", "आप कैसे हैं", "आप कर सकते हैं", "मैं थक गया हूँ", "समझा सकते हो?", "तुम अकेले हो"]) assert.ok(guessesGender(bad, "hi"), `missed: ${bad}`);
  for (const good of ["Kal ek nayi subah hogi.", "Din jaisa bhi raha ho.", "Yeh ho sakta hai.", "Koi hai jise bata sako?"]) assert.equal(guessesGender(good, "hinglish"), null, good);
  assert.equal(guessesGender("कल एक नई सुबह होगी, आज का दिन जैसा भी रहा हो।", "hi"), null);
  for (const s of said) assert.equal(guessesGender(s.text, s.lang), null, `${s.where}: ${s.text}`);
});

test("nothing says that anyone is watching, or that a line never closes", () => {
  for (const s of said) if (!TRUE_AS_IT_STANDS.has(s.where)) promisesNothingFalse(s.text, `${s.where}: ${s.text}`);
});

test("a line that is the same in English and Hinglish is one Hinglish borrows", () => {
  /* The words people say in English in the middle of a Hindi sentence.
     Anything else that is the same in both was forgotten. */
  const BORROWED = /^(Hope( path| box)?|Link|Caption|Skip|Plan|Safety plan|Daily plan|Phone|Crisis lines|Settings|Theme|Auto|Light|Dark|High contrast|Calm mode|Music|Sounds|Vibration|Home|Guides|Privacy|Terms|WhatsApp|Email)$/;
  const forgotten = [];
  for (const [name, t] of Object.entries(TABLES)) {
    const en = new Map(lines(t.en));
    for (const [k, text] of lines(t.hinglish)) if (text && en.get(k) === text && !BORROWED.test(text)) forgotten.push(`${name}.${k}: ${text}`);
  }
  assert.deepEqual(forgotten, []);
});

test("a figure is the same figure in every language", () => {
  const figures = (t) => (t.match(/\d[\d,.]*\d|\d/g) ?? []).map((n) => n.replace(/,/g, "")).sort();
  for (const lang of ["hinglish", "hi"]) {
    for (const [k, text] of Object.entries(TABLES.WHY[lang] ?? {})) assert.deepEqual(figures(text), figures(TABLES.WHY.en[k]), `${k}/${lang}`);
  }
});

test("the notes beside the numbers are in the reader's language, and none is left over", () => {
  const shown = new Set(["Emergency"]);
  for (const id of ["in", "intl"]) for (const l of HELPLINES[id].lines) for (const t of [l.name, l.hours, l.who, l.contact]) if (t) shown.add(t);
  for (const l of [...HELPLINES.in.links, ...HELPLINES.intl.links, ...GLOBAL_LINKS]) shown.add(l.note);
  /* Names of organisations and the numbers themselves are not words. */
  const names = /^(Tele-MANAS|Vandrevala Foundation|AASRA|iCALL \(TISS\)|Befrienders Worldwide|Find a Helpline|IASP crisis centres|findahelpline\.com|befrienders\.org|iasp\.info)$/i;
  const missing = [...shown].filter((t) => /[a-z]{3}/i.test(t) && !names.test(t) && !LINE_NOTES[t]);
  assert.deepEqual(missing, [], "no translation");
  assert.deepEqual(Object.keys(LINE_NOTES).filter((t) => !shown.has(t) && t !== "India"), [], "a translation for a note that is gone");
  assert.ok(DEVANAGARI.test(LINE_NOTES.Emergency.hi));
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
