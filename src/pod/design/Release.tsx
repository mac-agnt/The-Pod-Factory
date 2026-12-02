import { useState } from "react";
import { Btn, Chip } from "../../components/ui";
import { PdLink, RecCard, Who } from "../kit";
import { goPage } from "../nav";
import { act, ago, eur, fmtDate, releaseChecks, sel, usePod } from "../store";
import type { Order } from "../types";
import { toast } from "../inbox/Toast";
import { approvedFor, nextStep, pipeline, signedFor, timeline } from "./logic";

const DONE_TEXT: Record<string, (o: Order, rev: string) => [string, string]> = {
  import: (o, rev) => ["Quotation rev " + rev + " imported for " + o.id, "Release is blocked until the drawing matches"],
  upload: (o, rev) => ["Drawing rev " + rev + " uploaded by Niall", "Waiting on an authorised approver"],
  approve: (o, rev) => ["Rev " + rev + " approved by Richard", "Signature request queued for the customer portal"],
  sign: (o, rev) => ["Customer signed rev " + rev, "Simulated e-signature: nothing leaves this demo"],
};

/** One home waiting to go into the factory: checks, revisions, the next step and its history. */
export function ReleaseCard({ o, focused, onCompare }: { o: Order; focused?: boolean; onCompare: () => void }) {
  const s = usePod();
  const [allHistory, setAllHistory] = useState(false);
  const q = sel.latestQuote(s, o.leadId);
  const d = sel.latestDrawing(s, o.leadId);
  const l = sel.lead(s, o.leadId);
  const checks = releaseChecks(s, o);
  const step = nextStep(s, o);
  const steps = pipeline(s, o);
  const matched = !!q && !!d && d.quoteRev === q.rev;
  const dq = d ? sel.quotesOf(s, o.leadId).find((x) => x.rev === d.quoteRev) : undefined;
  const delta = q && dq ? q.total - dq.total : 0;
  const recs = s.recs.filter((r) => r.agent === "design" && r.status === "pending" && r.leadId === o.leadId);
  const ev = timeline(s, o.leadId);
  const shown = allHistory ? ev : ev.slice(0, 7);
  const blocked = !o.released && checks.some((c) => !c.ok);
  const units = sel.unitsOf(s, o.leadId);

  const run = () => {
    if (!step.run) return;
    const rev = step.key === "import" && q ? String.fromCharCode(q.rev.charCodeAt(0) + 1) : q?.rev ?? "";
    step.run();
    if (step.key === "release") {
      const n = (l?.sqm ?? 0) > 70 ? 2 : 1;
      toast(o.id + " released to manufacturing", (n === 2 ? "Units " + "PF-U-" + o.id.slice(3) + "-A and -B" : "Unit PF-U-" + o.id.slice(3) + "-A") + " created on the line board", { label: "Open factory", run: () => goPage("Factory", "line") });
    } else if (DONE_TEXT[step.key]) {
      const [a, b] = DONE_TEXT[step.key](o, rev);
      toast(a, b);
    }
  };

  return (
    <article id={"rc-" + o.id} className={"dc-card" + (focused ? " is-focus" : "") + (o.released ? " is-released" : blocked ? " is-blocked" : " is-ready")}>
      <header className="dc-card-head">
        <Who leadId={o.leadId} sub={<><PdLink id={o.leadId} /> · {o.id} · {l?.model}</>} />
        <div className="dc-card-tags">
          <span className="dc-money">{eur(o.contract)}</span>
          {o.released ? <Chip tone="ok">Released {o.releasedAt ? fmtDate(o.releasedAt) : ""}</Chip> : blocked ? <Chip tone="bad">Release blocked</Chip> : <Chip tone="ok">Ready to release</Chip>}
        </div>
      </header>

      <ol className="dc-pipe" aria-label="Release steps">
        {steps.map((p, i) => (
          <li key={p.key} className={(p.done ? "is-done" : "") + (p.now && !o.released ? " is-now" : "")}>
            <i>{p.done ? <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg> : i + 1}</i>
            <span>{p.label}</span>
          </li>
        ))}
      </ol>

      {!matched && q && d && !o.released && (
        <div className="dc-banner" role="alert">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M12 9v4 M12 17h.01 M10.3 3.9 2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" /></svg>
          <span>
            <b>Quotation rev {q.rev} {delta >= 0 ? "adds " + eur(delta) : "removes " + eur(-delta)} but drawing is rev {d.rev}. Manufacturing release blocked.</b>
            <small>Pulse found the mismatch when the new quotation revision came in from the quotation system. It will stay blocked until a matching drawing is uploaded, approved and signed.</small>
          </span>
        </div>
      )}

      <div className="dc-body">
        <div className="dc-main">
          <div className="dc-revs">
            <button type="button" className="dc-rev" onClick={onCompare}>
              <small>Quotation</small>
              <b>Rev {q?.rev ?? "?"}</b>
              <span>{q ? eur(q.total) : "None"}</span>
              <em>{q ? (q.status === "accepted" ? "Accepted" : q.status === "sent" ? "Sent, not signed" : q.status) : ""}</em>
            </button>
            <span className={"dc-eq" + (matched ? " is-ok" : " is-bad")} aria-label={matched ? "Revisions match" : "Revisions do not match"}>
              {matched ? "=" : "≠"}
              <small>{matched ? "Match" : "Mismatch"}</small>
            </span>
            <button type="button" className="dc-rev" onClick={onCompare}>
              <small>Drawing</small>
              <b>Rev {d?.rev ?? "?"}</b>
              <span>{d ? d.source + " · drawn for rev " + d.quoteRev : "None"}</span>
              <em>{d ? (approvedFor(o, d) ? "Approved" : d.status === "draft" ? "Awaiting approval" : d.status) : ""}</em>
            </button>
          </div>

          <ul className="dc-checks">
            {checks.map((c) => (
              <li key={c.key} className={c.ok ? "is-ok" : "is-bad"}>
                <i aria-hidden="true">{c.ok ? <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg> : <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round"><path d="M7 7l10 10 M17 7 7 17" /></svg>}</i>
                <span>{c.label}</span>
                <em>{c.detail}</em>
              </li>
            ))}
          </ul>

          <div className={"dc-next is-" + step.key}>
            <div>
              <small>{o.released ? "Done" : "Next step" + (step.who ? " · " + step.who : "")}</small>
              <p>{step.hint}</p>
              {step.key === "approve" && <span className="dc-approver">Authorised approver: Richard</span>}
              {step.key === "release" && !step.run && <span className="dc-approver">Not every check passes yet.</span>}
            </div>
            <div className="dc-next-btns">
              <Btn variant={step.key === "release" ? "primary" : "solid"} disabled={!step.run} onClick={run}>{step.label}</Btn>
              {step.key === "sign" && <Btn size="sm" variant="ghost" onClick={() => act.setPortal("customer", o.leadId)}>Open customer portal</Btn>}
            </div>
          </div>

          {o.released && units.length > 0 && (
            <div className="dc-units">
              {units.map((u) => <Chip key={u.id} tone="accent">{u.id} · {u.label}</Chip>)}
              <button type="button" className="pod-rd-link" onClick={() => goPage("Factory", "line")}>Line board</button>
            </div>
          )}

          {recs.map((r) => <RecCard key={r.id} id={r.id} />)}

          <div className="dc-links">
            <Btn size="sm" onClick={onCompare}>Compare revisions</Btn>
            <Btn size="sm" variant="ghost" onClick={() => act.openRecord(o.leadId)}>Open record</Btn>
            {sel.threadsOf(s, o.leadId)[0] && <Btn size="sm" variant="ghost" onClick={() => { act.focus("Inbox", sel.threadsOf(s, o.leadId)[0].id); goPage("Inbox"); }}>Conversation</Btn>}
            {signedFor(o, q) && !o.released && <span className="pod-dim">Signed by {o.approvals.customer?.name}</span>}
          </div>
        </div>

        <aside className="dc-time">
          <h4>History</h4>
          <ol>
            {shown.map((e, i) => (
              <li key={i} className={"is-" + e.kind}>
                <span>{e.text}</span>
                <em>{e.actor} · {e.at.slice(0, 10) === s.today || e.at.slice(0, 10) === new Date().toISOString().slice(0, 10) ? ago(e.at) : fmtDate(e.at)}</em>
              </li>
            ))}
          </ol>
          {ev.length > 7 && <button type="button" className="pod-rd-link" onClick={() => setAllHistory((x) => !x)}>{allHistory ? "Show less" : "Show all " + ev.length}</button>}
        </aside>
      </div>
    </article>
  );
}
