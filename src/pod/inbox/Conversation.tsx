import { useEffect, useRef, useState } from "react";
import { Btn, Chip, Menu, Seg } from "../../components/ui";
import { AgentBadge, PdLink } from "../kit";
import { goPage } from "../nav";
import { act, ago, fmtDate, fmtTime, sel, usePod } from "../store";
import type { Message, Thread } from "../types";
import { toast } from "./Toast";
import { agentFromLabel, BUCKET_LABEL, countdown, useNow } from "./util";

const STATUS_TONE: Record<Thread["status"], "warn" | "neutral" | "bad" | "ok"> = { open: "warn", waiting: "neutral", escalated: "bad", answered: "ok" };

function stamp(iso: string) {
  const d = new Date(iso);
  const today = new Date();
  return d.toDateString() === today.toDateString() ? fmtTime(iso) : fmtDate(iso, true) + ", " + fmtTime(iso);
}

function Bubble({ m }: { m: Message }) {
  const kind = m.internal ? "note" : m.from;
  return (
    <div className={"ib-msg is-" + kind}>
      <div className="ib-msg-meta">
        {m.from === "agent" && <AgentBadge agent={agentFromLabel(m.who)} size={18} />}
        <b>{m.who}</b>
        <span>{stamp(m.at)}</span>
        {m.internal && <Chip tone="warn">Internal, not sent</Chip>}
      </div>
      <div className="ib-msg-body">{m.text}</div>
      {m.attachments && m.attachments.length > 0 && (
        <div className="ib-att">
          {m.attachments.map((a) => (
            <span key={a} className="ib-att-chip">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M20 11.5 12.5 19a5 5 0 0 1-7-7L13 4.5a3.3 3.3 0 0 1 4.7 4.7l-7.4 7.4a1.7 1.7 0 0 1-2.4-2.4l6.8-6.8" /></svg>
              {a}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

export function Conversation({ t, onBack }: { t: Thread; onBack: () => void }) {
  const s = usePod();
  const now = useNow();
  const c = sel.customerOf(s, t.leadId);
  const o = sel.orderOf(s, t.leadId);
  const office = s.staff.filter((p) => p.team === "office");
  const who = t.assignee && sel.staff(s, t.assignee)?.team === "office" && sel.staff(s, t.assignee)?.availability !== "leave" ? sel.staffName(s, t.assignee) : "Emma Farrell";
  const [mode, setMode] = useState<"reply" | "note">("reply");
  const [text, setText] = useState("");
  const [editing, setEditing] = useState(false);
  const [draftText, setDraftText] = useState(t.draft?.text ?? "");
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => { setEditing(false); setText(""); setMode("reply"); }, [t.id]);
  useEffect(() => { setDraftText(t.draft?.text ?? ""); }, [t.id, t.draft?.text]);
  useEffect(() => { const box = end.current; if (box) box.scrollTop = box.scrollHeight; }, [t.id, t.messages.length]);

  const cd = countdown(t, now);
  const variation = s.variations.find((v) => v.leadId === t.leadId && ["requested", "quoted", "drawing_updated", "approved"].includes(v.status));
  const showDesign = t.id === "th-kav" || !!variation;
  const toDesign = () => { act.focus("Design", o?.id ?? t.leadId, "control"); goPage("Design", "control"); };

  const sendDraft = () => {
    if (editing) act.editDraft(t.id, draftText);
    act.sendDraft(t.id, editing ? draftText : undefined, who);
    setEditing(false);
    toast("Sent to " + (c?.first ?? "the customer") + " on " + (t.channel === "whatsapp" ? "WhatsApp" : "email"), "Simulated: nothing leaves this demo");
  };
  const submit = () => {
    const body = text.trim();
    if (!body) return;
    if (mode === "note") {
      act.addNote(t.id, body, who);
      toast("Internal note added", "Only the team can see it");
    } else {
      act.sendDraft(t.id, body, who);
      toast("Reply sent to " + (c?.first ?? "the customer"), "Simulated: nothing leaves this demo");
    }
    setText("");
  };

  return (
    <section className="ib-conv">
      <header className="ib-conv-head">
        <button type="button" className="ib-back" onClick={onBack} aria-label="Back to conversations">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M15 5 8 12l7 7" /></svg>
        </button>
        <div className="ib-conv-title">
          <h2>{c?.name ?? t.leadId}</h2>
          <p>
            <PdLink id={t.leadId} />{o && <> · {o.id}</>} · {t.subject}
          </p>
        </div>
        <div className="ib-conv-tags">
          <Chip tone={t.channel === "whatsapp" ? "ok" : "info"}>{t.channel === "whatsapp" ? "WhatsApp" : "Email"}</Chip>
          <Chip tone={STATUS_TONE[t.status]}>{BUCKET_LABEL[t.status]}</Chip>
          {cd && <Chip tone={cd.late ? "bad" : cd.soon ? "warn" : "neutral"}>{cd.text}</Chip>}
        </div>
        <div className="ib-conv-actions">
          <Menu label="Assign conversation" align="end"
            trigger={(open, toggle) => <Btn size="sm" on={open} onClick={toggle}>{t.assignee ? sel.staffName(s, t.assignee).split(" ")[0] : "Assign"}</Btn>}
            items={office.map((p) => ({ label: p.name + (p.availability === "leave" ? " (on leave)" : "") + " · " + p.role, onSelect: () => { act.assignThread(t.id, p.id); toast("Assigned to " + p.name); } }))} />
          {t.status !== "escalated" && <Btn size="sm" variant="ghost" onClick={() => { act.escalateThread(t.id); toast("Escalated to Richard", "A high priority task was created for today"); }}>Escalate</Btn>}
        </div>
      </header>

      {showDesign && (
        <div className="ib-context-note">
          <span>
            {variation?.status === "requested" || (!variation && t.id === "th-kav")
              ? <>This is a change request on {o?.id ?? "an order"} that is not released yet. It needs a quotation revision and a matching drawing before production.</>
              : <>Variation <b>{variation?.title}</b> is in progress in Design control.</>}
          </span>
          <Btn size="sm" variant="solid" onClick={toDesign}>{variation?.status === "requested" || !variation ? "Create variation in Design control" : "Open in Design control"}</Btn>
        </div>
      )}

      <div className="ib-thread" ref={end}>
        {t.messages.map((m) => <Bubble key={m.id} m={m} />)}
      </div>

      {t.draft && (
        <div className="ib-draft">
          <div className="ib-draft-head">
            <AgentBadge agent={agentFromLabel(t.draft.by)} size={26} state="waiting" />
            <div>
              <b>Suggested reply</b>
              <small>Drafted by {t.draft.by} · waiting for a person to approve</small>
            </div>
          </div>
          {editing
            ? <textarea className="ib-input" value={draftText} onChange={(e) => setDraftText(e.target.value)} rows={5} aria-label="Edit draft" />
            : <p className="ib-draft-text">{t.draft.text}</p>}
          <div className="ib-draft-meta">
            {t.draft.sources.length > 0 && (
              <div>
                <small>Sources used</small>
                <div className="ib-chips">{t.draft.sources.map((x) => <Chip key={x} tone="info">{x}</Chip>)}</div>
              </div>
            )}
            {t.draft.guard.length > 0 && (
              <div>
                <small>Guardrails</small>
                <ul className="ib-guard">
                  {t.draft.guard.map((g) => (
                    <li key={g}>
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
                      {g}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          <div className="ib-draft-actions">
            <Btn size="sm" variant="primary" onClick={sendDraft}>Approve and send</Btn>
            {editing
              ? <Btn size="sm" onClick={() => { act.editDraft(t.id, draftText); setEditing(false); toast("Draft saved"); }}>Save edit</Btn>
              : <Btn size="sm" onClick={() => setEditing(true)}>Edit</Btn>}
            <Menu label="Assign draft" trigger={(open, toggle) => <Btn size="sm" variant="ghost" on={open} onClick={toggle}>Assign</Btn>}
              items={office.map((p) => ({ label: p.name, onSelect: () => { act.assignThread(t.id, p.id); toast("Draft assigned to " + p.name); } }))} />
            {t.status !== "escalated" && <Btn size="sm" variant="ghost" onClick={() => { act.escalateThread(t.id); toast("Escalated to Richard"); }}>Escalate</Btn>}
            <span className="ib-sim">Simulated: nothing leaves this demo</span>
          </div>
        </div>
      )}

      <div className={"ib-composer" + (mode === "note" ? " is-note" : "")}>
        <div className="ib-composer-top">
          <Seg size="sm" label="Compose mode" value={mode} onPick={(v) => setMode(v as "reply" | "note")}
            items={[{ id: "reply", label: "Reply" }, { id: "note", label: "Internal note" }]} />
          <small>{mode === "note" ? "Only the team sees this" : "As " + who + " on " + (t.channel === "whatsapp" ? "WhatsApp" : "email")}</small>
        </div>
        <textarea className="ib-input" rows={3} value={text} onChange={(e) => setText(e.target.value)}
          placeholder={mode === "note" ? "Add a note for the team" : "Write a reply to " + (c?.first ?? "the customer")}
          onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) submit(); }} aria-label="Message" />
        <div className="ib-composer-foot">
          <span>{t.messages.length ? "Last message " + ago(t.messages[t.messages.length - 1].at) : ""}</span>
          <Btn size="sm" variant={mode === "note" ? "secondary" : "primary"} disabled={!text.trim()} onClick={submit}>{mode === "note" ? "Add note" : "Send"}</Btn>
        </div>
      </div>
    </section>
  );
}
