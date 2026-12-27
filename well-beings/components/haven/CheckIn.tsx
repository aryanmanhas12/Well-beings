"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { CareLevel, Safety, Score } from "@/lib/care";
import { shouldAskSafety } from "@/lib/care";
import type { HomeStrings } from "@/lib/homeWords";
import { BloomSun } from "./BloomSun";
import { Horizon } from "./DawnSky";

/**
 * "How are you arriving?"
 *
 * Two taps, and a third only when it matters. People do not open a comfort
 * app to fill in a form, and the research on app use says most people will
 * give an app one or two visits at most (a median of 3.3% still using a
 * mental-health app after 30 days: Baumel et al. 2019, JMIR,
 * doi:10.2196/14567). So the check-in has to be over in seconds and every
 * visit has to be worth it on its own, not as a down payment on a streak.
 *
 * Mood and hope are asked separately because they come apart: someone can
 * feel "okay" today and see no way forward at all, and it is the second of
 * those that the app most needs to hear.
 *
 * WHERE IT IS (December 2026). It lives in the sky, not in a card under
 * it, because on ordinary phones the card was off the bottom of the screen
 * (see DawnSky.tsx). The five answers to the first question are five suns
 * over the hills: a closed bud still half behind the ridge for "Really
 * heavy", a full bloom high up for "Good". The picture is the scale, so
 * someone who does not feel like reading can still answer; the words under
 * it are the same words as before, because lib/care.ts and the words'
 * translations are written round them.
 *
 * The next two questions are rows, not suns. "I can't see a way forward"
 * is a sentence and has to be read; and nothing about the direct question
 * should be a picture.
 */
export type CheckInStep = "mood" | "hope" | "safety";

const SCORES: Score[] = [1, 2, 3, 4, 5];

/* How far each sun has opened, and its colours: night violet to a full
   bloom. Sizes and heights are in the CSS (.sun-pick), where a wide screen
   can change them. */
const SUNS: Record<Score, { open: number; sun: string; core: string; a: string; b: string }> = {
  1: { open: 0.24, sun: "#B09AE6", core: "#C9B8F0", a: "#937AD0", b: "#8169BF" },
  2: { open: 0.44, sun: "#C49AE2", core: "#D8B8EF", a: "#976FCB", b: "#815FB8" },
  3: { open: 0.64, sun: "#F59DBE", core: "#FBC0D6", a: "#C878B4", b: "#A874CF" },
  4: { open: 0.84, sun: "#FFB26B", core: "#FFD0A0", a: "#FF8FAE", b: "#B68CF2" },
  5: { open: 1, sun: "#FFC857", core: "#FFE3A1", a: "#FF7AB0", b: "#B794FF" },
};

export function CheckIn({
  step,
  onStep,
  onSubmit,
  returning,
  opened,
  foot,
  words: w,
}: {
  step: CheckInStep;
  onStep: (s: CheckInStep) => void;
  onSubmit: (mood: Score, hope: Score, safety?: Safety) => CareLevel;
  /** Back after a hard stretch: greeted first, then asked how it is now. */
  returning: boolean;
  /** Opened by a tap ("Check in again"), so the question takes the focus. */
  opened: boolean;
  /** What stands on the ground under the suns: "Not right now". */
  foot: ReactNode;
  words: HomeStrings;
}) {
  const [mood, setMood] = useState<Score | null>(null);
  const [hope, setHope] = useState<Score | null>(null);
  const questionRef = useRef<HTMLHeadingElement | null>(null);

  /* Move focus to each new question so a screen-reader user hears it, and a
     keyboard user is not left on a button that no longer exists. Skipped on
     the first step of a page load, so arriving does not move anything. */
  const first = useRef(!opened);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    questionRef.current?.focus({ preventScroll: true });
  }, [step]);

  function pickMood(v: Score) {
    setMood(v);
    onStep("hope");
  }

  function pickHope(v: Score) {
    setHope(v);
    if (mood !== null && shouldAskSafety(mood, v)) onStep("safety");
    else if (mood !== null) onSubmit(mood, v);
  }

  function pickSafety(v: Safety) {
    if (mood !== null && hope !== null) onSubmit(mood, hope, v);
  }

  if (step === "mood")
    return (
      <div className="checkin-step" key="mood" role="group" aria-labelledby={returning ? "ask-q ask-sub" : "ask-q"} aria-describedby={returning ? undefined : "ask-sub"}>
        <h1 id="ask-q" className="sky-title checkin-q" ref={questionRef} tabIndex={-1}>
          {returning ? w.backTitle : w.arriving}
        </h1>
        <p id="ask-sub" className="sky-sub">
          {returning ? w.backSub : w.askSub}
        </p>
        <Horizon foot={foot}>
          <div className="sun-row">
            {SCORES.map((v) => (
              <button key={v} type="button" className="sun-pick" data-v={v} data-answer="select" aria-pressed={mood === v} onClick={() => pickMood(v)}>
                <span
                  className="sun-up"
                  aria-hidden="true"
                  style={{ "--bloom-sun": SUNS[v].sun, "--bloom-core": SUNS[v].core, "--bloom-a": SUNS[v].a, "--bloom-b": SUNS[v].b } as CSSProperties}
                >
                  <BloomSun open={SUNS[v].open} />
                </span>
                <span className="sun-word">{w.mood[v]}</span>
              </button>
            ))}
          </div>
        </Horizon>
      </div>
    );

  if (step === "hope")
    return (
      <div className="checkin-step" key="hope" role="group" aria-labelledby="ask-q">
        <h1 id="ask-q" className="sky-q checkin-q" ref={questionRef} tabIndex={-1}>
          {w.days}
        </h1>
        <div className="choices">
          {SCORES.map((v) => (
            <button key={v} type="button" className="choice" aria-pressed={hope === v} onClick={() => pickHope(v)}>
              <span className="choice-dot" data-v={v} aria-hidden="true" />
              {w.hope[v]}
            </button>
          ))}
        </div>
      </div>
    );

  return (
    <div className="checkin-step" key="safety" role="group" aria-labelledby="ask-q" aria-describedby="ask-note">
      <h1 id="ask-q" className="sky-q sky-q-long checkin-q" ref={questionRef} tabIndex={-1}>
        {w.safetyQ}
      </h1>
      <div className="choices">
        <button type="button" className="choice" onClick={() => pickSafety("no")}>
          {w.safetyNo}
        </button>
        <button type="button" className="choice" onClick={() => pickSafety("thoughts")}>
          {w.safetyThoughts}
        </button>
        <button type="button" className="choice" onClick={() => pickSafety("unsafe")}>
          {w.safetyUnsafe}
        </button>
      </div>
      <p id="ask-note" className="sky-note">
        {w.safetyNote}
      </p>
    </div>
  );
}
