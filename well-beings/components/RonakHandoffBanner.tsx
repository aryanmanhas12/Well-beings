import { InboundHandoff } from "@/lib/bridge";
import { COMPANION_NAME } from "@/lib/site";
import { SHELL } from "@/lib/words/shell";
import { useWords } from "./lang";

/**
 * Shown once when someone arrives from Ronak's results, carrying only the
 * coarse band Ronak passed (see lib/bridge.ts). It speaks to that band and
 * nothing else; there is no score here and nothing is stored. The words
 * for each band are in lib/words/shell.ts.
 */
export function RonakHandoffBanner({
  handoff,
  onCheckIn,
  onOpenHelp,
  onDismiss,
}: {
  handoff: InboundHandoff;
  onCheckIn: () => void;
  onOpenHelp: () => void;
  onDismiss: () => void;
}) {
  const w = useWords(SHELL);

  return (
    <div
      className="anim-in"
      role="status"
      style={{
        maxWidth: 700,
        width: "100%",
        margin: "14px auto 0",
        padding: "0 16px",
        boxSizing: "border-box",
      }}
    >
      <div
        className="panel panel-lilac"
        style={{
          padding: "14px 16px",
          display: "flex",
          flexWrap: "wrap",
          gap: 12,
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ maxWidth: 520 }}>
          <div style={{ fontWeight: 600, fontSize: 14.5, marginBottom: 2 }}>{w.fromRonak(COMPANION_NAME)}</div>
          <div style={{ fontSize: 13, color: "var(--color-neutral-500)", textWrap: "pretty" }}>{w.bands[handoff.band]}</div>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center", flex: "none" }}>
          {handoff.band >= 2 ? (
            <button className="btn btn-sun" onClick={onOpenHelp}>
              {w.bandTalk}
            </button>
          ) : (
            <button className="btn btn-soft" onClick={onCheckIn}>
              {w.bandCheck}
            </button>
          )}
          <button className="btn btn-quiet" onClick={onDismiss} aria-label={w.dismiss}>
            {w.close}
          </button>
        </div>
      </div>
    </div>
  );
}
