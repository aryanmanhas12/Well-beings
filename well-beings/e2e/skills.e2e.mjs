import { chromium, BASE, OUT, LAUNCH, goRoom } from "./lib.mjs";
import { readFileSync, readdirSync, statSync } from "fs";
import { join } from "path";
const b = await chromium.launch({ executablePath: LAUNCH.executablePath, args: ["--no-sandbox"] });
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else fail++; console.log(`  ${c ? "✓" : "✗"} ${m}`); };
const seed = (extra) => { try { sessionStorage.setItem("arun-intro-session", "e2e"); localStorage.setItem("wellbeings-safe-v1", JSON.stringify(Object.assign({ introSeen: true, region: "in" }, extra || {}))); localStorage.setItem("arun-install-v1", JSON.stringify({ notNowAt: new Date().toISOString() })); } catch {} };
async function open(ctxOpts = {}, extra) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, ...ctxOpts });
  await ctx.addInitScript(seed, extra);
  const p = await ctx.newPage();
  const errs = []; p.on("pageerror", (e) => errs.push(e.message)); p.on("console", (m) => m.type() === "error" && errs.push(m.text()));
  await p.goto(BASE, { waitUntil: "networkidle" });
  return { ctx, p, errs };
}
/* Rooms by id (here, watch, me, hope, plan, reach), reached the way a
   person reaches them; tabTo is a plain tap on one of the three tabs. */
const tab = (p, room) => goRoom(p, room);
const tabTo = (p, name) => p.locator(".tabbar").getByRole("button", { name, exact: true }).click();

console.log("1. a removal can be taken back (web interface guidelines: undo)");
{
  const { ctx, p, errs } = await open({}, { hope: [{ id: "a1", kind: "people", text: "Didi", at: "2026-09-20T10:00:00Z" }, { id: "a2", kind: "people", text: "Kabir from the hostel", at: "2026-09-21T10:00:00Z" }] });
  await tab(p, "hope");
  await p.getByRole("group", { name: "Hope sections" }).getByRole("button", { name: "Hope box" }).click().catch(() => {});
  await p.locator("#hope-people-title").waitFor({ timeout: 4000 });
  const sec = p.locator("section[aria-labelledby='hope-people-title']");
  await sec.getByRole("button", { name: "Remove: Didi" }).click();
  ok(await sec.locator(".undo-bar").innerText().then((t) => /Removed “Didi”\./.test(t)), "removing says what went, in place");
  ok(await sec.locator(".undo-bar").getAttribute("role") === "status", "and is announced politely to a screen reader");
  ok(!(await sec.innerText()).includes("Remove: Didi") && await sec.locator("li").count() === 1, "the item is gone from the list");
  await sec.locator(".undo-bar").getByRole("button", { name: "Undo" }).click();
  const names = await sec.locator("li > span").allInnerTexts();
  ok(names[0] === "Didi" && names[1] === "Kabir from the hostel", `Undo puts it back where it was (${names.join(", ")})`);
  ok(await p.evaluate(() => JSON.parse(localStorage.getItem("wellbeings-safe-v1")).hope.map((h) => h.id).join()) === "a1,a2", "and it is saved again");
  await sec.getByRole("button", { name: "Remove: Kabir from the hostel" }).click();
  await p.waitForTimeout(7400);
  ok(await sec.locator(".undo-bar").innerText() === "", "the offer goes after seven seconds, taking no room");
  /* a photo */
  const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAYAAABytg0kAAAAFklEQVR4nGP8z8DwnwEIGBmhAoMRAAAm5AQBRuN8RAAAAABJRU5ErkJggg==", "base64");
  await p.locator("input[type=file]").setInputFiles({ name: "sea.png", mimeType: "image/png", buffer: png });
  await p.locator(".photo-grid figure").first().waitFor({ timeout: 4000 });
  const img = p.locator(".photo-grid img").first();
  ok(await img.getAttribute("width") === "160" && await img.getAttribute("height") === "160", "photos carry their size, so nothing shifts as they draw");
  await p.getByRole("button", { name: /^Remove photo/ }).first().click();
  ok(await p.locator(".photo-grid figure").count() === 0 && /Removed a photo\./.test(await p.locator("section[aria-labelledby='photos-title'] .undo-bar").innerText()), "a photo can be removed and says so");
  await p.locator("section[aria-labelledby='photos-title'] .undo-bar").getByRole("button", { name: "Undo" }).click();
  ok(await p.locator(".photo-grid figure").count() === 1, "and Undo brings the photo back");
  ok(errs.length === 0, "no page errors " + errs.join(" | "));
  await ctx.close();
}

console.log("2. rooms opened by a tap: parts step in, the name is drawn in by the dawn");
{
  const { ctx, p } = await open();
  ok(await p.evaluate(() => document.querySelector("main.haven").hasAttribute("data-moved")) === false, "not on first load: the page opens still");
  await tabTo(p, "Me");
  await p.waitForTimeout(60);
  const info = await p.evaluate(() => {
    const h = document.querySelector("main.haven h1");
    const kids = [...document.querySelectorAll("main.haven > *")].slice(0, 5).map((k) => getComputedStyle(k).animationDelay);
    return { moved: document.querySelector("main.haven").dataset.moved, name: h?.getAnimations().map((a) => a.animationName).join(), kids };
  });
  ok(info.moved === "true", "a room opened by a tap is marked as moved");
  ok(/nameDawn/.test(info.name), `its name is wiped in by the light (${info.name})`);
  ok(info.kids[1] === "0.045s" && info.kids[2] === "0.09s", `its parts step in one after another (${info.kids.join(" ")})`);
  ok(await p.evaluate(() => [...document.querySelectorAll("main.haven > *")].every((k) => getComputedStyle(k).opacity === "1")), "moving only: nothing fades, every word at full contrast");
  await ctx.close();
}
{
  const { ctx, p } = await open({ reducedMotion: "reduce" });
  await tabTo(p, "Me"); await p.waitForTimeout(60);
  ok(await p.evaluate(() => (document.querySelector("main.haven h1")?.getAnimations() ?? []).length) === 0, "reduced motion: the name is simply there");
  await ctx.close();
}

console.log("3. a whisper of grain on the night, behind everything");
{
  const { ctx, p } = await open({ colorScheme: "dark" });
  const g = await p.evaluate(() => { const a = document.querySelector(".haven-atmos"); const cs = getComputedStyle(a, "::after"); return { img: cs.backgroundImage.includes("feTurbulence"), op: cs.opacity, z: getComputedStyle(a).zIndex, hz: getComputedStyle(document.querySelector("main.haven")).zIndex, pe: getComputedStyle(a).pointerEvents, pos: getComputedStyle(a).position }; });
  ok(g.img && g.op === "0.07", `grain is drawn at 7% (${g.op})`);
  ok(Number(g.z) < Number(g.hz) && g.pe === "none" && g.pos === "fixed", "on the fixed layer behind the page, never over words or taps");
  await ctx.close();
}

console.log("4. a spotlight follows a mouse around a card's edge (desktop only)");
{
  const { ctx, p } = await open({ viewport: { width: 1280, height: 800 } });
  await tab(p, "me"); await p.waitForTimeout(900);
  const card = p.locator(".panel").first();
  await card.scrollIntoViewIfNeeded(); await p.waitForTimeout(200);
  const box = await card.boundingBox();
  await p.mouse.move(box.x + 40, box.y + 30); await p.waitForTimeout(80);
  await p.mouse.move(box.x + 60, box.y + 40); await p.waitForTimeout(120);
  const s = await p.evaluate(() => { const el = document.querySelector(".fx-spot"); if (!el) return null; const r = el.getBoundingClientRect(); return { on: el.dataset.on, w: Math.round(r.width), mx: el.style.getPropertyValue("--mx"), pe: getComputedStyle(el).pointerEvents }; });
  ok(s?.on === "true" && Math.abs(s.w - Math.round(box.width)) <= 1, `a spotlight sits on the card under the mouse (${JSON.stringify(s)})`);
  ok(s?.mx === "60px", "and follows the pointer");
  ok(s?.pe === "none", "and never catches a click");
  await p.mouse.move(2, 790); await p.waitForTimeout(80);
  await ctx.close();
}
{
  const { ctx, p } = await open({ hasTouch: true, isMobile: true });
  await tab(p, "me"); await p.waitForTimeout(900);
  const box = await p.locator(".panel").first().boundingBox();
  await p.touchscreen.tap(box.x + 30, box.y + 20); await p.waitForTimeout(100);
  ok(await p.locator(".fx-spot").count() === 0, "on a phone there is no spotlight (the tap ring answers instead)");
  await ctx.close();
}

console.log("5. web interface guidelines, applied");
{
  const { ctx, p } = await open();
  const g = await p.evaluate(() => ({
    h: getComputedStyle(document.querySelector("h1, h2")).textWrap || getComputedStyle(document.querySelector("h1, h2")).textWrapStyle,
    pad: getComputedStyle(document.documentElement).scrollPaddingTop,
    padB: getComputedStyle(document.documentElement).scrollPaddingBottom,
    num: getComputedStyle(document.querySelector(".crisis-strip a")).fontVariantNumeric,
    brand: document.querySelector(".nav-wordmark")?.getAttribute("translate"),
    ooh: document.querySelector(".ooh-name")?.getAttribute("translate"),
  }));
  ok(/balance/.test(g.h), `headings break in balanced lines (${g.h})`);
  ok(g.pad === "64px" && g.padB === "200px", `nothing pinned covers what is scrolled or tabbed to (${g.pad} / ${g.padB})`);
  ok(/tabular-nums/.test(g.num), "helpline numbers sit on even columns");
  ok(g.brand === "no" && g.ooh === "no", "the wordmark and Ooh's name are never machine-translated");
  const fields = [];
  for (const room of ["here", "me", "hope", "plan", "reach"]) {
    await tab(p, room); await p.waitForTimeout(700);
    if (room === "hope") { await p.getByRole("group", { name: "Hope sections" }).getByRole("button", { name: "Hope box" }).click().catch(() => {}); await p.waitForTimeout(300); }
    fields.push(...(await p.evaluate(() => [...document.querySelectorAll("main input:not([type=hidden]), main textarea")].map((f) => ({ id: f.id || f.name, name: f.name, ac: f.getAttribute("autocomplete"), type: f.type, ph: f.placeholder })))));
  }
  const noName = fields.filter((f) => !f.name);
  ok(fields.length > 5 && noName.length === 0, `every field has a name (${fields.length} checked${noName.length ? "; missing: " + noName.map((f) => f.id).join(",") : ""})`);
  const noAc = fields.filter((f) => !["checkbox", "radio", "file"].includes(f.type) && !f.ac);
  ok(noAc.length === 0, `every text field says how to autocomplete${noAc.length ? ": " + noAc.map((f) => f.id).join(",") : ""}`);
  const badPh = fields.filter((f) => f.ph && !f.ph.endsWith("…") && !f.ph.endsWith(")"));
  ok(badPh.length === 0, `placeholders end with an ellipsis${badPh.length ? ": " + badPh.map((f) => f.ph).join(" | ") : ""}`);
  await ctx.close();
}

console.log("6. split into parts, loaded before they are needed, honest when they cannot arrive");
{
  const html = readFileSync(join(OUT, "index.html"), "utf8");
  const initial = new Set([...html.matchAll(/_next\/static\/chunks\/[\w-]+\.js/g)].map((m) => m[0]));
  const { ctx, p } = await open();
  await p.waitForTimeout(1600);
  const later = await p.evaluate(() => performance.getEntriesByType("resource").map((e) => e.name).filter((n) => n.includes("/_next/static/chunks/") && n.endsWith(".js")));
  const extra = later.filter((n) => ![...initial].some((i) => n.endsWith(i)));
  ok(extra.length >= 3, `the rooms not on the first screen are their own files, fetched once the phone is idle (${extra.length})`);
  await ctx.close();
  /* Offline before a part ever arrived: those files are refused. */
  const ctx2 = await b.newContext({ viewport: { width: 390, height: 844 } });
  await ctx2.addInitScript(seed);
  await ctx2.route("**/_next/static/chunks/*.js", (r) => ([...initial].some((i) => r.request().url().endsWith(i)) ? r.continue() : r.abort()));
  const p2 = await ctx2.newPage();
  const errs = []; p2.on("pageerror", (e) => errs.push(e.message));
  await p2.goto(BASE, { waitUntil: "load" });
  await p2.waitForTimeout(800);
  await tab(p2, "watch");
  await p2.locator(".part-offline").waitFor({ timeout: 4000 }).catch(() => {});
  const t = await p2.locator(".part-offline").innerText().catch(() => "");
  ok(/needs a connection the first time/.test(t) && /safety plan, your people and the helpline numbers work offline/.test(t), "a part that cannot arrive says so, and where the offline help is");
  ok(await p2.locator(".part-offline").getByRole("button", { name: "Try again" }).count() === 1, "with a way to try again");
  await tabTo(p2, "Me"); await p2.waitForTimeout(400);
  ok(await p2.locator("main h1").innerText() === "Me" && (await p2.locator(".me .tool-row").first().innerText()).includes("My safety plan"), "Me still opens, with the way to the plan: it is never split off");
  await tab(p2, "plan"); await p2.waitForTimeout(500);
  ok(await p2.locator("main h1").innerText() === "Plan", "the Plan room still opens: it is never split off");
  await tab(p2, "reach"); await p2.waitForTimeout(500);
  ok(await p2.locator("a[href^='tel:']").count() > 0, "and Talk's numbers are there too");
  ok(errs.length === 0, "no page errors " + errs.join(" | "));
  await ctx2.close();
  /* The minute and the reel are parts too. Their tiles and door are on
     Home, which is never split; if the stage cannot arrive it says so
     over the screen, and the way back is one tap. */
  const ctx3 = await b.newContext({ viewport: { width: 390, height: 844 } });
  await ctx3.addInitScript(seed, { arrivals: [{ at: new Date().toISOString(), mood: 4, hope: 4 }] });
  await ctx3.route("**/_next/static/chunks/*.js", (r) => ([...initial].some((i) => r.request().url().endsWith(i)) ? r.continue() : r.abort()));
  const p3 = await ctx3.newPage();
  await p3.goto(BASE, { waitUntil: "load" });
  await p3.waitForTimeout(800);
  ok(await p3.locator("main .tension").count() === 8, "offline before anything else arrived, Home still asks its question");
  await p3.locator('main .tension[data-topic="work"]').click();
  await p3.locator(".game-loading[role=status]").waitFor({ timeout: 5000 }).catch(() => {});
  ok(/needs a connection the first time/.test(await p3.locator(".game-loading[role=status]").innerText().catch(() => "")), "a minute that cannot arrive says so honestly");
  await p3.getByRole("button", { name: "Back to Home" }).click(); await p3.waitForTimeout(300);
  ok(await p3.locator(".game-loading").count() === 0 && await p3.locator("main .tension").count() === 8, "and one tap goes back to Home");
  await ctx3.close();
}

console.log("7. zero em dashes anywhere a reader can see");
{
  const pages = [];
  const walk = (d) => { for (const f of readdirSync(d)) { const q = join(d, f); if (statSync(q).isDirectory()) { if (f !== "_next") walk(q); } else if (f.endsWith(".html")) pages.push(q); } };
  walk(OUT);
  const found = [];
  for (const f of pages) {
    const s = readFileSync(f, "utf8").replace(/<script[\s\S]*?<\/script>/g, "").replace(/<style[\s\S]*?<\/style>/g, "").replace(/<!--[\s\S]*?-->/g, "");
    const txt = s.replace(/<[^>]+>/g, " ");
    if (txt.includes("—")) found.push(f.replace(OUT, ""));
  }
  ok(found.length === 0, `no em dash in the text of any of ${pages.length} pages${found.length ? ": " + found.join(", ") : ""}`);
}

console.log("8. the effects from the skills answer the person, and never fire on their own");
{
  const { ctx, p, errs } = await open({ viewport: { width: 1280, height: 800 } });
  await p.waitForTimeout(2500);
  ok(await p.locator(".fx-meteor, .fx-sparkles").count() === 0, "left alone, nothing streaks or sparkles");
  /* Magnetic dock. */
  const home = await p.locator(".tabbar button", { hasText: "Home" }).boundingBox();
  await p.mouse.move(home.x + 12, home.y + home.height / 2); await p.waitForTimeout(350);
  const dock = await p.evaluate(() => [...document.querySelectorAll(".tab-ico")].map((e) => Number((/scale\(([\d.]+)\)/.exec(e.style.transform) || [0, 1])[1])));
  ok(dock.length === 3 && dock[0] > 1.2 && dock[0] === Math.max(...dock) && dock[1] < dock[0] && dock[2] === 1, `the tab icon under the mouse swells most, the far one not at all (${dock.join(", ")})`);
  await p.mouse.move(640, 600); await p.waitForTimeout(350);
  ok(await p.evaluate(() => [...document.querySelectorAll(".tab-ico")].every((e) => !e.style.transform)), "and they settle when the mouse leaves");
  /* A shooting star, only from a tap on the sky. */
  const sky = await p.locator(".sky").boundingBox();
  await p.mouse.click(sky.x + sky.width * 0.8, sky.y + 40); await p.waitForTimeout(150);
  ok(await p.locator(".fx-meteor").count() === 1, "a tap on the night sky sends one shooting star");
  ok(await p.evaluate(() => getComputedStyle(document.querySelector(".fx-meteor > span")).animationName) === "fxMeteor", "which travels");
  await p.waitForTimeout(1400);
  ok(await p.locator(".fx-meteor").count() === 0, "and is gone after a second");
  /* Tilt and the edge light on Watch. */
  await tab(p, "watch"); await p.waitForTimeout(900);
  await p.locator("#watch-play").scrollIntoViewIfNeeded(); await p.waitForTimeout(500);
  const poster = await p.locator(".play-poster").boundingBox();
  await p.mouse.move(poster.x + poster.width * 0.9, poster.y + poster.height * 0.5); await p.waitForTimeout(250);
  const ry = await p.evaluate(() => parseFloat(document.querySelector(".play-poster").style.getPropertyValue("--ry")));
  ok(ry > 2 && ry <= 4, `the game's poster leans toward the mouse (${ry} degrees)`);
  await p.mouse.move(poster.x + poster.width * 0.5, poster.y - 120); await p.waitForTimeout(250);
  ok(await p.evaluate(() => document.querySelector(".play-poster").style.getPropertyValue("--ry") === ""), "and straightens when it leaves");
  const orbit = await p.evaluate(() => { const o = document.querySelector(".play-cta .fx-orbit"); const cs = getComputedStyle(o); return { name: cs.animationName, n: cs.animationIterationCount, pe: cs.pointerEvents, dot: !!document.querySelector(".play-cta .play-dot") }; });
  ok(orbit.name === "fxOrbitShow" && orbit.n === "1" && orbit.pe === "none", `the light round the Play button runs once when it arrives (${orbit.name} x${orbit.n})`);
  ok(orbit.dot, "and the button carries its play dot inside (button in button)");
  ok(errs.length === 0, "no page errors " + errs.join(" | "));
  await ctx.close();
}
{
  const { ctx, p } = await open({ viewport: { width: 1280, height: 800 }, reducedMotion: "reduce" });
  const watch = await p.locator(".tabbar button", { hasText: "Home" }).boundingBox();
  await p.mouse.move(watch.x + 12, watch.y + watch.height / 2); await p.waitForTimeout(300);
  ok(await p.evaluate(() => [...document.querySelectorAll(".tab-ico")].every((e) => getComputedStyle(e).transform === "none")), "reduced motion: the dock stays still");
  const sky = await p.locator(".sky").boundingBox();
  await p.mouse.click(sky.x + sky.width * 0.8, sky.y + 40); await p.waitForTimeout(100);
  ok(await p.evaluate(() => getComputedStyle(document.querySelector(".fx-meteor > span")).animationName) === "fxFade", "and the shooting star glows in place instead of travelling");
  await ctx.close();
}
{
  const { ctx, p } = await open({ hasTouch: true, isMobile: true });
  const watch = await p.locator(".tabbar").getByRole("button", { name: "Me", exact: true }).boundingBox();
  await p.touchscreen.tap(watch.x + 20, watch.y + 10).catch(() => {});
  await p.waitForTimeout(300);
  ok(await p.evaluate(() => [...document.querySelectorAll(".tab-ico")].every((e) => !e.style.transform)), "on a phone the tab bar does not swell (it is under a thumb, not a mouse)");
  await ctx.close();
}

console.log(`\n${pass} passed, ${fail} failed`);
if (fail) process.exitCode = 1;
await b.close();
