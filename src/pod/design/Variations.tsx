import { useState } from "react";
import { Btn, Card, Chip, Seg, Stat } from "../../components/ui";
import { PdLink } from "../kit";
import { goPage } from "../nav";
import { act, eur, fmtDate, sel, usePod } from "../store";
import type { Variation } from "../types";
import { toast } from "../inbox/Toast";
import { downloadVariation, OPEN_VAR } from "./logic";

const FLOW: { key: Variation["status"]; label: string }[] = [
  { key: "requested", label: "Requested" },
  { key: "quoted", label: "Quoted" },
  { key: "drawing_updated", label: "Drawing updated" },
  { key: "approved", label: "Approved" },
  { key: "signed", label: "Signed" },
];

export function VariationsTab() {
  const s = usePod();
  const [show, setShow] = useState("open");
  const all = [...s.variations].sort((a, b) => b.requested.localeCompare(a.requested));
  const list = all.filter((v) => (show === "open" ? OPEN_VAR.includes(v.status) : show === "signed" ? v.status === "signed" : true));
  const pending = s.variations.filter((v) => OPEN_VAR.includes(v.status));
  const signed = s.variations.filter((v) => v.status === "signed");
  const sum = (xs: Variation[]) => xs.reduce((t, v) => t + v.amount, 0);
  const toControl = (v: Variation) => { const o = sel.orderOf(s, v.leadId); act.focus("Design", o?.id ?? v.leadId, "control"); goPage("Design", "control"); };

  return (
    <>
      <div className="dc-stats">
        <Card><Stat label="Open variations" value={pending.length} note={pending.filter((v) => v.status === "requested").length + " not priced yet"} tone={pending.length ? "warn" : undefined} /></Card>
        <Card><Stat label="Pending value" value={eur(sum(pending))} note="Not in any signed contract yet" /></Card>
        <Card><Stat label="Approved and signed" value={eur(sum(signed))} note={signed.length + " signed variation orders"} tone="ok" /></Card>
      </div>
      <Card pad={false} title="Variations" meta="Every change a customer asks for, from request to signature" actions={
        <Seg size="sm" label="Show" value={show} onPick={setShow} items={[{ id: "open", label: "Open", count: pending.length }, { id: "signed", label: "Signed", count: signed.length }, { id: "all", label: "All", count: all.length }]} />
      }>
        <div className="dc-vtable">
          <div className="ui-table" style={{ ["--cols" as string]: "minmax(150px,1fr) minmax(190px,1.4fr) 80px minmax(200px,1fr) 84px 200px" }}>
            <div className="ui-tr is-head"><span>Customer</span><span>Change</span><span className="is-end">Amount</span><span>Status</span><span>Revs</span><span /></div>
            {list.map((v, i) => {
              const c = sel.customerOf(s, v.leadId);
              const o = sel.orderOf(s, v.leadId);
              const idx = FLOW.findIndex((f) => f.key === v.status);
              return (
                <div key={v.id} className="ui-tr" style={{ ["--i" as string]: i }}>
                  <span className="ui-td"><b className="dc-strong">{c?.name}</b><br /><small className="dc-sub"><PdLink id={v.leadId} />{o ? " · " + o.id : ""}</small></span>
                  <span className="ui-td dc-wrap"><b className="dc-strong">{v.title}</b><br /><small className="dc-sub">Asked {fmtDate(v.requested)} · {v.id}</small></span>
                  <span className="ui-td is-num">{v.amount ? "+" + eur(v.amount) : eur(0)}</span>
                  <span className="ui-td">
                    {v.status === "rejected" ? <Chip tone="neutral">Rejected</Chip> : (
                      <span className="dc-flow" title={FLOW[idx]?.label}>
                        {FLOW.map((f, j) => <i key={f.key} className={j < idx ? "is-done" : j === idx ? (v.status === "signed" ? "is-done" : "is-now") : ""} />)}
                        <em>{FLOW[idx]?.label}</em>
                      </span>
                    )}
                  </span>
                  <span className="ui-td dc-mono">Q {v.quoteRev ?? "-"} / D {v.drawingRev ?? "-"}</span>
                  <span className="ui-td is-end dc-row-btns">
                    <Btn size="sm" onClick={() => { downloadVariation(s, v); toast("Variation-" + v.id + ".html downloaded", "Print it or save as PDF from your browser"); }}>Download variation order</Btn>
                    {o && !o.released && OPEN_VAR.includes(v.status) && <Btn size="sm" variant="ghost" onClick={() => toControl(v)}>Release control</Btn>}
                  </span>
                </div>
              );
            })}
            {list.length === 0 && <div className="ui-tr"><span className="ui-td pod-dim">No variations here.</span></div>}
          </div>
        </div>
      </Card>
    </>
  );
}
