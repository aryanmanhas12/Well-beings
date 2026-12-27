/**
 * Every word on the sky, measured against the pixels behind it.
 *
 * The sky is a gradient that moves with the day, with a sun, a glow and
 * stars on it, so no colour pair in the stylesheet says what a reader
 * gets. This takes the words away, photographs what was under them, and
 * works out the contrast for the worst pixel under each line, at midnight
 * and at a full sunrise, in every stage the sky has.
 *
 * Until December 2026 this suite printed its numbers and could not fail.
 * The floor for words is 6:1 at the worst pixel (WCAG asks 4.5:1), which
 * keeps the room the sky has always had; the lit half of the big heading,
 * a gradient of three colours, is held to 4.5:1 in its weakest. The five suns are pictures with
 * their words under them, so they are held to the 3:1 WCAG asks of a
 * graphic: some colour in each, sun or petal or outline, stands out from
 * the sky around it.
 */
import { chromium, BASE, LAUNCH } from "./lib.mjs";

const browser = await chromium.launch(LAUNCH);
let fail = 0;
const ok = (c, m) => { if (!c) fail++; console.log(`  ${c ? "✓" : "✗"} ${m}`); };
const lin = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const L = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
const cr = (a, b) => { const [x, y] = [L(a), L(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const FLOOR = 6, LIT = 4.5, GRAPHIC = 3;

const now = new Date();
const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(now);
const ago = (h) => new Date(now.getTime() - h * 3600e3).toISOString();
const pick = (v) => async (p) => { await p.locator(`.sun-pick[data-v="${v}"]`).click(); await p.waitForTimeout(80); };
const row = (n) => async (p) => { await p.locator(".sky .choice").nth(n).click(); await p.waitForTimeout(120); };
const PLAN = { warningSigns: "x", coping: "x", distractions: "", helpers: [], professionals: [], saferSurroundings: "", reason: "x", updatedAt: ago(200) };

/* [name, what is saved, what is tapped] */
const STAGES = [
  ["asking", {}, []],
  ["asking, back after a hard one", { plan: PLAN, arrivals: [{ at: ago(20), mood: 2, hope: 2, safety: "thoughts" }], lastVisit: ago(19) }, []],
  ["the days ahead", {}, [pick(2)]],
  ["the direct question", {}, [pick(2), row(1)]],
  ["the reply", { arrivals: [{ at: ago(0.2), mood: 2, hope: 3 }] }, []],
  ["the reply after thoughts", { arrivals: [{ at: ago(0.2), mood: 2, hope: 2, safety: "thoughts" }] }, []],
];
/* What is read, and what it is read on. .btn-sun and the picked half of
   the language switch carry their own ground, measured in the CSS. */
const WORDS = [
  ".sky-kicker", ".sky-title", ".glow-text", ".sky-sub", ".sky-q", ".sky-note", ".sky-link", ".sun-word", ".sky .choice",
  ".dawn-meter > span:last-child", ".opening-words", ".lang-flip button[aria-pressed='false']",
].join(",");

const cases = [];
for (const vp of [{ width: 360, height: 780 }, { width: 1280, height: 900 }])
  for (const steps of [0, 5])
    for (const [name, seed, taps] of STAGES)
      for (const lang of vp.width === 360 ? ["en", "hi"] : ["en"]) cases.push({ vp, steps, name, seed, taps, lang });

const plain = [99, ""], lit = [99, ""];
let n = 0;
const suns = [];
async function measure({ vp, steps, name, seed, taps, lang }) {
  const ctx = await browser.newContext({ viewport: vp, reducedMotion: "reduce", timezoneId: "Asia/Kolkata", serviceWorkers: "block" });
  await ctx.addInitScript(([s, lang]) => {
    sessionStorage.setItem("arun-intro-session", "e2e");
    localStorage.setItem("wellbeings-safe-v1", JSON.stringify(s));
    localStorage.setItem("wellbeings-v1", JSON.stringify({ settings: { lang } }));
  }, [{ introSeen: true, region: "in", oohHidden: true, dawn: { date: today, steps: ["a", "b", "c", "d", "e"].slice(0, steps) }, ...seed }, lang]);
  const p = await ctx.newPage();
  await p.goto(BASE); await p.waitForTimeout(500);
  for (const t of taps) await t(p);
  await p.mouse.move(2, 2); await p.waitForTimeout(150);
  const read = await p.evaluate((sel) => [...document.querySelectorAll(sel)].map((el) => {
    /* The words themselves, line by line, not the box they stand in. */
    const range = document.createRange(); range.selectNodeContents(el);
    const lines = [...range.getClientRects()].filter((r) => r.width > 2 && r.height > 2).map((r) => [r.x, r.y, r.width, r.height]);
    const lit = el.classList.contains("glow-text");
    const colours = lit
      ? [...getComputedStyle(el).backgroundImage.matchAll(/rgba?\((\d+), (\d+), (\d+)/g)].map((m) => [+m[1], +m[2], +m[3]])
      : [getComputedStyle(el).color.match(/[\d.]+/g).slice(0, 3).map(Number)];
    return { t: el.textContent.trim().slice(0, 28), lines, colours, lit };
    /* A clipped element is there for a screen reader only. */
  }).filter((b, i) => b.lines.length && document.querySelectorAll(sel)[i].getBoundingClientRect().width > 2), WORDS);
  const sunBoxes = await p.evaluate(() => [...document.querySelectorAll(".sun-pick")].map((b) => { const r = b.querySelector("svg").getBoundingClientRect(); return { v: b.dataset.v, box: [r.x, r.y, r.width, r.height] }; }));
  const px = async (hide, boxes) => {
    if (hide) await p.addStyleTag({ content: hide });
    await p.waitForTimeout(60);
    const b64 = (await p.screenshot()).toString("base64");
    return p.evaluate(async ({ b64, boxes }) => {
      const img = new Image(); img.src = "data:image/png;base64," + b64; await img.decode();
      const cv = document.createElement("canvas"); cv.width = img.width; cv.height = img.height;
      const g = cv.getContext("2d", { willReadFrequently: true }); g.drawImage(img, 0, 0);
      return boxes.map(([x, y, w, h]) => {
        const d = g.getImageData(Math.max(0, Math.floor(x)), Math.max(0, Math.floor(y)), Math.max(1, Math.ceil(w)), Math.max(1, Math.ceil(h))).data;
        const out = []; for (let i = 0; i < d.length; i += 4 * 3) out.push([d[i], d[i + 1], d[i + 2]]);
        return out;
      });
    }, { b64, boxes });
  };
  const where = `${vp.width}px, dawn ${steps}, ${name}, ${lang}`;
  const withSuns = sunBoxes.length ? await px("", sunBoxes.map((s) => s.box)) : [];
  const bare = await px(".sky-content *, .sky-content *::before { color: transparent !important; } .glow-text { background: none !important; } .sun-up { visibility: hidden !important; } .choice-dot, .play-dot { visibility: hidden; }", [...read.flatMap((r) => r.lines), ...sunBoxes.map((s) => s.box)]);
  let i = 0;
  for (const r of read) {
    const under = r.lines.flatMap(() => bare[i++]);
    const min = Math.min(...r.colours.map((c) => Math.min(...under.map((s) => cr(c, s)))));
    n++;
    const seen = r.lit ? lit : plain;
    if (min < seen[0]) { seen[0] = min; seen[1] = `"${r.t}" at ${where}`; }
    if (min < (r.lit ? LIT : FLOOR)) ok(false, `"${r.t}" is ${min.toFixed(2)}:1 at ${where}`);
  }
  /* A sun is seen if enough of it, its own pixels, stands off the sky that
     was there without it. */
  sunBoxes.forEach((s, k) => {
    const before = bare[i + k], after = withSuns[k];
    const changed = after.map((c, j) => cr(c, before[j])).filter((r) => r > 1.06).sort((a, b) => b - a);
    suns.push({ v: s.v, where, at: changed.length ? changed[Math.floor(changed.length * 0.25)] : 1 });
  });
  await ctx.close();
}
/* Six at a time: they only wait on each other's paint. */
const queue = [...cases];
await Promise.all(Array.from({ length: 6 }, async () => { while (queue.length) await measure(queue.shift()); }));

ok(plain[0] >= FLOOR, `${n} pieces of text in ${cases.length} skies: the worst pixel is ${plain[0].toFixed(2)}:1, under ${plain[1]}`);
ok(lit[0] >= LIT, `the lit half of a heading: ${lit[0].toFixed(2)}:1 in its weakest colour, ${lit[1]}`);
for (const v of ["1", "2", "3", "4", "5"]) {
  const low = suns.filter((s) => s.v === v).sort((a, b) => a.at - b.at)[0];
  ok(low.at >= GRAPHIC, `sun ${v}: a quarter of it stands at ${low.at.toFixed(2)}:1 or more from the sky, at its worst (${low.where})`);
}
await browser.close();
console.log(fail ? `sky: ${fail} failed` : "sky: all passed");
process.exit(fail ? 1 : 0);
