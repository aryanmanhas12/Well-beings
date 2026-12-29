/**
 * What shows without scrolling.
 *
 * Until December 2026 Home's first question started below the bottom of
 * the screen on ordinary phones, and nothing noticed: every suite scrolls
 * to what it taps. So this one does not scroll. It opens Home at the sizes
 * people have, and holds what has to be in sight above the tab bar before
 * and after each answer, in all three languages.
 */
import { chromium, BASE, LAUNCH } from "./lib.mjs";

const browser = await chromium.launch(LAUNCH);
let fail = 0;
const ok = (c, m) => { if (!c) fail++; console.log(`  ${c ? "✓" : "✗"} ${m}`); };
const ago = (h) => new Date(Date.now() - h * 3600e3).toISOString();
const PLAN = { warningSigns: "x", coping: "x", distractions: "", helpers: [], professionals: [], saferSurroundings: "", reason: "x", updatedAt: ago(200) };

async function open({ w = 360, h = 640, lang = "en", seed = {}, reduced = true, block = false, scheme = "dark" } = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: scheme, reducedMotion: reduced ? "reduce" : "no-preference", timezoneId: "Asia/Kolkata", serviceWorkers: "block" });
  await ctx.addInitScript(([seed, lang]) => {
    sessionStorage.setItem("arun-intro-session", "e2e");
    localStorage.setItem("arun-install-v1", JSON.stringify({ notNowAt: new Date().toISOString() }));
    if (!localStorage.getItem("wellbeings-safe-v1")) localStorage.setItem("wellbeings-safe-v1", JSON.stringify(seed));
    localStorage.setItem("wellbeings-v1", JSON.stringify({ settings: { lang } }));
  }, [{ introSeen: true, region: "in", ...seed }, lang]);
  const p = await ctx.newPage();
  /* Scripts only: the stylesheets live in the same folder. */
  if (block) await p.route(/\/_next\/static\/chunks\/.*\.js(\?|$)/, (r) => r.abort());
  await p.goto(BASE, { waitUntil: block ? "commit" : "load" });
  if (!block) await p.waitForTimeout(600);
  return { ctx, p };
}
/* The lowest pixel a person can see: the top of the tab bar on a phone. */
const floor = (p) => p.evaluate(() => {
  const r = document.querySelector(".tabbar").getBoundingClientRect();
  return r.top > innerHeight / 2 ? r.top : innerHeight;
});
/* Bottoms and tops of everything a selector matches, unscrolled. */
const span = (p, sel) => p.evaluate((sel) => {
  const b = [...document.querySelectorAll(sel)].map((e) => e.getBoundingClientRect()).filter((r) => r.width);
  return b.length ? { n: b.length, top: Math.min(...b.map((r) => r.top)), bottom: Math.max(...b.map((r) => r.bottom)) } : null;
}, sel);
const seen = async (p, sel, n = 1) => {
  const [s, y, top] = [await span(p, sel), await floor(p), await p.evaluate(() => document.querySelector(".crisis-strip").getBoundingClientRect().bottom)];
  return { yes: !!s && s.n >= n && s.top >= top - 1 && s.bottom <= y + 1 && (await p.evaluate(() => scrollY)) < 1, at: s ? `ends ${Math.round(s.bottom)} of ${Math.round(y)}` : "not on the page" };
};
const pick = async (p, v) => { await p.locator(`.sun-pick[data-v="${v}"]`).click(); await p.waitForTimeout(80); };
const row = async (p, n) => { await p.locator(".sky .choice").nth(n).click(); await p.waitForTimeout(120); };

const SIZES = [
  [360, 640, "Android, Chrome"],
  [390, 664, "iPhone, Safari"],
  [412, 732, "a bigger Android"],
  [390, 844, "installed"],
];

/* The numbers always win over the words before them: "Need to talk now?" is
   there whole, or not there. With larger text 112 once ran off the edge, so
   this holds the three sizes in Settings, a tablet and a laptop too. */
console.log("0. both numbers in the strip, whole, at every width and text size");
await Promise.all(["en", "hinglish", "hi"].map(async (lang) => {
  const { ctx, p } = await open({ lang });
  for (const scale of [1, 1.15, 1.35]) {
    const bad = [];
    let words = 0;
    await p.evaluate((n) => document.documentElement.style.setProperty("--scale", String(n)), scale);
    for (const w of [320, 344, 360, 375, 384, 390, 393, 402, 412, 430, 768, 1280]) {
      await p.setViewportSize({ width: w, height: 700 });
      const r = await p.evaluate(async () => {
        /* Chromium works out vw one frame after the width changes. */
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        const s = document.querySelector(".crisis-strip"), box = s.getBoundingClientRect(), fit = s.querySelector(".crisis-fit").getBoundingClientRect();
        const a = [...s.querySelectorAll("a")].map((x) => x.getBoundingClientRect()), lead = s.querySelector(".crisis-lead").getBoundingClientRect();
        const whole = (b) => b.top >= fit.top - 1 && b.bottom <= fit.bottom + 1 && b.left >= box.left - 1 && b.right <= box.right + 1;
        return { n: a.length, numbers: a.every(whole), low: Math.min(...a.map((x) => x.height)), right: Math.max(...a.map((x) => x.right)), lead: whole(lead) ? "whole" : lead.top >= fit.bottom - 1 || lead.bottom <= fit.top + 1 ? "away" : "cut", covers: lead.top < fit.bottom - 1 && lead.bottom > fit.top + 1 && lead.right > a[0].left + 1 };
      });
      if (r.lead === "whole") words++;
      if (r.n !== 2 || !r.numbers || r.low < 39.5 || r.right > w - 9 || r.lead === "cut" || r.covers) bad.push(`${w}: ${JSON.stringify(r)}`);
    }
    ok(!bad.length && words >= 2, `${lang}, text size ${scale}: both numbers whole and 40px tall, the words before them whole at ${words} of 12 widths and gone at the rest ${bad.slice(0, 3).join("; ")}`);
  }
  await ctx.close();
}));

console.log("1. the first question and all five answers, before any scrolling");
await Promise.all([...SIZES.map((s) => [...s, "en"]), [320, 568, "the smallest", "en"], [360, 640, "Android, Chrome", "hinglish"], [360, 640, "Android, Chrome", "hi"]].map(async ([w, h, what, lang]) => {
  const { ctx, p } = await open({ w, h, lang });
  const q = await seen(p, ".checkin-q"), a = await seen(p, ".sun-word", 5), n = await seen(p, ".sky-foot .sky-link");
  const lines = await p.evaluate(() => Math.max(...[...document.querySelectorAll(".sun-word")].map((e) => { const s = getComputedStyle(e); return Math.round((e.clientHeight - parseFloat(s.paddingTop)) / parseFloat(s.lineHeight)); })));
  const wide = await p.evaluate(() => [...document.querySelectorAll(".sun-word")].every((e) => e.scrollWidth <= e.clientWidth + 1));
  ok(q.yes && a.yes && lines <= 2 && wide, `${w}x${h} (${what}, ${lang}): asked and answerable, answers ${a.at}, on ${lines} lines at most`);
  ok(n.yes, `${w}x${h} (${lang}): "Not right now" too, ${n.at}`);
  await ctx.close();
}));

console.log("2. the next questions open at their top, with every answer in sight");
await Promise.all([[360, 640, "en"], [360, 640, "hinglish"], [360, 640, "hi"], [390, 664, "en"]].map(async ([w, h, lang]) => {
  const { ctx, p } = await open({ w, h, lang });
  await pick(p, 2); await p.waitForTimeout(700);
  ok((await p.locator(".ooh-dock").count()) === 0, "Ooh's bar is not over the answers");
  const q = await seen(p, ".checkin-q"), a = await seen(p, ".sky .choice", 5);
  ok(q.yes && a.yes, `${w}x${h} (${lang}): the days ahead, five answers, ${a.at}`);
  await row(p, 1);
  const q2 = await seen(p, ".checkin-q"), a2 = await seen(p, ".sky .choice", 3);
  ok(q2.yes && a2.yes, `${w}x${h} (${lang}): the direct question, three answers, ${a2.at}`);
  await ctx.close();
}));
{
  const { ctx, p } = await open({ w: 320, h: 568 });
  await p.evaluate(() => scrollTo(0, 220)); await p.waitForTimeout(80);
  await pick(p, 2);
  const q = await seen(p, ".checkin-q");
  ok(q.yes, `320x568, answered half way down the page: back at the top for the next question (${q.at})`);
  await p.locator(".sky-back").click(); await p.waitForTimeout(80);
  ok((await p.locator('.sun-pick[data-v="2"]').getAttribute("aria-pressed")) === "true", "Back goes back, and shows which one was picked");
  await ctx.close();
}

console.log("3. after the check-in, the tension question and the first tiles");
await Promise.all([...SIZES.map((s) => [...s, "en"]), [360, 640, "Android, Chrome", "hinglish"], [360, 640, "Android, Chrome", "hi"]].map(async ([w, h, what, lang]) => {
  const { ctx, p } = await open({ w, h, lang });
  await pick(p, 4); await row(p, 3); await p.waitForTimeout(250);
  const q = await seen(p, "#tension-title"), a = await seen(p, ".tension:nth-child(-n+2) span:last-child", 2);
  ok(q.yes && a.yes, `${w}x${h} (${what}, ${lang}): the first two tiles are readable, ${a.at}`);
  ok((await p.evaluate(() => document.activeElement?.className)) === "sky-title", "and the focus is on the reply");
  await p.waitForTimeout(600);
  ok((await p.locator(".ooh-dock").count()) === 0, "Ooh's bar is not over the tiles on arrival");
  await ctx.close();
}));
{
  const { ctx, p } = await open({ w: 360, h: 640, seed: { arrivals: [{ at: ago(0.2), mood: 4, hope: 4 }] } });
  ok((await p.locator(".ooh-dock").count()) === 0, "back later the same: no bar over the tiles");
  await p.evaluate(() => scrollTo(0, 130)); await p.locator(".ooh-dock").waitFor({ timeout: 4000 }).catch(() => {});
  ok((await p.locator(".ooh-dock").count()) === 1, "reading on brings Ooh's bar");
  await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(700);
  ok((await p.locator(".ooh-dock").count()) === 0, "and going back up puts it away");
  await p.locator("button", { hasText: "Check in again" }).click(); await p.waitForTimeout(150);
  ok((await p.evaluate(() => document.activeElement?.id)) === "ask-q" && (await seen(p, ".checkin-q")).yes, "\"Check in again\" goes to the question, and the focus with it");
  await ctx.close();
}

{
  /* With the greeting put away the bar stands at the top of a page too,
     except while a question fills the screen. */
  const { ctx, p } = await open({ w: 360, h: 640 });
  await p.locator(".ooh-strip .ooh-x").evaluate((b) => b.click()); await p.waitForTimeout(700);
  await pick(p, 2); await p.waitForTimeout(700);
  ok((await p.locator(".ooh-dock").count()) === 0 && (await seen(p, ".sky .choice", 5)).yes, "greeting put away: still no bar over the second question");
  await ctx.close();
}

console.log("4. after thoughts of suicide, the plan is on the first screen");
await Promise.all([...SIZES, [320, 568, "the smallest"]].map(async ([w, h, what]) => {
  const asked = await open({ w, h, seed: { plan: PLAN, arrivals: [{ at: ago(20), mood: 2, hope: 2, safety: "thoughts" }], lastVisit: ago(19) } });
  const b = await seen(asked.p, ".sky-foot .btn-sun");
  ok(b.yes && (await asked.p.locator(".sky-foot .btn-sun").innerText()) === "Open my safety plan", `${w}x${h} (${what}), the day after: the plan's button is beside the question, ${b.at}`);
  await asked.p.locator(".sky-foot .btn-sun").click(); await asked.p.waitForTimeout(250);
  ok((await asked.p.evaluate(() => document.querySelector("main.haven").className)).includes("haven-plan"), "and opens the plan");
  await asked.ctx.close();
  if (w === 320) return;
  const told = await open({ w, h, seed: { plan: PLAN } });
  await pick(told.p, 1); await row(told.p, 0); await row(told.p, 1); await told.p.waitForTimeout(250);
  const t = await seen(told.p, "#stay-safe"), c = await seen(told.p, "[aria-labelledby='stay-safe'] .btn-sun");
  ok(t.yes && c.yes, `${w}x${h}, just now: the safety panel and the plan's button, ${c.at}`);
  await told.ctx.close();
}));

console.log("5. the header, down to 320px");
await Promise.all([[320, "en"], [360, "en"], [360, "hinglish"], [360, "hi"], [390, "en"]].map(async ([w, lang]) => {
  const { ctx, p } = await open({ w, lang });
  const r = await p.evaluate(() => {
    const help = document.querySelector(".nav-help-label"), kids = [...document.querySelectorAll(".nav > *, .nav button, .nav a")].map((e) => e.getBoundingClientRect()).filter((b) => b.width);
    return { lines: Math.round(help.getBoundingClientRect().height / parseFloat(getComputedStyle(help).lineHeight) || 1), right: Math.max(...kids.map((b) => b.right)), h: document.querySelector(".nav").getBoundingClientRect().height };
  });
  ok(r.lines <= 1 && r.right <= w && r.h <= 70, `${w}px (${lang}): "Help now" on one line, everything inside the screen (${Math.round(r.right)} of ${w})`);
  await ctx.close();
}));

console.log("6. someone who has just answered is not shown the question again while the app starts");
{
  const vis = (p) => p.evaluate(() => getComputedStyle(document.querySelector(".sky-content")).visibility);
  const back = await open({ seed: { arrivals: [{ at: ago(0.5), mood: 2, hope: 2, safety: "thoughts" }] }, block: true });
  await back.p.waitForFunction(() => document.querySelector(".sky") && getComputedStyle(document.querySelector(".sky")).borderRadius !== "0px");
  const early = await vis(back.p), strip = await back.p.locator(".crisis-strip").isVisible();
  ok(early === "hidden" && strip, "held back, with the crisis strip there from the start");
  const first = await open({ block: true });
  await first.p.waitForFunction(() => document.querySelector(".sky") && getComputedStyle(document.querySelector(".sky")).borderRadius !== "0px");
  ok((await vis(first.p)) === "visible", "on a first visit the question is in the page itself, before any script");
  await back.p.waitForTimeout(4300);
  ok((await vis(back.p)) === "visible", "and if the app never starts, the page stops waiting after four seconds");
  await back.ctx.close(); await first.ctx.close();
}

await browser.close();
console.log(fail ? `fold: ${fail} failed` : "fold: all passed");
process.exit(fail ? 1 : 0);
