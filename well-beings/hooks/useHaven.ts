"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Arrival, careLevel, CareLevel, dailyPattern, dawnLevel, localDateKey, Score, Safety } from "@/lib/care";
import {
  CareTeam,
  clearHaven,
  downscalePhoto,
  EMPTY_HAVEN,
  guessRegion,
  HavenState,
  HopeItem,
  HopePath,
  loadHaven,
  loadPhotos,
  newId,
  Photo,
  SafetyPlan,
  saveHaven,
  savePhotos,
} from "@/lib/haven";
import type { Region } from "@/lib/types";
import type { MinuteRecord, MoveStatus } from "@/lib/minute";

/** A photo cap, not a storage estimate: eight is enough faces to scroll
    through in a bad minute and small enough to never crowd out the rest. */
export const MAX_PHOTOS = 8;

/** Six hours away counts as coming back rather than still being here. */
const RETURN_GAP_MS = 6 * 3_600_000;

export type DawnStep = "arrive" | "breathe" | "ground" | "grateful" | "hope" | "watch" | "plan" | "reach" | "tiny" | "letter" | "minute" | "move" | "reel";

export function useHaven() {
  const [state, setState] = useState<HavenState>(EMPTY_HAVEN);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [ready, setReady] = useState(false);
  /* Set once per load, from what was stored before this visit touched
     anything. Drives the "welcome back" greeting after a hard stretch, the
     one place the app acts like a caring contact rather than a tool. */
  const [returning, setReturning] = useState<{ after: CareLevel } | null>(null);
  /* The latest state for writers. Kept in step by `update` and the load
     effect, never assigned during render, so two writes in one event (a
     check-in and the dawn step it earns) build on each other instead of
     the second overwriting the first. */
  const stateRef = useRef(state);

  useEffect(() => {
    const loaded = loadHaven();
    const now = new Date();
    const prevLevel = careLevel(loaded.arrivals, now);
    const away = loaded.lastVisit ? now.getTime() - Date.parse(loaded.lastVisit) : 0;
    if (loaded.lastVisit && away > RETURN_GAP_MS && (prevLevel === "heavy" || prevLevel === "thoughts" || prevLevel === "urgent")) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setReturning({ after: prevLevel });
    }
    const today = localDateKey(now);
    const next: HavenState = {
      ...loaded,
      region: loaded.region ?? guessRegion(),
      dawn: loaded.dawn.date === today ? loaded.dawn : { date: today, steps: [] },
      lastVisit: now.toISOString(),
    };
    stateRef.current = next;
    setState(next);
    saveHaven(next);
    setPhotos(loadPhotos());
    setReady(true);
  }, []);

  /** Every write goes through here so storage and state never disagree. */
  const update = useCallback((fn: (s: HavenState) => HavenState) => {
    const next = fn(stateRef.current);
    stateRef.current = next;
    setState(next);
    saveHaven(next);
    return next;
  }, []);

  const markStep = useCallback(
    (step: DawnStep) => {
      update((s) => {
        const today = localDateKey(new Date());
        const steps = s.dawn.date === today ? s.dawn.steps : [];
        if (steps.includes(step)) return s.dawn.date === today ? s : { ...s, dawn: { date: today, steps } };
        return { ...s, dawn: { date: today, steps: [...steps, step] } };
      });
    },
    [update]
  );

  const addArrival = useCallback(
    (mood: Score, hope: Score, safety?: Safety): CareLevel => {
      const arrival: Arrival = { at: new Date().toISOString(), mood, hope, ...(safety ? { safety } : {}) };
      const next = update((s) => ({ ...s, arrivals: [...s.arrivals, arrival] }));
      markStep("arrive");
      setReturning(null);
      return careLevel(next.arrivals);
    },
    [update, markStep]
  );

  const addGoodThings = useCallback(
    (items: string[]) => {
      const clean = items.map((x) => x.trim()).filter(Boolean);
      if (!clean.length) return;
      const today = localDateKey(new Date());
      update((s) => {
        const existing = s.goodThings.find((g) => g.date === today);
        const goodThings = existing
          ? s.goodThings.map((g) => (g.date === today ? { ...g, items: [...g.items, ...clean] } : g))
          : [...s.goodThings, { date: today, items: clean }];
        return { ...s, goodThings };
      });
      markStep("grateful");
    },
    [update, markStep]
  );

  const addHope = useCallback(
    (item: Omit<HopeItem, "id" | "at">) => {
      update((s) => ({ ...s, hope: [...s.hope, { ...item, id: newId(), at: new Date().toISOString() }] }));
      markStep("hope");
    },
    [update, markStep]
  );

  const removeHope = useCallback((id: string) => update((s) => ({ ...s, hope: s.hope.filter((h) => h.id !== id) })), [update]);
  /* Undo: back where it was. Removing is one tap, so it can be taken back
     (web interface guidelines: a destructive action needs an undo). */
  const restoreHope = useCallback(
    (item: HopeItem, index: number) =>
      update((s) => {
        if (s.hope.some((h) => h.id === item.id)) return s;
        const hope = [...s.hope];
        hope.splice(Math.min(index, hope.length), 0, item);
        return { ...s, hope };
      }),
    [update]
  );

  const setLetter = useCallback(
    (text: string) => {
      update((s) => ({ ...s, letter: text.trim() ? { text: text.trim(), at: new Date().toISOString() } : null }));
      if (text.trim()) markStep("letter");
    },
    [update, markStep]
  );

  const setHopePath = useCallback(
    (path: Omit<HopePath, "at"> | null) => {
      const clean = path && (path.want.trim() || path.way.trim() || path.can.trim())
        ? { want: path.want.trim(), way: path.way.trim(), can: path.can.trim(), at: new Date().toISOString() }
        : null;
      update((s) => ({ ...s, hopePath: clean }));
      if (clean) markStep("hope");
    },
    [update, markStep]
  );

  const savePlan = useCallback(
    (plan: SafetyPlan) => {
      update((s) => ({ ...s, plan: { ...plan, updatedAt: new Date().toISOString() } }));
      markStep("plan");
    },
    [update, markStep]
  );

  /* One minute. The record holds ids of ready-made cards, so nothing a
     person typed is ever in it. */
  const addMinute = useCallback(
    (record: Omit<MinuteRecord, "at">) => {
      update((s) => ({ ...s, minutes: [...s.minutes, { ...record, at: new Date().toISOString() }] }));
      markStep("minute");
    },
    [update, markStep]
  );

  /** "Did it happen?" Answered once; "Not yet" leaves it open. */
  const setMoveStatus = useCallback(
    (index: number, status: MoveStatus) => {
      update((s) => ({
        ...s,
        minutes: s.minutes.map((r, i) => (i === index && r.move ? { ...r, move: { ...r.move, status, ...(status === "open" ? {} : { closedAt: new Date().toISOString() }) } } : r)),
      }));
      if (status === "done") markStep("move");
    },
    [update, markStep]
  );

  /** "Make it smaller": the same minute, a smaller move. */
  const swapMove = useCallback(
    (index: number, moveId: string) =>
      update((s) => ({ ...s, minutes: s.minutes.map((r, i) => (i === index && r.move ? { ...r, move: { ...r.move, id: moveId, status: "open" as const } } : r)) })),
    [update]
  );

  const markReelSeen = useCallback(
    (key: string) => {
      update((s) => (s.reelSeen === key ? s : { ...s, reelSeen: key }));
      markStep("reel");
    },
    [update, markStep]
  );

  const setCare = useCallback((care: CareTeam | null) => update((s) => ({ ...s, care })), [update]);
  const setRegion = useCallback((region: Region) => update((s) => ({ ...s, region })), [update]);
  const markIntroSeen = useCallback(() => update((s) => ({ ...s, introSeen: true })), [update]);

  const addPhoto = useCallback(
    /* Why it did not work, and not a sentence: the Hope room says it in the
       app's language (lib/words/hope.ts). */
    async (file: File, caption: string): Promise<{ ok: true } | { ok: false; reason: "full" | "unread" | "storage" }> => {
      if (photos.length >= MAX_PHOTOS) return { ok: false, reason: "full" };
      let src: string;
      try {
        src = await downscalePhoto(file);
      } catch {
        return { ok: false, reason: "unread" };
      }
      const next = [...photos, { id: newId(), src, caption: caption.trim(), at: new Date().toISOString() }];
      if (!savePhotos(next)) return { ok: false, reason: "storage" };
      setPhotos(next);
      markStep("hope");
      return { ok: true };
    },
    [photos, markStep]
  );

  const removePhoto = useCallback(
    (id: string) => {
      const next = photos.filter((p) => p.id !== id);
      savePhotos(next);
      setPhotos(next);
    },
    [photos]
  );

  /* Reads the photos as they are now, not as they were when the Undo was
     offered: that closure still held the removed photo, and restoring
     found it "already there" and did nothing. */
  const photosRef = useRef(photos);
  useEffect(() => {
    photosRef.current = photos;
  }, [photos]);
  const restorePhoto = useCallback((photo: Photo, index: number) => {
    const now = photosRef.current;
    if (now.some((p) => p.id === photo.id)) return;
    const next = [...now];
    next.splice(Math.min(index, next.length), 0, photo);
    if (savePhotos(next)) {
      photosRef.current = next;
      setPhotos(next);
    }
  }, []);

  const reset = useCallback(() => {
    clearHaven();
    const fresh = { ...EMPTY_HAVEN, introSeen: true, region: guessRegion() };
    stateRef.current = fresh;
    setState(fresh);
    setPhotos([]);
    setReturning(null);
  }, []);

  // "Delete all my data" in the lifestyle side of the app reaches here too.
  useEffect(() => {
    window.addEventListener("wellbeings:delete-all", reset);
    return () => window.removeEventListener("wellbeings:delete-all", reset);
  }, [reset]);

  const level = useMemo(() => careLevel(state.arrivals), [state.arrivals]);
  const latest = state.arrivals.length ? state.arrivals[state.arrivals.length - 1] : null;
  const pattern = useMemo(() => dailyPattern(state.arrivals), [state.arrivals]);
  const todayKey = localDateKey(new Date());
  const stepsToday = state.dawn.date === todayKey ? state.dawn.steps.length : 0;

  return {
    ready,
    state,
    photos,
    level,
    latest,
    pattern,
    returning,
    dawn: dawnLevel(stepsToday),
    stepsToday,
    goodToday: state.goodThings.find((g) => g.date === todayKey)?.items ?? [],
    addArrival,
    addGoodThings,
    addHope,
    removeHope,
    restoreHope,
    setLetter,
    setHopePath,
    savePlan,
    setCare,
    setRegion,
    markIntroSeen,
    markStep,
    addMinute,
    setMoveStatus,
    swapMove,
    markReelSeen,
    addPhoto,
    removePhoto,
    restorePhoto,
    reset,
  };
}

export type Haven = ReturnType<typeof useHaven>;
