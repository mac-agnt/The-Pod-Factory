import { useState } from "react";
import { Btn, Card, Chip, PageHead, Seg } from "../../components/ui";
import { Note, Photo, PodPage, Who } from "../kit";
import { eur, eurK, fmtDate, STAGE_LABEL, sel, usePod } from "../store";
import { dayISO } from "../seed";
import type { Campaign, Id, PodState } from "../types";
import { FlowBands } from "../../views/pages/metrics/charts";
import "../../styles/metrics.css";
import { opsAct } from "../ops/actions";
import { modelImage, NEXT_STEPS, PHONE, SHOWROOM, welcomePackHtml } from "../ops/docs";
import { download, pct } from "../ops/util";
import "../ops/ops.css";

/* Marketing: what each campaign really produces, long-cycle cohorts and the
   welcome packs and showroom messages that follow a sale. All figures are synthetic. */

type S = PodState;
const SYNTH = "All figures are synthetic demonstration data.";
const per = (spend: number, n: number) => (n ? eur(Math.round(spend / n)) : "n/a");

export default function Marketing({ tab }: { tab: string; setTab: (t: string) => void }) {
  const s = usePod();
  const spend = s.campaigns.reduce((t, c) => t + c.spend, 0);
  const enq = s.campaigns.reduce((t, c) => t + c.enquiries, 0);
  const dep = s.campaigns.reduce((t, c) => t + c.deposits, 0);
  return (
    <PodPage>
      <PageHead title="Marketing" sub={s.campaigns.length + " campaigns · " + eurK(spend) + " spend over six months · " + enq.toLocaleString("en-IE") + " enquiries · " + dep + " deposits · " + SYNTH} />
      {tab === "cohorts" ? <Cohorts /> : tab === "packs" ? <Packs /> : <Attribution />}
    </PodPage>
  );
}

/* ── attribution ───────────────────────────────────────────────────────── */

function Attribution() {
  const s = usePod();
  const [id, setId] = useState<Id>("cmp-meta45");
  const [asked, setAsked] = useState(false);
  const c = s.campaigns.find((x) => x.id === id) ?? s.campaigns[0];
  const meta = s.campaigns.find((x) => x.id === "cmp-meta45");
  const search = s.campaigns.find((x) => x.id === "cmp-google");
  const show = s.campaigns.find((x) => x.id === "cmp-showroom");
  const cols = "minmax(150px,1.6fr) 58px 64px 62px 66px 58px 60px 66px 70px 76px 70px 54px";
  const cheapestEnq = Math.min(...s.campaigns.map((x) => x.spend / x.enquiries));
  const move = meta ? Math.round(meta.spend / 2 / 100) * 100 : 0;
  const metaSurveys = meta ? Math.round((move * meta.surveys) / meta.spend) : 0;
  const blend = search && show ? (search.surveys + show.surveys) / (search.spend + show.spend) : 0;
  const altSurveys = Math.round(move * blend);
  return (
    <div className="ops-stack">
      {meta && search && show && (
        <Card className="ops-callout">
          <div className="ops-callout-row">
            <div>
              <Chip tone="warn">Cheapest enquiries, fewest surveys</Chip>
              <h3>{meta.name}</h3>
              <p>
                {per(meta.spend, meta.enquiries)} per enquiry, the cheapest on the books. But only <b>{meta.surveys} of {meta.enquiries.toLocaleString("en-IE")}</b> enquiries ({pct(meta.surveys, meta.enquiries, 1)}) reached a completed site survey, at <b>{per(meta.spend, meta.surveys)} per survey</b>.
                Google search costs {per(search.spend, search.enquiries)} per enquiry but {per(search.spend, search.surveys)} per survey; showroom weekends {per(show.spend, show.surveys)}.
              </p>
              <p><b>Recommendation:</b> move {eur(move)} of the Meta budget to search and showroom weekends. At current rates that buys about {altSurveys} surveys instead of {metaSurveys}. Keep a small Meta budget for Pod 45 awareness.</p>
            </div>
            <div className="ops-callout-act">
              {asked ? <Chip tone="ok">Task sent to Laura</Chip> : <Btn variant="primary" onClick={() => { opsAct.budgetTask("Move " + eur(move) + " from Meta Pod 45 to search and showroom weekends"); setAsked(true); }}>Ask Laura to rebalance</Btn>}
            </div>
          </div>
        </Card>
      )}

      <Card pad={false} title="Campaign attribution" meta={"Last six months, from enquiry to deposit. Click a row for its funnel. " + SYNTH}>
        <div className="ops-scroll">
          <div className="ui-table ops-table is-dense" style={{ ["--cols" as string]: cols }}>
            <div className="ui-tr is-head">
              <span>Campaign</span><span className="r">Spend</span><span className="r">Enquiries</span><span className="r">Qualified</span><span className="r">Showroom</span><span className="r">Surveys</span><span className="r">Deposits</span><span className="r">Revenue</span>
              <span className="r">Per enquiry</span><span className="r">Per qualified</span><span className="r">Per survey</span><span className="r">To sale</span>
            </div>
            {s.campaigns.map((x) => (
              <div key={x.id} className={"ui-tr is-click" + (x.id === c.id ? " is-sel" : "") + (x.id === "cmp-meta45" ? " ops-hot" : "")} onClick={() => setId(x.id)}>
                <span><b className="ops-cname">{x.name}</b><small className="ops-dimcell"> {x.channel}</small></span>
                <span className="r">{eur(x.spend)}</span>
                <span className="r">{x.enquiries.toLocaleString("en-IE")}</span>
                <span className="r">{x.qualified}</span>
                <span className="r">{x.showroom}</span>
                <span className={"r" + (x.id === "cmp-meta45" ? " ops-neg" : "")}>{x.surveys}</span>
                <span className="r">{x.deposits}</span>
                <span className="r">{eurK(x.revenue)}</span>
                <span className={"r" + (x.spend / x.enquiries === cheapestEnq ? " ops-pos" : "")}>{per(x.spend, x.enquiries)}</span>
                <span className="r">{per(x.spend, x.qualified)}</span>
                <span className={"r" + (x.id === "cmp-meta45" ? " ops-neg" : "")}>{per(x.spend, x.surveys)}</span>
                <span className="r">{pct(x.deposits, x.enquiries, 1)}</span>
              </div>
            ))}
          </div>
        </div>
      </Card>

      <Card title={"Funnel: " + c.name} meta={c.channel + " · " + eurK(c.spend) + " spend · " + eurK(c.revenue) + " contract value from " + c.deposits + " deposits"}>
        <FlowBands color={c.id === "cmp-meta45" ? "#e9a23b" : "#5ee79a"} stages={[
          ["Enquiries", c.enquiries.toLocaleString("en-IE"), "", c.enquiries],
          ["Qualified", String(c.qualified), "", c.qualified],
          ["Showroom", String(c.showroom), "", c.showroom],
          ["Survey", String(c.surveys), "", c.surveys],
          ["Deposit", String(c.deposits), "", c.deposits],
        ]} />
        <MonthsLine c={c} />
      </Card>
    </div>
  );
}

function MonthsLine({ c }: { c: Campaign }) {
  const top = Math.max(...c.months) || 1;
  const now = new Date(dayISO(0));
  return (
    <div className="ops-months">
      <small>Enquiries per month</small>
      <div>
        {c.months.map((v, i) => {
          const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
          return (
            <span key={i}><i style={{ height: (100 * v) / top + "%" }} /><em>{v}</em><small>{d.toLocaleDateString("en-IE", { month: "short" })}</small></span>
          );
        })}
      </div>
    </div>
  );
}

/* ── cohorts ───────────────────────────────────────────────────────────── */

const CURVE: Record<string, number[]> = {
  showroom: [8.6, 14.8, 17.9, 19.2, 19.7, 20.0],
  survey: [1.9, 6.1, 9.0, 10.4, 11.0, 11.2],
  deposit: [0, 0.8, 2.3, 3.3, 3.7, 3.9],
};

function Cohorts() {
  const s = usePod();
  const [metric, setMetric] = useState("survey");
  const now = new Date(dayISO(0));
  const sizes = Array.from({ length: 6 }, (_, i) => s.campaigns.reduce((t, c) => t + (c.months[i] ?? 0), 0));
  const rows = sizes.map((n, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
    const seen = 6 - i; // months observed so far
    const jit = 1 + (((i * 37) % 11) - 5) / 60;
    return { label: d.toLocaleDateString("en-IE", { month: "long", year: "numeric" }), n, vals: CURVE[metric].map((v, k) => (k < seen ? +(v * jit).toFixed(1) : null)) };
  });
  const max = Math.max(...CURVE[metric]) * 1.1;
  return (
    <div className="ops-stack">
      <Note>The sales cycle is about three months. A month's enquiries keep converting long after the month ends, so judge a campaign by its cohort, not by this month's deposits.</Note>
      <Card pad={false} title="Enquiry cohorts" meta={"Share of each month's enquiries that reached the stage, by months since enquiry. " + SYNTH}
        actions={<Seg size="sm" label="Stage" value={metric} onPick={setMetric} items={[{ id: "showroom", label: "Showroom" }, { id: "survey", label: "Survey" }, { id: "deposit", label: "Deposit" }]} />}>
        <div className="ops-scroll">
          <div className="ops-cohort">
            <div className="ops-cohort-row is-head"><span>Enquiry month</span><span className="r">Enquiries</span>{[0, 1, 2, 3, 4, 5].map((k) => <span key={k}>Month {k}</span>)}</div>
            {rows.map((r) => (
              <div key={r.label} className="ops-cohort-row">
                <span>{r.label}</span>
                <span className="r">{r.n.toLocaleString("en-IE")}</span>
                {r.vals.map((v, k) => v === null
                  ? <span key={k} className="ops-cell is-empty" />
                  : <span key={k} className="ops-cell" style={{ background: "color-mix(in oklab, var(--accent) " + Math.round(12 + (78 * v) / max) + "%, var(--surface-2))" }} title={Math.round((v * r.n) / 100) + " of " + r.n}>{v.toFixed(1)}%</span>)}
              </div>
            ))}
          </div>
        </div>
      </Card>
      <Note tone="accent">Six months after enquiry, {CURVE.showroom[5]}% have visited the showroom, {CURVE.survey[5]}% have had a site survey and {CURVE.deposit[5]}% have paid a deposit. Most deposits land in months two and three, so the last three cohorts are still filling in.</Note>
    </div>
  );
}

/* ── welcome packs and showroom messages ───────────────────────────────── */

function Packs() {
  const s = usePod();
  const cands = s.leads.filter((l) => ["deposit", "design", "manufacturing"].includes(l.stage)).sort((a, b) => b.created.localeCompare(a.created)).slice(0, 10);
  const [lead, setLead] = useState<Id | undefined>(cands[0]?.id);
  const [phase, setPhase] = useState<"idle" | "busy" | "done">("idle");
  const l = sel.lead(s, lead);
  const c = sel.customerOf(s, lead);
  const idx = l ? NEXT_STEPS.findIndex((x) => x.stage === l.stage) : -1;
  const generate = () => {
    if (!lead) return;
    setPhase("busy");
    window.setTimeout(() => { opsAct.packGenerated(lead); setPhase("done"); }, 1100);
  };
  return (
    <div className="ops-stack">
      <div className="ops-split">
        <Card pad={false} className="ops-picker" title="Recently converted" meta="Deposit paid, design or in the factory">
          <div className="ops-picker-list">
            {cands.map((x) => (
              <button key={x.id} type="button" aria-pressed={x.id === lead} onClick={() => { setLead(x.id); setPhase("idle"); }}>
                <span><b>{sel.label(s, x.id)}</b><small>{x.model} · {STAGE_LABEL[x.stage]}</small></span>
              </button>
            ))}
          </div>
        </Card>
        {l && c ? (
          <Card title="Welcome pack preview" meta="Canva welcome pack template, filled from the PD record"
            actions={phase === "done"
              ? <Btn variant="primary" onClick={() => download("Welcome pack " + c.name + ".html", welcomePackHtml(s, l.id))}>Download HTML</Btn>
              : <Btn variant="primary" disabled={phase === "busy"} onClick={generate}>{phase === "busy" ? "Generating..." : "Generate from Canva template (simulated)"}</Btn>}>
            <div className={"ops-pack-doc" + (phase === "busy" ? " is-busy" : "")}>
              <div className="ops-pack-head"><img src="/pod/logo.png" alt="The Pod Factory" /><span><b>The Pod Factory</b><small>{SHOWROOM}</small></span></div>
              <h3>Welcome, {c.first}</h3>
              <p>Thank you for choosing The Pod Factory for your {l.model}. Here is what happens next and who to talk to.</p>
              <Photo src={modelImage(l.model)} alt={l.model} className="ops-pack-img" />
              <ol className="ops-timeline">
                {NEXT_STEPS.map((x, i) => <li key={x.stage} className={i < idx ? "is-done" : i === idx ? "is-now" : ""}><b>{x.label}</b><span>{x.text}</span></li>)}
              </ol>
              <div className="ops-pack-contacts">
                {[["s-emma", "Your day-to-day contact"], ["s-niall", "Drawings"], ["s-grainne", "Payments"]].map(([id, role]) => (
                  <span key={id}><b>{sel.staffName(s, id)}</b><small>{role} · {sel.staff(s, id)?.email}</small></span>
                ))}
                <span><b>Office</b><small>{PHONE}</small></span>
              </div>
              <p className="ops-fine">Showroom: {SHOWROOM}. {SYNTH}</p>
            </div>
            {phase === "done" && <Note tone="ok">Pack generated and logged against {l.id}. Download it to send or print.</Note>}
          </Card>
        ) : <Card><p className="pod-dim">No recently converted customers.</p></Card>}
      </div>
      <Templates />
    </div>
  );
}

function Templates() {
  const s = usePod();
  const apps = s.appointments.filter((a) => a.kind === "showroom").sort((a, b) => a.date.localeCompare(b.date));
  const upcoming = apps.filter((a) => a.date >= dayISO(0));
  const list = upcoming.length ? upcoming : apps;
  const [appId, setAppId] = useState<Id | undefined>(list[0]?.id);
  const [kind, setKind] = useState("confirm");
  const [chan, setChan] = useState("whatsapp");
  const [copied, setCopied] = useState(false);
  const a = list.find((x) => x.id === appId) ?? list[0];
  if (!a) return null;
  const c = sel.customerOf(s, a.leadId);
  const host = sel.staffName(s, a.host);
  const when = fmtDate(a.date, true) + " at " + a.time;
  const text = textFor(kind, chan, c?.first ?? "there", host, when);
  const copy = () => { void navigator.clipboard?.writeText(text).then(() => { setCopied(true); window.setTimeout(() => setCopied(false), 1600); }); };
  return (
    <Card title="Showroom appointment messages" meta={"Confirmation and reminder templates, filled from the booking. Sending is simulated in this demo."}
      actions={<Btn size="sm" onClick={copy}>{copied ? "Copied" : "Copy text"}</Btn>}>
      <div className="ops-tpl">
        <div className="ops-tpl-controls">
          <label className="ops-select"><span>Booking</span>
            <select value={a.id} onChange={(e) => setAppId(e.target.value)}>
              {list.map((x) => <option key={x.id} value={x.id}>{sel.label(s, x.leadId)} · {fmtDate(x.date, true)} {x.time}</option>)}
            </select>
          </label>
          <Seg size="sm" label="Message" value={kind} onPick={setKind} items={[{ id: "confirm", label: "Confirmation" }, { id: "remind", label: "Reminder" }]} />
          <Seg size="sm" label="Channel" value={chan} onPick={setChan} items={[{ id: "whatsapp", label: "WhatsApp" }, { id: "email", label: "Email" }]} />
          <Who leadId={a.leadId} sub={"Host " + host + " · " + when} />
        </div>
        {chan === "whatsapp" ? (
          <div className="ops-wa"><div className="ops-wa-bubble">{text}<small>{kind === "remind" ? "Sends the day before, 6pm" : "Sends on booking"}</small></div></div>
        ) : (
          <div className="ops-mail">
            <div><small>To</small>{c?.email || "customer email on file"}</div>
            <div><small>Subject</small>{kind === "remind" ? "See you tomorrow at The Pod Factory" : "Your showroom visit is booked"}</div>
            <pre>{text}</pre>
          </div>
        )}
      </div>
    </Card>
  );
}

function textFor(kind: string, chan: string, first: string, host: string, when: string) {
  const h = host.split(" ")[0];
  if (kind === "remind") {
    return chan === "whatsapp"
      ? `Hi ${first}, just a reminder that you're visiting the showroom ${when}. ${h} will have the kettle on. We're at ${SHOWROOM}. Reply here if you need to move it.`
      : `Hi ${first},\n\nA quick reminder that your showroom visit is ${when}. ${h} will walk you through the homes on display and the steps from survey to handover.\n\nWe're at ${SHOWROOM}. Parking is at the front.\n\nIf the time no longer suits, reply to this email or call ${PHONE}.\n\nThe Pod Factory`;
  }
  return chan === "whatsapp"
    ? `Hi ${first}, you're booked in to see the homes at our Dunshaughlin showroom ${when} with ${h}. Address: ${SHOWROOM}. Bring any plans or photos of your site.`
    : `Hi ${first},\n\nThanks for booking. Your showroom visit is confirmed for ${when} with ${host}.\n\nYou'll walk through finished homes and talk about your site, planning and budget. Bring any plans or photos of your site if you have them.\n\nWe're at ${SHOWROOM}.\n\nAny questions, call ${PHONE}.\n\nThe Pod Factory`;
}
