import { GearIcon, ShieldIcon } from "./icons";
import { ArunMark } from "./ArunMark";
import { SoundToggle } from "./SoundToggle";
import { Lang, LANGS, Strings } from "@/lib/i18n";
import { SHELL } from "@/lib/words/shell";
import { useWords } from "./lang";

export function Header({
  s,
  lang,
  setLang,
  onHelp,
  onSettings,
  onHome,
}: {
  s: Strings;
  lang: Lang;
  setLang: (l: Lang) => void;
  onHelp: () => void;
  onSettings: () => void;
  onHome?: () => void;
}) {
  const w = useWords(SHELL);
  return (
    <header className="nav">
      {/* The wordmark doubles as the way home from the wellbeing check,
          which is a full screen of its own with no tab bar. */}
      <button
        type="button"
        className="nav-brand"
        onClick={onHome}
        aria-label={w.goHome}
      >
        <ArunMark width={40} />
        <span className="nav-wordmark arun-wordmark" translate="no">
          arun
        </span>
      </button>
      {/* Not on a phone (.nav-privacy-tag), and gone on a tablet too when the
          text is larger and the row is full: it is the first thing to give
          way, before the wordmark. The same promise is in the footer and
          throughout the app, so nothing is lost with it. */}
      <span className="nav-privacy-tag">
        <span className="tag tag-neutral">{s.brandTag}</span>
      </span>
      <div style={{ flex: 1 }} />

      {/* A native select, not a custom menu: it's two options, it needs to
          work before anyone has learned this UI, and the OS picker is
          already localised and reachable by keyboard and screen reader.

          Hidden below 520px via .nav-lang — four controls do not fit a
          360px header, and Settings carries language as its first row, so
          nothing becomes unreachable on a phone. Explicit background and
          color because a transparent native select renders unreadable in
          Windows dark mode. */}
      <select
        className="nav-lang"
        value={lang}
        onChange={(e) => setLang(e.target.value as Lang)}
        aria-label={s.language}
        style={{
          font: "inherit",
          fontSize: 12.5,
          color: "var(--color-neutral-300)",
          backgroundColor: "var(--color-surface)",
          border: "1px solid var(--color-divider)",
          borderRadius: "var(--radius-md)",
          padding: "5px 7px",
          cursor: "pointer",
        }}
      >
        {LANGS.map((l) => (
          <option key={l.value} value={l.value} style={{ color: "initial", backgroundColor: "Canvas" }}>
            {l.native}
          </option>
        ))}
      </select>

      <SoundToggle />
      <button className="btn btn-ghost btn-icon" onClick={onSettings} aria-label={w.settings} title={w.settings}>
        <GearIcon style={{ color: "currentColor" }} />
      </button>

      {/* Help is the one control that is never more than one tap away, on
          every screen, so it gets the only filled button in the header. */}
      <button className="btn btn-sun" data-tour="help-now" onClick={onHelp}>
        <span className="nav-shield" aria-hidden="true" style={{ display: "inline-flex", marginRight: 6 }}>
          <ShieldIcon style={{ color: "currentColor" }} />
        </span>
        <span className="nav-help-label">{s.helpNow}</span>
      </button>
    </header>
  );
}
