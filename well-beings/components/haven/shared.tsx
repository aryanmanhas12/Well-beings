"use client";

import { useEffect, useState } from "react";
import { localDateKey } from "@/lib/care";
import { WHY, type WhyKey } from "@/lib/words/why";
import { useWords } from "../lang";

/**
 * The rooms. Three of them are in the tab bar: Home ("here"), Me and Talk
 * ("reach"). The other three are reached through a door: Watch from Home,
 * Hope and Plan from Me. The ids are older than the three tabs and stay as
 * they are, because Ooh's links, the guides' ?room= links and every goTo in
 * the app are written in them.
 */
export type HavenTab = "here" | "watch" | "me" | "hope" | "plan" | "reach";

export type HavenSection = "here" | "me" | "reach";

/** Which of the three tabs a room belongs to. */
export function sectionOf(tab: HavenTab): HavenSection {
  if (tab === "here" || tab === "watch") return "here";
  if (tab === "reach") return "reach";
  return "me";
}

/** Where a button elsewhere in the app can send someone. */
export type GoTo = (tab: HavenTab, view?: string) => void;

/** Sent by the header's "arun" wordmark: back to Here, from any room. */
export const HOME_EVENT = "arun:home";

/** "Take one minute" pressed in "Sit with me", which lives above the shell:
    the topic is in `detail`, and the shell opens the stage. */
export const MINUTE_EVENT = "arun:minute";

let running = false;

/**
 * The time, but only after mount.
 *
 * "Good evening" rendered on the server is rendered at build time, in UTC,
 * for everyone. Rendering a neutral greeting first and the real one after
 * hydration is the only way to say the right thing without a mismatch.
 *
 * Only the first time, though. A room opened later is told the time at once:
 * without it Home does not know that it was answered an hour ago, so it drew
 * the check-in question for an instant on every way back, and then swapped
 * it for the reply, which is a different height.
 */
export function useNow(): Date | null {
  const [now, setNow] = useState<Date | null>(() => (running ? new Date() : null));
  useEffect(() => {
    running = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNow((n) => n ?? new Date());
    const t = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(t);
  }, []);
  return now;
}

/**
 * The same pick all day, a different one tomorrow.
 *
 * Re-rolling a suggestion on every render makes the screen feel like a slot
 * machine; the same suggestion for a whole day, with an "another one"
 * button, feels like something that was chosen.
 */
export function dailyPick<T>(list: T[], salt: string, offset = 0, now: Date | null = null): T {
  /* Before mount there is no trustworthy "today" (the server's is the build
     machine's), so the first render is the same everywhere and the daily
     pick takes over once the clock is known. */
  if (!now) return list[offset % list.length];
  const key = localDateKey(now) + salt;
  let h = 0;
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0;
  return list[(h + offset) % list.length];
}

export function formatDay(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString(undefined, { day: "numeric", month: "short" });
}

/** "Why is this here?" One tap away, never in the way. */
export function Why({ part }: { part: WhyKey }) {
  const w = useWords(WHY);
  return (
    <details className="why">
      <summary>{w.summary}</summary>
      <p>{w[part]}</p>
    </details>
  );
}
