import { useState } from "react";
import { Btn, Chip, Drawer } from "../../components/ui";
import { AgentBadge, Kv, Note, StageChip } from "../kit";
import { act, ago, CHANNEL_LABEL, daysSince, eur, fmtDate, relDay, sel, usePod } from "../store";
import { dayISO } from "../seed";
import type { Channel, Id, Lead, PodState } from "../types";
import { BUDGETS, LOST_REASONS, MODEL_NAMES, NURTURE_SEQS, SELLERS, SHOW_SLOTS, salesAct, type NewLeadInput } from "./actions";
import { ageLabel, isActive, isOverdue, onLeave, type Panel } from "./shared";

/* Every Sales drawer. One open at a time; switching swaps it in place. */
export function SalesPanels({ panel, open }: { panel: Panel | null; open: (p: Panel | null) => void }) {
  const s = usePod();
  if (!panel) return null;
  const close = () => open(null);
  const l = panel.id ? sel.lead(s, panel.id) : undefined;
  if (panel.kind === "new") return <NewLeadDrawer key="new" close={close} created={(id) => open({ kind: "lead", id })} />;
  if (!l) return null;
  const back = () => open({ kind: "lead", id: l.id });
  switch (panel.kind) {
    case "lead": return <LeadDrawer key={"lead" + l.id} s={s} l={l} close={close} open={open} />;
    case "showroom": return <ShowroomDrawer key={"sh" + l.id} s={s} l={l} close={close} done={back} />;
    case "next": return <NextDrawer key={"nx" + l.id} l={l} close={close} done={back} />;
    case "lost": return <LostDrawer key={"lo" + l.id} s={s} l={l} close={close} />;
    case "nurture": return <NurtureDrawer key={"nu" + l.id} s={s} l={l} close={close} />;
    default: return null;
  }
}

/* ── intent, explained ─────────────────────────────────────────────────── */
export function IntentExplain({ l }: { l: Lead }) {
  const listed = l.signals.reduce((t, x) => t + x.points, 0);
  const rest = l.intent - listed;
  const rows = rest === 0 ? l.signals : l.signals.concat([{ label: rest > 0 ? "Other engagement: emails opened, website visits, replies" : "Time since last contact", points: rest }]);
  const max = Math.max(...rows.map((r) => Math.abs(r.points)), 1);
  return (
    <div className="sl-intent">
      {rows.map((r) => (
        <div key={r.label} className="sl-intent-row">
          <span>{r.label}</span>
          <i><b style={{ width: (Math.abs(r.points) / max) * 100 + "%" }} className={r.points < 0 ? "is-neg" : ""} /></i>
          <em>{r.points > 0 ? "+" + r.points : r.points}</em>
        </div>
      ))}
      <div className="sl-intent-row is-total"><span>Buying intent</span><i /><em>{l.intent}</em></div>
    </div>
  );
}

/* ── the lead: requirements, intent, conversations, log a call ─────────── */
function LeadDrawer({ s, l, close, open }: { s: PodState; l: Lead; close: () => void; open: (p: Panel | null) => void }) {
  const c = sel.customerOf(s, l.id);
  const threads = sel.threadsOf(s, l.id);
  const recs = s.recs.filter((r) => r.leadId === l.id && r.agent === "sales" && r.status === "pending");
  const appts = s.appointments.filter((a) => a.leadId === l.id && a.status !== "done" && a.status !== "no_show");
  const [call, setCall] = useState("");
  const closed = l.stage === "lost" || l.stage === "nurture";
  const save = () => {
    if (!call.trim()) return;
    act.logContact(l.id, "Call: " + call.trim());
    setCall("");
  };
  return (
    <Drawer open onClose={close} width={600} title={c?.name ?? l.id} sub={l.id + " · " + l.model + " · " + (c?.town ?? "")}
      actions={<Btn size="sm" onClick={() => { close(); act.openRecord(l.id); }}>Full record</Btn>}>
      <div className="sl-facts">
        <div><small>Stage</small><StageChip stage={l.stage} /></div>
        <div>
          <small>Owner</small>
          <select className="sl-select is-sm" value={l.owner ?? ""} onChange={(e) => e.target.value && act.assign(l.id, e.target.value)} aria-label="Owner">
            {!l.owner && <option value="">Unassigned</option>}
            {SELLERS.map((id) => <option key={id} value={id} disabled={sel.staff(s, id)?.availability === "leave" && id !== l.owner}>{sel.staffName(s, id)}{sel.staff(s, id)?.availability === "leave" ? " (on leave)" : ""}</option>)}
          </select>
        </div>
        <div><small>Value</small><b>{l.value ? eur(l.value) : "To quote"}</b></div>
        <div><small>Last contact</small><b className={daysSince(l.lastContact) >= 5 && isActive(l) ? "is-warn" : ""}>{daysSince(l.lastContact) <= 0 ? "Today" : ageLabel(l.lastContact) + " ago"}</b></div>
      </div>

      {onLeave(s, l) && isActive(l) && <Note tone="warn">{sel.staffName(s, l.owner)} is on leave this week. Reassign so this buyer is not left waiting.</Note>}
      {closed ? (
        <Note tone="neutral" action={<Btn size="sm" variant="primary" onClick={() => act.reactivate(l.id)}>Reactivate</Btn>}>
          {l.stage === "lost" ? <>Lost: <b>{l.lostReason}</b></> : <>Nurture: <b>{l.nurture?.sequence}</b>, step {l.nurture?.step} of {l.nurture?.of}</>}
        </Note>
      ) : (
        <Note tone={!l.nextAction ? "bad" : isOverdue(l) ? "warn" : "neutral"} action={<Btn size="sm" onClick={() => open({ kind: "next", id: l.id })}>{l.nextAction ? "Change" : "Set"}</Btn>}>
          {l.nextAction ? <>Next: <b>{l.nextAction}</b>{l.nextDue ? " · " + (isOverdue(l) ? "overdue since " + fmtDate(l.nextDue) : relDay(l.nextDue)) : ""}</> : <>No next action set</>}
        </Note>
      )}

      {recs.length > 0 && recs.map((r) => (
        <Note key={r.id} tone="accent" action={<Btn size="sm" variant="primary" onClick={() => act.approveRec(r.id)}>Approve and send</Btn>}>
          <span className="sl-inline"><AgentBadge agent="sales" size={20} state="waiting" /> Sales Agent drafted a follow-up</span>
        </Note>
      ))}

      <section className="sl-block">
        <h4>Why intent is {l.intent}</h4>
        <IntentExplain l={l} />
      </section>

      <section className="sl-block">
        <h4>Requirements</h4>
        <div className="sl-kv2">
          <Kv k="Model" v={l.model} />
          <Kv k="Size" v={(l.beds ? l.beds + " bed · " : "") + l.sqm + " m²"} />
          <Kv k="Budget" v={l.budget} />
          <Kv k="Planning" v={l.planning} />
          <Kv k="Source" v={CHANNEL_LABEL[l.source]} />
          <Kv k="Created" v={fmtDate(l.created)} />
          <Kv k="Phone" v={c?.phone || "Not given"} />
          <Kv k="Email" v={c?.email || "Not given"} />
        </div>
      </section>

      {appts.length > 0 && (
        <section className="sl-block">
          <h4>Booked</h4>
          {appts.map((a) => <Kv key={a.id} k={a.kind === "showroom" ? "Showroom visit" : "Site survey"} v={fmtDate(a.date, true) + " " + a.time + " · " + sel.staffName(s, a.host)} />)}
        </section>
      )}

      <section className="sl-block">
        <h4>Log a call</h4>
        <textarea className="sl-input sl-area" rows={2} value={call} onChange={(e) => setCall(e.target.value)} placeholder="What was said, what they need next" />
        <div className="sl-row-end"><Btn size="sm" variant="primary" disabled={!call.trim()} onClick={save}>Log call</Btn></div>
      </section>

      <section className="sl-block">
        <h4>Conversations</h4>
        {threads.length ? threads.map((t) => (
          <div key={t.id} className="sl-thread">
            <div className="sl-thread-head"><Chip tone={t.channel === "whatsapp" ? "ok" : "info"}>{t.channel === "whatsapp" ? "WhatsApp" : "Email"}</Chip><b>{t.subject}</b><em>{t.status}</em></div>
            {t.messages.slice(-3).map((m) => (
              <div key={m.id} className={"sl-msg" + (m.from === "customer" ? "" : " is-us")}><p>{m.text}</p><small>{m.who} · {ago(m.at)}</small></div>
            ))}
            {t.draft && <div className="sl-msg is-draft"><p>{t.draft.text}</p><small>Draft by {t.draft.by}, waiting for approval</small></div>}
          </div>
        )) : <p className="pod-dim">No email or WhatsApp threads yet.</p>}
      </section>

      <section className="sl-block">
        <h4>Notes</h4>
        {l.notes.length ? <ul className="sl-notes">{l.notes.map((n, i) => <li key={i}>{n}</li>)}</ul> : <p className="pod-dim">No notes yet.</p>}
      </section>

      {!closed && (
        <div className="sl-actions">
          <Btn onClick={() => open({ kind: "showroom", id: l.id })}>Book showroom visit</Btn>
          <Btn variant="ghost" onClick={() => open({ kind: "nurture", id: l.id })}>Move to nurture</Btn>
          <Btn variant="ghost" onClick={() => open({ kind: "lost", id: l.id })}>Mark as lost</Btn>
        </div>
      )}
    </Drawer>
  );
}

/* ── showroom booking ──────────────────────────────────────────────────── */
function nextWorkday() {
  for (let i = 1; i < 8; i++) {
    const d = new Date(dayISO(i) + "T12:00:00").getDay();
    if (d !== 0) return dayISO(i);
  }
  return dayISO(1);
}
function ShowroomDrawer({ s, l, close, done }: { s: PodState; l: Lead; close: () => void; done: () => void }) {
  const [date, setDate] = useState(nextWorkday());
  const [host, setHost] = useState<Id>(l.owner && sel.staff(s, l.owner)?.availability !== "leave" ? l.owner : "s-laura");
  const [time, setTime] = useState("");
  const taken = new Set(s.appointments.filter((a) => a.kind === "showroom" && a.date === date && a.status !== "no_show").map((a) => a.time));
  const day = new Date(date + "T12:00:00").getDay();
  const c = sel.customerOf(s, l.id);
  return (
    <Drawer open onClose={close} width={460} title="Book a showroom visit" sub={(c?.name ?? l.id) + " · " + l.id}>
      <label className="sl-lab">Date<input type="date" className="sl-input" value={date} min={dayISO(0)} onChange={(e) => { setDate(e.target.value); setTime(""); }} /></label>
      {day === 0 && <Note tone="warn">The showroom is closed on Sundays.</Note>}
      <div className="sl-lab">Time
        <div className="sl-slots">
          {SHOW_SLOTS.map((t) => (
            <button key={t} type="button" disabled={taken.has(t) || day === 0} aria-pressed={time === t} onClick={() => setTime(t)}>
              {t}{taken.has(t) && <small>Booked</small>}
            </button>
          ))}
        </div>
      </div>
      <label className="sl-lab">Host
        <select className="sl-select" value={host} onChange={(e) => setHost(e.target.value)}>
          {SELLERS.filter((id) => sel.staff(s, id)?.availability !== "leave").map((id) => <option key={id} value={id}>{sel.staffName(s, id)}</option>)}
        </select>
      </label>
      <Note tone="neutral">Books the visit, moves the record to Showroom and sends {c?.first || "the customer"} a WhatsApp confirmation with the Dunshaughlin address (simulated).</Note>
      <div className="sl-row-end">
        <Btn variant="ghost" onClick={done}>Back</Btn>
        <Btn variant="primary" disabled={!time || day === 0} onClick={() => { act.bookShowroom(l.id, date, time, host); done(); }}>Book visit</Btn>
      </div>
    </Drawer>
  );
}

/* ── next action ───────────────────────────────────────────────────────── */
const NEXT_IDEAS = ["First call", "Call back after 5pm", "Send price guide and floor plan", "Book showroom visit", "Confirm survey slot", "Walk through quotation", "Chase deposit"];
function NextDrawer({ l, close, done }: { l: Lead; close: () => void; done: () => void }) {
  const [text, setText] = useState(l.nextAction ?? "");
  const [due, setDue] = useState(l.nextDue && !isOverdue(l) ? l.nextDue : dayISO(0));
  const presets: [string, number][] = [["Today", 0], ["Tomorrow", 1], ["In 3 days", 3], ["Next week", 7]];
  return (
    <Drawer open onClose={close} width={460} title="Next action" sub={l.id}>
      <label className="sl-lab">What happens next<input className="sl-input" value={text} onChange={(e) => setText(e.target.value)} placeholder="e.g. Call back with spring delivery slots" /></label>
      <div className="sl-pills">{NEXT_IDEAS.map((x) => <button key={x} type="button" aria-pressed={text === x} onClick={() => setText(x)}>{x}</button>)}</div>
      <div className="sl-lab">Due
        <div className="sl-pills">{presets.map(([k, n]) => <button key={k} type="button" aria-pressed={due === dayISO(n)} onClick={() => setDue(dayISO(n))}>{k}</button>)}</div>
        <input type="date" className="sl-input" value={due} onChange={(e) => setDue(e.target.value)} />
      </div>
      <div className="sl-row-end">
        <Btn variant="ghost" onClick={done}>Back</Btn>
        <Btn variant="primary" disabled={!text.trim() || !due} onClick={() => { act.setNext(l.id, text.trim(), due); done(); }}>Save</Btn>
      </div>
    </Drawer>
  );
}

/* ── lost and nurture ──────────────────────────────────────────────────── */
function LostDrawer({ s, l, close }: { s: PodState; l: Lead; close: () => void }) {
  const [reason, setReason] = useState("");
  return (
    <Drawer open onClose={close} width={460} title="Mark as lost" sub={sel.label(s, l.id) + " · " + l.id}>
      <p className="sl-p">Pick the reason. It feeds the lost breakdown and the Sales Agent's reactivation suggestions.</p>
      <div className="sl-choice">{LOST_REASONS.map((r) => <button key={r} type="button" aria-pressed={reason === r} onClick={() => setReason(r)}>{r}</button>)}</div>
      <div className="sl-row-end">
        <Btn variant="ghost" onClick={close}>Cancel</Btn>
        <Btn variant="danger" disabled={!reason} onClick={() => { act.setStage(l.id, "lost", reason); close(); }}>Mark as lost</Btn>
      </div>
    </Drawer>
  );
}
function NurtureDrawer({ s, l, close }: { s: PodState; l: Lead; close: () => void }) {
  const [seq, setSeq] = useState(NURTURE_SEQS[0]);
  return (
    <Drawer open onClose={close} width={460} title="Move to nurture" sub={sel.label(s, l.id) + " · " + l.id}>
      <p className="sl-p">Six messages over about three months, written for where the buyer is. The first goes in a week. Replies come back to the owner.</p>
      <div className="sl-choice">{NURTURE_SEQS.map((r) => <button key={r} type="button" aria-pressed={seq === r} onClick={() => setSeq(r)}>{r}</button>)}</div>
      <div className="sl-row-end">
        <Btn variant="ghost" onClick={close}>Cancel</Btn>
        <Btn variant="primary" onClick={() => { act.setStage(l.id, "nurture", seq); close(); }}>Start sequence</Btn>
      </div>
    </Drawer>
  );
}

/* ── new PD record ─────────────────────────────────────────────────────── */
const SOURCES: Channel[] = ["phone", "showroom", "web", "email", "whatsapp", "estimator"];
function NewLeadDrawer({ close, created }: { close: () => void; created: (id: Id) => void }) {
  const s = usePod();
  const [f, setF] = useState<NewLeadInput>({ first: "", last: "", town: "", county: "Meath", phone: "", email: "", model: MODEL_NAMES[0], source: "phone", owner: "s-laura", budget: "To confirm", planning: "Not started", note: "" });
  const set = <K extends keyof NewLeadInput>(k: K, v: NewLeadInput[K]) => setF((p) => ({ ...p, [k]: v }));
  const ok = f.first.trim() && f.last.trim() && (f.phone.trim() || f.email.trim());
  const nextPd = "PD-26-" + (Math.max(...s.leads.map((l) => Number(l.id.slice(6)) || 0)) + 1);
  return (
    <Drawer open onClose={close} width={520} title="New PD record" sub={"Will be " + nextPd + " · " + s.totals.pdYear.toLocaleString("en-IE") + " so far in 2026"}>
      <div className="sl-form">
        <label className="sl-lab">First name<input className="sl-input" value={f.first} onChange={(e) => set("first", e.target.value)} autoFocus /></label>
        <label className="sl-lab">Surname<input className="sl-input" value={f.last} onChange={(e) => set("last", e.target.value)} /></label>
        <label className="sl-lab">Phone<input className="sl-input" value={f.phone} onChange={(e) => set("phone", e.target.value)} placeholder="087 123 4567" /></label>
        <label className="sl-lab">Email<input className="sl-input" type="email" value={f.email} onChange={(e) => set("email", e.target.value)} /></label>
        <label className="sl-lab">Town<input className="sl-input" value={f.town} onChange={(e) => set("town", e.target.value)} /></label>
        <label className="sl-lab">County<input className="sl-input" value={f.county} onChange={(e) => set("county", e.target.value)} /></label>
        <label className="sl-lab">Model<select className="sl-select" value={f.model} onChange={(e) => set("model", e.target.value)}>{MODEL_NAMES.map((m) => <option key={m}>{m}</option>)}</select></label>
        <label className="sl-lab">Came in by<select className="sl-select" value={f.source} onChange={(e) => set("source", e.target.value as Channel)}>{SOURCES.map((c) => <option key={c} value={c}>{CHANNEL_LABEL[c]}</option>)}</select></label>
        <label className="sl-lab">Budget<select className="sl-select" value={f.budget} onChange={(e) => set("budget", e.target.value)}>{BUDGETS.map((b) => <option key={b}>{b}</option>)}</select></label>
        <label className="sl-lab">Planning<select className="sl-select" value={f.planning} onChange={(e) => set("planning", e.target.value as NewLeadInput["planning"])}><option>Not started</option><option>Pending</option><option>Approved</option></select></label>
        <label className="sl-lab is-wide">Owner<select className="sl-select" value={f.owner ?? ""} onChange={(e) => set("owner", e.target.value || undefined)}>
          <option value="">Leave unassigned</option>
          {SELLERS.filter((id) => sel.staff(s, id)?.availability !== "leave").map((id) => <option key={id} value={id}>{sel.staffName(s, id)}</option>)}
        </select></label>
        <label className="sl-lab is-wide">Requirements<textarea className="sl-input sl-area" rows={3} value={f.note} onChange={(e) => set("note", e.target.value)} placeholder="Site, who it's for, timing, anything they asked" /></label>
      </div>
      {!ok && <p className="pod-dim">Name and a phone number or email are needed.</p>}
      <div className="sl-row-end">
        <Btn variant="ghost" onClick={close}>Cancel</Btn>
        <Btn variant="primary" disabled={!ok} onClick={() => created(salesAct.createLead({ ...f, first: f.first.trim(), last: f.last.trim(), town: f.town.trim() }))}>Create {nextPd}</Btn>
      </div>
    </Drawer>
  );
}

