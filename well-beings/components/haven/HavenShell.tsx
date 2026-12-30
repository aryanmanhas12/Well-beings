"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Wellbeings } from "@/hooks/useWellbeings";
import type { Haven } from "@/hooks/useHaven";
import { useBackStep } from "@/hooks/useBackStep";
import type { HelplineRegion } from "@/lib/types";
import type { Video } from "@/lib/havenContent";
import { HereTab } from "./HereTab";
import { HereIcon, MeIcon, ReachIcon } from "./icons";
import { IntroDawn } from "./IntroDawn";
import { MeTab } from "./MeTab";
import { PlanTab } from "./PlanTab";
import { ReachTab } from "./ReachTab";
import { HOME_EVENT, MINUTE_EVENT, sectionOf, useNow, type HavenSection, type HavenTab } from "./shared";
import { UrgentCare } from "./UrgentCare";
import { HopeTab, MinuteFlow, ReelFlow, WatchTab } from "../lazyParts";
import { VideoSheet } from "./VideoSheet";
import { OohGuide } from "../OohGuide";
import { ROOM_EVENT } from "../Feedback";
import type { OohScene } from "@/lib/oohScript";
import { planIsWritten } from "@/lib/haven";
import { soundWanted } from "@/lib/ambient";
import { watchReturns } from "@/lib/intro";
import { energyFor, minuteOffer } from "@/lib/care";
import { minuteLang, type TopicId } from "@/lib/minute";
import { t } from "@/lib/i18n";
import { FIRST, trail } from "@/lib/trail";
import { SHELL } from "@/lib/words/shell";
import { useWords } from "../lang";

const TABS: { id: HavenSection; word: "home" | "me" | "talk"; Icon: typeof HereIcon }[] = [
  { id: "here", word: "home", Icon: HereIcon },
  { id: "me", word: "me", Icon: MeIcon },
  { id: "reach", word: "talk", Icon: ReachIcon },
];

const ROOMS: HavenTab[] = ["here", "watch", "me", "hope", "plan", "reach"];

/** The rooms behind a door, and the tab the back chip returns to. */
const BACK: Partial<Record<HavenTab, { to: HavenSection; word: "home" | "me" }>> = {
  watch: { to: "here", word: "home" },
  hope: { to: "me", word: "me" },
  plan: { to: "me", word: "me" },
};

/**
 * The safe place: three tabs, and the rooms behind them.
 *
 * Home, Me, Talk, at the owner's request (November 2026: "it's hard to
 * navigate through the app"). There were five tabs with poetic names
 * (Here, Watch, Hope, Plan, Reach out), and a person in a hurry had to
 * learn which word hid the safety plan. Now the three answer three plain
 * questions: what can I do right now (Home), what is mine (Me), who can I
 * talk to (Talk). Watch is a door on Home; Hope and Plan are rows in Me,
 * each with a chip that leads back. The room ids did not change, so every
 * link written before this still lands where it did. On a phone the tabs
 * sit at the bottom where a thumb is; on a wider screen they move up
 * under the header.
 *
 * Which room is showing is kept in lib/trail.ts and not here, because the
 * phone's Back has a say in it too. Going to a room there closes whatever
 * was open over the old one.
 *
 * One minute and the reel open as a stage over whichever room is showing
 * (components/minute), owned here like the urgent screen, which "Help now"
 * on the stage opens over it.
 *
 * The urgent screen and the intro sit above everything and are owned here,
 * so any tab can raise the urgent screen and the intro can be replayed from
 * settings.
 */
export function HavenShell({
  wb,
  haven,
  region,
  replayIntro,
  onReplayIntro,
  onIntroDone,
}: {
  wb: Wellbeings;
  haven: Haven;
  region: HelplineRegion;
  replayIntro: number;
  onReplayIntro: () => void;
  onIntroDone: () => void;
}) {
  /* Its key is new on every arrival and is the key of <main>, so each goTo
     mounts its tab fresh: asking for the same sub-view twice still lands on
     it, and nothing half-typed in one room leaks into the next. */
  const place = useSyncExternalStore(trail.subscribe, trail.place, () => FIRST);
  const tab: HavenTab = ROOMS.find((r) => r === place.room) ?? "here";
  const { view } = place;
  const [urgent, setUrgent] = useState(false);
  const [skippedAt, setSkippedAt] = useState(0);
  /* One video sheet for the whole safe place, and one "yes" to loading
     videos per visit, held here so the home screen's card and the Watch
     screen share it. Never persisted: tomorrow's visit asks again. */
  const [sheet, setSheet] = useState<Video | null>(null);
  const [videoConsent, setVideoConsent] = useState(false);
  /* One minute or the reel, on its stage. `n` remounts it, so "Take one
     minute" at the end of the reel starts clean. */
  const [stage, setStage] = useState<{ kind: "minute"; topic: TopicId | null; n: number } | { kind: "reel"; n: number } | null>(null);

  /* The sweep of light, the page-turn and the double tick (Feedback). */
  const goTo = useCallback((t: HavenTab, v?: string) => {
    trail.enter(t, v);
    window.dispatchEvent(new Event(ROOM_EVENT));
  }, []);

  /* A room gone back to is where it had been read to. Put there before the
     screen is drawn, so nothing is seen to jump. */
  useLayoutEffect(() => {
    const y = trail.y();
    if (y) window.scrollTo({ top: y });
  }, [place]);

  // Coming back from the wellbeing check lands on the plan it built.
  useEffect(() => {
    if (wb.screen === "app") {
      goTo("plan", "daily");
      wb.setScreen("home");
    }
  }, [wb.screen, wb, goTo]);

  /* Ooh's "Go to Plan" from a guide or the privacy page arrives as
     ?room=plan (and maybe &view=daily). Read once, then taken out of the
     address bar so a refresh or a shared link does not replay it. Only
     these two keys are touched; Ronak's ref= handoff has its own reader. */
  useEffect(() => {
    const u = new URL(window.location.href);
    const room = u.searchParams.get("room");
    if (!room || !ROOMS.includes(room as HavenTab)) return;
    trail.land(room, u.searchParams.get("view") ?? undefined);
    window.dispatchEvent(new Event(ROOM_EVENT));
    u.searchParams.delete("room");
    u.searchParams.delete("view");
    window.history.replaceState(window.history.state, "", u.pathname + u.search + u.hash);
  }, []);

  /* The "arun" wordmark in the header is the way home from any room. It
     lives outside this component, so it asks by event rather than being
     handed goTo. Already on Here, it glides back to the top instead of
     remounting the room, so nothing half-typed there is lost. */
  useEffect(() => {
    const home = () => {
      if (tab === "here" && !view) {
        const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
        return;
      }
      goTo("here");
    };
    window.addEventListener(HOME_EVENT, home);
    return () => window.removeEventListener(HOME_EVENT, home);
  }, [tab, view, goTo]);

  /* "Sit with me" can hand a tension over to the minute that has cards for
     it. It sits above this component, so it asks by event too. */
  useEffect(() => {
    const start = (e: Event) => setStage({ kind: "minute", topic: (e as CustomEvent<TopicId>).detail, n: Date.now() });
    window.addEventListener(MINUTE_EVENT, start);
    return () => window.removeEventListener(MINUTE_EVENT, start);
  }, []);

  /* Back after two minutes or more away (AWAY_MS in lib/intro.ts) counts
     as opening Arun again, which an installed app on a phone mostly never is: it just returns
     from the background. */
  const replayRef = useRef(onReplayIntro);
  useEffect(() => {
    replayRef.current = onReplayIntro;
  });
  useEffect(() => watchReturns(() => replayRef.current()), []);

  // The replay button in settings.
  useEffect(() => {
    if (replayIntro <= 0) return;
    const root = document.documentElement;
    root.setAttribute("data-intro", "pending");
    /* Music on: wait for a tap so the music can rise with the sun. */
    if (soundWanted()) root.setAttribute("data-intro-gate", "1");
    else root.removeAttribute("data-intro-gate");
  }, [replayIntro]);

  /* What Ooh narrates: the tab, and on Here the level of the check-in if
     there is a recent one (the same three hours Here uses). */
  const now = useNow();
  const recent = !!(haven.latest && now && now.getTime() - Date.parse(haven.latest.at) < 3 * 3_600_000);
  const scene: OohScene =
    tab === "here"
      ? { kind: "here", level: recent ? haven.level : null, returning: !!haven.returning && !recent, hour: now ? now.getHours() : null }
      : tab === "plan"
        ? { kind: "plan", written: planIsWritten(haven.state.plan) }
        : { kind: tab };

  const section = sectionOf(tab);
  const back = BACK[tab];
  /* Held back after a report of thoughts of suicide or of not feeling
     safe (lib/care.ts). Home does not show the tiles then; this is the
     second lock, for a stage that was already open when that was said. */
  const offer = minuteOffer(haven.level);
  /* Here and not in the stage, so that Back also closes it while its file is
     still on the way. */
  useBackStep(stage !== null && offer !== "held", () => setStage(null));
  const energy = energyFor(haven.level);
  const stageEnergy = energy === "bright" ? "bright" : "calm";
  const lang = minuteLang(wb.settings.lang);
  const helpLabel = t(wb.settings.lang).helpNow;
  const w = useWords(SHELL);

  return (
    <>
      <nav className="tabbar" aria-label={w.nav}>
        {TABS.map(({ id, word, Icon }) => (
          <button key={id} type="button" aria-current={section === id ? "page" : undefined} onClick={() => goTo(id)}>
            <span className="tab-ico" aria-hidden="true">
              <Icon />
            </span>
            <span>{w[word]}</span>
          </button>
        ))}
      </nav>

      <main className={`haven haven-${tab}`} key={place.key} id="main" data-moved={place.key > 0 ? "true" : undefined} data-energy={energy}>
        {/* A room behind a door says where it is and how to get back. */}
        {back && (
          <button
            type="button"
            className="back-chip"
            onClick={() => {
              trail.up(back.to);
              window.dispatchEvent(new Event(ROOM_EVENT));
            }}
          >
            <span aria-hidden="true">←</span> {w[back.word]}
          </button>
        )}
        {/* Ooh speaks at the top of each room; on Home, HereTab places it:
            under the sky while it is asking, after the tiles once it has
            been answered. */}
        {tab !== "here" && <OohGuide scene={scene} dock="tabbar" onGo={goTo} />}
        {tab === "here" && (
          <HereTab
            ooh={<OohGuide scene={scene} dock="tabbar" onGo={goTo} />}
            wb={wb}
            haven={haven}
            region={region}
            goTo={goTo}
            openUrgent={() => setUrgent(true)}
            openMinute={(topic) => setStage({ kind: "minute", topic, n: Date.now() })}
            openReel={() => setStage({ kind: "reel", n: Date.now() })}
            onReplayIntro={onReplayIntro}
            skippedAt={skippedAt}
            onSkip={setSkippedAt}
          />
        )}
        {tab === "me" && <MeTab wb={wb} haven={haven} goTo={goTo} />}
        {tab === "watch" && <WatchTab haven={haven} view={view} lang={wb.settings.lang} openVideo={setSheet} openUrgent={() => setUrgent(true)} />}
        {tab === "hope" && <HopeTab haven={haven} view={view} goTo={goTo} lang={wb.settings.lang} />}
        {tab === "plan" && <PlanTab wb={wb} haven={haven} region={region} view={view} goTo={goTo} />}
        {tab === "reach" && <ReachTab haven={haven} region={region} view={view} goTo={goTo} />}
      </main>

      {stage?.kind === "minute" && offer !== "held" && (
        <MinuteFlow
          key={stage.n}
          haven={haven}
          lang={lang}
          topic={stage.topic}
          gentle={offer === "gentle"}
          energy={stageEnergy}
          helpLabel={helpLabel}
          onClose={() => setStage(null)}
          openUrgent={() => setUrgent(true)}
          goTo={goTo}
        />
      )}
      {stage?.kind === "reel" && offer !== "held" && (
        <ReelFlow
          key={stage.n}
          haven={haven}
          lang={lang}
          level={haven.level}
          india={(haven.state.region ?? "in") === "in"}
          energy={stageEnergy}
          helpLabel={helpLabel}
          backLabel={w.home}
          canMinute
          onClose={() => setStage(null)}
          onMinute={() => setStage({ kind: "minute", topic: null, n: Date.now() })}
          openUrgent={() => setUrgent(true)}
        />
      )}

      {urgent && (
        <UrgentCare
          region={region}
          helpers={haven.state.plan.helpers}
          onClose={() => setUrgent(false)}
          onOpenPlan={() => goTo("plan", "use")}
        />
      )}

      {sheet && (
        <VideoSheet
          key={sheet.id}
          video={sheet}
          consented={videoConsent}
          onConsent={() => setVideoConsent(true)}
          onPlay={() => haven.markStep("watch")}
          onClose={() => setSheet(null)}
        />
      )}

      <IntroDawn
        replayKey={replayIntro}
        onDone={() => {
          haven.markIntroSeen();
          /* Back to nought, or it would play again each time this mounts:
             after the wellbeing check, for one. */
          onIntroDone();
        }}
        onHelp={wb.openHelp}
      />
    </>
  );
}
