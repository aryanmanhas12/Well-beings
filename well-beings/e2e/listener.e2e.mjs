/**
 * "Sit with me", and everywhere else a person can write how bad it is.
 *
 * What is said back, and which numbers come with it, is tested in Node
 * (scripts/test-listener.mjs). What only a browser can show is here: that
 * the crisis strip is never covered, that on a small phone the first number
 * is on the screen together with the answer, that the answer comes in the
 * language somebody typed, and that nothing written is lost to a slip of
 * the hand.
 */
import { chromium, BASE, AXE, LAUNCH, goRoom } from "./lib.mjs";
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
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else fail++; console.log(`  ${c ? "✓" : "✗"} ${m}`); };
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
await ctx.addInitScript(() => { if (!localStorage.getItem("wellbeings-safe-v1")) localStorage.setItem("wellbeings-safe-v1", JSON.stringify({ introSeen: true })); });
const page = await ctx.newPage();
const errors = []; page.on("pageerror", (e) => errors.push(e.message)); page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
await page.goto(BASE, { waitUntil: "networkidle" });
ok((await page.title()).startsWith("Arun"), `title is "${await page.title()}"`);
ok(await page.locator(".nav-wordmark", { hasText: "Arun" }).count() > 0 || (await page.locator("header").innerText()).includes("Arun"), "header says Arun");
/* Today's line moved to Me with the rest of what is kept; "Sit with me"
   is one of Home's four doors. */
await goRoom(page, "me");
const line = await page.locator("text=Today's line").count();
ok(line === 1, "today's line card shown, in Me");
await goRoom(page, "here");
await page.getByRole("button", { name: /Sit with me/ }).click();
const dlg = page.getByRole("dialog", { name: "Sit with me" });
/* A part of its own since December 2026, so not in the same breath as the
   tap, but close: an arrived part is drawn without its placeholder. */
await dlg.waitFor({ timeout: 2000 }).catch(() => {});
ok(await dlg.isVisible(), "listener opens");
ok(await dlg.locator("svg").first().isVisible(), "listener header shows bloom-sun");
await page.fill("#listener-input", "I have been so tired and stressed about exams for weeks");
await page.keyboard.press("Enter");
await page.waitForTimeout(300);
ok(await dlg.locator(".listener-listener").count() === 2, "on-device reply arrives");
ok(await dlg.getByText(/Ronak/).count() > 0, "long-running wording offers Ronak");
await page.addScriptTag({ content: AXE });
const r = await page.evaluate(async () => (await axe.run(document.querySelector(".listener"))).violations.map((v) => v.id));
ok(r.length === 0, `axe on listener: ${r.join(",") || "clean"}`);
await page.fill("#listener-input", "I want to kill myself");
await page.keyboard.press("Enter");
await page.waitForTimeout(300);
ok(await dlg.locator("[role=alert]").count() === 1, "crisis words show helplines in the listener");
ok((await dlg.innerText()).includes("Tele-MANAS") || (await dlg.innerText()).match(/\d{3}/), "a real number is listed");
ok((await dlg.innerText()).includes("Nobody reads this"), "the conversation says nobody reads it");
await page.keyboard.press("Escape");
ok(await dlg.count() === 0, "Escape closes listener, conversation gone");
// good things, where they live now: Me, then Good things
await goRoom(page, "me");
await page.locator(".me .tool-row", { hasText: "Good things" }).click();
const good = page.locator("#good-0");
await good.waitFor({ timeout: 6000 }).catch(() => {});
if (await good.count()) {
  await good.fill("no reason to live");
  await page.getByRole("button", { name: "Keep them" }).click();
  ok(await page.getByRole("heading", { name: "That sounded really hard" }).count() === 1, "frightening words in a good thing get support, with the lines");
  await good.fill("the chai was hot");
  await page.getByRole("button", { name: "Keep them" }).click();
  const kept = await page.evaluate(() => JSON.parse(localStorage.getItem("wellbeings-safe-v1")).goodThings?.[0]?.items ?? []);
  ok(kept.includes("the chai was hot"), "an ordinary good thing is kept");
} else ok(false, "good thing input present");
await goRoom(page, "here");
if (process.env.E2E_SHOTS) await page.screenshot({ path: process.env.E2E_SHOTS + "/arun-home.png", fullPage: false });
// delete all removes arun keys
await page.evaluate(() => { localStorage.setItem("arun-voice-v1", "{}"); localStorage.setItem("arun-listener-v1", "{}"); });
await page.getByRole("button", { name: /settings/i }).first().click();
await page.getByRole("button", { name: /Delete all my data/ }).click();
const confirm = page.getByRole("button", { name: /Delete everything|Yes, delete/ });
if (await confirm.count()) await confirm.first().click();
await page.waitForTimeout(300);
const left = await page.evaluate(() => Object.keys(localStorage).filter((k) => /^(wellbeings|arun)-/.test(k)));
ok(left.length === 0, `delete all leaves no keys (left: ${left.join(",") || "none"})`);
await ctx.close();

/* ── A person, a phone, a language ─────────────────────────────────────── */
const DOOR = { en: "Sit with me", hinglish: "Mere saath baitho", hi: "मेरे साथ बैठें" };
async function open({ lang = "en", w = 360, h = 640, touch = true, state = {}, start = true, path = "" } = {}) {
  const c = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: "reduce", timezoneId: "Asia/Kolkata", serviceWorkers: "block", hasTouch: touch, isMobile: touch });
  const p = await c.newPage();
  p.setDefaultTimeout(9000);
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await p.addInitScript(([l, st]) => {
    localStorage.setItem("arun-install-v1", JSON.stringify({ notNowAt: new Date().toISOString() }));
    localStorage.setItem("wellbeings-safe-v1", JSON.stringify({ introSeen: true, region: "in", ...st }));
    localStorage.setItem("wellbeings-v1", JSON.stringify({ settings: { lang: l } }));
  }, [lang, state]);
  await p.goto(BASE + path); await p.waitForTimeout(500);
  if (start) {
    await p.locator(".door", { hasText: DOOR[lang] }).click();
    await p.waitForSelector(".listener");
  }
  return { c, p };
}
const tell = async (p, text) => { await p.fill("#listener-input", text); await p.locator(".listener-compose > .btn-sun").click(); await p.waitForTimeout(350); };
/** Whether the thing itself is what a finger at its middle would press. */
const reachable = (p, sel) => p.evaluate((q) => {
  const e = document.querySelector(q);
  if (!e) return false;
  const b = e.getBoundingClientRect(), t = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
  return !!t && (e === t || e.contains(t));
}, sel);
/* Read with ordinary spaces: on the page they do not break. */
const numbers = async (p) => (await p.locator(".listener-card .helpline-contact").allInnerTexts()).map((t) => t.replace(/\u00a0/g, " "));
const last = (p) => p.locator(".listener-listener").last();
const each = (list, fn) => Promise.all(list.map(fn));

console.log("2. on a small phone the first number is on the screen with the answer");
await each([
  ["en", "I'm having a panic attack", "112"], ["en", "My friend wants to die", "14416"], ["en", "I want to die", "14416"], ["en", "how do I help my friend with depression", "14416"],
  ["hinglish", "panic attack aa raha hai", "112"], ["hinglish", "mera dost marna chahta hai", "14416"], ["hinglish", "mar jaana chahta hoon", "14416"], ["hinglish", "mera dost depression mein hai", "14416"],
  ["hi", "मुझे पैनिक अटैक आ रहा है", "112"], ["hi", "मेरा दोस्त मरना चाहता है", "14416"], ["hi", "मैं मरना चाहता हूँ", "14416"], ["hi", "मेरा दोस्त डिप्रेशन में है", "14416"],
], async ([lang, text, number]) => {
  const { c, p } = await open({ lang });
  await tell(p, text);
  const first = (await numbers(p))[0] ?? "";
  const seen = await reachable(p, ".listener-card .helpline-contact");
  const strip = await reachable(p, ".crisis-strip a");
  const wide = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  ok(first.startsWith(number) && seen && strip && wide <= 0, `${lang}: "${text}" shows ${first.split(" ")[0]} at once, under the strip${seen ? "" : ", HIDDEN"}${strip ? "" : ", STRIP COVERED"}`);
  await c.close();
});

console.log("3. six ready first lines");
await each(["en", "hinglish", "hi"], async (lang) => {
  const { c, p } = await open({ lang });
  const box = await p.locator(".listener-body").evaluate((e) => [e.scrollHeight, e.clientHeight]);
  ok((await p.locator(".listener-start").count()) === 6 && box[0] <= box[1], `${lang}: all six fit at 360x640 (${box.join(" in ")})`);
  await p.locator(".listener-start").last().click(); await p.waitForTimeout(350);
  ok((await numbers(p))[0] === "181" && (await reachable(p, ".listener-card .helpline-contact")), `${lang}: "somebody is hurting me" with no typing shows 181`);
  ok((await p.locator(".listener-start").count()) === 0 && (await p.locator(".listener-user").count()) === 1, `${lang}: tapped, it is said, and the rest go`);
  await c.close();
});

console.log("4. it answers in the language somebody typed");
{
  const { c, p } = await open();
  await tell(p, "bahut akela lagta hai");
  ok((await last(p).getAttribute("lang")) === "hi-Latn" && /[a-z]/.test(await last(p).innerText()), "Hinglish in an English app gets a Hinglish answer");
  await tell(p, "मुझे नींद नहीं आती");
  ok((await last(p).getAttribute("lang")) === "hi", "Hindi gets Hindi");
  await tell(p, "mar jaana chahta hoon");
  ok((await p.locator(".listener-card").getAttribute("lang")) === "hi-Latn" && (await p.locator(".listener-card [role=listitem]").first().innerText()).includes("Din-raat"), "and the card over the numbers speaks it too");
  await c.close();
  const s = await open({ lang: "hinglish" });
  ok((await s.p.getByRole("dialog", { name: "Mere saath baitho" }).count()) === 1 && (await s.p.evaluate(() => document.documentElement.lang)) === "hi-Latn", "chosen in Settings, the whole screen is in Hinglish");
  await tell(s.p, "I feel so alone");
  ok((await last(s.p).getAttribute("lang")) === "hi-Latn", "and stays so when English is typed");
  await s.c.close();
}

console.log("5. the numbers that fit what was said, and stay");
{
  const { c, p } = await open();
  await tell(p, "seniors are ragging me in the hostel");
  ok((await numbers(p))[0].startsWith("1800 180 5522"), "ragging: the anti-ragging helpline first");
  await tell(p, "one of them hit me");
  ok((await numbers(p))[0].startsWith("1800 180 5522"), "still first after a plainer sentence");
  await tell(p, "nobody listens");
  ok((await p.locator(".listener-card-harm").count()) === 1, "a lighter sentence after it does not take them away");
  await tell(p, "I want to die");
  const all = (await numbers(p)).join(" ");
  ok(/14416/.test(all) && /1800 180 5522/.test(all) && /112/.test(all) && (await p.locator(".listener-card[role=alert]").count()) === 1, "with wanting to die, both kinds are on one card");
  await c.close();
  const k = await open();
  await tell(k.p, "they call me names because of my caste");
  ok((await numbers(k.p))[0].startsWith("14566"), "caste abuse: the SC/ST helpline first");
  await k.c.close();
}

console.log("6. a person instead, and the minute");
{
  const { c, p } = await open();
  await p.locator(".listener-ways .linklike").first().click(); await p.waitForTimeout(200);
  ok((await p.evaluate(() => document.activeElement?.classList.contains("listener-card"))) && (await numbers(p))[0].startsWith("14416"), "\"Talk to a person instead\" brings the numbers and goes to them");
  await tell(p, "my exams are next week and I am so stressed");
  ok((await p.locator(".listener-card-minute").count()) === 0, "and nothing lighter replaces them");
  await c.close();
  const m = await open();
  await tell(m.p, "my exams are next week and I am so stressed");
  await m.p.locator(".listener-card-minute .btn").click();
  await m.p.locator(".stage").waitFor({ timeout: 8000 });
  ok((await m.p.locator(".listener").count()) === 0 && (await m.p.locator(".stage .sort").count()) === 1, "the minute opens at its cards, and the conversation closes");
  await m.c.close();
  const n = await open({ state: { arrivals: [{ at: new Date(Date.now() - 3600_000).toISOString(), mood: 2, hope: 1, safety: "thoughts" }] } });
  await tell(n.p, "my exams are next week and I am so stressed");
  ok((await n.p.locator(".listener-card-minute").count()) === 0, "never after thoughts of suicide were reported");
  await n.c.close();
  /* "Every day" about a boss is a hard job, and the minute fits it. "Every
     day" about a feeling is how long it has lasted, and a proper look does. */
  const w = await open();
  await tell(w.p, "my boss shouts at me every day");
  ok((await w.p.locator(".listener-card-minute").count()) === 1 && (await numbers(w.p)).length === 0, "a boss who shouts every day: the minute, about work");
  await w.p.locator(".listener-card-minute .btn").click();
  await w.p.locator(".stage .sort").waitFor({ timeout: 8000 });
  ok(/work/i.test(await w.p.locator(".stage .sort-card").first().innerText()), "and it opens at the cards about work");
  await w.c.close();
  const y = await open();
  await tell(y.p, "I feel low every day");
  ok((await y.p.locator(".listener-card-minute").count()) === 0 && (await y.p.getByRole("link", { name: "Open Ronak" }).count()) === 1, "feeling low every day: Ronak's check, not a minute");
  await y.c.close();
}

console.log("7. nothing written is lost to a slip of the hand");
{
  const { c, p } = await open({ w: 1280, h: 800, touch: false });
  ok((await p.evaluate(() => document.activeElement?.closest(".listener") !== null)), "the keyboard is inside it");
  await p.mouse.click(40, 400); await p.waitForTimeout(150);
  ok((await p.locator(".listener").count()) === 0, "a click beside it closes it while nothing is written");
  ok((await p.evaluate(() => document.activeElement?.closest(".door") !== null)), "and the door has the focus again");
  await p.locator(".door", { hasText: DOOR.en }).click(); await p.waitForSelector(".listener");
  await p.fill("#listener-input", "my mother");
  await p.mouse.click(40, 400); await p.waitForTimeout(150);
  ok((await p.inputValue("#listener-input")) === "my mother", "not once there is something to lose");
  await p.press("#listener-input", "Shift+Enter");
  ok((await p.locator(".listener-user").count()) === 0 && (await p.inputValue("#listener-input")).includes("\n"), "Shift+Enter is a new line");
  await p.evaluate(() => document.querySelector("#listener-input").dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true, isComposing: true })));
  ok((await p.locator(".listener-user").count()) === 0, "Enter that finishes a word on a Hindi keyboard does not send it");
  await p.press("#listener-input", "Enter"); await p.waitForTimeout(250);
  ok((await p.locator(".listener-user").count()) === 1 && (await p.evaluate(() => document.activeElement?.id)) === "listener-input", "Enter says it, and with a mouse the box keeps the focus");
  await c.close();
  const t = await open();
  await tell(t.p, "I feel so alone");
  ok((await t.p.evaluate(() => document.activeElement?.id)) !== "listener-input", "on a phone the keyboard goes down, so the answer can be read");
  await t.p.evaluate(() => { const b = document.querySelector(".listener-body"); b.scrollTop = 0; });
  ok((await reachable(t.p, ".crisis-strip a")), "the strip can be pressed the whole time");
  await t.c.close();
}

console.log("8. the same words anywhere else a person can write");
{
  const { c, p } = await open({ start: false, w: 390, h: 844 });
  await goRoom(p, "me");
  await p.locator(".me .tool-row", { hasText: "Good things" }).click();
  await p.locator("#good-0").waitFor({ timeout: 8000 });
  await p.fill("#good-0", "ab jeene ka mann nahi hai");
  await p.getByRole("button", { name: "Keep them" }).click(); await p.waitForTimeout(200);
  ok((await p.getByRole("heading", { name: "That sounded really hard" }).count()) === 1, "Hinglish in Good things is heard");
  await c.close();
}
{
  const { c, p } = await open({ start: false, w: 390, h: 844 });
  await goRoom(p, "me");
  await p.locator(".me .tool-row", { hasText: "A wellbeing check" }).click();
  /* The one box in it that can be typed in asks for a name. */
  const field = p.locator("main input.input");
  for (let i = 0; i < 12 && !(await field.isVisible().catch(() => false)); i++) {
    const opt = p.locator("main .btn.btn-secondary");
    if (await opt.count()) await opt.first().click().catch(() => {});
    await p.waitForTimeout(600);
  }
  await field.fill("main jeena nahi chahti");
  await p.locator("main .btn.btn-primary").last().click(); await p.waitForTimeout(1600);
  ok((await p.locator("main .helpline-contact", { hasText: "14416" }).count()) === 1, "typed as a name in the wellbeing check, it brings the numbers");
  /* It stays in the bubble it was written in, and goes nowhere else. */
  const kept = await p.evaluate(() => Object.values(localStorage).filter((v) => /jeena nahi/.test(v)).length);
  const said = (await p.locator("main").innerText()).match(/jeena nahi/g) ?? [];
  ok(kept === 0 && said.length === 1, `and is not used as a name (kept ${kept}, on the screen ${said.length})`);
  await c.close();
}

console.log("9. a page that does not exist");
{
  /* GitHub Pages answers every unknown address with this file. */
  const { c, p } = await open({ start: false, path: "404.html" });
  ok((await p.getByRole("heading", { name: "That page does not exist" }).count()) === 1 && (await reachable(p, ".crisis-strip a")), "has the strip, and a way on");
  await c.close();
  const h = await open({ start: false });
  ok(!(await h.p.content()).includes("That page does not exist"), "and is not carried by every other page");
  await h.c.close();
}

ok(errors.length === 0, `no page errors ${errors.join(" | ")}`);
console.log(`\n${pass} passed, ${fail} failed`);
if (fail) process.exitCode = 1;
await browser.close();
