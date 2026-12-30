/**
 * What the phone's Back does (lib/trail.ts), in the built app.
 *
 * Until December 2026 Back closed Arun from anywhere: from the safety plan,
 * from the middle of One minute, from the screen with the numbers on it.
 * What is held here: one press closes one thing, then goes back one room, to
 * the place it had been read to, and from Home it leaves; a screen closed by
 * its own button never leaves a press behind that does nothing; a guide and
 * back is the same room, a reload is Home; the wellbeing check keeps its
 * answers when it is left; and Arun only ever adds a step after a tap.
 *
 * Every phone here came from another page, so that leaving can be seen. The
 * rules themselves, and thousands of random orders of taps and presses, are
 * in scripts/test-trail.mjs. Parts run three at a time and print in order.
 */
import { chromium, BASE, LAB, LAUNCH, goRoom, roomOf } from "./lib.mjs";

const browser = await chromium.launch(LAUNCH);
const errors = [];
const ago = (h) => new Date(Date.now() - h * 3_600_000).toISOString();
const okay = { introSeen: true, region: "in", arrivals: [{ at: ago(0.2), mood: 4, hope: 4 }] };
const unasked = { introSeen: true, region: "in", arrivals: [] };

async function phone(state, { path = "", fast = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: "reduce", timezoneId: "Asia/Kolkata", serviceWorkers: "block" });
  await ctx.addInitScript(
    ([s, quick]) => {
      if (!location.pathname.startsWith("/Well-beings")) return;
      sessionStorage.setItem("arun-intro-session", "e2e");
      localStorage.setItem("arun-sound-v1", "off");
      localStorage.setItem("wellbeings-tour-seen-v1", "1");
      if (!localStorage.getItem("wellbeings-safe-v1")) localStorage.setItem("wellbeings-safe-v1", JSON.stringify(s));
      /* Whether each step was added while a tap was being answered. */
      const push = history.pushState;
      window.steps = [];
      history.pushState = function (m, ...rest) {
        if (m?.arun) window.steps.push(navigator.userActivation.isActive);
        return push.call(this, m, ...rest);
      };
      /* The check types its lines out; `quick` lets a test read faster. */
      window.quick = quick;
      const later = window.setTimeout;
      window.setTimeout = (fn, ms, ...a) => later(fn, window.quick && [250, 500, 700, 850].includes(ms) ? 10 : ms, ...a);
    },
    [state, fast],
  );
  const p = await ctx.newPage();
  p.setDefaultTimeout(6000);
  p.on("pageerror", (e) => errors.push(e.message));
  /* Not the page before it, which has no icon to its name. */
  p.on("console", (m) => { if (m.type() === "error" && m.location().url.includes("/Well-beings")) errors.push(`${m.text()} ${m.location().url}`); });
  await p.goto(LAB);
  await p.goto(BASE + path, { waitUntil: "networkidle" });
  /* If these two are still the same nodes later, nothing was started again. */
  await p.evaluate(() => { document.querySelector(".nav").same = document.querySelector(".tabbar").same = true; });
  return p;
}

const settle = (p) => p.waitForTimeout(130);
const back = async (p) => { await p.goBack({ waitUntil: "commit" }).catch(() => {}); await settle(p); };
const left = (p) => p.url() === LAB;
const seen = (p, sel) => p.locator(sel).first().isVisible();
const at = (p) => p.evaluate(() => Math.round(scrollY));
/** What is really in front, half way down the screen. */
const infront = (p) => p.evaluate(() => document.elementFromPoint(innerWidth / 2, innerHeight / 2)?.closest("main, .stage, .urgent, .dialog, .listener, .game, .sheet, .intro")?.className ?? "");
const same = (p) => p.evaluate(() => !!document.querySelector(".nav")?.same && !!document.querySelector(".tabbar")?.same);
const tapped = (p) => p.evaluate(() => window.steps.length > 0 && window.steps.every(Boolean));

const strip = (p) => p.locator(".nav");
const THINGS = [
  ["Help now", (p) => strip(p).getByRole("button", { name: "Help now" }).click(), ".dialog", (p) => p.locator(".dialog .btn-primary").last().click()],
  ["Settings", (p) => strip(p).getByRole("button", { name: "Settings" }).click(), ".dialog", (p) => p.locator(".dialog").getByRole("button", { name: "Close" }).last().click()],
  ["“Sit with me”", (p) => p.locator(".door", { hasText: "Sit with me" }).click(), ".listener", (p) => p.locator(".listener-head button").click()],
  ["One minute", (p) => p.locator('.tension[data-topic="work"]').click(), ".stage .sort", (p) => p.locator(".stage-chip").first().click()],
  ["today's five", (p) => p.locator(".reel-door button").click(), ".stage .reel", (p) => p.locator(".stage-chip").first().click()],
  ["the opening, played again", (p) => p.locator(".opening-pill").click(), "[data-intro=pending] .intro", (p) => p.locator(".intro").getByRole("button", { name: "Skip" }).click()],
];

const parts = [];
const part = (title, run) => parts.push({ title, run });

part("what is open closes, and nothing else changes", async (ok) => {
  const p = await phone(okay);
  const asked = [];
  let going = false;
  /* Next fetches the guides the footer names whenever it finds a quiet
     moment; that is not Back's doing. */
  p.on("request", (r) => { if (going && !/\/Well-beings\/(guides|resources|about|privacy|terms)\//.test(r.url())) asked.push(r.url()); });
  for (const [name, open, sel] of THINGS) {
    await open(p);
    await p.locator(sel).first().waitFor();
    await settle(p);
    going = true;
    await back(p);
    going = false;
    ok(!(await seen(p, sel)) && (await roomOf(p)) === "here" && (await infront(p)).includes("haven-here"), `Back closes ${name}, and Home is there`);
  }
  ok(asked.length === 0, `Back asks the network for nothing${asked.length ? `: ${asked[0]}` : ""}`);
  ok(await same(p), "and nothing was started again");
  ok(await tapped(p), "every step was added by a tap");
  await back(p);
  ok(left(p), "from Home, Back leaves");
});

part("closed by its own button, nothing is left behind", async (ok) => {
  const p = await phone(okay);
  for (const [, open, sel, close] of THINGS) {
    await open(p);
    await p.locator(sel).first().waitFor();
    await settle(p);
    await close(p);
    await p.locator(sel).first().waitFor({ state: "hidden" });
    await settle(p);
  }
  await back(p);
  ok(left(p), "six screens opened and closed by hand, and one Back leaves");
});

part("Watch: a video, and a round of the game", async (ok) => {
  const p = await phone(okay);
  await goRoom(p, "watch");
  await p.locator(".scene-play").first().click();
  await p.locator(".sheet").waitFor();
  await settle(p);
  await back(p);
  ok(!(await seen(p, ".sheet")) && (await roomOf(p)) === "watch", "Back closes a video, not Watch");
  await p.getByRole("button", { name: "Play Scoops & Snowballs" }).click();
  await p.locator(".game-menu").waitFor();
  await settle(p);
  await back(p);
  ok(!(await seen(p, ".game")) && (await roomOf(p)) === "watch", "and the game's first screen");
  await p.getByRole("button", { name: "Play Scoops & Snowballs" }).click();
  await p.getByRole("button", { name: "Play", exact: true }).click();
  await p.locator(".game.is-playing .game-bars").waitFor();
  await settle(p);
  await back(p);
  ok((await seen(p, "#game-paused")) && (await seen(p, ".game")), "in the middle of a round, Back pauses it");
  await p.getByRole("button", { name: "Keep playing" }).click();
  await settle(p);
  await back(p);
  ok(await seen(p, "#game-paused"), "each time");
  await back(p);
  ok(!(await seen(p, ".game")) && (await roomOf(p)) === "watch", "and Back again leaves the game");
  await back(p);
  ok((await roomOf(p)) === "here", "then Watch");
  await back(p);
  ok(left(p), "then Arun");
});

part("Home's check-in goes back a question at a time", async (ok) => {
  const p = await phone(unasked);
  const button = (name) => p.getByRole("button", { name, exact: true });
  await button("Low").click();
  await button("Hard to picture").click();
  await button("Yes, but I'm safe right now").waitFor();
  await settle(p);
  await back(p);
  ok(await button("Hard to picture").isVisible(), "from the direct question to the one before");
  await back(p);
  ok(await button("Low").isVisible(), "and to the first");
  await button("Low").click();
  await button("I can't see a way forward").click();
  await button("Yes, and I don't feel safe").click();
  await p.locator(".urgent").waitFor();
  await settle(p);
  await back(p);
  ok(!(await seen(p, ".urgent")) && (await seen(p, "#stay-safe")), "the urgent screen closes, with the plan and the lines first on Home");
  await back(p);
  ok(left(p), "and the answered questions are not walked back through");
});

part("One minute, and help over it", async (ok) => {
  const p = await phone(okay);
  const begin = async () => { await p.locator('.tension[data-topic="work"]').click(); await p.locator(".stage .sort").waitFor(); };
  await begin();
  for (const zone of [".sort-sun", ".sort-sky", ".sort-sun"]) { await p.locator(zone).click(); await settle(p); }
  await p.locator(".move-opt").first().click();
  await p.locator(".cue-list").waitFor();
  await settle(p);
  await back(p);
  ok((await seen(p, ".move-list")) && !(await seen(p, ".cue-list")), "from “when?” Back is the moves again");
  await back(p);
  ok(!(await seen(p, ".stage")) && (await roomOf(p)) === "here", "and then out of the minute");
  ok((await p.evaluate(() => JSON.parse(localStorage.getItem("wellbeings-safe-v1")).minutes ?? [])).length === 0, "which keeps nothing of it");

  await begin();
  await p.locator(".sort-sun").click();
  await settle(p);
  const card = await p.locator("#sort-card").innerText();
  await p.locator(".stage-help").click();
  await p.locator(".urgent").waitFor();
  await settle(p);
  await back(p);
  ok(!(await seen(p, ".urgent")) && (await p.locator("#sort-card").innerText()) === card, "“Help now” over it closes on the same card");

  await p.locator(".stage-help").click();
  await p.getByRole("button", { name: "Open my safety plan" }).click();
  await settle(p);
  ok((await roomOf(p)) === "plan" && (await infront(p)).includes("haven-plan") && !(await seen(p, ".stage")), "“Open my safety plan” from there shows the plan, not the minute");
  await back(p);
  ok((await roomOf(p)) === "here" && !(await seen(p, ".stage, .urgent")), "and Back from it is Home");
  await back(p);
  ok(left(p), "in one step");
});

part("rooms, and the place each had been read to", async (ok) => {
  const p = await phone(okay);
  await p.locator(".door", { hasText: "Talks and stories" }).scrollIntoViewIfNeeded();
  await p.evaluate(() => window.scrollBy(0, 120));
  await settle(p);
  const door = await at(p);
  await p.locator(".door", { hasText: "Talks and stories" }).click();
  await settle(p);
  ok((await roomOf(p)) === "watch" && (await at(p)) === 0, "a room that was tapped opens at its top");
  await back(p);
  ok(door > 100 && (await roomOf(p)) === "here" && Math.abs((await at(p)) - door) <= 2, `Back is Home where the door was (${door})`);

  await goRoom(p, "me");
  await p.locator(".me .tool-row", { hasText: "My hope path" }).scrollIntoViewIfNeeded();
  await p.evaluate(() => window.scrollBy(0, 60));
  await settle(p);
  const row = await at(p);
  await p.locator(".me .tool-row", { hasText: "My hope path" }).click();
  await settle(p);
  await p.locator(".back-chip").click();
  await settle(p);
  ok((await roomOf(p)) === "me" && Math.abs((await at(p)) - row) <= 2, `the chip in Hope leads to Me where the row was (${row})`);

  for (const r of ["plan", "reach", "me", "hope", "reach"]) { await goRoom(p, r); await settle(p); }
  const walk = [];
  for (let i = 0; i < 8 && !left(p); i++) { walk.push(await roomOf(p)); await back(p); }
  ok(walk.join(" ") === "reach hope me here", `no room comes twice on the way back (${walk.join(", ")})`);
  ok(left(p), "and then it leaves");

  const q = await phone(okay);
  await goRoom(q, "me");
  await settle(q);
  await strip(q).getByRole("button", { name: "Settings" }).click();
  await q.locator(".dialog").waitFor();
  await settle(q);
  await q.evaluate(() => { history.back(); history.back(); });
  await q.waitForTimeout(300);
  ok(!left(q) && (await roomOf(q)) === "here" && !(await seen(q, ".dialog")), "two presses at once are two steps");
  await back(q);
  ok(left(q), "no more and no fewer");
});

part("a guide and back, a link, a reload, and Forward", async (ok) => {
  const p = await phone(okay);
  await goRoom(p, "me");
  await p.locator(".app-foot").getByRole("link", { name: "Guides" }).scrollIntoViewIfNeeded();
  await settle(p);
  const foot = await at(p);
  await p.locator(".app-foot").getByRole("link", { name: "Guides" }).click();
  await p.waitForURL("**/guides/");
  await p.locator("main h1").first().waitFor();
  await back(p);
  await p.locator("main.haven").waitFor();
  await settle(p);
  ok((await roomOf(p)) === "me" && Math.abs((await at(p)) - foot) <= 2, "a guide and back is the same room, at the same place");
  await back(p);
  ok((await roomOf(p)) === "here", "with Home still behind it");
  await p.goForward();
  await settle(p);
  ok((await roomOf(p)) === "me", "Forward opens the room again");
  await back(p);
  await strip(p).getByRole("button", { name: "Help now" }).click();
  await p.locator(".dialog").waitFor();
  await settle(p);
  await back(p);
  await p.goForward();
  await p.waitForTimeout(300);
  ok(!(await seen(p, ".dialog")), "but not a screen that was closed");
  await back(p);
  ok(left(p), "and that adds no press");

  const q = await phone(okay, { path: "?room=plan&view=daily" });
  ok((await roomOf(q)) === "plan" && q.url() === BASE, "a link to a room opens it, and leaves the address clean");
  await q.locator(".back-chip").click();
  await settle(q);
  ok((await roomOf(q)) === "me", "its chip goes up to Me");
  await back(q);
  ok(left(q), "and Back to wherever the link was");

  const r = await phone(okay);
  await goRoom(r, "plan");
  await settle(r);
  await r.reload({ waitUntil: "networkidle" });
  await r.waitForTimeout(200);
  ok((await roomOf(r)) === "here", "a reload is opening Arun, on Home");
  await back(r);
  ok(left(r), "with no old rooms behind it");
});

const row = (p, text) => p.locator(".me .tool-row", { hasText: text });
const options = (p) => p.locator("main .btn.btn-secondary");
/** One question of the wellbeing check, whatever it is. */
async function answer(p) {
  const input = p.locator("main input.input");
  await options(p).or(input).first().waitFor();
  const before = await p.locator("main").innerText();
  if (await input.isVisible()) { await input.fill("Asha"); await input.press("Enter"); }
  else await options(p).first().click();
  await p.waitForFunction((t) => document.querySelector("main")?.innerText !== t, before);
  await p.waitForTimeout(60);
}

part("the wellbeing check keeps what was answered", async (ok) => {
  const p = await phone(okay, { fast: true });
  await goRoom(p, "me");
  await row(p, "A wellbeing check").click();
  for (let i = 0; i < 3; i++) await answer(p);
  await back(p);
  ok((await roomOf(p)) === "me" && /3 answers are saved/.test(await row(p, "My wellbeing check").innerText()), "left with Back after three, it is in Me with three answers");
  await row(p, "My wellbeing check").click();
  await answer(p);
  await p.locator(".nav-brand").click();
  await settle(p);
  ok((await roomOf(p)) === "here", "the wordmark leaves it for Home");
  await goRoom(p, "me");
  ok(/4 answers are saved/.test(await row(p, "My wellbeing check").innerText()), "and the fourth is there too");
  await goRoom(p, "plan");
  await p.getByRole("button", { name: "Daily plan" }).click();
  ok((await p.getByRole("button", { name: "Carry on with my check" }).isVisible()) && !(await p.getByRole("button", { name: /Quick check/ }).isVisible()), "the daily plan offers to carry on, not a new check that would delete it");
  await p.getByRole("button", { name: "Carry on with my check" }).click();
  let n = 4;
  for (; n < 45 && !(await seen(p, ".app-measure-results")); n++) await answer(p).catch(() => {});
  ok(await seen(p, ".app-measure-results"), "carried on to its results");
  await back(p);
  ok((await roomOf(p)) === "plan", "Back from the results is the room it was opened from");
  await goRoom(p, "me");
  ok(await row(p, "My daily plan").isVisible(), "and the plan it made is in Me");
});

part("left in the two seconds before its results, and the sunrise after it", async (ok) => {
  /* How many questions there are: answered to the end once, quickly. */
  const p = await phone(okay, { fast: true });
  /* The opening, played again and skipped, used to play once more after
     every check that followed. */
  await p.locator(".opening-pill").click();
  await p.locator("[data-intro=pending] .intro").waitFor();
  await p.locator(".intro").getByRole("button", { name: "Skip" }).click();
  await p.locator("[data-intro=pending]").waitFor({ state: "detached" });
  await goRoom(p, "me");
  await row(p, "A wellbeing check").click();
  let n = 0;
  for (; n < 45 && !(await p.getByText("Done. Thank you").count()) && !(await seen(p, ".app-measure-results")); n++) await answer(p).catch(() => {});
  await p.locator(".app-measure-results").waitFor();
  await p.locator(".nav-brand").click();
  await p.waitForTimeout(300);
  ok((await roomOf(p)) === "here" && !(await p.locator("[data-intro=pending]").count()), "after a check, Home opens without the sunrise");

  const q = await phone(okay, { fast: true });
  await goRoom(q, "me");
  await row(q, "A wellbeing check").click();
  for (let i = 0; i < n - 1; i++) await answer(q);
  await q.evaluate(() => { window.quick = false; });
  await answer(q);
  await q.getByText("Done. Thank you").waitFor();
  await back(q);
  ok((await roomOf(q)) === "me" && (await row(q, "My daily plan").isVisible()), `${n} answers in, left while the result is being put together: it is kept`);
  await q.waitForTimeout(2300);
  ok((await roomOf(q)) === "me" && !(await seen(q, ".app-measure-results")), "and it does not open by itself later");
});

/* Three at a time: each part is a phone of its own, and what it says is kept
   until the ones before it have finished. */
const results = parts.map(() => null);
let next = 0;
await Promise.all(
  Array.from({ length: 3 }, async () => {
    while (next < parts.length) {
      const i = next++;
      const lines = [];
      const t0 = Date.now();
      const ok = (c, m) => lines.push([!!c, m]);
      try {
        await parts[i].run(ok);
      } catch (e) {
        ok(false, `stopped: ${String(e.message).split("\n")[0]}`);
      }
      results[i] = { lines, secs: ((Date.now() - t0) / 1000).toFixed(0) };
    }
  }),
);
await browser.close();

let pass = 0, fail = 0;
results.forEach(({ lines, secs }, i) => {
  console.log(`${i + 1}. ${parts[i].title} (${secs}s)`);
  for (const [good, m] of lines) { if (good) pass++; else fail++; console.log(`  ${good ? "✓" : "✗"} ${m}`); }
});
if (errors.length) { fail++; console.log("  ✗ page errors: " + [...new Set(errors)].slice(0, 5).join(" | ")); }
console.log(`\nback: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
