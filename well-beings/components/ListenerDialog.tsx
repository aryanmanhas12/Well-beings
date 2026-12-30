"use client";

import { FormEvent, KeyboardEvent, ReactNode, Ref, useEffect, useRef, useState } from "react";
import { useBelowStrip } from "@/hooks/useBelowStrip";
import { ronakLink } from "@/lib/bridge";
import { bodyLines, harmLines, hasNumbers, nowLines, talkLines } from "@/lib/helplines";
import { htmlLang, type Lang } from "@/lib/i18n";
import { type LinesKind, type ListenerTurn, askRelay, listen, writtenIn } from "@/lib/listener";
import { AI_AVAILABLE, loadAiPreference, saveAiPreference } from "@/lib/listenerChoice";
import { MINUTE_STRINGS, minuteLang, type TopicId } from "@/lib/minute";
import { COMPANION_NAME } from "@/lib/site";
import type { HarmKind, HelplineRegion } from "@/lib/types";
import { inLang } from "@/lib/words/core";
import { LISTENER, type ListenerWords } from "@/lib/words/listener";
import { REPLIES } from "@/lib/words/replies";
import { ArunMark } from "./ArunMark";
import { HelplineList } from "./HelplineList";
import { VoiceButton } from "./VoiceButton";
import { useDialogBehaviour } from "./dialogs";
import { MINUTE_EVENT } from "./haven/shared";
import { useWords } from "./lang";
import { preloadRoom } from "./lazyParts";

/**
 * The one card that can stand under a reply, from the quietest to the one
 * that matters most. A more serious one replaces a lighter one and never the
 * other way round: once the numbers are there they stay, whatever is written
 * after them. The emergency number is on every card from `body` up.
 */
type Card = { kind: "minute"; topic: TopicId } | { kind: "ronak" } | { kind: LinesKind };
const RANK: Record<Card["kind"], number> = { minute: 1, ronak: 2, gentle: 3, body: 4, harm: 5, other: 6, now: 7 };

/* A finger, and so a keyboard that covers the lower half of the screen. */
const touch = () => window.matchMedia("(pointer: coarse)").matches;

/**
 * "Sit with me": somewhere to say it, from Home and from the safety card.
 *
 * The rules of what is said back, and of which card comes with it, are in
 * lib/listener.ts and tested in Node; this file is the screen. Five things
 * about the screen are decisions and not accidents:
 *
 *   - It starts with six ready first lines, because an empty box is one more
 *     thing to solve for a mind that is already full. Tapping one is the same
 *     as writing it. They go as soon as there are words of the person's own.
 *   - It starts below the crisis strip. It used to cover it.
 *   - "Talk to a person instead" is always there. The strip can be pressed
 *     while this is open, but not reached with a keyboard or found by a
 *     screen reader that keeps to the dialog, so the numbers are in here too.
 *   - A tap outside closes it only while nothing has been written. The
 *     conversation is kept nowhere, so a slip of the mouse would lose it.
 *   - What is promised (nobody reads this, it is gone when it closes) is the
 *     first thing in the conversation, where a chat app puts its own note. It
 *     was pinned to the bottom, three lines that never changed, and on a
 *     360x640 phone that was the space the emergency number needed. The AI
 *     sentence stays pinned while AI is on: that one is what is happening now.
 */
export function ListenerDialog({
  lang,
  region,
  minute,
  onClose,
}: {
  lang: Lang;
  region: HelplineRegion;
  /** Whether One minute may be offered today (`minuteOffer` in lib/care.ts). */
  minute: boolean;
  onClose: () => void;
}) {
  const ref = useDialogBehaviour(onClose, false);
  const top = useBelowStrip();
  const w = useWords(LISTENER);

  const [turns, setTurns] = useState<ListenerTurn[]>([{ role: "listener", text: REPLIES[lang].opening, lang }]);
  const [draft, setDraft] = useState("");
  const [thinking, setThinking] = useState(false);
  const [card, setCard] = useState<Card | null>(null);
  /* Said at any point: the lines for it stay on the card. */
  const [harmed, setHarmed] = useState<HarmKind | null>(null);
  /* Counts the presses, so pressing it again finds the card again. */
  const [asked, setAsked] = useState(0);
  const [ai, setAi] = useState(false);
  const [aiAsk, setAiAsk] = useState(false);
  const [failed, setFailed] = useState(false);

  const box = useRef<HTMLDivElement>(null);
  const newest = useRef<HTMLParagraphElement>(null);
  const cardBox = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const waiting = useRef<AbortController | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setAi(loadAiPreference());
    /* Closed while an AI reply was on its way: the question goes too. */
    return () => waiting.current?.abort();
  }, []);

  const kind = card?.kind ?? null;
  const showing = useRef<Card["kind"] | null>(null);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    /* To the end, but never so far that the start of the newest reply is
       pushed off the top: on a small phone a reply and the numbers under it
       are taller than the space. The one exception is the moment somebody
       says they want to die, when the numbers come first. */
    const first = kind === "now" && showing.current !== "now" ? cardBox.current : newest.current;
    showing.current = kind;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ top: Math.min(el.scrollHeight - el.clientHeight, (first?.offsetTop ?? 0) - 12), behavior: calm ? "auto" : "smooth" });
  }, [turns, kind]);

  useEffect(() => {
    if (!asked) return;
    cardBox.current?.focus({ preventScroll: true });
    cardBox.current?.scrollIntoView({ block: "nearest" });
  }, [asked]);

  function offer(next: Card) {
    if (card && RANK[card.kind] > RANK[next.kind]) return;
    setCard(next);
    if (next.kind === "minute") preloadRoom("minute");
  }

  async function say(text: string) {
    if (!text || thinking) return;
    /* On a phone the keyboard goes down: the answer, and any numbers with
       it, are in the half of the screen it covers. With a mouse the box is
       where the next words go. Either way, a button that is gone or switched
       off once it has been pressed must not take the focus with it. */
    if (!touch()) input.current?.focus({ preventScroll: true });
    else if (document.activeElement === input.current) input.current?.blur();
    else box.current?.focus({ preventScroll: true });
    const said = turns.filter((t) => t.role === "listener");
    /* The crisis check is the first thing in here, on the phone, in both
       modes, before any network call. */
    const heard = listen(text, {
      turn: turns.length - said.length + 1,
      lang,
      before: said[said.length - 1].lang,
      said: said.map((t) => t.text),
      crisis: kind === "now",
    });
    const history: ListenerTurn[] = [...turns, { role: "user", text, lang: writtenIn(text) ?? undefined }];
    setTurns(history);
    setDraft("");
    setFailed(false);
    /* Ragging and caste abuse have lines of their own, so having said either
       is remembered over a plainer "he hurt me" after it. */
    if (heard.harm) setHarmed((h) => (h && h !== "any" ? h : heard.harm));
    if (heard.lines) offer({ kind: heard.lines });
    else if (heard.topic && minute && heard.lasting !== "long") offer({ kind: "minute", topic: heard.topic });
    else if (heard.lasting) offer({ kind: "ronak" });

    let reply: ListenerTurn = { role: "listener", text: heard.reply, lang: heard.lang };
    /* Where the numbers are the point, the reply comes from the phone, where
       every one of them is known to name them. */
    if (ai && (!heard.lines || heard.lines === "gentle")) {
      setThinking(true);
      const ctrl = new AbortController();
      waiting.current = ctrl;
      const timer = setTimeout(() => ctrl.abort(), 20_000);
      try {
        const r = await askRelay(history, ctrl.signal);
        reply = { role: "listener", text: r.reply, lang: writtenIn(r.reply) ?? heard.lang };
        if (r.flagged) offer({ kind: "now" });
      } catch {
        setFailed(true);
      } finally {
        clearTimeout(timer);
        setThinking(false);
      }
    }
    setTurns((t) => [...t, reply]);
  }

  function send(e: FormEvent) {
    e.preventDefault();
    void say(draft.trim());
  }

  /* Enter sends, Shift+Enter is a new line. Not while a Hindi keyboard is
     still putting a word together: there, Enter only accepts the word. */
  function onKey(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing || e.keyCode === 229) return;
    e.preventDefault();
    e.currentTarget.form?.requestSubmit();
  }

  function askForPerson() {
    if (!card || RANK[card.kind] < RANK.gentle) setCard({ kind: "gentle" });
    setAsked((n) => n + 1);
  }

  /* What stands under the reply speaks the reply's language. */
  const spoken = [...turns].reverse().find((t) => t.role === "listener")?.lang ?? lang;
  const untouched = turns.length === 1 && !draft.trim();

  return (
    <div className="dialog-backdrop listener-backdrop" style={{ top }} onClick={untouched ? onClose : undefined}>
      <div ref={ref} className="listener" role="dialog" aria-modal="true" aria-labelledby="listener-h" onClick={(e) => e.stopPropagation()}>
        <div className="listener-head">
          <ArunMark width={34} />
          <h2 id="listener-h">{w.title}</h2>
          <button type="button" className="btn btn-ghost" onClick={onClose} aria-label={w.close}>
            <span aria-hidden="true">×</span>
          </button>
        </div>

        <div className="listener-body" role="log" aria-live="polite" aria-labelledby="listener-h" tabIndex={0} ref={box}>
          {!ai && <p className="listener-promise">{w.foot}</p>}
          {turns.map((t, i) => (
            <p key={i} ref={i === turns.length - 1 ? newest : undefined} className={`listener-turn listener-${t.role}`} lang={t.lang ? htmlLang(t.lang) : undefined}>
              {t.text}
            </p>
          ))}
          {thinking && <p className="listener-turn listener-listener listener-typing">…</p>}
          {failed && <p className="listener-note">{w.aiFailed}</p>}
          {card && (
            <Under
              card={card}
              lang={spoken}
              region={region}
              harmed={harmed}
              box={cardBox}
              onMinute={(topic) => {
                onClose();
                window.dispatchEvent(new CustomEvent(MINUTE_EVENT, { detail: topic }));
              }}
            />
          )}
          {untouched && (
            <div className="listener-starts" role="group" aria-label={w.startsLabel}>
              {w.starts.map((line) => (
                <button key={line} type="button" className="listener-start" onClick={() => void say(line)}>
                  {line}
                </button>
              ))}
            </div>
          )}
        </div>

        <form className="listener-compose" onSubmit={send}>
          <label htmlFor="listener-input" className="sr-only">
            {w.inputLabel}
          </label>
          <textarea
            ref={input}
            id="listener-input"
            name="listener-input"
            className="input"
            autoComplete="off"
            enterKeyHint="send"
            rows={2}
            maxLength={2000}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={onKey}
            placeholder={w.placeholder}
          />
          <VoiceButton appLang={lang} onText={(t) => setDraft((d) => (d.trim() ? `${d.trim()} ${t}` : t))} />
          <button type="submit" className="btn btn-sun" disabled={!draft.trim() || thinking}>
            {ai ? w.send : w.say}
          </button>
        </form>

        <div className="listener-foot">
          {ai && <p>{w.aiOn}</p>}
          <div className="listener-ways">
            <button type="button" className="linklike" onClick={askForPerson}>
              {w.person}
            </button>
            {ai && (
              <button type="button" className="linklike" onClick={() => { setAi(false); saveAiPreference(false); }}>
                {w.aiOff}
              </button>
            )}
            {!ai && AI_AVAILABLE && !aiAsk && (
              <button type="button" className="linklike" onClick={() => setAiAsk(true)}>
                {w.aiOffer}
              </button>
            )}
          </div>
          {aiAsk && !ai && (
            <div className="listener-ask">
              <p>{w.aiAsk}</p>
              <button type="button" className="btn btn-primary" onClick={() => { setAi(true); saveAiPreference(true); setAiAsk(false); }}>
                {w.aiYes}
              </button>{" "}
              <button type="button" className="btn btn-secondary" onClick={() => setAiAsk(false)}>
                {w.aiNo}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Under({
  card,
  lang,
  region,
  harmed,
  box,
  onMinute,
}: {
  card: Card;
  lang: Lang;
  region: HelplineRegion;
  harmed: HarmKind | null;
  box: Ref<HTMLDivElement>;
  onMinute: (topic: TopicId) => void;
}) {
  const w = inLang(LISTENER, lang);
  const frame = (title: string, rest: ReactNode, role: "alert" | "group" = "group") => (
    <div className={`card listener-card listener-card-${card.kind}`} role={role} aria-labelledby="listener-card-h" lang={htmlLang(lang)} tabIndex={-1} ref={box}>
      <p id="listener-card-h">{title}</p>
      {rest}
    </div>
  );

  if (card.kind === "ronak") {
    return frame(
      w.ronak(COMPANION_NAME),
      <a className="btn btn-secondary" href={ronakLink()} target="_blank" rel="noopener noreferrer">
        {w.openRonak(COMPANION_NAME)}
      </a>,
    );
  }
  if (card.kind === "minute") {
    return frame(
      w.minute,
      <button type="button" className="btn btn-secondary" onClick={() => onMinute(card.topic)}>
        {MINUTE_STRINGS[minuteLang(lang)].start}
      </button>,
    );
  }

  const harm = harmLines(region, harmed ?? "any");
  const lines = {
    now: () => nowLines(region, harmed),
    other: () => nowLines(region, harmed),
    harm: () => harm.lines,
    body: () => bodyLines(region),
    gentle: () => talkLines(region),
  }[card.kind]();
  /* What stands over them has to be true of them. Outside the countries in
     lib/helplines.ts there are directories to look in, and no numbers. */
  const says: keyof ListenerWords = !hasNumbers(lines)
    ? ({ now: "nowFind", other: "nowFind", body: "bodyFind", harm: "find", gentle: "find" } as const)[card.kind]
    : card.kind === "harm" && !harm.exact
      ? "gentle"
      : card.kind;
  return frame(w[says], <HelplineList lines={lines} lang={lang} />, card.kind === "now" ? "alert" : "group");
}
