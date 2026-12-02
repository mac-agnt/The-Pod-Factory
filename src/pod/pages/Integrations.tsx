import { useState } from "react";
import BrandLogo from "../../components/BrandLogo";
import { markOf } from "../../components/brandMarks";
import { Btn, Card, Chip, Drawer, PageHead, SectionHead, Seg, type Tone } from "../../components/ui";
import { Note, PdLink, PodPage } from "../kit";
import { act, ago, fmtDate, helpers, mutate, sel, STAGE_LABEL, usePod } from "../store";
import type { Integration, Lead, PodState } from "../types";
import "../people/integrations.css";

/* Integrations centre: what Pulse reads, how, and what is only simulated for the demo. */

const MODE: Record<Integration["mode"], { label: string; tone: Tone; title: string; sub: string }> = {
  existing: { label: "Existing system, read-only", tone: "info", title: "Existing systems", sub: "Tools The Pod Factory already runs. They stay as they are; Pulse reads from them and never writes back." },
  simulated: { label: "Simulated in this demo", tone: "accent", title: "Simulated connectors", sub: "Shown with demo data so you can see how records would flow. Nothing is sent or received for real." },
  proposed: { label: "Proposed", tone: "neutral", title: "Proposed", sub: "Not connected. Scoped for a later phase and depends on what the system exposes." },
};
const STATUS: Record<Integration["status"], { label: string; tone: Tone }> = {
  synced: { label: "Up to date", tone: "ok" },
  attention: { label: "Needs a decision", tone: "warn" },
  proposed: { label: "Not connected", tone: "neutral" },
};

/* Neutral glyphs for tools with no logo on file. Never a vendor's mark. */
const GLYPH: Record<string, string> = {
  "Lead capture": "M4 5h16v10H4z M8 19h8 M12 15v4",
  Communication: "M4 6h16v11H8l-4 3V6Z",
  Data: "M5 4h14v16H5z M5 9h14 M5 14h14 M10 4v16",
  Quotations: "M7 3h8l4 4v14H7z M15 3v4h4 M10 12h6 M10 16h6",
  Design: "M4 20h4L19 9a2.4 2.4 0 0 0-3.4-3.4L4.6 16.6V20Z M14 7l3 3",
  Manufacturing: "M3.5 20V10l5 3V10l5 3V10l5 3V5h2v15H3.5Z",
  Marketing: "M4 10v4l3 .5 7 4.5V5L7 9.5 4 10Z",
  People: "M12 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5",
};

function Logo({ it, size = 40 }: { it: Integration; size?: number }) {
  const m = markOf(it.name);
  if (m) return <span className="ig-logo" style={{ width: size, height: size, background: m.tile }}><BrandLogo tool={it.name} size={Math.round(size * 0.6)} /></span>;
  return (
    <span className="ig-logo is-generic" style={{ width: size, height: size }} aria-hidden="true">
      <svg width={size * 0.5} height={size * 0.5} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={GLYPH[it.kind] ?? GLYPH.Data} /></svg>
    </span>
  );
}

const EXTENSIONS: { t: string; d: string; uses: string }[] = [
  { t: "Bill of materials and procurement coordination", d: "Turns each signed drawing into a parts list and flags what to order, and when, against the production slot.", uses: "Signed drawings, steel job costs, release dates" },
  { t: "Supplier pricing and material cost intelligence", d: "Tracks price list changes from MFC and other suppliers and shows which open quotations they affect.", uses: "Steel price lists, quotation revisions, order book" },
  { t: "Factory capacity forecasting", d: "Projects station load weeks ahead from the pipeline, so the sales team only promises slots the line can make.", uses: "Pipeline stages, station hours, unit history" },
  { t: "Quality assurance and manufacturing traceability", d: "Keeps every scan, checklist and photo against each module, ready for building control and warranty claims.", uses: "Station scans, QC checklists, issue photos" },
  { t: "Customer warranty and aftercare management", d: "Logs aftercare requests against the home's own drawings and components, with response times tracked.", uses: "Handover packs, portal requests, snag lists" },
  { t: "Automated handover packs", d: "Assembles certificates, drawings, warranties and manuals into one pack the day a home is handed over.", uses: "Approved drawings, electrical certs, install records" },
  { t: "Revenue forecasting and working-capital visibility", d: "Shows when deposits and stage payments land against what the factory is spending, month by month.", uses: "Payment milestones, release dates, delivery schedule" },
  { t: "Manufacturing performance benchmarking", d: "Compares actual hours per station against plan, by model, to show where the new line saves time.", uses: "Station history, planned hours, unit models" },
];

export default function Integrations(_p: { tab: string; setTab: (t: string) => void }) {
  const s = usePod();
  const [filter, setFilter] = useState("all");
  const [open, setOpen] = useState<string | null>(null);
  const ints = s.integrations;
  const n = (m: Integration["mode"]) => ints.filter((i) => i.mode === m).length;
  const attention = ints.filter((i) => i.status === "attention");
  const groups: Integration["mode"][] = filter === "all" ? ["existing", "simulated", "proposed"] : [filter as Integration["mode"]];
  const current = ints.find((i) => i.id === open);
  return (
    <PodPage>
      <PageHead
        title="Integrations"
        sub={ints.length + " connections: " + n("existing") + " existing systems read-only, " + n("simulated") + " simulated in this demo, " + n("proposed") + " proposed." + (attention.length ? " " + attention.length + " needs a decision." : "")}
      >
        <Seg label="Show" value={filter} onPick={setFilter} items={[
          { id: "all", label: "All", count: ints.length },
          { id: "existing", label: "Existing", count: n("existing") },
          { id: "simulated", label: "Simulated", count: n("simulated") },
          { id: "proposed", label: "Proposed", count: n("proposed") },
        ]} />
      </PageHead>

      <div className="ig-legend">
        {(["existing", "simulated", "proposed"] as const).map((m) => (
          <div key={m}>
            <Chip tone={MODE[m].tone}>{MODE[m].label}</Chip>
            <p>{MODE[m].sub}</p>
          </div>
        ))}
        <p className="ig-legend-foot">This demo is not connected to any live system. Every send, sync and signature you see is simulated with synthetic data.</p>
      </div>

      {attention.map((i) => <CsvResolve key={i.id} it={i} s={s} />)}

      {groups.map((m) => {
        const list = ints.filter((i) => i.mode === m);
        if (!list.length) return null;
        return (
          <section key={m}>
            <SectionHead title={MODE[m].title} meta={list.length + (list.length === 1 ? " connection" : " connections")} />
            <div className="ig-grid">
              {list.map((it, idx) => (
                <Card key={it.id} className="ig-card is-hover" style={{ ["--i" as string]: idx }}>
                  <div className="ig-card-head">
                    <Logo it={it} />
                    <div>
                      <b>{it.name}</b>
                      <small>{it.kind}</small>
                    </div>
                  </div>
                  <div className="ig-chips">
                    <Chip tone={MODE[it.mode].tone}>{MODE[it.mode].label}</Chip>
                    <Chip tone={STATUS[it.status].tone} dot>{STATUS[it.status].label}</Chip>
                  </div>
                  <p className="ig-note">{it.note}</p>
                  <div className="ig-meta">
                    <span><b>{it.records.toLocaleString("en-IE")}</b> records</span>
                    <span>{it.lastSync ? "Synced " + ago(it.lastSync) : "Never synced"}</span>
                  </div>
                  <Btn size="sm" onClick={() => setOpen(it.id)}>Mappings and history</Btn>
                </Card>
              ))}
            </div>
          </section>
        );
      })}

      <SectionHead title="Proposed extensions" meta="Built on data Pulse already reads. Not part of this demo." />
      <div className="ig-ext">
        {EXTENSIONS.map((e, i) => (
          <div key={e.t} className="ig-ext-item" style={{ ["--i" as string]: i }}>
            <b>{e.t}</b>
            <p>{e.d}</p>
            <small>Uses: {e.uses}</small>
          </div>
        ))}
      </div>

      {current && (
        <Drawer open onClose={() => setOpen(null)} title={current.name} sub={current.kind + " · " + MODE[current.mode].label} width={560}>
          <div className="ig-dr-head">
            <Logo it={current} size={52} />
            <div className="ig-chips">
              <Chip tone={STATUS[current.status].tone} dot>{STATUS[current.status].label}</Chip>
              <span className="ig-dim">{current.records.toLocaleString("en-IE")} records{current.lastSync ? " · last sync " + fmtDate(current.lastSync, true) + ", " + ago(current.lastSync) : ""}</span>
            </div>
          </div>
          <Note tone={current.mode === "simulated" ? "accent" : "neutral"}>{current.note}</Note>
          <section className="pod-rd-block">
            <h4>Record mappings</h4>
            <div className="ig-map">
              <div className="ig-map-row is-head"><span>Source field</span><span /><span>Pulse field</span></div>
              {current.maps.map(([a, b]) => (
                <div key={a} className="ig-map-row"><span>{a}</span><i aria-hidden="true">→</i><span>{b}</span></div>
              ))}
            </div>
          </section>
          <section className="pod-rd-block">
            <h4>Sync history</h4>
            {current.history.length ? current.history.map((h, i) => (
              <div key={i} className="ig-hist">
                <Chip tone={h.ok ? "ok" : "warn"}>{h.ok ? "OK" : "Check"}</Chip>
                <span>{h.text}</span>
                <em>{fmtDate(h.at, true)}</em>
              </div>
            )) : <p className="pod-dim">Nothing yet. This connection is proposed, not built.</p>}
          </section>
        </Drawer>
      )}
    </PodPage>
  );
}

/* ── the two CSV rows that share an Eircode with existing records ──────── */

const plain = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "");
interface Row { n: number; name: string; eircode: string; phone: string; town: string; lead: Lead }

function csvRows(s: PodState): Row[] {
  const heroes = ["PD-26-2871", "PD-26-2790", "PD-26-2614", "PD-26-2609", "PD-26-2577", "PD-26-2621", "PD-26-2630", "PD-26-2588", "PD-26-2855", "PD-26-2862"];
  const pick = s.leads.filter((l) => !heroes.includes(l.id) && ["quoted", "survey", "showroom", "qualified"].includes(l.stage) && sel.customerOf(s, l.id)?.eircode)
    .filter((l, i, all) => all.findIndex((x) => sel.customerOf(s, x.id)?.name.split(" ").pop() === sel.customerOf(s, l.id)?.name.split(" ").pop()) === i).slice(0, 2);
  return pick.map((l, i) => {
    const c = sel.customerOf(s, l.id)!;
    const [first, ...rest] = c.name.split(" ");
    const name = plain(c.name) !== c.name ? plain(c.name) : first[0] + ". " + rest.join(" ");
    return { n: 214 + i * 97, name, eircode: c.eircode, phone: i ? c.phone : c.phone.slice(0, -2) + "17", town: c.town, lead: l };
  });
}

function CsvResolve({ it, s }: { it: Integration; s: PodState }) {
  const rows = csvRows(s);
  const [pick, setPick] = useState<Record<number, "merge" | "separate">>({});
  const done = rows.every((r) => pick[r.n]);
  const apply = () => {
    const merged = rows.filter((r) => pick[r.n] === "merge");
    const kept = rows.filter((r) => pick[r.n] === "separate");
    mutate((st) => {
      merged.forEach((r) => {
        const l = st.leads.find((x) => x.id === r.lead.id);
        if (l) l.notes.unshift("Merged row " + r.n + " of the 2026 PD register import (" + r.name + ", " + r.phone + ").");
      });
      kept.forEach((r) => helpers.log(st, "Gráinne Walsh", "Kept CSV row " + r.n + " (" + r.name + ") separate from " + r.lead.id, "system"));
    });
    act.resolveSync(it.id, merged.length + " merged, " + kept.length + " kept separate");
  };
  return (
    <Card className="ig-resolve" title={<span className="ig-res-title"><Logo it={it} size={30} />{it.name}: 2 rows need a decision</span>}
      meta="Both rows share an Eircode with a PD record already in Pulse. Pulse will not merge records without a person deciding."
      actions={<Chip tone="warn">Needs a decision</Chip>}>
      <div className="ig-rows">
        {rows.map((r) => {
          const c = sel.customerOf(s, r.lead.id)!;
          const v = pick[r.n];
          return (
            <div key={r.n} className="ig-row">
              <div className="ig-pair">
                <div className="ig-side">
                  <small>Imported row {r.n}</small>
                  <b>{r.name}</b>
                  <dl><dt>Eircode</dt><dd className="is-match">{r.eircode}</dd><dt>Phone</dt><dd className={r.phone === c.phone ? "is-match" : ""}>{r.phone}</dd><dt>Town</dt><dd>{r.town}</dd><dt>PD number</dt><dd>Blank in the sheet</dd></dl>
                </div>
                <div className="ig-side is-pulse">
                  <small>Existing record <PdLink id={r.lead.id} /></small>
                  <b>{c.name}</b>
                  <dl><dt>Eircode</dt><dd className="is-match">{c.eircode}</dd><dt>Phone</dt><dd className={r.phone === c.phone ? "is-match" : ""}>{c.phone}</dd><dt>Town</dt><dd>{c.town}</dd><dt>Stage</dt><dd>{STAGE_LABEL[r.lead.stage]}</dd></dl>
                </div>
              </div>
              <div className="ig-choice" role="group" aria-label={"Decision for row " + r.n}>
                <Btn size="sm" on={v === "merge"} onClick={() => setPick((p) => ({ ...p, [r.n]: "merge" }))}>Merge into {r.lead.id}</Btn>
                <Btn size="sm" on={v === "separate"} onClick={() => setPick((p) => ({ ...p, [r.n]: "separate" }))}>Keep separate</Btn>
              </div>
            </div>
          );
        })}
      </div>
      <div className="ig-res-foot">
        <span className="ig-dim">{Object.keys(pick).length} of {rows.length} decided</span>
        <Btn variant="primary" disabled={!done} onClick={apply}>Apply decisions</Btn>
      </div>
    </Card>
  );
}
