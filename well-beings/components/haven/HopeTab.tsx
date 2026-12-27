"use client";

import { useEffect, useRef, useState } from "react";
import { MAX_PHOTOS, type Haven } from "@/hooks/useHaven";
import { mentionsCrisis } from "@/lib/crisis";
import { VoiceButton } from "../VoiceButton";
import { localDateKey } from "@/lib/care";
import { ArunMark } from "../ArunMark";
import type { HopeKind } from "@/lib/haven";
import { HOPE } from "@/lib/words/hope";
import { useWords } from "../lang";
import { formatDay, GoTo, Why } from "./shared";
import { BloomSun } from "./BloomSun";

type View = "path" | "good" | "box" | "note";
const VIEWS: View[] = ["path", "good", "box", "note"];
const KINDS: HopeKind[] = ["people", "ahead", "moments", "through", "words", "sounds"];

/**
 * The things worth holding onto, kept where a bad minute can reach them.
 *
 * Four parts. The hope path is one small goal, one way to it, and one
 * reason to believe you can. Good things are the daily practice. The hope box is the
 * collection: people, plans, memories, proof of hard times survived, songs,
 * photos. The note is a letter from a steadier day to a heavier one, and
 * the app puts it in front of the person on a low check-in.
 *
 * Anything written here is checked for words that suggest someone is in
 * danger, the same check the journal has always had, and if it trips, the
 * app offers help instead of silently filing the words away.
 */
export function HopeTab({ haven, view, goTo, lang }: { haven: Haven; view?: string; goTo: GoTo; lang: string }) {
  const [tab, setTab] = useState<View>(view === "box" || view === "note" || view === "good" ? view : "path");
  const [flagged, setFlagged] = useState(false);
  const w = useWords(HOPE);

  const check = (text: string) => {
    if (mentionsCrisis(text)) setFlagged(true);
  };

  return (
    <div className="haven-stack">
      <HopeHero />
      <div className="subnav" id="hope-sections" role="group" aria-label={w.sections}>
        {VIEWS.map((id) => (
          <button key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id)}>
            {w.tabs[id]}
          </button>
        ))}
      </div>

      {flagged && (
        <section className="panel panel-pink" role="status" aria-labelledby="flag-title">
          <h2 id="flag-title">{w.flagged}</h2>
          <p className="panel-lede">{w.flaggedBody}</p>
          <div className="btn-row">
            <button type="button" className="btn btn-sun" onClick={() => goTo("reach")}>
              {w.flaggedTalk}
            </button>
            <button type="button" className="btn btn-soft" onClick={() => goTo("plan", "use")}>
              {w.flaggedPlan}
            </button>
            <button type="button" className="btn btn-quiet" onClick={() => setFlagged(false)}>
              {w.flaggedOk}
            </button>
          </div>
        </section>
      )}

      {tab === "path" && <HopePathForm haven={haven} check={check} />}
      {tab === "good" && <GoodThings haven={haven} check={check} lang={lang} />}
      {tab === "box" && <HopeBox haven={haven} check={check} />}
      {tab === "note" && <Letter haven={haven} check={check} lang={lang} />}
    </div>
  );
}

function GoodThings({ haven, check, lang }: { haven: Haven; check: (t: string) => void; lang: string }) {
  const [items, setItems] = useState(["", "", ""]);
  const [saved, setSaved] = useState(false);
  const w = useWords(HOPE);
  const days = [...haven.state.goodThings].sort((a, b) => (a.date < b.date ? 1 : -1));
  const total = days.reduce((n, d) => n + d.items.length, 0);
  /* The logo's rays, from the Arun logo canvas: the middle one is always
     lit and each good thing kept since Monday lights one more. It counts
     what was noticed, never the days that were missed, so there is nothing
     to break. */
  const week = mondayKey(new Date());
  const lit = Math.min(RAYS - 1, days.filter((d) => d.date >= week).reduce((n, d) => n + d.items.length, 0));

  return (
    <>
      <section className="panel panel-pink" aria-labelledby="three-title">
        <div className="rays-week">
          <ArunMark width={96} lit={lit} />
          <p className="rays-note">
            {lit >= RAYS - 1 ? w.raysFull : w.rays(lit + 1, RAYS)}
          </p>
        </div>
        <h2 id="three-title">{w.good}</h2>
        <p className="panel-lede">{w.goodLede}</p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const clean = items.filter((x) => x.trim());
            if (!clean.length) return;
            clean.forEach(check);
            haven.addGoodThings(clean);
            setItems(["", "", ""]);
            setSaved(true);
          }}
        >
          {items.map((v, i) => (
            <div key={i} className="input-voice-row" style={{ marginBottom: 8 }}>
              <label htmlFor={`good-${i}`} className="sr-only">
                {w.goodLabel(i + 1)}
              </label>
              <input name="good-thing"
                id={`good-${i}`}
                className="input"
                value={v}
                maxLength={200}
                autoComplete="off"
                placeholder={w.goodExamples[i]}
                onChange={(e) => {
                  const next = [...items];
                  next[i] = e.target.value;
                  setItems(next);
                  setSaved(false);
                }}
              />
              <VoiceButton
                appLang={lang}
                onText={(t) => {
                  /* From what is in the box now, not from what was there
                     when this was drawn: two phrases can land in one tick
                     ("hello", then "world"), and the second was replacing
                     the first instead of joining it. */
                  setItems((prev) => {
                    const next = [...prev];
                    next[i] = next[i].trim() ? `${next[i].trim()} ${t}` : t;
                    return next;
                  });
                  setSaved(false);
                }}
              />
            </div>
          ))}
          <div className="btn-row">
            <button type="submit" className="btn btn-sun">
              {w.goodKeep}
            </button>
            <span className="saved-note" role="status">
              {saved ? w.goodKept : ""}
            </span>
          </div>
        </form>
        <Why part="gratitude" />
      </section>

      {days.length > 0 && (
        <section className="panel" aria-labelledby="jar-title">
          <h2 id="jar-title">{w.jar}</h2>
          <p className="panel-lede">{w.jarCount(total, days.length)}</p>
          {days.slice(0, 14).map((d) => (
            <div key={d.date} style={{ marginBottom: 12 }}>
              <p className="eyebrow">{formatDay(d.date + "T12:00:00")}</p>
              <ul className="hope-list" style={{ marginTop: 0 }}>
                {d.items.map((t, i) => (
                  <li key={i}>{t}</li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      )}
    </>
  );
}

function HopeBox({ haven, check }: { haven: Haven; check: (t: string) => void }) {
  const w = useWords(HOPE);
  return (
    <>
      <section className="panel panel-lilac" aria-labelledby="box-title">
        <h2 id="box-title">{w.box}</h2>
        <p className="panel-lede">{w.boxLede}</p>
        <Why part="hopebox" />
      </section>

      <Photos haven={haven} />

      {KINDS.map((k) => (
        <HopeSection key={k} kind={k} haven={haven} check={check} />
      ))}
    </>
  );
}

function HopeSection({ kind, haven, check }: { kind: HopeKind; haven: Haven; check: (t: string) => void }) {
  const w = useWords(HOPE);
  const meta = w.kinds[kind];
  const [text, setText] = useState("");
  const [url, setUrl] = useState("");
  const items = haven.state.hope.filter((h) => h.kind === kind);
  const id = `hope-${kind}`;
  const { offer, bar } = useUndo();

  return (
    <section className="panel" aria-labelledby={`${id}-title`}>
      <h3 id={`${id}-title`}>{meta.title}</h3>
      <p className="panel-lede" style={{ marginBottom: 10 }}>
        {meta.prompt}
      </p>
      {items.length > 0 && (
        <ul className="hope-list" style={{ marginBottom: 12 }}>
          {items.map((h) => (
            <li key={h.id}>
              <span style={{ minWidth: 0, overflowWrap: "anywhere" }}>
                {h.url ? (
                  <a href={h.url} target="_blank" rel="noopener noreferrer">
                    {h.text || h.url}
                  </a>
                ) : (
                  h.text
                )}
              </span>
              <button
                type="button"
                className="btn btn-quiet"
                style={{ minHeight: 44, padding: "2px 8px", flex: "none", fontSize: 13 }}
                onClick={() => {
                  const index = haven.state.hope.findIndex((x) => x.id === h.id);
                  haven.removeHope(h.id);
                  offer(h.text ? `“${h.text.length > 40 ? `${h.text.slice(0, 40)}…` : h.text}”` : w.theLink, () => haven.restoreHope(h, index));
                }}
                aria-label={w.removeThis(h.text)}
              >
                {w.remove}
              </button>
            </li>
          ))}
        </ul>
      )}
      {bar}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const t = text.trim();
          const u = url.trim();
          if (!t && !u) return;
          const safeUrl = u && /^https?:\/\//i.test(u) ? u : u ? `https://${u}` : undefined;
          check(t);
          haven.addHope({ kind, text: t || (safeUrl ?? ""), ...(safeUrl ? { url: safeUrl } : {}) });
          setText("");
          setUrl("");
        }}
        style={{ display: "grid", gap: 8 }}
      >
        <label htmlFor={`${id}-text`} className="sr-only">
          {meta.title}
        </label>
        <input name="hope-text"
          id={`${id}-text`}
          className="input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={meta.placeholder}
          maxLength={240}
          autoComplete="off"
        />
        {kind === "sounds" && (
          <>
            <label htmlFor={`${id}-url`} className="sr-only">
              {w.link}
            </label>
            <input name="hope-link"
              id={`${id}-url`}
              className="input"
              /* Text, not type="url": a url input rejects "open.spotify.com/…"
                 without a scheme, and the browser then blocks the whole form
                 with no visible reason. The scheme is added on save. */
              type="text"
              inputMode="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder={w.linkExample}
              autoComplete="off"
            />
          </>
        )}
        <button type="submit" className="btn btn-soft" style={{ justifySelf: "start" }}>
          {w.add}
        </button>
      </form>
    </section>
  );
}

function Photos({ haven }: { haven: Haven }) {
  const input = useRef<HTMLInputElement | null>(null);
  const w = useWords(HOPE);
  const [caption, setCaption] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const { offer, bar } = useUndo();

  return (
    <section className="panel" aria-labelledby="photos-title">
      <h3 id="photos-title">{w.photos}</h3>
      <p className="panel-lede" style={{ marginBottom: 10 }}>
        {w.photosLede(MAX_PHOTOS)}
      </p>
      {haven.photos.length > 0 && (
        <div className="photo-grid">
          {haven.photos.map((p) => (
            <figure key={p.id}>
              {/* eslint-disable-next-line @next/next/no-img-element -- a local data URL; next/image cannot optimise it and would only add weight */}
              <img src={p.src} alt={p.caption || w.photoAlt} width={160} height={160} />
              <figcaption style={{ display: "flex", justifyContent: "space-between", gap: 6, alignItems: "center" }}>
                <span style={{ minWidth: 0, overflowWrap: "anywhere" }}>{p.caption}</span>
                <button
                  type="button"
                  className="btn btn-quiet"
                  style={{ minHeight: 44, padding: "2px 6px", fontSize: 13 }}
                  onClick={() => {
                    const index = haven.photos.findIndex((x) => x.id === p.id);
                    haven.removePhoto(p.id);
                    offer(w.aPhoto(p.caption), () => haven.restorePhoto(p, index));
                  }}
                  aria-label={w.removePhoto(p.caption)}
                >
                  {w.remove}
                </button>
              </figcaption>
            </figure>
          ))}
        </div>
      )}
      {bar}
      {haven.photos.length < MAX_PHOTOS && (
        <div style={{ display: "grid", gap: 8, marginTop: 12 }}>
          <label htmlFor="photo-caption" className="sr-only">
            {w.caption}
          </label>
          <input name="photo-caption"
            id="photo-caption"
            className="input"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder={w.captionExample}
            maxLength={80}
            autoComplete="off"
          />
          <input name="photo-file"
            ref={input}
            type="file"
            accept="image/*"
            className="sr-only"
            id="photo-file"
            aria-label={w.chooseLabel}
            tabIndex={-1}
            onChange={async (e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (!f) return;
              setBusy(true);
              const r = await haven.addPhoto(f, caption);
              setBusy(false);
              setMsg(r.ok ? w.added : { full: w.photoFull(MAX_PHOTOS), unread: w.photoUnread, storage: w.photoStorage }[r.reason]);
              if (r.ok) setCaption("");
            }}
          />
          <button type="button" className="btn btn-soft" style={{ justifySelf: "start" }} onClick={() => input.current?.click()} disabled={busy}>
            {busy ? w.adding : w.choose}
          </button>
          <span className="saved-note" role="status">
            {msg}
          </span>
        </div>
      )}
    </section>
  );
}

function Letter({ haven, check, lang }: { haven: Haven; check: (t: string) => void; lang: string }) {
  const existing = haven.state.letter;
  const [editing, setEditing] = useState(!existing);
  const [text, setText] = useState(existing?.text ?? "");
  const w = useWords(HOPE);

  return (
    <section className="panel panel-sun" aria-labelledby="letter-title">
      <h2 id="letter-title">{w.note}</h2>
      <p className="panel-lede">{w.noteLede}</p>
      {editing ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            check(text);
            haven.setLetter(text);
            setEditing(!text.trim());
          }}
        >
          <label htmlFor="letter" className="sr-only">
            {w.noteLabel}
          </label>
          <textarea autoComplete="off" name="letter"
            id="letter"
            className="textarea"
            style={{ minHeight: 160 }}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={w.noteExample}
            maxLength={2000}
          />
          <div className="btn-row" style={{ marginTop: 8 }}>
            <VoiceButton appLang={lang} onText={(t) => setText((d) => (d.trim() ? `${d.trim()} ${t}` : t))} />
            <button type="submit" className="btn btn-sun">
              {w.noteKeep}
            </button>
            {existing && (
              <button
                type="button"
                className="btn btn-quiet"
                onClick={() => {
                  setText(existing.text);
                  setEditing(false);
                }}
              >
                {w.cancel}
              </button>
            )}
          </div>
        </form>
      ) : existing ? (
        <>
          <blockquote className="keepsake" style={{ whiteSpace: "pre-wrap" }}>
            <small>{w.noteWritten(formatDay(existing.at))}</small>
            {existing.text}
          </blockquote>
          <div className="btn-row" style={{ marginTop: 10 }}>
            <button type="button" className="btn btn-soft" onClick={() => setEditing(true)}>
              {w.noteRewrite}
            </button>
            <button
              type="button"
              className="btn btn-quiet"
              onClick={() => {
                haven.setLetter("");
                setText("");
                setEditing(true);
              }}
            >
              {w.noteDelete}
            </button>
          </div>
        </>
      ) : null}
    </section>
  );
}

/**
 * The Hope tab's picture: the bloom-sun grown into a flower, on a stem,
 * with two leaves in the one green of the palette. Hope drawn as something
 * that grows from the ground up rather than arrives from the sky.
 */
function HopeHero() {
  const w = useWords(HOPE);
  return (
    <section className="hope-hero" aria-labelledby="hope-title">
      <svg className="hope-hero-art" viewBox="0 0 358 250" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
        <defs>
          <radialGradient id="hh-halo" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#FFC857" stopOpacity="0.6" />
            <stop offset="1" stopColor="#FFC857" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="250" cy="90" r="96" fill="url(#hh-halo)" />
        <path d="M250 250 C 247 208, 255 178, 250 138" stroke="#3FAF7F" strokeWidth="5" fill="none" strokeLinecap="round" />
        <path d="M251 204 C 222 204, 204 186, 200 166 C 226 166, 245 180, 251 204 Z" fill="#62D6A5" />
        <path d="M250 182 C 277 180, 295 162, 299 142 C 273 142, 255 156, 250 182 Z" fill="#62D6A5" />
        <path d="M0 226 C 90 204, 250 212, 358 222 L 358 250 L 0 250 Z" fill="#3A1B4F" />
      </svg>
      <div className="hope-hero-bloom" aria-hidden="true">
        <BloomSun size={112} />
      </div>
      <div className="hope-hero-text">
        <h1 id="hope-title" className="tab-title" style={{ margin: 0 }}>
          {w.room}
        </h1>
        <p>{w.tagline}</p>
      </div>
    </section>
  );
}

function HopePathForm({ haven, check }: { haven: Haven; check: (t: string) => void }) {
  const existing = haven.state.hopePath;
  const [want, setWant] = useState(existing?.want ?? "");
  const [way, setWay] = useState(existing?.way ?? "");
  const [can, setCan] = useState(existing?.can ?? "");
  const [saved, setSaved] = useState("");
  const w = useWords(HOPE);

  const fields: { id: string; value: string; set: (v: string) => void; dot: string }[] = [
    { id: "path-want", value: want, set: setWant, dot: "var(--color-sun)" },
    { id: "path-way", value: way, set: setWay, dot: "var(--color-pink)" },
    { id: "path-can", value: can, set: setCan, dot: "var(--color-leaf)" },
  ];

  return (
    <section className="panel" aria-labelledby="path-title">
      <h2 id="path-title">{w.path}</h2>
      <p className="panel-lede">{w.pathLede}</p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          [want, way, can].forEach(check);
          haven.setHopePath({ want, way, can });
          setSaved(want.trim() || way.trim() || can.trim() ? w.pathKept : w.pathCleared);
        }}
        style={{ display: "grid", gap: 4 }}
      >
        {fields.map((f, i) => (
          <div key={f.id}>
            <label className="field-label" htmlFor={f.id} style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span className="path-dot" style={{ background: f.dot }} aria-hidden="true">
                {i + 1}
              </span>
              {w.pathFields[i][0]}
            </label>
            <span className="field-hint" id={`${f.id}-hint`}>
              {w.pathFields[i][1]}
            </span>
            <input name="hope-path"
              id={f.id}
              aria-describedby={`${f.id}-hint`}
              className="input"
              value={f.value}
              onChange={(e) => {
                f.set(e.target.value);
                setSaved("");
              }}
              placeholder={w.pathFields[i][2]}
              maxLength={160}
              autoComplete="off"
            />
          </div>
        ))}
        <div className="btn-row" style={{ marginTop: 10 }}>
          <button type="submit" className="btn btn-sun">
            {w.pathKeep}
          </button>
          <span className="saved-note" role="status">
            {saved}
          </span>
        </div>
      </form>
      {existing && <p className="eyebrow" style={{ marginTop: 10 }}>{w.pathSet(formatDay(existing.at))}</p>}
      <Why part="hopepath" />
    </section>
  );
}

const RAYS = 5;

/** This week's Monday as a local YYYY-MM-DD, the same shape good things are
    dated with, so the two compare as strings. */
function mondayKey(d: Date): string {
  return localDateKey(new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7)));
}

/**
 * "Removed. Undo" for seven seconds after a removal, in place, announced
 * politely to a screen reader. One tap removes a memory from the hope
 * box, so one tap puts it back (web interface guidelines: a destructive
 * action needs a confirmation or an undo window, never just gone).
 */
function useUndo() {
  const w = useWords(HOPE);
  const [undo, setUndo] = useState<{ what: string; restore: () => void; n: number } | null>(null);
  useEffect(() => {
    if (!undo) return;
    const t = setTimeout(() => setUndo(null), 7000);
    return () => clearTimeout(t);
  }, [undo]);
  const offer = (what: string, restore: () => void) => setUndo((u) => ({ what, restore, n: (u?.n ?? 0) + 1 }));
  const bar = (
    <p className="undo-bar" role="status" aria-live="polite">
      {undo && (
        <>
          <span style={{ minWidth: 0, overflowWrap: "anywhere" }}>{w.removed(undo.what)}</span>
          <button
            type="button"
            className="btn btn-soft"
            onClick={() => {
              undo.restore();
              setUndo(null);
            }}
          >
            {w.undo}
          </button>
        </>
      )}
    </p>
  );
  return { offer, bar };
}
