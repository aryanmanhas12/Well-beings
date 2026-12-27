import { useState, useSyncExternalStore } from "react";
import { setSoundWanted, soundWanted, subscribeSound } from "@/lib/ambient";
import { OOH_SERVER, readOoh, setOohHidden, subscribeOoh } from "@/lib/oohStore";
import { hapticsWanted, setHapticsWanted, subscribeHaptics } from "@/lib/haptics";
import { setSfxWanted, sfxWanted, subscribeSfx } from "@/lib/sfx";
import { InstallRow } from "./InstallApp";
import { PlanIntensity } from "@/lib/types";
import { Theme } from "@/lib/storage";
import { Lang, LANGS } from "@/lib/i18n";
import { Wellbeings } from "@/hooks/useWellbeings";
import { SETTINGS } from "@/lib/words/settings";
import { useDialogBehaviour } from "./dialogs";
import { useWords } from "./lang";

/**
 * Quick settings, reachable from the header on every screen.
 *
 * A version of this existed on the welcome-screen branch and was dropped in
 * the merge. It's restored here, but rewired: the original kept its own
 * copy of theme/contrast/scale in a separate `wellbeings-prefs` key and
 * wrote it with its own save function, in parallel with the app's real
 * settings in `wellbeings-v1`. Two stores for one set of preferences means
 * whichever screen you changed them on last silently won — so this reads and
 * writes the canonical store through `wb`, and every control applies
 * immediately rather than behind a Save button.
 *
 * Display & privacy in Help still has the full set with explanations; this is
 * the fast path, which matters most on a phone where Help is several taps and
 * a scroll away.
 */

const THEMES: Theme[] = ["auto", "light", "dark"];

const SIZES: { value: number; label: string; preview: number }[] = [
  { value: 1, label: "A", preview: 13 },
  { value: 1.15, label: "A", preview: 15 },
  { value: 1.35, label: "A", preview: 17 },
];

const INTENSITIES: PlanIntensity[] = ["gentle", "balanced", "driven"];

export function SettingsDialog({
  wb,
  onClose,
  onReplayIntro,
}: {
  wb: Wellbeings;
  onClose: () => void;
  onReplayIntro?: () => void;
}) {
  const ref = useDialogBehaviour(onClose);
  const s = wb.s;
  const w = useWords(SETTINGS);
  const music = useSyncExternalStore(subscribeSound, soundWanted, () => true);
  const ooh = useSyncExternalStore(subscribeOoh, readOoh, () => OOH_SERVER);
  const sounds = useSyncExternalStore(subscribeSfx, sfxWanted, () => true);
  const haptics = useSyncExternalStore(subscribeHaptics, hapticsWanted, () => true);
  const [confirming, setConfirming] = useState(false);
  const [deleted, setDeleted] = useState(false);

  return (
    <div
      className="dialog-backdrop"
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(12,7,26,.62)",
        
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 100,
        padding: 20,
      }}
    >
      <div
        ref={ref}
        className="dialog anim-in"
        role="dialog"
        aria-modal="true"
        aria-label={w.title}
        onClick={(e) => e.stopPropagation()}
        style={{
          maxWidth: 440,
          width: "100%",
          background: "var(--color-surface)",
          borderRadius: "var(--radius-lg)",
          boxShadow: "var(--shadow-lg)",
          padding: 24,
          maxHeight: "calc(100dvh - 40px)",
          overflowY: "auto",
          overscrollBehavior: "contain",
        }}
      >
        <div
          style={{
            fontFamily: "var(--font-display)",
            letterSpacing: "var(--font-display-tracking)",
            fontWeight: "var(--font-display-weight)",
            fontSize: 24,
            lineHeight: 1.1,
            marginBottom: 16,
          }}
        >
          {w.title}
        </div>

        <Row label={s.language}>
          <div className="seg" role="radiogroup" aria-label={s.language}>
            {LANGS.map((l) => (
              <button
                key={l.value}
                className="seg-opt"
                role="radio"
                aria-checked={wb.settings.lang === l.value}
                data-checked={wb.settings.lang === l.value}
                onClick={() => wb.setLang(l.value as Lang)}
              >
                {l.native}
              </button>
            ))}
          </div>
        </Row>

        <Row label={w.theme}>
          <div className="seg" role="radiogroup" aria-label={w.theme}>
            {THEMES.map((t) => (
              <button
                key={t}
                className="seg-opt"
                role="radio"
                aria-checked={wb.settings.theme === t}
                data-checked={wb.settings.theme === t}
                onClick={() => wb.setTheme(t)}
              >
                {w[t]}
              </button>
            ))}
          </div>
        </Row>

        <Row label={w.size}>
          <div className="seg" role="radiogroup" aria-label={w.size}>
            {SIZES.map((sz) => (
              <button
                key={sz.value}
                className="seg-opt"
                role="radio"
                aria-checked={wb.settings.scale === sz.value}
                data-checked={wb.settings.scale === sz.value}
                onClick={() => wb.setScale(sz.value)}
                style={{ fontSize: sz.preview }}
              >
                {sz.label}
              </button>
            ))}
          </div>
        </Row>

        {wb.profile && (
          <Row label={w.intensity}>
            <div className="seg" role="radiogroup" aria-label={w.intensity}>
              {INTENSITIES.map((it) => (
                <button
                  key={it}
                  className="seg-opt"
                  role="radio"
                  aria-checked={wb.settings.planIntensity === it}
                  data-checked={wb.settings.planIntensity === it}
                  onClick={() => wb.setPlanIntensity(it)}
                >
                  {w[it]}
                </button>
              ))}
            </div>
          </Row>
        )}

        <Toggle
          label={w.contrast}
          hint={w.contrastHint}
          on={wb.settings.contrast}
          onChange={() => wb.setContrast(!wb.settings.contrast)}
        />
        <Toggle
          label={w.calm}
          hint={w.calmHint}
          on={wb.settings.calmMode}
          onChange={() => wb.setCalmMode(!wb.settings.calmMode)}
        />
        <Toggle
          label={w.music}
          hint={w.musicHint}
          on={music}
          onChange={() => setSoundWanted(!music)}
        />
        <Toggle
          label={w.sounds}
          hint={w.soundsHint}
          on={sounds}
          onChange={() => setSfxWanted(!sounds)}
        />
        <Toggle
          label={w.ooh}
          hint={w.oohHint}
          on={!ooh.hidden}
          onChange={() => setOohHidden(!ooh.hidden)}
        />
        <Toggle
          label={w.vibration}
          hint={w.vibrationHint}
          on={haptics}
          onChange={() => setHapticsWanted(!haptics)}
        />
        <Toggle
          label={w.sources}
          hint={w.sourcesHint}
          on={wb.settings.showCitations}
          onChange={() => wb.setShowCitations(!wb.settings.showCitations)}
        />

        <InstallRow />

        {onReplayIntro && (
          <button type="button" className="btn btn-quiet" onClick={onReplayIntro} style={{ paddingInline: 0 }}>
            {w.replay}
          </button>
        )}

        {/* Reachable from every screen, not only from inside the daily plan.
            Someone who only ever used the safe place has a hope box, photos
            and a safety plan on this device, and "delete all my data" has to
            be one place they can always find. */}
        <div style={{ borderTop: "1px solid var(--color-divider)", marginTop: 12, paddingTop: 12 }}>
          {deleted ? (
            <p className="saved-note" role="status" style={{ fontSize: 13.5 }}>
              {w.deleted}
            </p>
          ) : confirming ? (
            <div role="group" aria-label={w.confirmLabel}>
              <p style={{ fontSize: 13.5, margin: "0 0 10px" }}>{w.confirm}</p>
              <div className="btn-row">
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ minHeight: 44, color: "var(--color-accent-2)" }}
                  onClick={() => {
                    wb.deleteData();
                    setConfirming(false);
                    setDeleted(true);
                  }}
                >
                  {w.deleteAll}
                </button>
                <button type="button" className="btn btn-quiet" onClick={() => setConfirming(false)}>
                  {w.keep}
                </button>
              </div>
            </div>
          ) : (
            <button type="button" className="btn btn-quiet" onClick={() => setConfirming(true)} style={{ paddingInline: 0 }}>
              {w.deleteData}
            </button>
          )}
        </div>

        <button className="btn btn-sun" onClick={onClose} style={{ width: "100%", marginTop: 14 }}>
          {s.helpClose}
        </button>
      </div>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ fontSize: 12.5, color: "var(--color-neutral-400)", marginBottom: 8 }}>{label}</div>
      {children}
    </div>
  );
}

function Toggle({
  label,
  hint,
  on,
  onChange,
}: {
  label: string;
  hint: string;
  on: boolean;
  onChange: () => void;
}) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
      <button
        className="switch"
        role="switch"
        aria-checked={on}
        aria-label={label}
        data-on={on}
        onClick={onChange}
        style={{ flex: "none" }}
      >
        <span className="switch-knob" />
      </button>
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: 13, fontWeight: 500 }}>{label}</div>
        <div style={{ fontSize: 11.5, color: "var(--color-neutral-500)", textWrap: "pretty" }}>{hint}</div>
      </div>
    </div>
  );
}
