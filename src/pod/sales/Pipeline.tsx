import { useMemo, useState } from "react";
import { Btn, Card, Empty, IconBtn, Menu, SearchField, Seg } from "../../components/ui";
import { AgentBadge, IntentMeter, Note, PdLink, RecCard } from "../kit";
import { act, daysSince, eurK, relDay, sel, STAGE_LABEL, usePod } from "../store";
import type { Lead, PodState } from "../types";
import { SALES_STAGES, SELLERS, salesAct } from "./actions";
import { ageLabel, isActive, isOverdue, leadMenu, OwnerAv, stageMoves, useSales } from "./shared";

export function matchLead(s: PodState, l: Lead, q: string) {
  if (!q) return true;
  const c = sel.customerOf(s, l.id);
  const hay = (l.id + " " + (c?.name ?? "") + " " + (c?.town ?? "") + " " + l.model + " " + (c?.phone ?? "") + " " + (c?.email ?? "")).toLowerCase();
  return q.toLowerCase().split(/\s+/).every((w) => hay.includes(w));
}

export const Dots = ({ open }: { open: boolean }) => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" style={{ opacity: open ? 1 : 0.8 }}><circle cx="5" cy="12" r="1.8" /><circle cx="12" cy="12" r="1.8" /><circle cx="19" cy="12" r="1.8" /></svg>
);

/* ── neglected high-intent buyers, with the Sales Agent's ready follow-up ── */
export function NeglectedPanel({ limit, compact }: { limit?: number; compact?: boolean }) {
  const s = usePod();
  const { setQuick, setTab } = useSales();
  const hasRec = (id: string) => s.recs.some((r) => r.leadId === id && r.agent === "sales" && r.status === "pending");
  const all = sel.neglected(s).sort((a, b) => Number(hasRec(b.id)) - Number(hasRec(a.id)) || b.value - a.value);
  const list = limit ? all.slice(0, limit) : all;
  const done = s.recs.filter((r) => r.agent === "sales" && r.kind === "follow_up" && r.status === "done" && r.leadId && !list.some((l) => l.id === r.leadId));
  if (!all.length && !done.length) return null;
  return (
    <Card className="sl-neglect" actions={limit && all.length > limit ? <Btn size="sm" onClick={() => { setQuick("neglected"); setTab("table"); }}>See all {all.length}</Btn> : undefined}
      title={all.length ? all.length + " high-intent " + (all.length === 1 ? "buyer has" : "buyers have") + " not been contacted in five days" : "High-intent buyers are all followed up"}
      meta={all.length ? "Worth " + eurK(all.reduce((t, l) => t + l.value, 0)) + " together. Approving a follow-up reassigns the record if its owner is away and sends the message (simulated)." : "Approved follow-ups are below."}>
      <div className="sl-neglect-grid">
        {list.map((l) => {
          const rec = s.recs.find((r) => r.leadId === l.id && r.agent === "sales" && r.status === "pending");
          const c = sel.customerOf(s, l.id);
          return (
            <div key={l.id} className="sl-neglect-item">
              <div className="sl-neglect-who">
                <b>{c?.name}</b>
                <small><PdLink id={l.id} /> · {c?.town} · {eurK(l.value)}</small>
                <span className="sl-neglect-facts"><IntentMeter value={l.intent} /><em>{daysSince(l.lastContact)} days silent</em><em>Owner {sel.staffName(s, l.owner)}{sel.staff(s, l.owner)?.availability === "leave" ? " (on leave)" : ""}</em></span>
              </div>
              {rec ? <RecCard id={rec.id} compact={compact} /> : (
                <Note tone="neutral" action={<Btn size="sm" onClick={() => salesAct.draftFollowUp(l.id)}>Draft follow-up</Btn>}>
                  <span className="sl-inline"><AgentBadge agent="sales" size={20} /> No follow-up drafted yet</span>
                </Note>
              )}
            </div>
          );
        })}
      </div>
      {done.length > 0 && !compact && (
        <div className="sl-neglect-done">
          <small>Followed up</small>
          {done.map((r) => <RecCard key={r.id} id={r.id} compact />)}
        </div>
      )}
    </Card>
  );
}

/* ── kanban ────────────────────────────────────────────────────────────── */
export default function Pipeline() {
  const s = usePod();
  const { open } = useSales();
  const [owner, setOwner] = useState("all");
  const [q, setQ] = useState("");
  const leads = useMemo(() => s.leads.filter((l) => isActive(l) && (owner === "all" || (owner === "none" ? !l.owner : l.owner === owner)) && matchLead(s, l, q)), [s, owner, q]);
  const active = s.leads.filter(isActive);
  const ownerItems = [
    { id: "all", label: "Everyone", count: active.length },
    ...SELLERS.map((id) => ({ id, label: sel.staffName(s, id).split(" ")[0], count: active.filter((l) => l.owner === id).length })),
    { id: "none", label: "Unassigned", count: active.filter((l) => !l.owner).length },
  ];
  return (
    <>
      <NeglectedPanel limit={3} compact />
      <div className="sl-toolbar">
        <Seg size="sm" label="Owner" value={owner} onPick={setOwner} items={ownerItems} />
        <div className="sl-search"><SearchField value={q} onChange={setQ} placeholder="Search name, town, PD ref, phone" /></div>
      </div>
      <div className="sl-board-wrap">
        <div className="sl-board">
          {SALES_STAGES.map((st) => {
            const col = leads.filter((l) => l.stage === st).sort((a, b) => Number(isOverdue(b) || !b.owner) - Number(isOverdue(a) || !a.owner) || b.intent - a.intent);
            return (
              <section key={st} className="sl-col" aria-label={STAGE_LABEL[st]}>
                <header className="sl-col-head">
                  <b>{STAGE_LABEL[st]}</b><em>{col.length}</em>
                  <span>{eurK(col.reduce((t, l) => t + l.value, 0))}</span>
                </header>
                <div className="sl-col-body">
                  {col.length === 0 && <p className="sl-col-empty">Nothing here{q || owner !== "all" ? " for this filter" : ""}.</p>}
                  {col.map((l) => <LeadCard key={l.id} s={s} l={l} open={open} />)}
                </div>
              </section>
            );
          })}
        </div>
      </div>
      {leads.length === 0 && <Empty title="No open opportunities match" sub="Try another owner or clear the search." />}
    </>
  );
}

function LeadCard({ s, l, open }: { s: PodState; l: Lead; open: ReturnType<typeof useSales>["open"] }) {
  const c = sel.customerOf(s, l.id);
  const late = isOverdue(l);
  return (
    <article className={"sl-card" + (!l.owner || late ? " is-flag" : "")} onClick={() => act.openRecord(l.id)} role="button" tabIndex={0}
      onKeyDown={(e) => { if (e.key === "Enter") act.openRecord(l.id); }}>
      <div className="sl-card-top">
        <PdLink id={l.id} />
        <em>{ageLabel(l.created)}</em>
        <span onClick={(e) => e.stopPropagation()}>
          <Menu label={"Actions for " + l.id} align="end" items={[...stageMoves(l), "divider", ...leadMenu(s, l, open)]}
            trigger={(o, t) => <IconBtn label="Actions" className="sl-dots" onClick={t}><Dots open={o} /></IconBtn>} />
        </span>
      </div>
      <b className="sl-card-name">{c?.name}</b>
      <small className="sl-card-sub">{c?.town} · {l.model}</small>
      <div className="sl-card-mid"><span className="sl-val">{l.value ? eurK(l.value) : "To quote"}</span><IntentMeter value={l.intent} /></div>
      <div className="sl-card-foot">
        <OwnerAv s={s} id={l.owner} />
        <span className={"sl-next" + (late ? " is-late" : "") + (!l.nextAction ? " is-none" : "")}>
          {!l.owner ? "Assign an owner" : l.nextAction ? l.nextAction : "No next action"}
          {l.owner && l.nextDue && <small>{late ? "Overdue " + daysSince(l.nextDue) + "d" : relDay(l.nextDue)}</small>}
        </span>
      </div>
      {["enquiry", "qualified"].includes(l.stage) && (
        <button type="button" className="sl-card-book" onClick={(e) => { e.stopPropagation(); open({ kind: "showroom", id: l.id }); }}>Book showroom</button>
      )}
    </article>
  );
}
