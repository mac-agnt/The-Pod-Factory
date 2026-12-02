import { useState } from "react";
import { Btn, Card, Chip, PageHead, type Tone } from "../../components/ui";
import { Note, PdLink, PodPage, RecCard } from "../kit";
import { act, eur, eurK, fmtDate, releaseChecks, sel, usePod } from "../store";
import { dayISO } from "../seed";
import type { Order, PodState } from "../types";
import { opsAct, reminded } from "../ops/actions";
import { addDays, mondayOf, VIZ, weekIndex } from "../ops/util";
import "../ops/ops.css";

/* Commercial: management visibility over money, not accounting software.
   Four numbers kept apart on purpose: quoted pipeline, confirmed order book,
   cash received and recognised revenue. All figures are synthetic. */

type S = PodState;
const SYNTH = "All figures are synthetic demonstration data.";

function money(s: S) {
  const pipeline = s.leads.filter((l) => ["quoted", "showroom", "survey"].includes(l.stage));
  return {
    pipeline: pipeline.reduce((t, l) => t + l.value, 0),
    pipelineN: pipeline.length,
    book: s.orders.reduce((t, o) => t + o.contract, 0),
    received: s.orders.reduce((t, o) => t + o.received, 0),
    recognised: s.orders.reduce((t, o) => t + o.recognised, 0),
    orders: s.orders.length,
  };
}

export default function Finance({ tab }: { tab: string; setTab: (t: string) => void }) {
  const s = usePod();
  const m = money(s);
  const overdue = s.orders.flatMap((o) => o.payments.filter((p) => p.status === "overdue")).length;
  return (
    <PodPage>
      <PageHead title="Commercial" sub={m.orders + " orders worth " + eurK(m.book) + " · " + eurK(m.book - m.received) + " still to collect · " + overdue + " payment" + (overdue === 1 ? "" : "s") + " overdue · " + SYNTH} />
      {tab === "orders" ? <OrderBook /> : tab === "cash" ? <Cash /> : tab === "margin" ? <Margin /> : <Overview />}
    </PodPage>
  );
}

/* ── the money ladder ──────────────────────────────────────────────────── */

function Ladder({ s }: { s: S }) {
  const m = money(s);
  const steps = [
    { k: "Quoted pipeline", v: m.pipeline, d: m.pipelineN + " PD records at showroom, survey or quoted. Not yet won.", c: "repeating-linear-gradient(135deg, var(--track) 0 8px, color-mix(in oklab, var(--faint) 55%, transparent) 8px 10px)" },
    { k: "Confirmed order book", v: m.book, d: m.orders + " signed orders with a deposit invoice.", c: VIZ.blue },
    { k: "Cash received", v: m.received, d: "Deposits and stage payments in the bank.", c: "var(--accent)" },
    { k: "Recognised revenue", v: m.recognised, d: "Earned against build progress and handover.", c: VIZ.violet },
  ];
  const top = Math.max(...steps.map((x) => x.v)) || 1;
  return (
    <Card title="The money ladder" meta={"Each rung is a different number. Read left to right: promised, contracted, collected, earned. " + SYNTH}>
      <div className="ops-ladder">
        {steps.map((st, i) => (
          <div key={st.k} className="ops-rung">
            <div className="ops-rung-bar"><i style={{ height: Math.max(6, (100 * st.v) / top) + "%", background: st.c }} /></div>
            <div className="ops-rung-text">
              <small>{st.k}</small>
              <b>{eurK(st.v)}</b>
              <p>{st.d}</p>
              {i > 0 && <em>{Math.round((100 * st.v) / steps[i - 1].v)}% of the rung before</em>}
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

function cashWeeks(s: S) {
  const weeks = Array.from({ length: 12 }, () => ({ overdue: 0, due: 0, scheduled: 0 }));
  s.orders.forEach((o) => o.payments.forEach((p) => {
    if (p.status === "paid") return;
    const w = p.status === "overdue" ? 0 : Math.max(0, weekIndex(p.due));
    if (w < 12) weeks[w][p.status] += p.amount;
  }));
  return weeks;
}

function CashBars({ s }: { s: S }) {
  const weeks = cashWeeks(s);
  const mon = mondayOf(dayISO(0));
  const tot = weeks.map((w) => w.overdue + w.due + w.scheduled);
  const top = Math.max(...tot) || 1;
  const [hov, setHov] = useState<number | null>(null);
  const sum = tot.reduce((a, b) => a + b, 0);
  return (
    <Card title="Expected cash receipts, next 12 weeks" meta={eurK(sum) + " due from deposits and stage payments · overdue sits in this week"}>
      <div className="ops-bars" onPointerLeave={() => setHov(null)}>
        {weeks.map((w, i) => (
          <div key={i} className="ops-bar" onPointerEnter={() => setHov(i)}>
            {hov === i && <span className="ops-tip">{eur(tot[i])}{w.overdue ? " · " + eurK(w.overdue) + " overdue" : ""}</span>}
            <div className="ops-bar-col">
              {w.scheduled > 0 && <i style={{ height: (100 * w.scheduled) / top + "%", background: VIZ.blue }} />}
              {w.due > 0 && <i style={{ height: (100 * w.due) / top + "%", background: "var(--accent)" }} />}
              {w.overdue > 0 && <i style={{ height: (100 * w.overdue) / top + "%", background: "var(--bad)" }} />}
            </div>
            <small>{i === 0 ? "Now" : fmtDate(addDays(mon, i * 7))}</small>
          </div>
        ))}
      </div>
      <div className="ops-legend"><span><i style={{ background: "var(--bad)" }} />Overdue</span><span><i style={{ background: "var(--accent)" }} />Due</span><span><i style={{ background: VIZ.blue }} />Scheduled</span></div>
    </Card>
  );
}

function Variations({ s }: { s: S }) {
  const ap = s.variations.filter((v) => v.status === "approved" || v.status === "signed");
  const pe = s.variations.filter((v) => ["requested", "quoted", "drawing_updated"].includes(v.status));
  const a = ap.reduce((t, v) => t + v.amount, 0), p = pe.reduce((t, v) => t + v.amount, 0);
  const tot = a + p || 1;
  return (
    <Card title="Variations" meta="Approved and signed changes against those still waiting">
      <div className="ops-split-bar"><i style={{ width: (100 * a) / tot + "%", background: "var(--accent)" }} /><i style={{ width: (100 * p) / tot + "%", background: "var(--warn)" }} /></div>
      <div className="ops-legend"><span><i style={{ background: "var(--accent)" }} />Approved {eur(a)} ({ap.length})</span><span><i style={{ background: "var(--warn)" }} />Pending {eur(p)} ({pe.length})</span></div>
      <div className="ops-vlist">
        {pe.map((v) => (
          <div key={v.id} className="ops-vrow"><Chip tone="warn">{v.status.replace("_", " ")}</Chip><span>{v.title}</span><PdLink id={v.leadId} /><b>{eur(v.amount)}</b></div>
        ))}
      </div>
    </Card>
  );
}

function Overview() {
  const s = usePod();
  return (
    <div className="ops-stack">
      <Ladder s={s} />
      <div className="ops-two">
        <CashBars s={s} />
        <Variations s={s} />
      </div>
      <div className="ops-recs">
        <RecCard id="r-steel" />
        <RecCard id="r-dep" />
      </div>
    </div>
  );
}

/* ── order book ────────────────────────────────────────────────────────── */

function depositTone(o: Order): [string, Tone] {
  const p = o.payments[0];
  if (o.depositPaid >= o.depositDue) return ["Paid", "ok"];
  return p?.status === "overdue" ? ["Overdue", "bad"] : ["Due", "warn"];
}
function releaseState(s: S, o: Order): [string, Tone] {
  if (o.released) return ["Released", "ok"];
  const n = releaseChecks(s, o).filter((c) => !c.ok).length;
  return n ? ["Held: " + n + " check" + (n === 1 ? "" : "s"), "warn"] : ["Ready to release", "accent"];
}

function OrderBook() {
  const s = usePod();
  const rows = [...s.orders].sort((a, b) => (a.deliveryWeek ?? "").localeCompare(b.deliveryWeek ?? ""));
  const t = rows.reduce((x, o) => ({ c: x.c + o.contract, r: x.r + o.received }), { c: 0, r: 0 });
  const cols = "110px minmax(140px,1.5fr) 110px 96px 80px 96px 96px 84px 118px";
  return (
    <Card pad={false} title="Order book" meta={rows.length + " confirmed orders · " + SYNTH}>
      <div className="ops-scroll">
        <div className="ui-table ops-table is-dense" style={{ ["--cols" as string]: cols }}>
          <div className="ui-tr is-head"><span>Order</span><span>Customer</span><span>Model</span><span className="r">Contract</span><span>Deposit</span><span className="r">Received</span><span className="r">Balance</span><span>Delivery</span><span>Release</span></div>
          {rows.map((o) => {
            const l = sel.lead(s, o.leadId)!;
            const [dl, dt] = depositTone(o);
            const [rl, rt] = releaseState(s, o);
            return (
              <div key={o.id} className="ui-tr is-click" onClick={() => act.openRecord(o.leadId)}>
                <span className="ops-two-line"><b className="ops-mono">{o.id}</b><PdLink id={o.leadId} /></span>
                <span>{sel.label(s, o.leadId)}</span>
                <span className="ops-dimcell">{l.model}</span>
                <span className="r">{eur(o.contract)}</span>
                <span><Chip tone={dt}>{dl}</Chip></span>
                <span className="r">{eur(o.received)}</span>
                <span className="r">{eur(o.contract - o.received)}</span>
                <span className="ops-dimcell">{o.deliveryWeek ? "w/c " + fmtDate(mondayOf(o.deliveryWeek)) : "To plan"}</span>
                <span><Chip tone={rt}>{rl}</Chip></span>
              </div>
            );
          })}
          <div className="ui-tr ops-total"><span>Total</span><span>{rows.length} orders</span><span /><span className="r">{eur(t.c)}</span><span /><span className="r">{eur(t.r)}</span><span className="r">{eur(t.c - t.r)}</span><span /><span /></div>
        </div>
      </div>
    </Card>
  );
}

/* ── cash and deposits ─────────────────────────────────────────────────── */

function Cash() {
  const s = usePod();
  const deps = s.orders.map((o) => ({ o, p: o.payments[0] }));
  const paid = deps.filter((x) => x.p.status === "paid"), due = deps.filter((x) => x.p.status === "due"), over = deps.filter((x) => x.p.status === "overdue");
  const sumA = (xs: typeof deps) => xs.reduce((t, x) => t + x.p.amount, 0);
  const tot = sumA(deps) || 1;
  const upcoming = s.orders.flatMap((o) => o.payments.map((p) => ({ o, p }))).filter((x) => x.p.status !== "paid").sort((a, b) => a.p.due.localeCompare(b.p.due));
  const balances = s.orders.map((o) => ({ o, b: o.contract - o.received })).filter((x) => x.b > 0).sort((a, b) => b.b - a.b);
  const bTop = balances[0]?.b || 1;
  const remind = (orderId: string, leadId: string, label: string) => {
    const rec = s.recs.find((r) => r.kind === "deposit" && r.leadId === leadId && r.status === "pending");
    if (rec && /Deposit/.test(label)) act.approveRec(rec.id);
    else opsAct.sendPaymentReminder(orderId, label);
  };
  const isReminded = (leadId: string, label: string) => reminded(s, leadId, label) || s.recs.some((r) => r.kind === "deposit" && r.leadId === leadId && r.status === "done" && /Deposit/.test(label));
  return (
    <div className="ops-stack">
      <div className="ops-two">
        <Card title="Deposit tracking" meta={"50% deposit on every order · " + SYNTH}>
          <div className="ops-split-bar is-tall">
            <i style={{ width: (100 * sumA(paid)) / tot + "%", background: "var(--accent)" }} />
            <i style={{ width: (100 * sumA(due)) / tot + "%", background: "var(--warn)" }} />
            <i style={{ width: (100 * sumA(over)) / tot + "%", background: "var(--bad)" }} />
          </div>
          <div className="ops-legend">
            <span><i style={{ background: "var(--accent)" }} />Paid {eurK(sumA(paid))} ({paid.length})</span>
            <span><i style={{ background: "var(--warn)" }} />Due {eurK(sumA(due))} ({due.length})</span>
            <span><i style={{ background: "var(--bad)" }} />Overdue {eurK(sumA(over))} ({over.length})</span>
          </div>
          {[...over, ...due].map(({ o, p }) => (
            <div key={o.id} className="ops-vrow">
              <Chip tone={p.status === "overdue" ? "bad" : "warn"}>{p.status === "overdue" ? "Overdue" : "Due"}</Chip>
              <span>{sel.label(s, o.leadId)} · {o.id} · due {fmtDate(p.due)}</span>
              <b>{eur(p.amount)}</b>
              {isReminded(o.leadId, p.label) ? <Chip tone="ok">Reminder sent</Chip> : <Btn size="sm" onClick={() => remind(o.id, o.leadId, p.label)}>Send reminder</Btn>}
            </div>
          ))}
          {!over.length && !due.length && <p className="pod-dim">Every deposit is in. Latest received:</p>}
          {!over.length && !due.length && [...paid].sort((a, b) => b.p.due.localeCompare(a.p.due)).slice(0, 4).map(({ o, p }) => (
            <div key={o.id} className="ops-vrow">
              <Chip tone="ok">Paid</Chip>
              <span>{sel.label(s, o.leadId)} · {o.id}</span>
              <b>{eur(p.amount)}</b>
              <span className="ops-dimcell">{fmtDate(p.due)}</span>
            </div>
          ))}
        </Card>
        <Card title="Remaining contractual balances" meta={eurK(balances.reduce((t, x) => t + x.b, 0)) + " across " + balances.length + " orders"}>
          <div className="ops-hbars">
            {balances.slice(0, 10).map(({ o, b }) => (
              <button key={o.id} type="button" onClick={() => act.openRecord(o.leadId)}>
                <span>{sel.label(s, o.leadId)}</span>
                <i><b style={{ width: (100 * b) / bTop + "%" }} /></i>
                <em>{eurK(b)}</em>
              </button>
            ))}
          </div>
        </Card>
      </div>
      <Card pad={false} title="Stage payments schedule" meta={upcoming.length + " payments still to come in"}>
        <div className="ops-scroll">
          <div className="ui-table ops-table" style={{ ["--cols" as string]: "minmax(140px,1.4fr) 150px 90px 100px 120px" }}>
            <div className="ui-tr is-head"><span>Customer</span><span>Stage</span><span>Due</span><span className="r">Amount</span><span /></div>
            {upcoming.slice(0, 14).map(({ o, p }) => (
              <div key={o.id + p.label} className="ui-tr">
                <span>{sel.label(s, o.leadId)} <small className="ops-mono">{o.id}</small></span>
                <span className="ops-dimcell">{p.label}</span>
                <span>{fmtDate(p.due)}</span>
                <span className="r">{eur(p.amount)}</span>
                <span>{p.status === "scheduled" ? <Chip>Scheduled</Chip> : isReminded(o.leadId, p.label) ? <Chip tone="ok">Reminded</Chip> : <Btn size="sm" onClick={() => remind(o.id, o.leadId, p.label)}>Send reminder</Btn>}</span>
              </div>
            ))}
          </div>
        </div>
      </Card>
    </div>
  );
}

/* ── costs and margin ──────────────────────────────────────────────────── */

const STEEL_SHARE = 0.22; // synthetic assumption: steel sections as a share of build cost

function Margin() {
  const s = usePod();
  const rows = s.orders.map((o) => {
    const plan = (o.contract - o.estCost) / o.contract;
    const now = (o.contract - o.estCost - o.materialVariance) / o.contract;
    return { o, plan, now, drift: now - plan };
  }).sort((a, b) => (a.o.id === "PF-2588" ? -1 : b.o.id === "PF-2588" ? 1 : a.drift - b.drift));
  const notFramed = s.orders.filter((o) => !o.released || sel.unitsOf(s, o.leadId).some((u) => u.station === 0));
  const exposure = notFramed.reduce((t, o) => t + o.estCost * STEEL_SHARE * 0.062, 0);
  const avg = rows.reduce((t, r) => t + r.now * r.o.contract, 0) / (rows.reduce((t, r) => t + r.o.contract, 0) || 1);
  const cols = "minmax(160px,1.4fr) 104px 104px 104px 100px 90px 90px 110px";
  return (
    <div className="ops-stack">
      <div className="ops-two">
        <Card title="Material price variance" meta="Steel design and cost tracking, read daily">
          <div className="ops-steel">
            <b>+6.2%</b>
            <span>MFC steel section price list, against the list the open quotations were priced on.</span>
          </div>
          <Note tone="warn">{notFramed.length} orders not yet framed carry about <b>{eurK(exposure)}</b> of extra steel cost if the new list holds (assumes steel is {Math.round(STEEL_SHARE * 100)}% of build cost).</Note>
        </Card>
        <RecCard id="r-steel" />
      </div>

      <Card pad={false} title="Estimated against actual job cost" meta={"Indicative gross margin per project, weighted average " + (avg * 100).toFixed(1) + "% · " + SYNTH}>
        <div className="ops-scroll">
          <div className="ui-table ops-table" style={{ ["--cols" as string]: cols }}>
            <div className="ui-tr is-head"><span>Order</span><span className="r">Contract</span><span className="r">Est. cost</span><span className="r">Cost to date</span><span className="r">Material var.</span><span className="r">Planned</span><span className="r">Now</span><span>Flag</span></div>
            {rows.map(({ o, plan, now, drift }) => {
              const flag = drift <= -0.015 || now < 0.2;
              return (
                <div key={o.id} className={"ui-tr is-click" + (o.id === "PF-2588" ? " ops-hot" : "")} onClick={() => act.openRecord(o.leadId)}>
                  <span>{sel.label(s, o.leadId)} <small className="ops-mono">{o.id}</small></span>
                  <span className="r">{eurK(o.contract)}</span>
                  <span className="r">{eurK(o.estCost)}</span>
                  <span className="r">{eurK(o.actualCost)}</span>
                  <span className={"r" + (o.materialVariance > 0 ? " ops-neg" : "")}>{o.materialVariance > 0 ? "+" + eur(o.materialVariance) : o.materialVariance < 0 ? "-" + eur(-o.materialVariance) : eur(0)}</span>
                  <span className="r">{(plan * 100).toFixed(1)}%</span>
                  <span className="r"><b>{(now * 100).toFixed(1)}%</b></span>
                  <span>{flag ? <Chip tone="warn">Drifting {(drift * 100).toFixed(1)} pts</Chip> : <Chip tone="ok">On plan</Chip>}</span>
                </div>
              );
            })}
          </div>
        </div>
      </Card>

      <div>
        <h3 className="ops-h3">Proposed extensions</h3>
        <div className="ops-proposed">
          {[
            ["Revenue forecasting and working-capital view", "Rolls the order book, stage payments and factory schedule into a 26-week cash curve, so Richard sees a tight month before it lands."],
            ["Bill of materials and procurement coordination", "Builds each home's bill of materials from the approved drawing and lines up orders with MFC and suppliers against the line schedule."],
            ["Supplier pricing intelligence", "Tracks supplier price lists over time and flags open quotations priced on an old list before they are signed."],
          ].map(([t, d]) => (
            <div key={t} className="ops-prop"><Chip tone="info">Proposed</Chip><b>{t}</b><p>{d}</p></div>
          ))}
        </div>
      </div>
    </div>
  );
}
