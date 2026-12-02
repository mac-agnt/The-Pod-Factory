import type { ReactNode } from "react";
import { Avatar, Btn, Chip, Drawer, type Tone } from "../components/ui";
import AgentFace from "../components/AgentFace";
import { goPage } from "./nav";
import {
  act, ago, AGENT_NAME, daysSince, eur, fmtDate, PIPELINE, releaseChecks, relDay, sel, STAGE_LABEL, stageTone, usePod,
} from "./store";
import { STATIONS } from "./seed";
import type { AgentId, Id, Lead, Stage } from "./types";
import "./pod.css";

/* Shared parts for every Pod Factory screen. Built on the Pulse primitives. */

export function PodPage({ children, wide = true }: { children: ReactNode; wide?: boolean }) {
  return <div className={"ui-page pod-page" + (wide ? " is-wide" : "")}>{children}</div>;
}

export function StageChip({ stage }: { stage: Stage }) {
  return <Chip tone={stageTone(stage)}>{STAGE_LABEL[stage]}</Chip>;
}

/** A PD reference that opens the record's 360 view. */
export function PdLink({ id, children }: { id: Id; children?: ReactNode }) {
  return (
    <button type="button" className="pod-pd" onClick={(e) => { e.stopPropagation(); act.openRecord(id); }} title={"Open " + id}>
      {children ?? id}
    </button>
  );
}

/** Customer name with avatar and PD reference underneath. */
export function Who({ leadId, sub }: { leadId: Id; sub?: ReactNode }) {
  const s = usePod();
  const c = sel.customerOf(s, leadId);
  const name = c?.name ?? leadId;
  return (
    <span className="ui-who">
      <Avatar name={name} size={30} />
      <span>
        <b>{name}</b>
        <small>{sub ?? <><PdLink id={leadId} /> · {c?.town}</>}</small>
      </span>
    </span>
  );
}

export function IntentMeter({ value }: { value: number }) {
  const tone = value >= 80 ? "var(--ok)" : value >= 55 ? "var(--warn)" : "var(--faint)";
  return (
    <span className="pod-intent" title={"Buying intent " + value + "/100"}>
      <i><b style={{ width: value + "%", background: tone }} /></i>
      <em>{value}</em>
    </span>
  );
}

const AGENT_LOOK: Record<AgentId, { shape: string; tint: string }> = {
  sales: { shape: "shield", tint: "#16241f" },
  success: { shape: "low-dome", tint: "#1b2430" },
  survey: { shape: "wide-eyed", tint: "#2a2118" },
  design: { shape: "precision-brow", tint: "#241b2e" },
  factory: { shape: "control-cube", tint: "#191c1f" },
  commercial: { shape: "rim-capsule", tint: "#2b1b1e" },
};
export function AgentBadge({ agent, size = 22, state = "idle" }: { agent: AgentId; size?: number; state?: string }) {
  const l = AGENT_LOOK[agent];
  return (
    <span className="pod-agent" title={AGENT_NAME[agent]}>
      <AgentFace shape={l.shape} state={state} tint={l.tint} size={String(size)} />
    </span>
  );
}
export const agentLook = AGENT_LOOK;

export function Progress({ value, tone }: { value: number; tone?: string }) {
  return (
    <span className="pod-progress"><i style={{ width: Math.max(0, Math.min(100, value)) + "%", background: tone }} /></span>
  );
}

/** Station dots for a unit: done, current, still to come. */
export function StationTrack({ station, blocked }: { station: number; blocked?: boolean }) {
  return (
    <span className="pod-track" aria-label={"Station " + Math.min(station + 1, STATIONS.length) + " of " + STATIONS.length}>
      {STATIONS.map((st, i) => (
        <i key={st.id} title={st.name} className={i < station ? "is-done" : i === station ? (blocked ? "is-blocked" : "is-now") : ""} />
      ))}
    </span>
  );
}

export function Kv({ k, v }: { k: ReactNode; v: ReactNode }) {
  return <div className="pod-kv"><span>{k}</span><b>{v}</b></div>;
}

export function Note({ tone = "neutral", children, action }: { tone?: Tone; children: ReactNode; action?: ReactNode }) {
  return <div className={"pod-note is-" + tone}><span>{children}</span>{action}</div>;
}

/** A placeholder image that never breaks: the photo if it loads, a soft tile if not. */
export function Photo({ src, alt, className, style }: { src?: string; alt: string; className?: string; style?: React.CSSProperties }) {
  return (
    <span className={"pod-photo " + (className ?? "")} style={style}>
      {src && <img src={src} alt={alt} loading="lazy" onError={(e) => ((e.currentTarget as HTMLImageElement).style.display = "none")} />}
    </span>
  );
}

/* ── the PD record 360: everything connected to one home ─────────────── */

const LIFECYCLE: Stage[] = ["enquiry", "qualified", "showroom", "survey", "quoted", "deposit", "design", "manufacturing", "delivery", "installation", "handover", "aftercare"];

export function RecordDrawer() {
  const s = usePod();
  const id = s.record;
  const l = id ? sel.lead(s, id) : undefined;
  if (!l) return null;
  const c = sel.customerOf(s, l.id)!;
  const o = sel.orderOf(s, l.id);
  const q = sel.latestQuote(s, l.id);
  const d = sel.latestDrawing(s, l.id);
  const units = sel.unitsOf(s, l.id);
  const ins = sel.installOf(s, l.id);
  const threads = sel.threadsOf(s, l.id);
  const tasks = s.tasks.filter((t) => t.leadId === l.id && t.status === "open");
  const acts = s.activity.filter((a) => a.leadId === l.id).slice(0, 6);
  const sv = s.surveys.find((x) => x.leadId === l.id);
  const stageIdx = LIFECYCLE.indexOf(l.stage);
  const close = () => act.openRecord(undefined);
  const jump = (page: string, tab?: string) => { close(); goPage(page, tab); };
  const checks = o && !o.released ? releaseChecks(s, o) : null;
  return (
    <Drawer open onClose={close} width={620} title={c.name} sub={l.id + " · " + l.model + " · " + c.town + ", Co. " + c.county}
      actions={<Btn size="sm" onClick={() => { close(); act.setPortal("customer", l.id); }}>Customer portal</Btn>}>
      <div className="pod-rd-hero">
        <Photo src={c.photo} alt={l.model} className="pod-rd-img" />
        <div className="pod-rd-facts">
          <StageChip stage={l.stage} />
          <Kv k="Owner" v={sel.staffName(s, l.owner)} />
          <Kv k="Contract value" v={eur(o?.contract ?? l.value)} />
          <Kv k="Last contact" v={daysSince(l.lastContact) === 0 ? "Today" : daysSince(l.lastContact) + " days ago"} />
          <Kv k="Planning" v={l.planning} />
          <Kv k="Intent" v={<IntentMeter value={l.intent} />} />
        </div>
      </div>
      {!["lost", "nurture"].includes(l.stage) && (
        <ol className="pod-life" aria-label="Lifecycle">
          {LIFECYCLE.map((st, i) => <li key={st} className={i < stageIdx ? "is-done" : i === stageIdx ? "is-now" : ""} title={STAGE_LABEL[st]}><span>{STAGE_LABEL[st]}</span></li>)}
        </ol>
      )}
      {l.nextAction && <Note tone={l.nextDue && daysSince(l.nextDue) > 0 ? "warn" : "neutral"}>Next: <b>{l.nextAction}</b>{l.nextDue ? " · " + relDay(l.nextDue) : ""}</Note>}

      <div className="pod-rd-grid">
        <section>
          <h4>Sales</h4>
          <Kv k="Source" v={l.source} />
          <Kv k="Budget" v={l.budget} />
          <Kv k="Created" v={fmtDate(l.created)} />
          <button className="pod-rd-link" onClick={() => jump("Sales", "table")}>Open in Sales</button>
        </section>
        <section>
          <h4>Survey</h4>
          {sv ? <><Kv k="Status" v={sv.status} /><Kv k="Surveyor" v={sel.staffName(s, sv.surveyor)} /><Kv k="Crane" v={sv.data.crane || "Not recorded"} /></> : <p className="pod-dim">No survey booked yet.</p>}
          <button className="pod-rd-link" onClick={() => jump("Surveys", "surveys")}>Open surveys</button>
        </section>
        <section>
          <h4>Quote and drawing</h4>
          {q ? <><Kv k="Quotation" v={"Rev " + q.rev + " · " + eur(q.total)} /><Kv k="Drawing" v={d ? "Rev " + d.rev + " (" + d.status + ")" : "None"} /><Kv k="Match" v={d && q && d.quoteRev === q.rev ? <Chip tone="ok">Matched</Chip> : <Chip tone="bad">Mismatch</Chip>} /></> : <p className="pod-dim">No quotation yet.</p>}
          <button className="pod-rd-link" onClick={() => jump("Design", "control")}>Open design control</button>
        </section>
        <section>
          <h4>Money</h4>
          {o ? <><Kv k="Deposit" v={eur(o.depositPaid) + " / " + eur(o.depositDue)} /><Kv k="Received" v={eur(o.received)} /><Kv k="Balance" v={eur(o.contract - o.received)} /></> : <p className="pod-dim">No order yet.</p>}
          <button className="pod-rd-link" onClick={() => jump("Finance", "orders")}>Open commercial</button>
        </section>
      </div>

      {checks && (
        <section className="pod-rd-block">
          <h4>Manufacturing release</h4>
          {checks.map((ch) => <div key={ch.key} className="pod-check-row"><Chip tone={ch.ok ? "ok" : "bad"}>{ch.ok ? "Ready" : "Blocked"}</Chip><span>{ch.label}</span><em>{ch.detail}</em></div>)}
        </section>
      )}
      {units.length > 0 && (
        <section className="pod-rd-block">
          <h4>In the factory</h4>
          {units.map((u) => (
            <div key={u.id} className="pod-unit-row">
              <b>{u.id}</b><span>{u.label}</span>
              <StationTrack station={u.station} blocked={u.status === "blocked" || u.status === "qc_hold"} />
              <em>{u.station >= STATIONS.length ? "Dispatched" : STATIONS[u.station].name}</em>
            </div>
          ))}
          <button className="pod-rd-link" onClick={() => jump("Factory", "units")}>Open manufacturing</button>
        </section>
      )}
      {ins && (
        <section className="pod-rd-block">
          <h4>Installation · {fmtDate(ins.date, true)}</h4>
          <Kv k="Status" v={<Chip tone={ins.status === "blocked" ? "bad" : ins.status === "ready" ? "ok" : "neutral"}>{ins.status.replace("_", " ")}</Chip>} />
          <Kv k="Site checks" v={ins.checks.filter((x) => x.done).length + " of " + ins.checks.length} />
          <button className="pod-rd-link" onClick={() => jump("Install", "readiness")}>Open delivery and install</button>
        </section>
      )}
      <section className="pod-rd-block">
        <h4>Conversations</h4>
        {threads.length ? threads.map((t) => (
          <button key={t.id} className="pod-rd-thread" onClick={() => { close(); act.focus("Inbox", t.id); goPage("Inbox"); }}>
            <Chip tone={t.channel === "whatsapp" ? "ok" : "info"}>{t.channel === "whatsapp" ? "WhatsApp" : "Email"}</Chip>
            <span>{t.subject}</span>
            <em>{t.messages.length ? ago(t.messages[t.messages.length - 1].at) : ""}</em>
          </button>
        )) : <p className="pod-dim">No conversations yet.</p>}
      </section>
      {tasks.length > 0 && (
        <section className="pod-rd-block">
          <h4>Open tasks</h4>
          {tasks.map((t) => <div key={t.id} className="pod-check-row"><Chip tone={t.priority === "High" ? "warn" : "neutral"}>{t.priority}</Chip><span>{t.title}</span><em>{sel.staffName(s, t.owner)} · {relDay(t.due)}</em></div>)}
        </section>
      )}
      {acts.length > 0 && (
        <section className="pod-rd-block">
          <h4>Recent activity</h4>
          {acts.map((a) => <div key={a.id} className="pod-act-row"><span>{a.text}</span><em>{a.actor} · {ago(a.at)}</em></div>)}
        </section>
      )}
    </Drawer>
  );
}

/** A compact list row for an agent recommendation with approve, edit, reject and escalate. */
export function RecCard({ id, compact }: { id: Id; compact?: boolean }) {
  const s = usePod();
  const r = s.recs.find((x) => x.id === id);
  if (!r) return null;
  const done = r.status !== "pending";
  return (
    <div className={"pod-rec" + (done ? " is-done" : "")}>
      <AgentBadge agent={r.agent} size={28} state={done ? "complete" : "waiting"} />
      <div className="pod-rec-body">
        <small>{AGENT_NAME[r.agent]} · {ago(r.at)}{r.impact ? " · " + r.impact : ""}</small>
        <b>{r.title}</b>
        {!compact && <p>{r.detail}</p>}
        {done ? <Chip tone={r.status === "rejected" ? "neutral" : r.status === "escalated" ? "warn" : "ok"}>{r.status === "done" || r.status === "approved" ? "Done" : r.status === "rejected" ? "Rejected" : "Escalated to Richard"}</Chip> : (
          <div className="pod-rec-actions">
            <Btn size="sm" variant="primary" onClick={() => act.approveRec(r.id)}>{r.kind === "block_release" ? "Mark seen" : "Approve"}</Btn>
            {r.leadId && <Btn size="sm" onClick={() => act.openRecord(r.leadId)}>Open record</Btn>}
            <Btn size="sm" variant="ghost" onClick={() => act.escalateRec(r.id)}>Escalate</Btn>
            <Btn size="sm" variant="ghost" onClick={() => act.rejectRec(r.id)}>Reject</Btn>
          </div>
        )}
      </div>
    </div>
  );
}

export function leadsInStage(s: ReturnType<typeof usePod>, st: Stage): Lead[] {
  return s.leads.filter((l) => l.stage === st);
}
export { PIPELINE };
