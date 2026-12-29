/**
 * Tests for the daily plan's sums: which day a tick belongs to, when a week
 * starts again, and whether the numbers beside the papers say what the
 * papers found.
 *
 * Run: node --test scripts/test-plan.mjs
 */
process.env.TZ = "Asia/Kolkata";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { EVIDENCE } from "../lib/evidence.ts";
import { readProgress } from "../lib/progress.ts";
import { dateKey, fmt, weekKey } from "../lib/scoring.ts";

test("a day is the day where the person is", () => {
  assert.equal(new Date(2026, 11, 29).getTimezoneOffset(), -330, "this test has to run on India's clock");
  /* One in the morning in Mumbai is still yesterday in London. */
  assert.equal(dateKey(0, new Date(2026, 11, 29, 1, 0)), "2026-12-29");
  assert.equal(dateKey(0, new Date(2026, 11, 29, 23, 59)), "2026-12-29");
  assert.equal(dateKey(-1, new Date(2027, 0, 1, 0, 30)), "2026-12-31");
  assert.equal(dateKey(-60, new Date(2026, 2, 1, 12)), "2025-12-31");
});

test("a week starts on Monday and lasts until Sunday night", () => {
  const monday = "2026-12-28";
  for (const [day, hour] of [[28, 0], [29, 1], [31, 12]]) assert.equal(weekKey(new Date(2026, 11, day, hour)), monday);
  assert.equal(weekKey(new Date(2027, 0, 3, 23, 59)), monday, "Sunday night still belongs to it");
  assert.equal(weekKey(new Date(2027, 0, 4, 0, 0)), "2027-01-04", "and Monday is a new one");
  assert.equal(weekKey(new Date(2026, 11, 27, 23, 0)), "2026-12-21");
});

test("times read as times, and never break before am or pm", () => {
  assert.equal(fmt(7), "7:00\u00a0am");
  assert.equal(fmt(23.5), "11:30\u00a0pm");
  assert.equal(fmt(-1), "11:00\u00a0pm");
  assert.equal(fmt(12), "12:00\u00a0pm");
  assert.equal(fmt(24), "12:00\u00a0am");
});

test("the trend says nothing until there are three days in each week", () => {
  const log = (days) => Object.fromEntries(days.map(([d, v]) => [dateKey(-d), { mood: v, energy: v, sleep: v }]));
  assert.equal(readProgress({}).direction, "insufficient");
  assert.equal(readProgress(log([[0, 4], [1, 4], [2, 4]])).direction, "insufficient");
  assert.equal(readProgress(log([[0, 4], [1, 4], [2, 4], [8, 2], [9, 2], [10, 2]])).direction, "up");
  assert.equal(readProgress(log([[0, 2], [1, 2], [2, 2], [8, 4], [9, 4], [10, 4]])).direction, "down");
  assert.equal(readProgress(log([[0, 3], [1, 3], [2, 3], [8, 3], [9, 3], [10, 3]])).direction, "flat");
});

/* The share of people who did not do a thing that the typical person who
   did ends up better off than: Cohen's U3, the normal curve at d. */
const share = (d) => {
  let sum = 0;
  for (let x = -8; x < d; x += 0.001) sum += Math.exp((-x * x) / 2) * 0.001;
  return sum / Math.sqrt(2 * Math.PI);
};

test("every 'in 10' matches the effect size it was made from", () => {
  const made = EVIDENCE.filter((e) => /^\d in 10$/.test(e.figure));
  assert.ok(made.length >= 5, "the 'in 10' figures have gone, so this test checks nothing");
  for (const e of made) {
    const size = /(?:SMD|d|g) ?[=≈]? ?[−-]?(\d\.\d+)/.exec(e.technical ?? "");
    assert.ok(size, `${e.cite}: "${e.figure}" has no effect size beside it to check it by`);
    const tenths = Math.round(share(Number(size[1])) * 10);
    assert.equal(e.figure, `${tenths} in 10`, `${e.cite}: ${size[1]} is ${tenths} in 10`);
  }
});

test("an effect size is never told as 'this many people did better'", () => {
  const at = (p) => readFileSync(fileURLToPath(new URL(`../${p}`, import.meta.url)), "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s+/g, " ");
  for (const f of ["lib/evidence.ts", "lib/scoring.ts", "lib/reel.ts", "app/guides/activity/page.tsx", "app/guides/stress/page.tsx", "app/guides/habits/page.tsx", "app/guides/sleep/page.tsx", "app/about/page.tsx"]) {
    const wrong = /(\d in 10|\d\d%) (?:of )?(?:young )?(?:people|students|adults)[^.]{0,40}(?:did|do|felt|got) better/i.exec(at(f));
    assert.equal(wrong, null, `${f}: "${wrong?.[0]}"`);
  }
});
