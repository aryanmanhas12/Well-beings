"use client";

import dynamic from "next/dynamic";
import { type ComponentType, type ReactNode, useState } from "react";
import { createPortal } from "react-dom";
import { keepOffline } from "@/lib/keepOffline";
import { SHELL } from "@/lib/words/shell";
import { useWords } from "./lang";

/**
 * The parts of Arun that are not on the first screen, loaded as their own
 * files (Vercel's bundle-dynamic-imports rule): the wellbeing check and its
 * results, the Watch and Hope rooms, the daily plan, the game, the stage for
 * One minute and the reel, and "Sit with me".
 * Less script to read before the first screen answers a tap. (Settings
 * stays in: it is on every screen, holds "Delete all my data", and must
 * open the instant it is tapped. So does the video sheet: small, and it
 * opens straight from a tap on Here.)
 *
 * NOT split, on purpose: Here, the Plan room's safety plan, Reach out, the
 * urgent screen and the help dialog. Those hold the plan, the people and
 * the helpline numbers, and must never wait on a network that may be gone.
 *
 * Every split part is fetched as soon as the phone is idle after the page
 * opens (preloadParts, within a second), and a room's part is fetched the
 * moment a finger touches its tab (preloadRoom), so it is almost always
 * already here; the service worker keeps it for offline use, told by name
 * because on a first visit it was not running yet (lib/keepOffline.ts). If a tap does
 * beat it, a quiet placeholder holds the space. If it cannot arrive at all
 * (offline before it ever loaded), the place says so honestly and offers
 * to try again, instead of waiting for ever.
 */
function part<P extends object>(get: () => Promise<ComponentType<P>>, loading: () => ReactNode, offline: ComponentType<P>) {
  let here: ComponentType<P> | null = null;
  const fetchPart = () => get().then((C) => (here = C));
  const Waiting = dynamic<P>(() => fetchPart().catch(() => offline), { loading });
  /* A part that has arrived is drawn at once, without going through
     `dynamic` at all. That always shows its placeholder first, if only for
     an instant, and once React has shown a placeholder it holds the real
     thing back for 300 ms so that nothing flickers. So every one of these
     took a third of a second longer to open than it had to, the first time,
     on a phone that already had it. Chosen when it opens and not on every
     render, so it can never swap halfway through a conversation. */
  function Part(props: P) {
    const [Now] = useState(() => here);
    return Now ? <Now {...props} /> : <Waiting {...props} />;
  }
  return Object.assign(Part, { fetchPart });
}

function Loading() {
  const w = useWords(SHELL);
  return (
    <div className="part-loading" aria-busy="true" style={{ minHeight: 420 }}>
      <span className="sr-only">{w.loading}</span>
    </div>
  );
}

/* Offline before this part ever arrived: say so, keep the way to the plan
   and the numbers open, and let it try again when the signal is back. */
function Unavailable() {
  const w = useWords(SHELL);
  return (
    <section className="panel part-offline" role="status">
      <h2 style={{ fontSize: 20, margin: 0 }}>{w.offlineTitle}</h2>
      <p className="panel-lede" style={{ margin: "8px 0 12px" }}>
        {w.offlineBody}
      </p>
      <button type="button" className="btn btn-sun" onClick={() => window.location.reload()}>
        {w.retry}
      </button>
    </section>
  );
}
const room = () => <Loading />;

export const ChatScreen = part(() => import("./ChatScreen").then((m) => m.ChatScreen), room, Unavailable);
export const ResultsScreen = part(() => import("./ResultsScreen").then((m) => m.ResultsScreen), room, Unavailable);
export const WatchTab = part(() => import("./haven/WatchTab").then((m) => m.WatchTab), room, Unavailable);
export const HopeTab = part(() => import("./haven/HopeTab").then((m) => m.HopeTab), room, Unavailable);
export const AppScreen = part(() => import("./AppScreen").then((m) => m.AppScreen), room, Unavailable);

/* The game is the biggest part by far and only for those who tap Play;
   it is fetched when idle like the rest, so it works offline once seen.
   If it cannot arrive, the same honest message, over the screen. */
function GameLoading() {
  const w = useWords(SHELL);
  return createPortal(
    <div className="game-loading" aria-busy="true">
      <span>{w.loadingCity}</span>
    </div>,
    document.body,
  );
}
function GameOffline({ onClose }: { onClose: () => void }) {
  const w = useWords(SHELL);
  return createPortal(
    <div className="game-loading" role="status">
      <div style={{ maxWidth: 360, padding: 20, textAlign: "center" }}>
        <Unavailable />
        <button type="button" className="btn btn-quiet" onClick={onClose} style={{ color: "#FFD98A" }}>
          {w.backToWatch}
        </button>
      </div>
    </div>,
    document.body,
  );
}
export const ScoopsGame = part(() => import("./game/ScoopsGame").then((m) => m.ScoopsGame), () => <GameLoading />, GameOffline);

/* One minute and the reel. Their tiles and door are on Home, which is
   never split; what is split is the stage they open (and GSAP with it).
   Fetched when idle and again on a finger touching a tile, so a tap
   almost never waits. If it cannot arrive, the stage says so and the way
   back is one tap. */
function StageLoading() {
  const w = useWords(SHELL);
  return createPortal(
    <div className="game-loading stage-loading" aria-busy="true">
      <span className="sr-only">{w.loading}</span>
    </div>,
    document.body,
  );
}
function StageOffline({ onClose }: { onClose: () => void }) {
  const w = useWords(SHELL);
  return createPortal(
    <div className="game-loading" role="status">
      <div style={{ maxWidth: 360, padding: 20, textAlign: "center" }}>
        <Unavailable />
        <button type="button" className="btn btn-quiet" onClick={onClose} style={{ color: "#FFD98A" }}>
          {w.backToHome}
        </button>
      </div>
    </div>,
    document.body,
  );
}
const stage = () => <StageLoading />;

export const MinuteFlow = part(() => import("./minute/MinuteFlow").then((m) => m.MinuteFlow), stage, StageOffline);
export const ReelFlow = part(() => import("./minute/ReelFlow").then((m) => m.ReelFlow), stage, StageOffline);

/* "Sit with me" shows helplines when it hears something that needs them, so
   it is close to being one of the parts that must never wait. It can be a
   file of its own because the numbers do not wait with it: it opens under
   the crisis strip, and so do its two stand-ins. */
export const ListenerDialog = part(() => import("./ListenerDialog").then((m) => m.ListenerDialog), stage, StageOffline);

/** Fetched ahead of the tap. If it cannot be, the place itself will say so. */
const ahead = (p: { fetchPart: () => Promise<unknown> }) => p.fetchPart().catch(() => {});

let preloaded = false;
/** Fetch every split part once the phone is idle (bundle-preload, js-request-idle-callback). */
export function preloadParts() {
  if (preloaded || typeof window === "undefined") return;
  preloaded = true;
  const idle = (fn: () => void, timeout: number) => {
    if ("requestIdleCallback" in window) window.requestIdleCallback(fn, { timeout });
    else setTimeout(fn, 600);
  };
  /* The stage for One minute and the reel brings GSAP with it (123 KB
     before compression). Fetched with the rest, it added about 80 ms of
     script on a phone slowed 4x to the second in which the page is still
     waking up (measured: 329 ms of script at load before it, 409 ms
     with). Nobody can tap a tension tile in that second, so it waits for
     a later idle moment, and a finger on a tile or the door fetches it at
     once anyway (preloadRoom). It is still here within a few seconds of a
     first visit, which is what makes it work offline afterwards. */
  /* One at a time, each in its own idle moment: together they were a
     single task of about 100 ms on that slowed phone. */
  const later = () => void ahead(MinuteFlow).then(() => idle(() => void ahead(ReelFlow).then(keepOffline), 2000));
  idle(() => void Promise.all([ChatScreen, ResultsScreen, WatchTab, HopeTab, AppScreen, ScoopsGame, ListenerDialog].map(ahead)).then(keepOffline), 1000);
  setTimeout(() => idle(later, 3000), 3500);
  /* A new version of the worker starts with nothing in it. */
  if ("serviceWorker" in navigator) navigator.serviceWorker.addEventListener("controllerchange", keepOffline);
}

/** A finger on a room's tab: fetch that room now (bundle-preload, on intent). */
export function preloadRoom(name: string) {
  const p = { watch: WatchTab, hope: HopeTab, minute: MinuteFlow, reel: ReelFlow, listener: ListenerDialog }[name];
  if (p) void ahead(p);
}
