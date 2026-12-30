"use client";

import { useState } from "react";
import type { Wellbeings } from "@/hooks/useWellbeings";
import type { Haven } from "@/hooks/useHaven";
import { crisisLines, helplineHref } from "@/lib/helplines";
import type { HelplineRegion } from "@/lib/types";
import { EMPTY_PLAN, planIsWritten, type PlanContact, type SafetyPlan } from "@/lib/haven";
import { ME } from "@/lib/words/me";
import { PLAN } from "@/lib/words/plan";
import { lineNote } from "@/lib/words/safety";
import { useEnglishTag, useLang, useWords } from "../lang";
import { AppScreen } from "../lazyParts";
import { PhoneIcon } from "./icons";
import { formatDay, GoTo, Why } from "./shared";

type View = "safety" | "use" | "daily";

/**
 * The safety plan, and the daily plan from the wellbeing check.
 *
 * The safety plan has two modes on purpose. Writing one is a calm-day job,
 * with room to think. Using one happens in the worst hour of someone's
 * week, when reading a form is too much, so "use it now" shows the same
 * plan as six big steps in order, with every phone number already a button.
 */
export function PlanTab({
  wb,
  haven,
  region,
  view,
  goTo,
}: {
  wb: Wellbeings;
  haven: Haven;
  region: HelplineRegion;
  view?: string;
  goTo: GoTo;
}) {
  const written = planIsWritten(haven.state.plan);
  /* A written plan opens ready to use, never as a form: someone reaching for
     it in a bad hour should see their own steps, not input boxes. Editing
     is one tap away. */
  const initial: View = view === "daily" ? "daily" : written && view !== "edit" ? "use" : "safety";
  /* Read once, at mount. HavenShell remounts the tab on every navigation,
     so a new `view` always arrives as a fresh mount rather than a change. */
  const [tab, setTab] = useState<View>(initial);
  const w = useWords(PLAN);
  const me = useWords(ME);
  const english = useEnglishTag();

  return (
    <div className="haven-stack">
      <h1 style={{ fontSize: 28, margin: "6px 0 0" }}>{w.room}</h1>
      <div className="subnav" role="group" aria-label={w.sections}>
        <button type="button" aria-pressed={tab === "use" || tab === "safety"} onClick={() => setTab(written ? "use" : "safety")}>
          {w.safety}
        </button>
        <button type="button" aria-pressed={tab === "daily"} onClick={() => setTab("daily")}>
          {w.daily}
        </button>
      </div>

      {tab === "use" && written && (
        <UsePlan plan={haven.state.plan} region={region} onEdit={() => setTab("safety")} goTo={goTo} />
      )}
      {tab === "safety" && (
        <EditPlan
          initial={haven.state.plan}
          region={region}
          onSave={(p) => {
            haven.savePlan(p);
            if (planIsWritten(p)) setTab("use");
          }}
        />
      )}
      {tab === "daily" &&
        (wb.profile ? (
          <div className="panel" lang={english} style={{ padding: 0, overflow: "hidden" }}>
            <AppScreen wb={wb} embedded />
          </div>
        ) : (
          <section className="panel" aria-labelledby="daily-none">
            <h2 id="daily-none">{w.dailyTitle}</h2>
            <p className="panel-lede">{wb.resumable ? me.halfSub(wb.resumable.answered) : w.dailyBody}</p>
            {/* Either new check would delete the answers of the one that was
                left half way, so with one of those there it is offered first
                and starting over says that it is starting over. */}
            {wb.resumable ? (
              <div className="btn-row">
                <button type="button" className="btn btn-soft" onClick={wb.resumeChat}>
                  {me.carryOn}
                </button>
                <button type="button" className="btn btn-quiet" onClick={wb.discardDraft}>
                  {me.fresh}
                </button>
              </div>
            ) : (
              <div className="btn-row">
                <button type="button" className="btn btn-soft" onClick={() => wb.startChat("quick")}>
                  {w.quick}
                </button>
                <button type="button" className="btn btn-quiet" onClick={() => wb.startChat("detailed")}>
                  {w.detailed}
                </button>
              </div>
            )}
          </section>
        ))}
    </div>
  );
}

/* The first three of the plan's six steps are written as text; their names,
   hints and examples are in lib/words/plan.ts, in the same order. */
const WRITTEN: (keyof SafetyPlan)[] = ["warningSigns", "coping", "distractions"];

function EditPlan({ initial, region, onSave }: { initial: SafetyPlan; region: HelplineRegion; onSave: (p: SafetyPlan) => void }) {
  const [plan, setPlan] = useState<SafetyPlan>({ ...EMPTY_PLAN, ...initial });
  const [saved, setSaved] = useState(false);
  const w = useWords(PLAN);
  const set = <K extends keyof SafetyPlan>(k: K, v: SafetyPlan[K]) => {
    setPlan((p) => ({ ...p, [k]: v }));
    setSaved(false);
  };
  const suggestions = crisisLines(region).filter((l) => l.tel && !plan.professionals.some((p) => p.name === l.name));

  return (
    <form
      className="haven-stack"
      onSubmit={(e) => {
        e.preventDefault();
        onSave(plan);
        setSaved(true);
      }}
    >
      <section className="panel panel-pink" aria-labelledby="plan-intro">
        <h2 id="plan-intro">{w.title}</h2>
        <p className="panel-lede">{w.lede}</p>
        {initial.updatedAt && <p className="eyebrow">{w.lastSaved(formatDay(initial.updatedAt))}</p>}
        <Why part="plan" />
      </section>

      <section className="panel">
        {WRITTEN.map((key, i) => (
          <div key={key}>
            <label className="field-label" htmlFor={`plan-${key}`}>
              {i + 1}. {w.steps[i]}
            </label>
            <span className="field-hint" id={`plan-${key}-hint`}>
              {w.hints[i]}
            </span>
            <textarea autoComplete="off" name="plan-step"
              id={`plan-${key}`}
              aria-describedby={`plan-${key}-hint`}
              className="textarea"
              value={plan[key] as string}
              placeholder={w.examples[i]}
              maxLength={1200}
              onChange={(e) => set(key, e.target.value as never)}
            />
          </div>
        ))}

        <Contacts
          title={`4. ${w.steps[3]}`}
          hint={w.hints[3]}
          list={plan.helpers}
          onChange={(v) => set("helpers", v)}
          idBase="helper"
        />

        <Contacts
          title={`5. ${w.steps[4]}`}
          hint={w.hints[4]}
          list={plan.professionals}
          onChange={(v) => set("professionals", v)}
          idBase="pro"
        />
        {suggestions.length > 0 && (
          <div className="btn-row" style={{ marginTop: 6 }}>
            {suggestions.map((l) => (
              <button
                key={l.name}
                type="button"
                className="btn btn-quiet"
                style={{ fontSize: 13 }}
                onClick={() => set("professionals", [...plan.professionals, { name: l.name, phone: l.contact.split(" · ")[0] }])}
              >
                + {l.name}
              </button>
            ))}
          </div>
        )}

        <label className="field-label" htmlFor="plan-safer">
          6. {w.steps[5]}
        </label>
        <span className="field-hint" id="plan-safer-hint">
          {w.hints[5]}
        </span>
        <textarea autoComplete="off" name="plan-safer"
          id="plan-safer"
          aria-describedby="plan-safer-hint"
          className="textarea"
          value={plan.saferSurroundings}
          maxLength={1200}
          onChange={(e) => set("saferSurroundings", e.target.value)}
        />

        <label className="field-label" htmlFor="plan-reason">
          {w.reason}
        </label>
        <span className="field-hint" id="plan-reason-hint">
          {w.reasonHint}
        </span>
        <textarea autoComplete="off" name="plan-reason"
          id="plan-reason"
          aria-describedby="plan-reason-hint"
          className="textarea"
          style={{ minHeight: 64 }}
          value={plan.reason}
          maxLength={400}
          onChange={(e) => set("reason", e.target.value)}
        />
      </section>

      <div className="btn-row" style={{ position: "sticky", bottom: "calc(66px + env(safe-area-inset-bottom, 0px))", zIndex: 5 }}>
        <button type="submit" className="btn btn-sun" style={{ boxShadow: "var(--shadow-md)" }}>
          {w.save}
        </button>
        <span className="saved-note" role="status">
          {saved ? w.saved : ""}
        </span>
      </div>
    </form>
  );
}

function Contacts({
  title,
  hint,
  list,
  onChange,
  idBase,
}: {
  title: string;
  hint: string;
  list: PlanContact[];
  onChange: (v: PlanContact[]) => void;
  idBase: string;
}) {
  const rows = list.length ? list : [];
  const w = useWords(PLAN);
  return (
    <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
      <legend className="field-label">{title}</legend>
      <span className="field-hint">{hint}</span>
      {rows.map((c, i) => (
        <div key={i} style={{ display: "grid", gridTemplateColumns: "1fr 1fr auto", gap: 6, marginBottom: 6 }}>
          <label htmlFor={`${idBase}-name-${i}`} className="sr-only">
            {w.name}
          </label>
          <input name="contact-name"
            id={`${idBase}-name-${i}`}
            className="input"
            placeholder={w.nameExample}
            value={c.name}
            maxLength={60}
            autoComplete="off"
            onChange={(e) => onChange(rows.map((r, j) => (j === i ? { ...r, name: e.target.value } : r)))}
          />
          <label htmlFor={`${idBase}-phone-${i}`} className="sr-only">
            {w.phone}
          </label>
          <input name="contact-phone"
            id={`${idBase}-phone-${i}`}
            className="input"
            placeholder={w.phoneExample}
            type="tel"
            inputMode="tel"
            value={c.phone}
            maxLength={30}
            autoComplete="off"
            onChange={(e) => onChange(rows.map((r, j) => (j === i ? { ...r, phone: e.target.value } : r)))}
          />
          <button
            type="button"
            className="btn btn-quiet"
            aria-label={w.remove(c.name.trim())}
            onClick={() => onChange(rows.filter((_, j) => j !== i))}
            style={{ minWidth: 44, paddingInline: 8 }}
          >
            ✕
          </button>
        </div>
      ))}
      {rows.length < 4 && (
        <button type="button" className="btn btn-quiet" onClick={() => onChange([...rows, { name: "", phone: "" }])}>
          {w.add}
        </button>
      )}
    </fieldset>
  );
}

function UsePlan({ plan, region, onEdit, goTo }: { plan: SafetyPlan; region: HelplineRegion; onEdit: () => void; goTo: GoTo }) {
  const [copied, setCopied] = useState(false);
  const lang = useLang();
  const w = useWords(PLAN);
  const filled: { body?: string; contacts?: PlanContact[] }[] = [
    { body: plan.warningSigns },
    { body: plan.coping },
    { body: plan.distractions },
    { contacts: plan.helpers },
    { contacts: plan.professionals },
    { body: plan.saferSurroundings },
  ];
  const blocks = filled.map((b, i) => ({ ...b, title: w.steps[i] }));

  async function copyPlan() {
    const text = [
      w.shareTitle,
      plan.reason ? `${w.reasonShown}: ${plan.reason}` : "",
      ...blocks.map((b, i) => {
        const content = b.contacts ? b.contacts.map((c) => `${c.name} ${c.phone}`.trim()).join(", ") : b.body;
        return content?.trim() ? `${i + 1}. ${b.title}: ${content.trim()}` : "";
      }),
      `${w.shareLines}: ${crisisLines(region).map((l) => `${lineNote(l.name, lang)} ${lineNote(l.contact, lang)}`).join(" · ")}`,
    ]
      .filter(Boolean)
      .join("\n");
    try {
      if (navigator.share) {
        await navigator.share({ title: w.shareTitle, text });
        return;
      }
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      /* Share sheet dismissed, or clipboard blocked: neither is an error
         worth telling someone about in the middle of this. */
    }
  }

  return (
    <>
      {plan.reason.trim() && (
        <section className="panel panel-sun" id="plan-reason-shown" aria-labelledby="plan-reason-title">
          <p className="eyebrow" id="plan-reason-title">
            {w.reasonShown}
          </p>
          <p className="quote-line" style={{ whiteSpace: "pre-wrap" }}>
            {plan.reason}
          </p>
        </section>
      )}
      <section className="panel" aria-labelledby="use-title">
        <h2 id="use-title">{w.useTitle}</h2>
        <p className="panel-lede">{w.useLede}</p>
        <ol style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: 12 }}>
          {blocks.map((b, i) => {
            const has = b.contacts ? b.contacts.some((c) => c.name.trim() || c.phone.trim()) : !!b.body?.trim();
            return (
              <li key={b.title}>
                <p className="eyebrow" style={{ marginBottom: 2 }}>
                  {w.step(i + 1)}
                </p>
                <p style={{ fontWeight: 600, margin: "0 0 4px", fontSize: 16 }}>{b.title}</p>
                {b.contacts ? (
                  has ? (
                    <div style={{ display: "grid", gap: 6 }}>
                      {b.contacts
                        .filter((c) => c.name.trim() || c.phone.trim())
                        .map((c, j) =>
                          c.phone.trim() ? (
                            <a key={j} className="btn btn-soft" style={{ justifyContent: "space-between" }} href={`tel:${c.phone.replace(/[^\d+]/g, "")}`}>
                              <span>
                                {c.name || w.call} · {c.phone}
                              </span>
                              <PhoneIcon width={18} height={18} />
                            </a>
                          ) : (
                            <span key={j}>{c.name}</span>
                          )
                        )}
                    </div>
                  ) : (
                    <p className="panel-lede" style={{ margin: 0 }}>
                      {w.empty}
                    </p>
                  )
                ) : has ? (
                  <p style={{ margin: 0, whiteSpace: "pre-wrap", fontSize: 15.5 }}>{b.body}</p>
                ) : (
                  <p className="panel-lede" style={{ margin: 0 }}>
                    {w.empty}
                  </p>
                )}
              </li>
            );
          })}
        </ol>
      </section>

      <section className="panel panel-pink" aria-labelledby="lines-title">
        <h2 id="lines-title">{w.tooMuch}</h2>
        <div style={{ display: "grid", gap: 8 }}>
          {crisisLines(region).map((l) => {
            const href = helplineHref(l);
            return href ? (
              <a key={l.name} className="btn btn-sun" style={{ justifyContent: "space-between" }} href={href}>
                <span>
                  {lineNote(l.name, lang)} · {l.contact}
                </span>
                <PhoneIcon width={18} height={18} />
              </a>
            ) : (
              <span key={l.name}>
                {lineNote(l.name, lang)} · {lineNote(l.contact, lang)}
              </span>
            );
          })}
        </div>
      </section>

      <div className="btn-row">
        <button type="button" className="btn btn-soft" onClick={onEdit}>
          {w.edit}
        </button>
        <button type="button" className="btn btn-quiet" onClick={copyPlan}>
          {w.share}
        </button>
        <button type="button" className="btn btn-quiet" onClick={() => goTo("watch", "breathe")}>
          {w.breathe}
        </button>
      </div>
      {copied && (
        <p className="saved-note" role="status">
          {w.copied}
        </p>
      )}
    </>
  );
}
