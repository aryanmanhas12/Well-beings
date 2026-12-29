/**
 * What every end-to-end suite shares: the browser, where the built site
 * is served, and axe for the accessibility scans.
 *
 * The suites drive the real static export (out/, built with
 * NEXT_PUBLIC_BASE_PATH=/Well-beings) in a real Chromium, because most of
 * what has broken in Arun was invisible to anything that did not: a tap
 * swallowed on iPhone, a sunrise out of step with its music, a line of
 * Ooh stuck behind a glow. `npm run e2e` runs them all (e2e/run.mjs).
 */
import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export { chromium } from "playwright-core";

const here = dirname(fileURLToPath(import.meta.url));
export const APP = join(here, "..");
export const OUT = join(APP, "out");
export const PORT = Number(process.env.E2E_PORT || 8099);
export const ORIGIN = `http://127.0.0.1:${PORT}`;
export const BASE = `${ORIGIN}/Well-beings/`;
export const LAB = `${ORIGIN}/lab/`;

/* The browser: PW_CHROME wins; then the one preinstalled in Claude's cloud
   container; then Playwright's own (npx playwright-core install chromium). */
const LOCAL = "/opt/pw-browsers/chromium";
export const EXE = process.env.PW_CHROME || (existsSync(LOCAL) ? LOCAL : undefined);
export const LAUNCH = { executablePath: EXE, args: ["--no-sandbox"] };

const require = createRequire(import.meta.url);
export const AXE = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");

/**
 * Go to a room the way a person does.
 *
 * Three tabs since November 2026: Home, Me, Talk. Watch is a door on Home;
 * Hope and Plan are rows in Me. The suites were written when each room had
 * its own tab, and they still say which room they want; this takes the
 * real path there, so every suite also proves the path exists.
 */
export async function goRoom(p, room) {
  const tab = (name) => p.locator(".tabbar").getByRole("button", { name, exact: true }).click();
  if (room === "here") await tab("Home");
  else if (room === "me") await tab("Me");
  else if (room === "reach") await tab("Talk");
  else if (room === "watch") {
    await tab("Home");
    await p.locator(".door", { hasText: "Talks and stories" }).click();
  } else if (room === "hope") {
    await tab("Me");
    await p.locator(".me .tool-row", { hasText: "My hope path" }).click();
  } else if (room === "plan") {
    await tab("Me");
    await p.locator(".me .tool-row", { hasText: "My safety plan" }).click();
  } else throw new Error(`no such room: ${room}`);
}

/**
 * The scripts, styles and fonts a built page names, read the way
 * public/sw.js reads them (cacheAssetsOf) when it caches a page whole:
 * every <script> and <link> under /_next/static/ except noModule ones.
 */
export function namedAssets(html) {
  const urls = new Set();
  for (const tag of html.match(/<(?:script|link)\b[^>]*>/gi) || []) {
    if (/\bnomodule\b/i.test(tag)) continue;
    const m = tag.match(/\b(?:src|href)="([^"]*\/_next\/static\/[^"]+)"/);
    if (m) urls.add(m[1]);
  }
  return [...urls];
}

/** Which room is on screen: here, watch, me, hope, plan or reach. */
export const roomOf = (p) => p.evaluate(() => document.querySelector("main.haven")?.className.match(/haven-(\w+)/)?.[1] ?? null);

/* One page, looked at: nothing wider than the screen, nothing to press
   that is too small for a thumb or too short for its own words, nothing
   under 12px as it is seen (larger text is a zoom, so a style's 11px can
   be 15 on the glass). */
export const auditor = (page, width, problems, tally) => async (label) => {
  const p = page(), wide = width();
  tally.checks++;
  const r = await p.evaluate(() => {
    const doc = document.documentElement;
    const over = doc.scrollWidth - doc.clientWidth;
    const offenders = [];
    if (over > 0) for (const el of document.querySelectorAll("body *")) { const b = el.getBoundingClientRect(); if (b.right > doc.clientWidth + 1 && getComputedStyle(el).position !== "fixed" && b.width > 0) offenders.push(el.tagName + "." + [...el.classList].join(".")); }
    const small = [];
    /* The stage is a fixed layer, so the page's own width says nothing
       about it: anything of its that carries words or can be pressed
       must sit inside the screen. */
    for (const el of document.querySelectorAll(".stage button, .stage p, .stage h2, .stage blockquote, .stage summary")) { const b = el.getBoundingClientRect(); if (b.width > 0 && (b.right > doc.clientWidth + 1 || b.left < -1)) offenders.push("stage " + el.tagName + "." + [...el.classList].join(".")); }
    /* Cut off by a box that hides what does not fit, so the page itself is
       no wider. A box that scrolls sideways is not that, and neither is
       the text kept for screen readers. Words are measured as words: a
       line can run out of a box that fits. */
    const range = document.createRange();
    const inside = (el, b) => {
      for (let a = el; a && a !== document.body; a = a.parentElement) {
        const s = getComputedStyle(a);
        if (s.clipPath !== "none" || s.clip !== "auto" || s.position === "fixed") return true;
        if (s.overflowX === "visible") continue;
        if (/auto|scroll/.test(s.overflowX) && a.scrollWidth > a.clientWidth + 1) return true;
        const c = a.getBoundingClientRect();
        /* Wrapped onto a line the box does not show: hidden, not cut off. */
        if (s.overflowY !== "visible" && (b.top >= c.bottom - 1 || b.bottom <= c.top + 1)) return true;
        return b.right <= c.right + 1 && b.left >= c.left - 1;
      }
      return b.right <= doc.clientWidth + 1 && b.left >= -1;
    };
    for (const el of document.querySelectorAll("main *, .dialog *, .crisis-strip *, header *, .tabbar *, .game *, .stage *, .urgent *, .listener *")) {
      if (el.closest("svg, [aria-hidden='true'], .sr-only") || getComputedStyle(el).visibility === "hidden") continue;
      const said = [...el.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim());
      for (const n of said) { range.selectNodeContents(n); const b = range.getBoundingClientRect(); if (b.width > 1 && !inside(el, b)) offenders.push(`cut off "${n.textContent.trim().slice(0, 24)}"`); }
      if (!said.length && el.matches("button, a, input, select, textarea")) { const b = el.getBoundingClientRect(); if (b.width && !inside(el.parentElement, b)) offenders.push(`cut off ${el.tagName} "${(el.getAttribute("aria-label") || el.id).slice(0, 24)}"`); }
    }
    for (const el of document.querySelectorAll("main button, main a.btn, .tabbar button, .nav button, .call-btn, .stage button, .dialog button, .dialog a.btn, .urgent button, .urgent a.btn, [aria-label='Guided tour'] button")) {
      const b = el.getBoundingClientRect(); if (!b.width || getComputedStyle(el).visibility === "hidden") continue;
      if (b.height < 40 || b.width < 40) small.push(`${(el.textContent || el.getAttribute("aria-label") || "").trim().slice(0, 24)} ${Math.round(b.width)}x${Math.round(b.height)}`);
    }
    /* Words that run out of the top or the bottom of what they are on:
       every row of Settings did it, on every phone, and nothing asked. */
    const spills = [];
    for (const el of document.querySelectorAll("main button, main a.btn, .tabbar button, .stage button, .dialog button, .dialog a.btn, .urgent a, .urgent button")) {
      const b = el.getBoundingClientRect(); if (!b.width || getComputedStyle(el).visibility === "hidden") continue;
      const words = document.createTreeWalker(el, 4);
      for (let n = words.nextNode(); n; n = words.nextNode()) {
        if (!n.textContent.trim() || n.parentElement.closest(".sr-only, .ooh-name")) continue;
        range.selectNodeContents(n); const w = range.getBoundingClientRect();
        if (w.height && (w.bottom > b.bottom + 2 || w.top < b.top - 2)) { spills.push(`"${n.textContent.trim().slice(0, 24)}" ${Math.round(Math.max(w.bottom - b.bottom, b.top - w.top))}px out of its button`); break; }
      }
    }
    const tiny = [];
    for (const el of document.querySelectorAll("body *")) { if (!el.childNodes.length || ![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue; const fs = Math.round(parseFloat(getComputedStyle(el).fontSize) * (el.currentCSSZoom ?? 1) * 10) / 10; if (fs < 12) tiny.push(`${el.textContent.trim().slice(0, 20)} ${fs}px`); }
    /* Two pieces of text side by side with nothing between them read as one
       word: the guides' cards said "SleepHow sleep regularity" for months. */
    const joined = [];
    for (const el of document.querySelectorAll("body span, body a, body strong, body em, body b, body small")) {
      const next = el.nextSibling;
      if (!next || next.nodeType !== 1 || !/[\p{L}\p{N}.!?]$/u.test(el.textContent) || !/^[\p{L}\p{N}]/u.test(next.textContent)) continue;
      if (getComputedStyle(el).display !== "inline" || getComputedStyle(next).display !== "inline") continue;
      const a = [...el.getClientRects()].pop(), b = next.getClientRects()[0];
      if (a && b && a.width && b.width && b.left - a.right < 2 && b.left >= a.right - 2 && b.top < a.bottom && b.bottom > a.top) joined.push(`"${el.textContent.slice(-14)}${next.textContent.slice(0, 14)}"`);
    }
    /* A browser from before 2025 makes a size container the frame of what is
       fixed inside it, so a layer over the whole screen would cover one
       room. This one does not, and would never show it. */
    const framed = [];
    for (const el of document.querySelectorAll("body *")) { if (getComputedStyle(el).position !== "fixed") continue; for (let a = el.parentElement; a; a = a.parentElement) if (getComputedStyle(a).containerType !== "normal") { framed.push(`${el.tagName}.${[...el.classList].join(".")} in .${[...a.classList].join(".")}`); break; } }
    return { over, joined: [...new Set(joined)].slice(0, 5), framed: [...new Set(framed)].slice(0, 5), offenders: [...new Set(offenders)].slice(0, 5), spills: [...new Set(spills)].slice(0, 5), small: [...new Set(small)].slice(0, 8), tiny: [...new Set(tiny)].slice(0, 5) };
  });
  if (r.over > 0 || r.offenders.length) problems.push(`${wide}px ${label}: horizontal overflow ${r.over}px ${r.offenders.join(", ")}`);
  if (r.joined.length) problems.push(`${wide}px ${label}: words run together: ${r.joined.join(", ")}`);
  if (r.framed.length) problems.push(`${wide}px ${label}: fixed inside a container: ${r.framed.join(", ")}`);
  if (r.spills.length) problems.push(`${wide}px ${label}: ${r.spills.join(" | ")}`);
  if (r.small.length && wide < 768) problems.push(`${wide}px ${label}: small targets ${r.small.join(" | ")}`);
  if (r.tiny.length) problems.push(`${wide}px ${label}: text under 12px ${r.tiny.join(" | ")}`);
};
