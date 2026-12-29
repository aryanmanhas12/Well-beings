/**
 * Everything, with the text turned up.
 *
 * "Text size" in Settings goes to 1.15 and 1.35, and the people who use it
 * are the ones who cannot read the app without it. No suite had ever turned
 * it up until December 2026. When one did, on a 390px phone, Home was
 * 497px wide and the emergency number in the strip was off the screen.
 *
 * The setting is a zoom on the whole page, so a length made from the screen
 * itself (100vw, 100dvh) comes out that much too big. Two things to hold:
 * nothing is wider than the screen, and on a screen that covers the page
 * every button can be brought into view and pressed.
 */
import { auditor, chromium, BASE, LAUNCH } from "./lib.mjs";

const browser = await chromium.launch(LAUNCH);
const problems = [], tally = { checks: 0 };
const H = 700;
const ago = (h) => new Date(Date.now() - h * 3600e3).toISOString();
const PLAN = { warningSigns: "Not replying", coping: "Cold water", distractions: "Library", helpers: [{ name: "Didi", phone: "+91 98765 43210" }], professionals: [{ name: "Tele-MANAS", phone: "14416" }], saferSurroundings: "Not alone tonight", reason: "My sister", updatedAt: ago(300) };
const full = { introSeen: true, region: "in", arrivals: [{ at: ago(50), mood: 2, hope: 1 }, { at: ago(1), mood: 2, hope: 2, safety: "thoughts" }], hope: [{ id: "a", kind: "people", text: "Didi, who always calls on Sundays and never asks why", at: ago(200) }], goodThings: [{ date: "2026-09-24", items: ["Chai on the terrace after the exams ended"] }], letter: { text: "You got through last winter.", at: ago(300) }, plan: PLAN, care: { name: "Dr Rao", role: "therapist", phone: "+919999999999", agreedAt: ago(300), nudge: true } };
const steady = { introSeen: true, region: "in", arrivals: [{ at: ago(0.2), mood: 4, hope: 4 }], minutes: [{ at: ago(24), topic: "studies", mine: ["s-hour"], notMine: ["s-result", "s-log"], move: { id: "m-askfriend", cue: "now", status: "open" } }] };

async function open(width, scale, lang, safe, height = H) {
  const ctx = await browser.newContext({ viewport: { width, height }, reducedMotion: "reduce", hasTouch: true, isMobile: true, timezoneId: "Asia/Kolkata", serviceWorkers: "block" });
  await ctx.addInitScript(([safe, lang, scale]) => {
    sessionStorage.setItem("arun-intro-session", "e2e");
    localStorage.setItem("arun-install-v1", JSON.stringify({ notNowAt: new Date().toISOString() }));
    if (!localStorage.getItem("wellbeings-safe-v1")) localStorage.setItem("wellbeings-safe-v1", JSON.stringify(safe));
    localStorage.setItem("wellbeings-v1", JSON.stringify({ settings: { lang, scale } }));
  }, [safe, lang, scale]);
  const p = await ctx.newPage();
  p.setDefaultTimeout(5000);
  const name = `x${scale} ${lang}`;
  const look = auditor(() => p, () => width, problems, tally);
  const audit = (label) => look(`${name} ${label}`);
  /* A screen that covers the page: bring every button and link in it into
     view, the way a finger would, and see whether that is what is there. */
  const reach = async (sel, label) => {
    tally.checks++;
    const bad = await p.evaluate((sel) => {
      const root = document.querySelector(sel); if (!root) return ["it did not open"];
      const out = [];
      for (const el of root.querySelectorAll("button, a[href], input, textarea, select, summary")) {
        if (!el.getClientRects().length || el.disabled || getComputedStyle(el).visibility === "hidden" || el.closest("[inert], details:not([open]) > :not(summary)")) continue;
        el.scrollIntoView({ block: "center", inline: "center" });
        const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = Math.min(r.top + r.height / 2, r.top + 20);
        const at = document.elementFromPoint(x, y);
        const it = (el.textContent || el.getAttribute("aria-label") || el.id || el.tagName).trim().slice(0, 26);
        if (r.top < -1 || r.top > document.documentElement.clientHeight - 20 || !(at && (at === el || el.contains(at) || at.closest("label")?.contains(el)))) out.push(`"${it}" at ${Math.round(x)},${Math.round(y)}`);
      }
      return out.slice(0, 5);
    }, sel);
    if (bad.length) problems.push(`${width}px ${name} ${label}: cannot be reached ${bad.join(", ")}`);
  };
  const page = async (path = "") => { await p.goto(BASE + path); await p.waitForTimeout(450); };
  await page();
  return { ctx, p, audit, reach, page };
}
const pause = (p, ms = 200) => p.waitForTimeout(ms);
/* goRoom in lib.mjs finds its way by the English words. Here it is by
   place, which is the same in every language: three tabs, Watch second of
   the doors, the plan first in Me and hope under it. */
const TABS = { here: 0, me: 1, reach: 2 }, BEHIND = { watch: [0, ".door", 1], plan: [1, ".me .tool-row", 0], hope: [1, ".me .tool-row", 1] };
const go = async (p, room) => {
  const [tab, row, nth] = BEHIND[room] ?? [TABS[room]];
  await p.locator(".tabbar button").nth(tab).click();
  if (row) await p.locator(row).nth(nth).click();
  await p.locator(`main.haven-${room}`).waitFor(); await pause(p, 250);
};

/* The rooms and the written pages. */
const rooms = (width, scale, lang) => async () => {
  const { ctx, p, audit, page } = await open(width, scale, lang, full);
  await audit("Home");
  for (const r of ["watch", "me", "hope", "plan", "reach"]) { await go(p, r); await audit(r); }
  if (lang === "en") {
    await go(p, "hope"); await p.getByRole("button", { name: "Hope box", exact: true }).click(); await audit("hope box");
    await go(p, "plan"); await p.getByRole("button", { name: "Edit my plan" }).click(); await audit("plan, being written");
    for (const path of ["about/", "privacy/", "resources/", "guides/", "guides/stress/"]) { await page(path); await audit(`/${path}`); }
  }
  await ctx.close();
};
/* The first question, and what an okay day opens: the minute and the reel. */
const day = (width, scale, lang) => async () => {
  const { ctx, p, audit, reach } = await open(width, scale, lang, steady);
  await audit("Home, tiles");
  await p.locator('main .tension[data-topic="family"]').click(); await p.locator(".stage .sort").waitFor(); await pause(p);
  await audit("minute, sort"); await reach(".stage", "minute, sort");
  for (const z of [".sort-sun", ".sort-sky", ".sort-sun"]) { await p.locator(z).click(); await pause(p, 150); }
  await audit("minute, move"); await reach(".stage", "minute, move");
  await p.locator(".move-opt").first().click(); await pause(p, 150);
  await audit("minute, when"); await reach(".stage", "minute, when");
  await p.locator(".cue-opt").nth(2).click(); await pause(p, 250);
  await audit("minute, done"); await reach(".stage", "minute, done");
  await p.keyboard.press("Escape"); await pause(p);
  await p.locator(".reel-door .btn").click(); await p.locator(".stage .reel").waitFor(); await pause(p);
  for (let i = 0; i < 5; i++) { await audit(`reel card ${i + 1}`); await reach(".stage", `reel card ${i + 1}`); await p.locator(".reel-next").click(); await pause(p, 150); }
  await audit("reel, the end"); await reach(".stage", "reel, the end");
  await ctx.close();
};
/* What a person may open on the worst day, and Settings, where the size is
   turned back down. */
const screens = (width, scale, lang) => async () => {
  const { ctx, p, audit, reach } = await open(width, scale, lang, { introSeen: true, region: "in" });
  await audit("Home, asking"); await reach(".sky", "Home, asking");
  await p.locator("header .btn").last().click(); await p.locator(".dialog[role=dialog]").waitFor(); await pause(p);
  await audit("Help now"); await reach(".dialog[role=dialog]", "Help now");
  await p.keyboard.press("Escape"); await pause(p);
  await p.locator("header .btn-icon").last().click(); await p.locator(".dialog[role=dialog]").waitFor(); await pause(p);
  await audit("Settings"); await reach(".dialog[role=dialog]", "Settings");
  await p.keyboard.press("Escape"); await pause(p);
  /* Really heavy, no hope, thoughts of dying, not safe. */
  await p.locator('.sun-pick[data-v="1"]').click(); await pause(p, 250);
  await p.locator(".sky .choice").nth(4).click(); await pause(p, 250);
  await audit("the direct question");
  await p.locator(".sky .choice").nth(2).click(); await p.locator(".urgent").waitFor(); await pause(p, 250);
  await audit("urgent"); await reach(".urgent", "urgent");
  await p.keyboard.press("Escape"); await pause(p);
  await go(p, "here");
  await p.getByRole("button", { name: { en: /Sit with me/, hinglish: /Mere saath baitho/, hi: /मेरे साथ बैठें/ }[lang] }).first().click(); await p.locator(".listener").waitFor(); await pause(p, 300);
  await audit("Sit with me"); await reach(".listener", "Sit with me");
  await p.fill("#listener-input", "I want to die"); await p.locator(".listener-compose > .btn-sun").click(); await pause(p, 600);
  await audit("Sit with me, the numbers"); await reach(".listener", "Sit with me, the numbers");
  await ctx.close();
};
/* The game, and what stands over its city: the bars, the pals, the street
   sign and the splat, none of them over another. At normal size as well:
   the sign lay over the pals on a 320px phone. */
const game = (width, scale, height) => async () => {
  const { ctx, p, audit, reach } = await open(width, scale, "en", steady, height);
  await go(p, "watch"); await p.getByRole("button", { name: "Play Scoops & Snowballs" }).click(); await p.waitForSelector(".game-menu", { timeout: 8000 }); await pause(p, 400);
  await audit("the game, choosing a team"); await reach(".game", "the game, choosing a team");
  await p.locator(".game-play").click(); await p.locator(".game-place").waitFor(); await pause(p, 500);
  await audit("the game, playing");
  tally.checks++;
  const over = await p.evaluate(() => {
    document.querySelector(".game-combo").dataset.on = "true";
    const box = (q) => { const r = document.querySelector(q)?.getBoundingClientRect(); return r && r.width ? { q, l: r.left, t: r.top, r: r.right, b: r.bottom } : null; };
    const all = [".game-top", ".game-team-row", ".game-place", ".game-combo", ".game-toast", ".game-pad"].map(box).filter(Boolean), out = [];
    all.forEach((a, i) => all.slice(i + 1).forEach((c) => { if (Math.min(a.r, c.r) - Math.max(a.l, c.l) > 1 && Math.min(a.b, c.b) - Math.max(a.t, c.t) > 1) out.push(`${a.q} and ${c.q}`); }));
    return { n: all.length, out };
  });
  if (over.n < 6) problems.push(`${width}px x${scale} the game, playing: only ${over.n} of its 6 parts were there to measure`);
  if (over.out.length) problems.push(`${width}px x${scale} the game, playing: one over the other: ${over.out.join(", ")}`);
  await ctx.close();
};
/* A tablet and a laptop. The rules for a wide screen ask how wide the screen
   is, and it is as wide as ever: what has shrunk is the room. */
const wide = (width, scale, lang) => async () => {
  const { ctx, p, audit } = await open(width, scale, lang, full, 900);
  await audit("Home");
  for (const r of ["watch", "me", "hope", "plan", "reach"]) { await go(p, r); await audit(r); }
  await p.locator("header .btn").last().click(); await p.locator(".dialog[role=dialog]").waitFor(); await pause(p);
  await audit("Help now");
  await ctx.close();
};

const jobs = [];
for (const [w, s] of [[390, 1.35], [360, 1.35], [320, 1.35], [390, 1.15]]) {
  jobs.push(["rooms", rooms(w, s, "en")], ["day", day(w, s, "hinglish")], ["screens", screens(w, s, "en")]);
}
jobs.push(["rooms", rooms(360, 1.35, "hinglish")], ["rooms", rooms(390, 1.35, "hi")], ["screens", screens(360, 1.35, "hinglish")], ["screens", screens(390, 1.35, "hi")], ["game", game(320, 1.35, 568)], ["game", game(390, 1.15)], ["game", game(320, 1, 568)], ["game", game(844, 1.35, 390)],
  ["wide", wide(768, 1.35, "en")], ["wide", wide(768, 1.15, "hi")], ["wide", wide(1024, 1.35, "hinglish")]);
const run = ([what, job]) => job().catch((e) => problems.push(`${what} could not finish: ${e.message.split("\n").slice(0, 3).join(" ")} ${(e.stack.match(/large-text\.e2e\.mjs:\d+/) || [""])[0]}`));
await Promise.all([0, 1, 2].map(async () => { while (jobs.length) await run(jobs.shift()); }));
await browser.close();
console.log(problems.length ? problems.map((t) => `✗ ${t}`).join("\n") : "no problems");
console.log(`${tally.checks} checks with larger text, ${problems.length} problems`);
if (problems.length) process.exitCode = 1;
