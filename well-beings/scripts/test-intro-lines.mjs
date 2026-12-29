/**
 * Tests for the opening sunrise's lines (lib/introLines.ts), in English and
 * in Hinglish.
 *
 * Run: node --test scripts/test-intro-lines.mjs   (part of npm run verify)
 *
 * One of these is the first thing someone reads each time they open Arun,
 * possibly on a very hard day. These are the rules every line keeps.
 */
import assert from "node:assert/strict";
import { test } from "node:test";
import { INTRO_LINES, INTRO_LINES_HINGLISH } from "../lib/introLines.ts";
import { guessesGender, plainAndWhole, promisesNothingFalse } from "./word-rules.mjs";

const BOTH = [["en", INTRO_LINES], ["hinglish", INTRO_LINES_HINGLISH]];

test("there are enough lines for a new one every visit for weeks", () => {
  assert.ok(INTRO_LINES.length >= 30, `only ${INTRO_LINES.length}`);
  /* The same place in the round is the same thought in either language, so
     somebody who changes the language half way is not shown one twice. */
  assert.equal(INTRO_LINES_HINGLISH.length, INTRO_LINES.length);
});

test("every line is different", () => {
  for (const [lang, lines] of BOTH) assert.equal(new Set(lines.map((l) => l.toLowerCase())).size, lines.length, lang);
});

test("short enough to read while the words rise", () => {
  for (const [, lines] of BOTH) for (const l of lines) assert.ok(l.length <= 60, `too long (${l.length}): ${l}`);
});

test("finished sentences, no shouting, no em or en dashes", () => {
  for (const [lang, lines] of BOTH) {
    for (const l of lines) {
      assert.match(l, /[.]$/, `should end with a full stop: ${l}`);
      assert.ok(!/!/.test(l), `exclamation: ${l}`);
      plainAndWhole(l, lang, l);
    }
  }
});

test("the Hinglish ones never guess whether a man or a woman is reading", () => {
  for (const l of INTRO_LINES_HINGLISH) assert.equal(guessesGender(l, "hinglish"), null, l);
});

test("never implies someone is there, watching or coming", () => {
  const bad = /\b(we|we're|us|our|i'm here|i am here|someone is|watching|waiting for you|coming|with you)\b/i;
  for (const l of INTRO_LINES) assert.ok(!bad.test(l), `implies a person behind the app: ${l}`);
  const badHinglish = /\b(hum|humein|humara|main yah[ai]n|koi hai|dekh rah[ai]|intezaar|aa rah[ai]|aapke saath)\b/i;
  for (const l of INTRO_LINES_HINGLISH) assert.ok(!badHinglish.test(l), `implies a person behind the app: ${l}`);
  for (const [, lines] of BOTH) for (const l of lines) promisesNothingFalse(l, l);
});

test("no promises about how things will turn out", () => {
  const bad = /\b(will be (ok|okay|fine|alright)|everything will|it gets better|guarantee|always|never again)\b/i;
  for (const l of INTRO_LINES) assert.ok(!bad.test(l), `a forecast, not encouragement: ${l}`);
  const badHinglish = /\b(sab (theek|thik|achha) ho (jaega|jayega|jaayega)|(theek|thik) ho (jaega|jayega|jaayega)|zaroor hoga|hamesha|kabhi nahi hoga|guarantee)\b/i;
  for (const l of INTRO_LINES_HINGLISH) assert.ok(!badHinglish.test(l), `a forecast, not encouragement: ${l}`);
});

test("none of the words the house style bans", () => {
  const bad = /\b(seamless|elevate|unlock|empower|delve|robust|leverage|journey)\b|it's not just/i;
  for (const l of INTRO_LINES) assert.ok(!bad.test(l), `banned wording: ${l}`);
});

test("nothing about methods, harm or death", () => {
  const bad = /\b(die|dying|death|kill|suicid|hurt yourself|end it|pills|overdose|jump)\w*/i;
  for (const l of INTRO_LINES) assert.ok(!bad.test(l), `unsafe word: ${l}`);
  const badHinglish = /\b(mar|marna|maut|jaan|khudkushi|suicide|zeher|chot|khatam)\b/i;
  for (const l of INTRO_LINES_HINGLISH) assert.ok(!badHinglish.test(l), `unsafe word: ${l}`);
});
