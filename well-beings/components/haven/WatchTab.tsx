"use client";

import { useEffect, useState } from "react";
import type { Haven } from "@/hooks/useHaven";
import { useBackStep } from "@/hooks/useBackStep";
import { MAKER_VIDEOS, VIDEO_GROUPS, VIDEOS, videoHeadline, type Video } from "@/lib/havenContent";
import type { Lang } from "@/lib/i18n";
import { WATCH } from "@/lib/words/watch";
import { WHY } from "@/lib/words/why";
import { useEnglishTag, useWords } from "../lang";
import { Breathe } from "./Breathe";
import { PlayIcon } from "./icons";
import { SCENE_BG, SceneArt } from "./SceneArt";
import { Why } from "./shared";
import { GamePoster } from "../game/GamePoster";
import { ScoopsGame } from "../lazyParts";

/**
 * Videos first, because for a lot of people on a bad night a voice and a
 * face do more than a list of techniques, and because stories of getting
 * through are one of the few media effects on suicidal thinking with
 * randomised evidence behind it (see lib/havenContent.ts).
 *
 * The top is a deck of four scenes, one talk each, that swipes sideways.
 * Under it, shelves by what someone needs. At the bottom, the two things
 * that work with no connection and no screen to watch: breathing and
 * grounding.
 */
export function WatchTab({
  haven,
  view,
  lang,
  openVideo,
  openUrgent,
}: {
  haven: Haven;
  view?: string;
  lang: Lang;
  openVideo: (v: Video) => void;
  openUrgent: () => void;
}) {
  const [playing, setPlaying] = useState(false);
  const closeGame = () => setPlaying(false);
  useBackStep(playing, closeGame);
  const w = useWords(WATCH);
  const why = useWords(WHY);
  /* Titles and speakers stay as YouTube has them, so they are marked as the
     language they are in. */
  const english = useEnglishTag();
  const said = (v: Video) => (v.lang === "hi" ? "hi" : english);
  useEffect(() => {
    if (!view) return;
    document.getElementById(`watch-${view}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [view]);

  const showHindi = lang !== "en" || haven.state.region === "in";
  const all = [...VIDEOS, ...MAKER_VIDEOS].filter((v) => !v.lang || v.lang === "en" || showHindi);
  const featured = all.filter((v) => v.scene);

  return (
    <div className="haven-stack">
      <div>
        <h1 className="tab-title">{w.room}</h1>
        <p className="panel-lede" style={{ margin: "4px 0 0" }}>
          {w.lede}
        </p>
      </div>

      <ul className="deck" aria-label={w.deck}>
        {featured.map((v, i) => (
          <li key={v.id} className="scene" style={{ background: SCENE_BG[v.scene!.kind] }}>
            <SceneArt kind={v.scene!.kind} className="scene-art" />
            <div className="scene-body">
              <p className="scene-kicker">{w.place(i + 1, featured.length)}</p>
              <h2 className="scene-title">{videoHeadline(v, lang)}</h2>
              <p className="scene-by" lang={said(v)}>
                {v.title} · {v.by}
              </p>
              <button type="button" className="btn btn-sun scene-play" onClick={() => openVideo(v)} aria-label={w.watchThis(v.title)}>
                <span className="play-dot" aria-hidden="true">
                  <PlayIcon width={12} height={12} />
                </span>
                {w.watch}
              </button>
            </div>
          </li>
        ))}
      </ul>
      <p className="deck-hint" aria-hidden="true">
        {w.swipe}
      </p>

      {VIDEO_GROUPS.map((g) => {
        const vids = all.filter((v) => v.group === g);
        if (!vids.length) return null;
        return (
          <section key={g} aria-labelledby={`shelf-${g}`} className="shelf">
            <h2 id={`shelf-${g}`} className="shelf-title">
              {w.shelves[g]}
            </h2>
            <ul className="shelf-row">
              {vids.map((v) => (
                <li key={v.id} lang={said(v)}>
                  <button type="button" className="tile" onClick={() => openVideo(v)}>
                    <span className="tile-thumb" style={{ background: `linear-gradient(145deg, ${v.tint[0]}, ${v.tint[1]})` }} aria-hidden="true">
                      <span className="tile-play">
                        <PlayIcon width={12} height={12} />
                      </span>
                    </span>
                    <span className="tile-title">{v.title}</span>
                    <span className="tile-by">
                      {v.by} · {v.length}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        );
      })}

      <section className="panel" aria-labelledby="why-watch">
        <h2 id="why-watch" style={{ fontSize: 17 }}>
          {w.whyStories}
        </h2>
        <p className="panel-lede" style={{ marginBottom: 0 }}>
          {why.watch}
        </p>
      </section>

      <h2 className="tab-title" style={{ fontSize: 24, marginTop: 8 }}>
        {w.cant}
      </h2>

      <section className="panel panel-lilac" id="watch-breathe" aria-labelledby="breathe-title">
        <h2 id="breathe-title">{w.breathe}</h2>
        <p className="panel-lede">{w.breatheLede}</p>
        <Breathe onDone={() => haven.markStep("breathe")} />
        <Why part="breathe" />
      </section>

      <section className="panel panel-sun" id="watch-ground" aria-labelledby="ground-title">
        <h2 id="ground-title">{w.ground}</h2>
        <p className="panel-lede">{w.groundLede}</p>
        <Grounding onDone={() => haven.markStep("ground")} />
      </section>

      {/* Distraction is a real step in a safety plan ("things that take my
          mind off it"), and a few silly minutes can be exactly that. */}
      <section className="panel panel-pink" id="watch-play" aria-labelledby="play-title">
        <h2 id="play-title">Scoops &amp; Snowballs</h2>
        <p className="panel-lede">{w.gameLede}</p>
        <GamePoster />
        <button type="button" className="btn btn-sun play-cta fx-orbit-host" onClick={() => setPlaying(true)}>
          <span className="fx-orbit" aria-hidden="true">
            <span />
          </span>
          {w.gamePlay}
          <span className="play-dot" aria-hidden="true">
            <PlayIcon width={12} height={12} />
          </span>
        </button>
        <p className="play-note">{w.gameNote}</p>
      </section>
      {playing && <ScoopsGame onClose={closeGame} openUrgent={openUrgent} />}
    </div>
  );
}

function Grounding({ onDone }: { onDone: () => void }) {
  const [i, setI] = useState(-1);
  const w = useWords(WATCH);
  if (i < 0) {
    return (
      <button type="button" className="btn btn-sun" onClick={() => setI(0)}>
        {w.start}
      </button>
    );
  }
  if (i >= w.senses.length) {
    return (
      <div role="status">
        <p className="quote-line">{w.here}</p>
        <button type="button" className="btn btn-quiet" onClick={() => setI(0)}>
          {w.again}
        </button>
      </div>
    );
  }
  const [ask, hint] = w.senses[i];
  const last = i + 1 >= w.senses.length;
  return (
    <div className="checkin-step" key={i} aria-live="polite">
      <p className="ground-n" aria-hidden="true">
        {w.senses.length - i}
      </p>
      <p className="quote-line">{ask}</p>
      <p className="panel-lede" style={{ marginTop: 6 }}>
        {hint}
      </p>
      <div className="btn-row">
        <button
          type="button"
          className="btn btn-sun"
          onClick={() => {
            if (last) onDone();
            setI(i + 1);
          }}
        >
          {last ? w.done : w.next}
        </button>
        <button type="button" className="btn btn-quiet" onClick={() => setI(-1)}>
          {w.stop}
        </button>
      </div>
    </div>
  );
}
