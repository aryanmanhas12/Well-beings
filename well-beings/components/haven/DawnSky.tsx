import type { CSSProperties, ReactNode } from "react";
import { BloomSun } from "./BloomSun";

/**
 * The sky at the top of the safe place.
 *
 * It starts every day as night and gets lighter with each small thing the
 * person does for themselves: checking in, breathing, writing one good
 * thing. Five of those is a full sunrise. Nothing is ever taken away; a
 * skipped day is simply a new night, not a broken streak.
 *
 * All of the colour comes from one number, --dawn, registered with
 * @property in globals.css so the browser can interpolate it. Changing it
 * transitions the whole sky at once without React re-rendering anything
 * but a style attribute.
 *
 * WHAT IT HOLDS (December 2026). The sky used to be a picture with a
 * greeting on it, and the question it was there to ask came after it, in a
 * card of its own. Measured on ordinary phones, that card started below
 * the bottom of the screen in seven of eight cases: people opened Arun and
 * were asked nothing. So the question moved into the sky, and the sky has
 * four stages:
 *
 *   ask     the first question. Five suns over the hills are its answers.
 *   choose  the next question or two, as rows.
 *   reply   what the sky says back, with today's small things at its foot.
 *   still   the reply after thoughts of suicide: words, and room under
 *           them for the safety plan. Nothing to play, nothing to count.
 *
 * The stars are placed by hand rather than at random: random positions
 * differ between the server render and the client, and a sky that
 * rearranges itself on load is the opposite of calm. They keep to the
 * strip of sky over the hills, where there are never words; an early
 * version put a star on the dot of an "i" and it read as a typo, and a
 * later one put a star after "little" and it read as a comma.
 */
const STARS: [number, number, number, number][] = [
  [62, 10, 1.5, 0], [70, 26, 2, 1.2], [77, 8, 1.5, 2.4], [84, 20, 2, 0.6],
  [91, 9, 1.5, 3.1], [96, 30, 1.5, 1.8], [88, 40, 2, 2.2], [74, 44, 1.5, 0.3],
  [81, 55, 1.5, 1.5], [93, 60, 2, 2.8], [66, 58, 1.5, 0.9], [58, 34, 1.5, 2.6],
];

export type SkyStage = "ask" | "choose" | "reply" | "still";

export function DawnSky({
  dawn,
  stage,
  children,
  label,
}: {
  /** 0 = night, 1 = full sunrise. */
  dawn: number;
  stage: SkyStage;
  children?: ReactNode;
  /** Spoken description of the sky, for screen readers. */
  label: string;
}) {
  /* While it asks, the light is in the five suns, and the sky keeps half
     of its own: at a full sunrise the horizon is the same pink and orange
     as they are, and measured against it they were 1.6 to 2.9:1. The rest
     of the light comes back with the answer. */
  const light = stage === "ask" ? dawn * 0.5 : dawn;
  return (
    <section className="sky" data-stage={stage} data-full={dawn >= 1 ? "true" : undefined} style={{ "--dawn": light } as CSSProperties} aria-label={label}>
      <div className="sky-stars" aria-hidden="true">
        {STARS.map(([x, y, r, d], i) => (
          <span key={i} style={{ left: `${x}%`, top: `${y}%`, width: r * 2, height: r * 2, animationDelay: `${d}s` }} />
        ))}
      </div>
      <div className="sky-glow" aria-hidden="true" />
      <div className="sky-sun" aria-hidden="true">
        <BloomSun size={148} />
      </div>
      <Hills />
      <div className="sky-content">{children}</div>
    </section>
  );
}

/**
 * The ground at the foot of the sky.
 *
 * The horizon is the one place in the sky that is bright at sunrise, so
 * words cannot stand there. They stand on this instead: solid dark land,
 * the hills along its top edge, the suns coming up behind it. It is as
 * tall as whatever stands on it, so a long word or a bigger text size
 * makes more ground rather than a line of words in the light.
 */
export function Horizon({ children, foot }: { children?: ReactNode; foot?: ReactNode }) {
  return (
    <div className="horizon">
      <span className="land" aria-hidden="true">
        <Hills className="land-hills" />
      </span>
      {children}
      {foot && <div className="sky-foot">{foot}</div>}
    </div>
  );
}

export function Hills({ className = "sky-hills" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 400 90" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path className="hill-back" d="M0 52 C 60 30, 110 34, 170 48 S 290 26, 400 40 L 400 90 L 0 90 Z" />
      <path className="hill-front" d="M0 70 C 70 52, 140 58, 210 66 S 330 54, 400 62 L 400 90 L 0 90 Z" />
    </svg>
  );
}
