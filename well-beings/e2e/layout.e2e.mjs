import { auditor as look, chromium, BASE, LAUNCH, goRoom } from "./lib.mjs";
const browser = await chromium.launch({ executablePath: LAUNCH.executablePath, args: ["--no-sandbox"] });

/* The sunrise now plays once per session. Tests start past it, unless a
   context is made with { __intro: true } to test the sunrise itself. */
{
  const __real = browser.newContext.bind(browser);
  browser.newContext = async (o = {}) => {
    const { __intro, ...rest } = o;
    const c = await __real(rest);
    if (!__intro) await c.addInitScript(() => { try { sessionStorage.setItem("arun-intro-session", "e2e"); } catch {} });
    return c;
  };
}
const seed = { introSeen: true, region: "in", arrivals: [{ at: new Date(Date.now() - 3600e3).toISOString(), mood: 2, hope: 2, safety: "thoughts" }, { at: new Date(Date.now() - 86400e3 * 2).toISOString(), mood: 2, hope: 1 }], hope: [{ id: "a", kind: "people", text: "Didi, who always calls on Sundays and never asks why", at: "2026-09-20" }], goodThings: [{ date: "2026-09-24", items: ["Chai on the terrace after the exams ended"] }], letter: { text: "You got through last winter.", at: "2026-09-01T00:00:00Z" }, plan: { warningSigns: "Not replying", coping: "Cold water", distractions: "Library", helpers: [{ name: "Didi", phone: "+91 98765 43210" }], professionals: [{ name: "Tele-MANAS", phone: "14416" }], saferSurroundings: "Not alone tonight", reason: "My sister", updatedAt: "2026-09-20T00:00:00Z" }, care: { name: "Dr Rao", role: "therapist", phone: "+919999999999", agreedAt: "2026-09-01T00:00:00Z", nudge: true } };
/* An okay day, for the pages a heavy one does not show: the tension tiles,
   the minute and the reel. */
const steady = { introSeen: true, region: "in", arrivals: [{ at: new Date(Date.now() - 600e3).toISOString(), mood: 4, hope: 4 }], minutes: [{ at: new Date(Date.now() - 86400e3).toISOString(), topic: "studies", mine: ["s-hour"], notMine: ["s-result", "s-log"], move: { id: "m-askfriend", cue: "now", status: "open" } }] };
/* Somebody who has done the wellbeing check, for the daily plan it builds. */
const checked = { profile: { depth: "quick", move: 3, meals: 2, social: 3, recovery: 2, name: "Asha", age: "19-25", region: "in", situation: "Working", sleepHours: 8.5, sleepReg: 2, sleepQual: 3, sleepLatency: 2, sleepScreens: 3, wake: 7, workload: 2, phq: [3, 2], phqExpanded: false, gad: [3, 2], gadExpanded: false, bo: [3, 2, 3], audit: [], goal: "", phqScore: 5, gadScore: 5, boScore: 8, need: 8, sleepScore: 5, moodFlag: false, moodWatch: true, anxFlag: false, anxWatch: true, sleepBad: true, sleepWatch: true, boHigh: true, boWatch: true, overloaded: true, auditScore: 0, auditWatch: false, auditFlag: false }, checkins: {}, habitsDone: {}, weeklyDone: {}, journal: [{ at: new Date(Date.now() - 86400e3).toISOString(), promptId: "x", kind: "gratitude", text: "Chai with Didi", words: 3 }], crisis: false };
const problems = [], tally = { checks: 0 };
const auditor = (page, width) => look(page, width, problems, tally);
const WIDTHS = [320, 360, 390, 414, 768, 1024, 1440];
async function rooms(width) {
  const ctx = await browser.newContext({ viewport: { width, height: 800 }, reducedMotion: "reduce", hasTouch: width < 768, isMobile: width < 768 });
  let p = await ctx.newPage();
  await p.addInitScript((s) => localStorage.setItem("wellbeings-safe-v1", JSON.stringify(s)), seed);
  const audit = auditor(() => p, () => width);
  await p.goto(BASE); await p.waitForTimeout(500);
  await audit("here");
  for (const t of ["watch", "me", "hope", "plan", "reach"]) { await goRoom(p, t); await p.waitForTimeout(350); await audit(t); }
  await goRoom(p, "hope"); await p.getByRole("button", { name: "Hope box" }).click(); await audit("hope box");
  await goRoom(p, "plan"); await p.getByRole("button", { name: "Edit my plan" }).click(); await audit("plan edit");
  for (const path of ["about/", "privacy/", "terms/", "resources/", "guides/", "guides/stress/"]) { await p.goto(BASE + path); await p.waitForTimeout(250); await audit("/" + path); }
  await ctx.close();

  /* The same widths on an okay day, in both languages: Home with the
     follow-up, the tiles and the reel's door; every step of a minute;
     every card of the reel. Hinglish runs longer than English, so it is
     the one that finds a tile or a button too narrow. */
  for (const lang of ["en", "hinglish"]) {
    const c2 = await browser.newContext({ viewport: { width, height: 800 }, reducedMotion: "reduce", hasTouch: width < 768, isMobile: width < 768, timezoneId: "Asia/Kolkata" });
    const q = await c2.newPage();
    await q.addInitScript(([st, l]) => { localStorage.setItem("wellbeings-safe-v1", JSON.stringify(st)); localStorage.setItem("wellbeings-v1", JSON.stringify({ settings: { lang: l } })); }, [steady, lang]);
    const was = p; p = q;
    await q.goto(BASE); await q.waitForTimeout(500);
    await audit(`${lang} home, tiles`);
    await q.locator('main .tension[data-topic="family"]').click(); await q.locator(".stage .sort").waitFor(); await q.waitForTimeout(150);
    await audit(`${lang} minute, sort`);
    for (const z of [".sort-sun", ".sort-sky", ".sort-sun"]) { await q.locator(z).click(); await q.waitForTimeout(140); }
    await audit(`${lang} minute, move`);
    await q.locator(".move-opt").first().click(); await q.waitForTimeout(140);
    await audit(`${lang} minute, when`);
    await q.locator(".cue-opt").nth(2).click(); await q.waitForTimeout(250);
    await audit(`${lang} minute, done`);
    await q.locator(".stage-link").first().click(); await q.waitForTimeout(200);
    await audit(`${lang} minute, pick`);
    await q.keyboard.press("Escape"); await q.waitForTimeout(200);
    await q.locator(".reel-door .btn").click(); await q.locator(".stage .reel").waitFor(); await q.waitForTimeout(150);
    for (let i = 0; i < 5; i++) {
      await audit(`${lang} reel card ${i + 1}`);
      if (i === 2) { await q.locator(".ask-opt").first().click(); await q.waitForTimeout(120); await audit(`${lang} reel card 3, answered`); }
      await q.locator(".reel-next").click(); await q.waitForTimeout(150);
    }
    await audit(`${lang} reel end`);
    p = was;
    await c2.close();
  }
}

/* What is behind the rooms: the wellbeing check, its results, each part of
   the daily plan it builds, Help, Settings and the urgent screen. Nothing
   looked at these until December 2026, and 72 pieces of their small print
   were 10 to 11.5px. One page of each, looked at at every width, because
   the check takes a while to fill in. */
const behind = async (storage) => {
  const ctx = await browser.newContext({ viewport: { width: 320, height: 800 }, reducedMotion: "reduce", hasTouch: true, isMobile: true, timezoneId: "Asia/Kolkata" });
  const p = await ctx.newPage();
  await p.addInitScript((st) => { for (const [k, v] of Object.entries(st)) if (!localStorage.getItem(k)) localStorage.setItem(k, JSON.stringify(v)); }, storage);
  let width = 320;
  const audit = auditor(() => p, () => width);
  const every = async (label) => {
    await p.evaluate(() => document.querySelectorAll("main details, .dialog details").forEach((d) => (d.open = true)));
    for (width of WIDTHS) { await p.setViewportSize({ width, height: 800 }); await p.waitForTimeout(80); await audit(label); }
    width = 320;
    await p.setViewportSize({ width, height: 800 });
  };
  await p.goto(BASE); await p.waitForTimeout(500);
  return { ctx, p, every };
};
async function check() {
  const { ctx, p, every } = await behind({ "wellbeings-safe-v1": steady });
  await goRoom(p, "me");
  await p.locator(".me .tool-row", { hasText: "A wellbeing check" }).click();
  await p.locator("main .btn").first().waitFor(); await p.waitForTimeout(500);
  await every("the check, before a question");
  let asked = 0;
  for (let i = 0; i < 70; i++) {
    await p.waitForTimeout(400);
    if (await p.locator(".app-measure-results").isVisible().catch(() => false)) break;
    const opt = p.locator("main .btn.btn-secondary"), n = await opt.count(), input = p.locator("main input.input");
    if (n && ++asked === 6) await every("the check, half way");
    if (n) await opt.nth(Math.min(n - 1, 3)).click();
    else if (await input.isVisible().catch(() => false)) { await input.fill("Asha"); await p.locator("main .btn.btn-primary").last().click(); }
  }
  if (await p.locator(".app-measure-results").isVisible().catch(() => false)) await every("its results");
  else problems.push("the check never reached its results");
  await ctx.close();
}
async function plan() {
  const { ctx, p, every } = await behind({ "wellbeings-safe-v1": steady, "wellbeings-v1": { ...checked, settings: { lang: "en", showCitations: true } } });
  await goRoom(p, "me");
  await p.locator(".me .tool-row", { hasText: "My daily plan" }).click();
  await p.locator('[role="tab"]').first().waitFor();
  const tour = p.getByRole("dialog", { name: "Guided tour" });
  await tour.waitFor({ timeout: 4000 }).catch(() => problems.push("the daily plan opened without its tour"));
  await every("daily plan, the tour");
  await p.keyboard.press("Escape"); await tour.waitFor({ state: "detached", timeout: 4000 });
  for (const name of await p.locator('[role="tab"]').allTextContents()) {
    await p.getByRole("tab", { name, exact: true }).click(); await p.waitForTimeout(200);
    await every(`daily plan, ${name}`);
  }
  await ctx.close();
}
async function screens() {
  for (const lang of ["en", "hinglish", "hi"]) {
    const { ctx, p, every } = await behind({ "wellbeings-safe-v1": steady, "wellbeings-v1": { settings: { lang } } });
    await p.locator("header .btn").last().click(); await p.locator(".dialog[role=dialog]").waitFor(); await p.waitForTimeout(150);
    await every(`${lang} Help now`);
    await p.keyboard.press("Escape"); await p.waitForTimeout(150);
    await p.locator("header .btn-icon").last().click(); await p.locator(".dialog[role=dialog]").waitFor(); await p.waitForTimeout(150);
    await every(`${lang} Settings`);
    await ctx.close();
  }
}

/* Side by side, three at a time: one after another this suite alone took
   two minutes. */
const jobs = [check, plan, screens, ...WIDTHS.map((w) => () => rooms(w))];
const run = (job) => job().catch((e) => problems.push(`could not finish: ${e.message.split("\n").slice(0, 3).join(" ")} ${(e.stack.match(/layout\.e2e\.mjs:\d+/) || [""])[0]}`));
await Promise.all([0, 1, 2].map(async () => { while (jobs.length) await run(jobs.shift()); }));
await browser.close();
console.log(problems.length ? problems.map((t) => `✗ ${t}`).join("\n") : "no problems");
console.log(`${tally.checks} layout checks, ${problems.length} problems`);
if (problems.length) process.exitCode = 1;
