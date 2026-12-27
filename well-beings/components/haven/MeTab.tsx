"use client";

import { useState } from "react";
import type { Wellbeings } from "@/hooks/useWellbeings";
import type { Haven } from "@/hooks/useHaven";
import { planIsWritten } from "@/lib/haven";
import { lineFor } from "@/lib/daily-lines";
import { MINUTE_STRINGS, minuteLang, noticing, say } from "@/lib/minute";
import { ME } from "@/lib/words/me";
import { useWords } from "../lang";
import { HopeIcon, PlanIcon, ReachIcon, WatchIcon, HereIcon, CalmIcon } from "./icons";
import { dailyPick, formatDay, GoTo, useNow } from "./shared";

/**
 * Me: everything a person keeps here, and what it shows.
 *
 * One of the three tabs since November 2026. Before that the same things
 * were spread across Here, Hope and Plan, and the safety plan shared a tab
 * with a daily habit plan. Now there is one place for "mine": first what
 * is for a hard moment (the safety plan, the hope box, the note), then
 * what grows on steadier days, then what the check-ins and the minutes
 * show. Each row opens the room it always opened.
 *
 * Never split off (components/lazyParts.tsx): this is the way to the
 * safety plan, and it must open without a network.
 *
 * Nothing on this page is a score. "What your minutes show" is made of
 * the person's own taps, says so, and stays quiet until there are three
 * minutes to read (lib/minute.ts, noticing).
 */
export function MeTab({ wb, haven, goTo }: { wb: Wellbeings; haven: Haven; goTo: GoTo }) {
  const now = useNow();
  const [wordOffset, setWordOffset] = useState(0);
  const lang = minuteLang(wb.settings.lang);
  const ms = MINUTE_STRINGS[lang];
  const w = useWords(ME);
  const { state } = haven;
  const written = planIsWritten(state.plan);
  const box = state.hope.length + haven.photos.length;
  const good = state.goodThings.reduce((n, g) => n + g.items.length, 0);
  const notice = now ? noticing(state.minutes, now) : null;
  const today = now ? lineFor(now, wb.settings.lang) : null;
  const word = wordOffset === 0 && today ? today : dailyPick(w.right, "word", wordOffset, now);

  return (
    <div className="haven-stack me">
      <h1 className="room-title">{w.room}</h1>
      <p className="panel-lede room-lede">{w.lede}</p>

      <section className="panel" aria-labelledby="me-hard">
        <h2 id="me-hard">{w.hard}</h2>
        <div className="tools">
          <Row
            onClick={() => goTo("plan", written ? "use" : "edit")}
            glyph="glyph-sun"
            icon={<PlanIcon />}
            title={w.plan}
            sub={written ? w.planWritten(state.plan.updatedAt ? formatDay(state.plan.updatedAt) : "") : w.planNew}
          />
          <Row
            onClick={() => goTo("hope", "box")}
            glyph="glyph-pink"
            icon={<HopeIcon />}
            title={w.box}
            sub={box ? w.boxSome(box) : w.boxNone}
          />
          <Row
            onClick={() => goTo("hope", "note")}
            glyph="glyph-lilac"
            icon={<ReachIcon />}
            title={w.note}
            sub={state.letter ? w.noteSome(formatDay(state.letter.at)) : w.noteNone}
          />
        </div>
      </section>

      <section className="panel" aria-labelledby="me-grow">
        <h2 id="me-grow">{w.grow}</h2>
        <div className="tools">
          <Row
            onClick={() => goTo("hope", "path")}
            glyph="glyph-leaf"
            icon={<HereIcon />}
            title={w.path}
            sub={state.hopePath?.want ? state.hopePath.want : w.pathNone}
          />
          <Row onClick={() => goTo("hope", "good")} glyph="glyph-pink" icon={<CalmIcon />} title={w.good} sub={good ? w.goodSome(good) : w.goodNone} />
          {wb.profile ? (
            <Row onClick={() => goTo("plan", "daily")} glyph="glyph-sun" icon={<WatchIcon />} title={w.daily} sub={w.dailySub} />
          ) : wb.resumable ? (
            <Row onClick={wb.resumeChat} glyph="glyph-sun" icon={<WatchIcon />} title={w.half} sub={w.halfSub(wb.resumable.answered)} />
          ) : (
            <Row onClick={() => wb.startChat("quick")} glyph="glyph-sun" icon={<WatchIcon />} title={w.check} sub={w.checkSub} />
          )}
        </div>
        {!wb.profile && !wb.resumable && (
          <button type="button" className="btn btn-quiet" onClick={() => wb.startChat("detailed")} style={{ marginTop: 8 }}>
            {w.detailed}
          </button>
        )}
        {wb.resumable && (
          <button type="button" className="btn btn-quiet" onClick={wb.discardDraft} style={{ marginTop: 8 }}>
            {w.fresh}
          </button>
        )}
      </section>

      <section className="panel panel-sun" aria-labelledby="notice-title">
        <h2 id="notice-title">{ms.noticeTitle}</h2>
        {notice ? (
          <ul className="notice-list">
            {notice.lines.map((l, i) => (
              <li key={i}>{say(l, lang)}</li>
            ))}
          </ul>
        ) : (
          <p className="panel-lede">{ms.noticeEmpty}</p>
        )}
        <p className="why" style={{ marginTop: 10 }}>
          {ms.noticeOnly}
        </p>
        <button type="button" className="btn btn-soft" onClick={() => goTo("here")} style={{ marginTop: 10 }}>
          {ms.start}
        </button>
      </section>

      {state.arrivals.length >= 2 && <Pattern haven={haven} />}

      <section className="panel panel-lilac" id="me-words" aria-label={w.rightNow}>
        <p className="eyebrow">{wordOffset === 0 && today ? w.today : w.rightNow}</p>
        <p className="quote-line">{word}</p>
        <button type="button" className="btn btn-quiet" onClick={() => setWordOffset((n) => n + 1)}>
          {w.another}
        </button>
      </section>
    </div>
  );
}

function Row({ onClick, glyph, icon, title, sub }: { onClick: () => void; glyph: string; icon: React.ReactNode; title: string; sub: string }) {
  return (
    <button type="button" className="tool-row" onClick={onClick}>
      <span className={`tool-glyph ${glyph}`} aria-hidden="true">
        {icon}
      </span>
      <span>
        <strong>{title}</strong>
        <small>{sub}</small>
      </span>
    </button>
  );
}

function Pattern({ haven }: { haven: Haven }) {
  const days = haven.pattern;
  const w = useWords(ME);
  const logged = days.filter((d) => d.hope !== null);
  const low = logged.filter((d) => (d.hope ?? 5) <= 2).length;
  return (
    <section className="panel" aria-labelledby="pattern-title">
      <h2 id="pattern-title">{w.pattern}</h2>
      <p className="panel-lede">{w.patternLede}</p>
      <div className="pattern" role="img" aria-label={logged.length ? w.patternSaid(logged.length, low) : w.patternNone}>
        {days.map((d) => (
          <div key={d.date} className="pattern-day" data-v={d.hope ?? undefined} data-flag={d.thoughts} title={d.date} />
        ))}
      </div>
      <div className="pattern-legend" aria-hidden="true">
        <span>{w.ago}</span>
        <span>{w.now}</span>
      </div>
      <p className="why" style={{ marginTop: 10 }}>
        {w.patternNote}
      </p>
    </section>
  );
}

