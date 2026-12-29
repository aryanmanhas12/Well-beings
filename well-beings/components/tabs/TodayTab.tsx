import { CheckIcon } from "../icons";
import { ProgressCard } from "../ProgressCard";
import { buildSchedule } from "@/lib/scoring";
import { Wellbeings } from "@/hooks/useWellbeings";

export const HABIT_DEFS = [
  { id: "light", anchor: "After I wake up…", habit: "Daylight + a glass of water, before the phone" },
  { id: "walk", anchor: "After lunch…", habit: "10-minute walk outside" },
  { id: "ifthen", anchor: "After my last block…", habit: "Write tomorrow’s one-line if-then" },
  { id: "phone", anchor: "When wind-down starts…", habit: "Phone on charge, out of reach" },
];

const CHECKIN_ROWS: { field: "mood" | "energy" | "sleep"; label: string; hint: string }[] = [
  { field: "mood", label: "Mood", hint: "low → great" },
  { field: "energy", label: "Energy", hint: "empty → full" },
  { field: "sleep", label: "Last night’s sleep", hint: "rough → restful" },
];

export function TodayTab({ wb }: { wb: Wellbeings }) {
  const p = wb.profile!;
  const calm = wb.settings.calmMode;
  const intensity = wb.settings.planIntensity;
  const schedule = buildSchedule(p, intensity);
  const day = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][new Date().getDay()];
  const today = wb.todayCheckin;
  const checkedInToday = today.mood != null && today.energy != null && today.sleep != null;
  const todayLine =
    (p.chrono === "owl" ? "Built for a late peak" : p.chrono === "morning" ? "Built around your morning peak" : "Built for a steady middle") +
    " · " +
    (intensity === "gentle" ? "gentle pace, recovery first" : intensity === "driven" ? "driven pace, watch the radar" : "balanced pace") +
    " · aim: " +
    (p.goal || "consistency");

  return (
    <div data-screen-label="Today" style={{ display: "flex", flexWrap: "wrap", gap: 26, alignItems: "flex-start" }}>
      <div style={{ flex: "1 1 440px", minWidth: "min(100%, 300px)" }}>
        <h2 style={{ fontFamily: "var(--font-heading)", fontWeight: 500, fontSize: 24, margin: "0 0 2px" }}>
          {"Your " + day + (p.name ? ", " + p.name : "")}
        </h2>
        <div style={{ color: "var(--color-neutral-500)", fontSize: 12.5, marginBottom: 20 }}>{todayLine}</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          {schedule.map((s, i) => (
            <div key={i} style={{ display: "flex", gap: 14, padding: "9px 0", borderBottom: "1px solid var(--color-divider)" }}>
              <span style={{ width: 66, flex: "none", fontSize: 12, color: "var(--color-accent-300)", fontWeight: 500, paddingTop: 2 }}>
                {s.t}
              </span>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13.5 }}>{s.label}</div>
                {s.note && <div style={{ fontSize: 12, color: "var(--color-neutral-500)" }}>{s.note}</div>}
              </div>
            </div>
          ))}
        </div>
        <div style={{ fontSize: 12, color: "var(--color-neutral-600)", marginTop: 10 }}>
          Blocks flex around classes and shifts. The anchors that matter most are the wake time, the shutdown,
          and lights-out.
        </div>
      </div>

      <div style={{ flex: "0 1 340px", minWidth: "min(100%, 290px)", display: "flex", flexDirection: "column", gap: 16 }}>
        <div className="card" data-tour="daily-checkin" style={{ padding: 18 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <span style={{ fontFamily: "var(--font-heading)", fontWeight: 500, fontSize: 15 }}>Daily check-in</span>
            {checkedInToday && (
              <span className="tag tag-accent" style={{ fontSize: 12 }}>
                Logged today
              </span>
            )}
          </div>
          {CHECKIN_ROWS.map((row) => (
            <div key={row.field} style={{ marginBottom: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "var(--color-neutral-500)", marginBottom: 5 }}>
                <span>{row.label}</span>
                <span>{row.hint}</span>
              </div>
              <div role="group" aria-label={`${row.label}, 1 to 5, ${row.hint.replace("→", "to")}`} style={{ display: "flex", gap: "clamp(3px, 1.2 * var(--vw), 6px)" }}>
                {[1, 2, 3, 4, 5].map((v) => {
                  const sel = today[row.field] === v;
                  return (
                    <button
                      key={v}
                      className="scale-btn"
                      data-answer="select"
                      aria-pressed={sel}
                      onClick={() => wb.logCheckin(row.field, v)}
                      style={{
                        flex: 1,
                        borderRadius: "var(--radius-sm)",
                        border: sel ? "1px solid var(--color-accent)" : "1px solid var(--color-divider)",
                        background: sel ? "var(--color-accent-900)" : "transparent",
                        color: sel ? "var(--color-accent-200)" : "var(--color-neutral-400)",
                        font: "500 12px var(--font-body)",
                        cursor: "pointer",
                      }}
                    >
                      {v}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
          <div style={{ fontSize: 12, color: "var(--color-neutral-600)" }}>
            Feeds your burnout radar. 10 seconds, stays on this device.
          </div>
        </div>

        <ProgressCard wb={wb} />

        <div className="card" data-tour="habits" style={{ padding: 18 }}>
          <div style={{ fontFamily: "var(--font-heading)", fontWeight: 500, fontSize: 15, marginBottom: 4 }}>Habit stack</div>
          <div style={{ fontSize: 12, color: "var(--color-neutral-500)", marginBottom: 12 }}>
            Anchored to things you already do. Miss a day, or ten: the count only ever goes up.
          </div>
          {HABIT_DEFS.map((h) => {
            const done = wb.doneToday(h.id);
            const n = wb.daysDone(h.id);
            const count = calm ? (done ? "✓ today" : "") : n > 0 ? `${n} ${n === 1 ? "day" : "days"}` : "";
            return (
              /* The whole row ticks it: the box alone was 20px. */
              <button key={h.id} type="button" className="habit-row" aria-pressed={done} onClick={() => wb.toggleHabit(h.id)}>
                <span className="habit-check" data-done={done} aria-hidden="true">
                  {done && <CheckIcon />}
                </span>
                <span style={{ flex: 1, minWidth: 0 }}>
                  <span style={{ display: "block", fontSize: 12, color: "var(--color-neutral-500)" }}>{h.anchor}</span>
                  <span style={{ display: "block", fontSize: 13 }}>{h.habit}</span>
                </span>
                {/* Keyed on the count, so it moves only when it changes. */}
                <span key={n} className={done && n > 0 ? "habit-count tick" : "habit-count"}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
