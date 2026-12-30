"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useWellbeings } from "@/hooks/useWellbeings";
import { useHaven } from "@/hooks/useHaven";
import { useBackStep } from "@/hooks/useBackStep";
import { minuteOffer } from "@/lib/care";
import { DEFAULT_REGION, HELPLINES } from "@/lib/helplines";
import { followBack, trail } from "@/lib/trail";
import type { Region } from "@/lib/types";
import { Header } from "./Header";
import { HelpDialog, BreathDialog } from "./dialogs";
import { ChatScreen, ResultsScreen, preloadParts } from "./lazyParts";
import { SettingsDialog } from "./SettingsDialog";
import { RonakHandoffBanner } from "./RonakHandoffBanner";
import { HavenShell } from "./haven/HavenShell";
import { HOME_EVENT } from "./haven/shared";
import { CrisisStrip } from "./CrisisStrip";
import { ROOM_EVENT } from "./Feedback";
import { LangProvider } from "./lang";
import { SHELL, type ShellWords } from "@/lib/words/shell";
import { inLang } from "@/lib/words/core";
import { ListenerProvider } from "./ListenerProvider";
import { OohGuide } from "./OohGuide";

/** Kept short on purpose. The footer of a working app is not the place for a
    sitemap; these are the destinations someone in the middle of the app
    might actually want, and the guides index fans out to the rest. */
const SITE_LINKS: { href: string; word: keyof ShellWords & ("guides" | "lines" | "about" | "privacy" | "terms") }[] = [
  { href: "/guides/", word: "guides" },
  { href: "/resources/", word: "lines" },
  { href: "/about/", word: "about" },
  { href: "/privacy/", word: "privacy" },
  { href: "/terms/", word: "terms" },
];

/**
 * The whole app on one URL.
 *
 * Home is the safe place (components/haven). The wellbeing check and its
 * results are full screens of their own, reached from inside it, and the
 * daily plan they build lives in the safe place's Plan tab.
 *
 * Which helplines to show is decided once, here, in order of what the
 * person has told us: the region they picked on Reach out, then the one
 * they gave in the wellbeing check, then a guess from their clock.
 */
export function WellbeingsApp() {
  const wb = useWellbeings();
  const haven = useHaven();
  const [settingsOpen, setSettingsOpen] = useState(false);
  /* The parts not on the first screen arrive once the phone is idle. */
  useEffect(() => preloadParts(), []);
  const [replayIntro, setReplayIntro] = useState(0);

  const regionKey: Region = haven.state.region ?? (wb.profile?.region as Region | undefined) ?? DEFAULT_REGION;
  const region = HELPLINES[regionKey] ?? HELPLINES[DEFAULT_REGION];
  const onHome = wb.screen === "home" || wb.screen === "app";
  const w = inLang(SHELL, wb.settings.lang);

  /* What Back does is in lib/trail.ts. A room gone back to is answered like
     one that was tapped, with the sweep of light. */
  useEffect(() => followBack(() => window.dispatchEvent(new Event(ROOM_EVENT))), []);
  useBackStep(!onHome, wb.leaveCheck, true);

  return (
    <LangProvider value={wb.settings.lang}>
    <ListenerProvider lang={wb.settings.lang} region={region} minute={minuteOffer(haven.level) === "open"}>
    <div
      style={{
        minHeight: "calc(100 * var(--dvh))",
        display: "flex",
        flexDirection: "column",
        background: "var(--color-bg)",
        color: "var(--color-text)",
        fontFamily: "var(--font-body)",
        fontSize: 14.5,
        lineHeight: 1.55,
      }}
    >
      <CrisisStrip region={region} />
      {onHome && <div className="haven-atmos" aria-hidden="true" />}
      <Header
        s={wb.s}
        lang={wb.settings.lang}
        setLang={wb.setLang}
        onHelp={wb.openHelp}
        onSettings={() => setSettingsOpen(true)}
        onHome={() => {
          /* Inside the safe place the shell hears the event, because on Home
             it only glides to the top. From the wellbeing check it is not
             there to hear anything: going to Home closes the check. */
          if (onHome) window.dispatchEvent(new Event(HOME_EVENT));
          else trail.enter("here");
        }}
      />

      {wb.handoff && onHome && (
        <RonakHandoffBanner
          handoff={wb.handoff}
          onCheckIn={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          onOpenHelp={wb.openHelp}
          onDismiss={wb.dismissHandoff}
        />
      )}

      {onHome && (
        <HavenShell
          wb={wb}
          haven={haven}
          region={region}
          replayIntro={replayIntro}
          onReplayIntro={() => setReplayIntro((n) => n + 1)}
          onIntroDone={() => setReplayIntro(0)}
        />
      )}
      {wb.screen === "chat" && <ChatScreen wb={wb} />}
      {wb.screen === "results" && wb.profile && <OohGuide scene={{ kind: "results" }} />}
      {wb.screen === "results" && wb.profile && (
        <ResultsScreen
          profile={wb.profile}
          crisis={wb.crisis}
          calm={wb.settings.calmMode}
          region={region}
          lang={wb.settings.lang}
          showCitations={wb.settings.showCitations}
          onBuildSystem={wb.buildSystem}
          onOpenHelp={wb.openHelp}
        />
      )}

      {wb.helpOpen && <HelpDialog region={region} lang={wb.settings.lang} onClose={wb.closeHelp} />}
      {wb.breathOpen && <BreathDialog onClose={wb.closeBreath} />}
      {settingsOpen && (
        <SettingsDialog
          wb={wb}
          onClose={() => setSettingsOpen(false)}
          onReplayIntro={() => {
            setSettingsOpen(false);
            if (!onHome) wb.leaveCheck();
            setReplayIntro((n) => n + 1);
          }}
        />
      )}

      {/* The app's footer is also the only route out of the application and
          into the written guides, so it carries real links rather than two
          lines of small print. On a phone it sits above the tab bar's space,
          which .haven reserves with its bottom padding. */}
      <footer
        className={onHome ? "app-foot app-foot-tabbed" : "app-foot"}
        style={{
          borderTop: "1px solid var(--color-divider)",
          padding: "16px 24px",
          display: "flex",
          gap: "10px 18px",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "baseline",
          fontSize: 12,
          color: "var(--color-neutral-600)",
        }}
      >
        <nav aria-label={w.siteNav} style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
          {SITE_LINKS.map((l) => (
            /* No prefetch={false} here, deliberately. It was tried, on the
               reasoning that prefetching four routes from a working app
               wastes bandwidth on a patchy connection. An A/B measurement of
               a content page said otherwise: identical request counts with
               and without it, and no separate prefetch payloads at all in
               this static export. An optimisation that cannot be measured is
               just a slower navigation for nothing. */
            <Link key={l.href} href={l.href} className="app-site-link" style={{ fontSize: 12.5 }}>
              {w[l.word]}
            </Link>
          ))}
        </nav>
        <span style={{ maxWidth: 560 }}>
          {wb.s.footerDisclaimer} {wb.s.footerPrivacy}
        </span>
      </footer>
    </div>
    </ListenerProvider>
    </LangProvider>
  );
}
