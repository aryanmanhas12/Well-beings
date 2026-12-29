"use client";

import { useEffect, useMemo, useState } from "react";
import type { Haven } from "@/hooks/useHaven";
import { GLOBAL_LINKS, HELPLINES, crisisLines } from "@/lib/helplines";
import { mentionsCrisis } from "@/lib/crisis";
import type { HelplineRegion, Region } from "@/lib/types";
import { buildCareSummary, careSummaryText } from "@/lib/care";
import { planIsWritten, type CareRole, type CareTeam } from "@/lib/haven";
import { ronakLink } from "@/lib/bridge";
import { COMPANION_NAME } from "@/lib/site";
import { lineNote } from "@/lib/words/safety";
import { TALK } from "@/lib/words/talk";
import { HelplineGroups, HelplineList } from "../HelplineList";
import { useEnglishTag, useLang, useWords } from "../lang";
import { GoTo, Why } from "./shared";

/**
 * People. Helplines first, then the words to message someone you know, then
 * the care team.
 *
 * THE CARE TEAM, AND WHAT "MONITORING" MEANS HERE
 *
 * This app will soon sit next to professionals through Ronak. Until that
 * exists, and after it does, the rule is the same: nothing about a person
 * reaches anyone unless the person decides it should, sees exactly what it
 * says, and presses send. Arun has no server, so it could not send
 * anything behind someone's back even if it wanted to, and this screen says
 * so in plain words.
 *
 * What it can do is make telling someone easy at the moment it matters.
 * After a stretch of heavy days, the home screen offers to let the care
 * contact know, with a summary already written. Consent is recorded as a
 * date on this phone, and removing the contact removes the offer.
 */
export function ReachTab({
  haven,
  region,
  view,
  goTo,
}: {
  haven: Haven;
  region: HelplineRegion;
  view?: string;
  goTo: GoTo;
}) {
  useEffect(() => {
    if (!view) return;
    document.getElementById(`reach-${view}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [view]);

  const regionKey = (haven.state.region ?? "in") as Region;
  const lang = useLang();
  const w = useWords(TALK);

  return (
    <div className="haven-stack">
      <h1 style={{ fontSize: 28, margin: "6px 0 0" }}>{w.room}</h1>
      <p className="panel-lede" style={{ marginTop: -8 }}>
        {w.lede}
      </p>

      <section className="panel panel-pink" id="reach-lines" aria-labelledby="lines-title">
        <h2 id="lines-title">{w.linesTitle}</h2>
        <p className="panel-lede">{w.linesLede}</p>
        <label htmlFor="region" className="field-label" style={{ marginTop: 0 }}>
          {w.where}
        </label>
        <select
          id="region"
          className="input"
          value={regionKey}
          onChange={(e) => haven.setRegion(e.target.value as Region)}
          style={{ marginBottom: 10, maxWidth: 280 }}
        >
          {(Object.keys(HELPLINES) as Region[]).map((r) => (
            <option key={r} value={r}>
              {lineNote(HELPLINES[r].label, lang)}
            </option>
          ))}
        </select>
        <HelplineGroups region={region} lang={lang} />
        <details className="why" style={{ marginTop: 14 }}>
          <summary>{w.more}</summary>
          <ul style={{ paddingLeft: 18, margin: "8px 0 0" }}>
            {[...region.links, ...GLOBAL_LINKS].map((l) => (
              <li key={l.url} style={{ marginBottom: 6 }}>
                <a href={l.url} target="_blank" rel="noopener noreferrer">
                  {l.name}
                </a>
                . {lineNote(l.note, lang)}
              </li>
            ))}
          </ul>
        </details>
      </section>

      <MessageSomeone region={region} onSent={() => haven.markStep("reach")} />

      <CareTeamPanel haven={haven} region={region} />

      <section className="panel" aria-labelledby="ronak-title">
        <h2 id="ronak-title">{w.ronakTitle}</h2>
        <p className="panel-lede">{w.ronakBody(COMPANION_NAME)}</p>
        <a className="btn btn-soft" href={ronakLink()} target="_blank" rel="noopener noreferrer">
          {w.ronakOpen(COMPANION_NAME)}
        </a>
      </section>

      <button type="button" className="btn btn-quiet" style={{ alignSelf: "start" }} onClick={() => goTo("plan", "use")}>
        {planIsWritten(haven.state.plan) ? w.planOpen : w.planMake}
      </button>
    </div>
  );
}

/**
 * Under a box whose words go to a person. "I want to die", written to a
 * friend or a therapist, may be read tomorrow, and waiting for the answer is
 * the danger, so the numbers come here too. Once said they stay, even if the
 * words are taken back.
 */
function DoNotWait({ text, name = "", region }: { text: string; name?: string; region: HelplineRegion }) {
  const [now, setNow] = useState(false);
  const lang = useLang();
  const w = useWords(TALK);
  if (!now) {
    if (mentionsCrisis(text)) setNow(true);
    return null;
  }
  return (
    <div role="alert" className="note-now">
      <p>{w.noteNow(name)}</p>
      <HelplineList lines={crisisLines(region)} lang={lang} />
    </div>
  );
}

function MessageSomeone({ region, onSent }: { region: HelplineRegion; onSent: () => void }) {
  const w = useWords(TALK);
  /* What they wrote, or the first idea. Kept apart so that changing the
     language changes an untouched message and never a written one. */
  const [own, setOwn] = useState<string | null>(null);
  const msg = own ?? w.msgs[0];
  const [note, setNote] = useState(false);

  async function share() {
    try {
      if (navigator.share) {
        await navigator.share({ text: msg });
        onSent();
        return;
      }
      await navigator.clipboard.writeText(msg);
      setNote(true);
      onSent();
    } catch {
      // Dismissed. Nothing to say about it.
    }
  }

  return (
    <section className="panel panel-lilac" id="reach-message" aria-labelledby="msg-title">
      <h2 id="msg-title">{w.msgTitle}</h2>
      <p className="panel-lede">{w.msgLede}</p>
      <div className="choices" role="group" aria-label={w.msgIdeas}>
        {w.msgs.map((m, i) => (
          <button key={i} type="button" className="choice" aria-pressed={msg === m} onClick={() => setOwn(m)} style={{ fontSize: 14.5 }}>
            {m}
          </button>
        ))}
      </div>
      <label htmlFor="msg" className="sr-only">
        {w.msgLabel}
      </label>
      <textarea id="msg" name="message" autoComplete="off" className="textarea" value={msg} onChange={(e) => setOwn(e.target.value)} maxLength={500} style={{ marginTop: 8 }} />
      <DoNotWait text={msg} region={region} />
      <div className="btn-row" style={{ marginTop: 8 }}>
        <button type="button" className="btn btn-sun" onClick={share}>
          {w.send}
        </button>
        <a className="btn btn-soft" href={`https://wa.me/?text=${encodeURIComponent(msg)}`} target="_blank" rel="noopener noreferrer" onClick={onSent}>
          {w.whatsapp}
        </a>
        <a className="btn btn-quiet" href={`sms:?&body=${encodeURIComponent(msg)}`} onClick={onSent}>
          {w.sms}
        </a>
      </div>
      <p className="saved-note" role="status">
        {note ? w.copied : ""}
      </p>
      <Why part="reach" />
    </section>
  );
}

const ROLES: CareRole[] = ["therapist", "doctor", "trusted"];

function CareTeamPanel({ haven, region }: { haven: Haven; region: HelplineRegion }) {
  const care = haven.state.care;
  const [editing, setEditing] = useState(false);
  const [preview, setPreview] = useState(false);
  const w = useWords(TALK);

  return (
    <section className="panel" id="reach-care" aria-labelledby="care-title">
      <h2 id="care-title">{w.careTitle}</h2>
      {!care || editing ? (
        <CareForm
          initial={care}
          onSave={(c) => {
            haven.setCare(c);
            setEditing(false);
          }}
          onCancel={care ? () => setEditing(false) : undefined}
        />
      ) : (
        <>
          <p className="panel-lede">
            {w.careWith(
              care.name,
              w.roles[care.role]?.theirs ?? w.roles.trusted.theirs,
              new Date(care.agreedAt).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })
            )}
          </p>
          <div className="btn-row">
            <button type="button" className="btn btn-sun" onClick={() => setPreview((p) => !p)} aria-expanded={preview}>
              {preview ? w.careHide : w.careSend(care.name)}
            </button>
            <button type="button" className="btn btn-quiet" onClick={() => setEditing(true)} style={{ minWidth: 44, paddingInline: 10 }}>
              {w.edit}
            </button>
            <button type="button" className="btn btn-quiet" onClick={() => haven.setCare(null)}>
              {w.remove}
            </button>
          </div>
          {/* The whole row is the switch, so the target is the sentence and
              not a 46×28 pill beside it. */}
          <button
            type="button"
            role="switch"
            aria-checked={care.nudge}
            onClick={() => haven.setCare({ ...care, nudge: !care.nudge })}
            className="switch-row"
          >
            <span className="switch" data-on={care.nudge} aria-hidden="true">
              <span className="switch-knob" />
            </span>
            <span>{w.nudge}</span>
          </button>
          {preview && <SummarySender haven={haven} care={care} region={region} />}
        </>
      )}
      <p className="why" style={{ marginTop: 14 }}>
        {w.careNote}
      </p>
    </section>
  );
}

function CareForm({ initial, onSave, onCancel }: { initial: CareTeam | null; onSave: (c: CareTeam) => void; onCancel?: () => void }) {
  const [name, setName] = useState(initial?.name ?? "");
  const [role, setRole] = useState<CareRole>(initial?.role ?? "therapist");
  const [phone, setPhone] = useState(initial?.phone ?? "");
  const [email, setEmail] = useState(initial?.email ?? "");
  const [agree, setAgree] = useState(!!initial);
  const w = useWords(TALK);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!name.trim() || !agree) return;
        onSave({
          name: name.trim(),
          role,
          phone: phone.trim() || undefined,
          email: email.trim() || undefined,
          agreedAt: initial?.agreedAt ?? new Date().toISOString(),
          nudge: initial?.nudge ?? true,
        });
      }}
    >
      <p className="panel-lede">{w.formLede}</p>
      <label className="field-label" htmlFor="care-name">
        {w.formName}
      </label>
      <input name="care-name" id="care-name" className="input" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} autoComplete="off" required />
      <label className="field-label" htmlFor="care-role">
        {w.formRole}
      </label>
      <select id="care-role" className="input" value={role} onChange={(e) => setRole(e.target.value as CareRole)}>
        {ROLES.map((r) => (
          <option key={r} value={r}>
            {w.roles[r].mine}
          </option>
        ))}
      </select>
      <label className="field-label" htmlFor="care-phone">
        {w.formPhone} <span style={{ fontWeight: 400, color: "var(--color-neutral-600)" }}>{w.optional}</span>
      </label>
      <input name="care-phone" id="care-phone" className="input" type="tel" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} maxLength={30} autoComplete="off" />
      <label className="field-label" htmlFor="care-email">
        {w.formEmail} <span style={{ fontWeight: 400, color: "var(--color-neutral-600)" }}>{w.optional}</span>
      </label>
      <input name="care-email" id="care-email" className="input" type="email" spellCheck={false} inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={120} autoComplete="off" />

      <label style={{ display: "flex", gap: 10, alignItems: "flex-start", marginTop: 14, fontSize: 14 }}>
        <input name="care-agree" type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} style={{ marginTop: 4, width: 18, height: 18, flex: "none" }} />
        <span>{w.agree}</span>
      </label>
      <div className="btn-row" style={{ marginTop: 12 }}>
        <button type="submit" className="btn btn-sun" disabled={!name.trim() || !agree}>
          {w.save}
        </button>
        {onCancel && (
          <button type="button" className="btn btn-quiet" onClick={onCancel}>
            {w.cancel}
          </button>
        )}
      </div>
    </form>
  );
}

function SummarySender({ haven, care, region }: { haven: Haven; care: CareTeam; region: HelplineRegion }) {
  const [note, setNote] = useState("");
  const [status, setStatus] = useState<"sent" | "copiedSummary" | "savedFile" | null>(null);
  const w = useWords(TALK);
  const english = useEnglishTag();
  const input = useMemo(
    () => ({
      arrivals: haven.state.arrivals,
      safetyPlanWritten: planIsWritten(haven.state.plan),
      safetyPlanUpdatedAt: haven.state.plan.updatedAt,
      note,
      formatDate: (d: Date) => d.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }),
    }),
    [haven.state.arrivals, haven.state.plan, note]
  );
  const text = careSummaryText(input);
  const subject = "My Arun check-in summary";

  async function share() {
    try {
      if (navigator.share) {
        await navigator.share({ title: subject, text });
        setStatus("sent");
        haven.markStep("reach");
        return;
      }
      await navigator.clipboard.writeText(text);
      setStatus("copiedSummary");
      haven.markStep("reach");
    } catch {
      // Dismissed.
    }
  }

  function saveFile() {
    /* The structured version, for a clinician's system or a future Ronak
       integration. Schema documented in docs/CARE-INTEGRATION.md. */
    const blob = new Blob([JSON.stringify(buildCareSummary(input), null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "wellbeings-care-summary.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setStatus("savedFile");
  }

  return (
    <div style={{ marginTop: 14 }}>
      <label className="field-label" htmlFor="care-note">
        {w.noteLabel} <span style={{ fontWeight: 400, color: "var(--color-neutral-600)" }}>{w.optional}</span>
      </label>
      <textarea
        id="care-note"
        name="care-note"
        autoComplete="off"
        className="textarea"
        value={note}
        onChange={(e) => setNote(e.target.value)}
        maxLength={600}
        placeholder={w.noteExample}
      />
      <DoNotWait text={note} name={care.name} region={region} />
      <p className="eyebrow" style={{ marginTop: 12 }}>
        {w.exactly(care.name)}
      </p>
      {w.inEnglish && <p className="field-hint">{w.inEnglish}</p>}
      <pre
        style={{
          whiteSpace: "pre-wrap",
          font: "inherit",
          fontSize: 13.5,
          background: "var(--color-raised)",
          padding: 14,
          borderRadius: "var(--radius-md)",
          margin: 0,
          maxHeight: 320,
          overflowY: "auto",
        }}
        tabIndex={0}
        lang={english}
        aria-label={w.preview}
      >
        {text}
      </pre>
      <div className="btn-row" style={{ marginTop: 10 }}>
        <button type="button" className="btn btn-sun" onClick={share}>
          {w.sendNow}
        </button>
        {care.phone && (
          <a className="btn btn-soft" href={`sms:${care.phone.replace(/[^\d+]/g, "")}?&body=${encodeURIComponent(text)}`} onClick={() => haven.markStep("reach")}>
            {w.text(care.name)}
          </a>
        )}
        {care.email && (
          <a
            className="btn btn-soft"
            href={`mailto:${encodeURIComponent(care.email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`}
            onClick={() => haven.markStep("reach")}
          >
            {w.email(care.name)}
          </a>
        )}
        <button type="button" className="btn btn-quiet" onClick={saveFile}>
          {w.saveFile}
        </button>
      </div>
      <p className="saved-note" role="status">
        {status ? w[status] : ""}
      </p>
    </div>
  );
}
