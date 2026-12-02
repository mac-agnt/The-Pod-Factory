import { useEffect, useState } from "react";
import { AvatarStack, Btn, Card, Check, Chip, Empty, PageHead, type Tone } from "../../components/ui";
import { Note, Photo, PodPage, StationTrack, Who } from "../kit";
import { act, fmtDate, sel, usePod } from "../store";
import { dayISO, STATIONS } from "../seed";
import type { Id, Installation, PodState } from "../types";
import { opsAct } from "../ops/actions";
import { handoverPackHtml } from "../ops/docs";
import { SignaturePad } from "../ops/SignaturePad";
import { addDays, download, mondayOf, weekIndex, workingDaysUntil } from "../ops/util";
import "../ops/ops.css";

/* Delivery and install: the six-week schedule, site readiness per installation,
   then snagging, handover signature and the handover pack. */

type S = PodState;

const STATUS: Record<Installation["status"], [string, Tone]> = {
  planned: ["Planned", "neutral"],
  blocked: ["Blocked", "bad"],
  ready: ["Ready", "ok"],
  delivered: ["Delivered", "accent"],
  installed: ["Installed", "accent"],
  handed_over: ["Handed over", "ok"],
};
const SHORT: Record<string, string> = {
  pad: "foundation pad sign-off", payment: "30% delivery payment", lift: "lift plan", route: "access route", services: "services ducts", customer: "customer briefing",
};

function factoryOf(s: S, ins: Installation) {
  const us = sel.unitsOf(s, ins.leadId);
  const ready = us.filter((u) => u.status === "ready" || u.status === "dispatched").length;
  return { us, ready, all: us.length > 0 && ready === us.length };
}

function FactoryChip({ s, ins }: { s: S; ins: Installation }) {
  const f = factoryOf(s, ins);
  if (["delivered", "installed", "handed_over"].includes(ins.status)) return <Chip tone="ok">On site</Chip>;
  if (!f.us.length) return <Chip>Not on the line yet</Chip>;
  return <Chip tone={f.all ? "ok" : "warn"}>{f.ready} of {f.us.length} modules ready</Chip>;
}

function openChecks(ins: Installation) { return ins.checks.filter((c) => !c.done); }

const goReadiness = (setTab: (t: string) => void, id: Id, tab = "readiness") => { act.focus("Install", id, tab); setTab(tab); };

export default function Install({ tab, setTab }: { tab: string; setTab: (t: string) => void }) {
  const s = usePod();
  const live = s.installs.filter((i) => i.status !== "handed_over");
  const inSix = live.filter((i) => weekIndex(i.date) >= 0 && weekIndex(i.date) < 6).length;
  const blocked = sel.blockedInstalls(s).length;
  const handed = s.installs.filter((i) => i.status === "handed_over").length;
  return (
    <PodPage>
      <PageHead
        title="Delivery and install"
        sub={inSix + " installations in the next six weeks · " + blocked + " blocked · " + handed + " handed over recently"}
        actions={tab !== "readiness" && blocked > 0 ? <Btn onClick={() => goReadiness(setTab, sel.blockedInstalls(s)[0].id)}>Clear blocked site</Btn> : undefined}
      />
      {tab === "readiness" ? <Readiness setTab={setTab} /> : tab === "handover" ? <Handover /> : <Schedule setTab={setTab} />}
    </PodPage>
  );
}

/* ── schedule: six week rows ───────────────────────────────────────────── */

function Schedule({ setTab }: { setTab: (t: string) => void }) {
  const s = usePod();
  const mon = mondayOf(dayISO(0));
  const weeks = Array.from({ length: 6 }, (_, w) => addDays(mon, w * 7));
  const rows = s.installs.filter((i) => i.status !== "handed_over").sort((a, b) => a.date.localeCompare(b.date));
  return (
    <div className="ops-stack">
      <Note tone="neutral">Every installation is tied to its factory units. A delivery only goes ahead when the site checks are done and every module for the order is ready or dispatched.</Note>
      <Card pad={false} title="Next six weeks" meta="Crew, subcontractors, transport and crane per delivery">
        <div className="ops-weeks">
          {weeks.map((w, wi) => {
            const list = rows.filter((i) => weekIndex(i.date) === wi);
            return (
              <div key={w} className="ops-week">
                <div className="ops-week-label">
                  <b>{wi === 0 ? "This week" : wi === 1 ? "Next week" : "Week of " + fmtDate(w)}</b>
                  <small>{fmtDate(w)} to {fmtDate(addDays(w, 4))}</small>
                </div>
                <div className="ops-week-items">
                  {list.length === 0 && <span className="pod-dim">No deliveries planned</span>}
                  {list.map((ins) => {
                    const [label, tone] = STATUS[ins.status];
                    const open = openChecks(ins);
                    const f = factoryOf(s, ins);
                    return (
                      <button key={ins.id} type="button" className={"ops-ins" + (ins.status === "blocked" ? " is-bad" : "")} onClick={() => goReadiness(setTab, ins.id)}>
                        <div className="ops-ins-top">
                          <span className="ops-ins-day">{fmtDate(ins.date, true)}</span>
                          <Chip tone={tone}>{label}</Chip>
                          <FactoryChip s={s} ins={ins} />
                        </div>
                        <Who leadId={ins.leadId} sub={ins.orderId + " · " + (sel.lead(s, ins.leadId)?.model ?? "")} />
                        <div className="ops-ins-grid">
                          <span><em>Crew</em><AvatarStack names={ins.crew.map((id) => sel.staffName(s, id))} size={20} /></span>
                          <span><em>Subcontractors</em>{ins.subcontractors.join(", ")}</span>
                          <span><em>Transport</em>{ins.transport}</span>
                          <span><em>Crane</em>{ins.crane}</span>
                        </div>
                        {f.us.length > 0 && !["delivered", "installed"].includes(ins.status) && (
                          <div className="ops-ins-units">
                            {f.us.map((u) => (
                              <span key={u.id}><b>{u.id}</b><StationTrack station={u.station} blocked={u.status === "blocked" || u.status === "qc_hold"} /><small>{u.station >= STATIONS.length ? "Dispatched" : u.status === "ready" ? "Ready" : STATIONS[u.station].name}</small></span>
                            ))}
                          </div>
                        )}
                        {open.length > 0 && ins.status !== "delivered" && ins.status !== "installed" && (
                          <span className={"ops-ins-flag" + (ins.status === "blocked" ? " is-bad" : "")}>{open.length} open: {open.map((c) => SHORT[c.key] ?? c.label).join(", ")}</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

/* ── site readiness ─────────────────────────────────────────────────────── */

function useFocused(list: Installation[], fallback: Id | undefined, tab: string) {
  const s = usePod();
  const [id, setId] = useState<Id | undefined>(fallback);
  const f = s.focus;
  useEffect(() => {
    if (f && f.page === "Install" && f.tab === tab && f.id) setId(f.id);
  }, [f?.n]); // eslint-disable-line react-hooks/exhaustive-deps
  const cur = list.find((i) => i.id === id) ?? list.find((i) => i.id === fallback) ?? list[0];
  return [cur, setId] as const;
}

function InstallPicker({ list, cur, onPick }: { list: Installation[]; cur?: Installation; onPick: (id: Id) => void }) {
  const s = usePod();
  return (
    <Card pad={false} className="ops-picker" title="Installations" meta={list.length + " on the books"}>
      <div className="ops-picker-list">
        {list.map((ins) => {
          const [label, tone] = STATUS[ins.status];
          const c = sel.customerOf(s, ins.leadId);
          return (
            <button key={ins.id} type="button" aria-pressed={cur?.id === ins.id} onClick={() => onPick(ins.id)}>
              <span><b>{c?.name}</b><small>{fmtDate(ins.date, true)} · {c?.town}</small></span>
              <Chip tone={tone}>{label}</Chip>
            </button>
          );
        })}
      </div>
    </Card>
  );
}

function Readiness({ setTab }: { setTab: (t: string) => void }) {
  const s = usePod();
  const list = s.installs.filter((i) => i.status !== "handed_over").sort((a, b) => (a.id === "ins-2577" ? -1 : b.id === "ins-2577" ? 1 : a.date.localeCompare(b.date)));
  const [cur, setId] = useFocused(list, "ins-2577", "readiness");
  if (!cur) return <Empty title="No installations planned" sub="Installations appear here once an order is released to the factory." />;
  return (
    <div className="ops-split">
      <InstallPicker list={list} cur={cur} onPick={setId} />
      <ReadinessCard ins={cur} setTab={setTab} />
    </div>
  );
}

function ReadinessCard({ ins, setTab }: { ins: Installation; setTab: (t: string) => void }) {
  const s = usePod();
  const c = sel.customerOf(s, ins.leadId)!;
  const open = openChecks(ins);
  const n = workingDaysUntil(ins.date);
  const f = factoryOf(s, ins);
  const ck = (k: string) => ins.checks.find((x) => x.key === k);
  const [label, tone] = STATUS[ins.status];
  const docs: { name: string; ok: boolean; ev: string }[] = [
    { name: "Lift plan", ok: !!ck("lift")?.done, ev: ck("lift")?.evidence ?? "Waiting on " + (ck("lift")?.owner ?? "crane supplier") },
    { name: "Road permit and access", ok: !!ck("route")?.done, ev: ck("route")?.evidence ?? "Not on file" },
    { name: "Foundation pad sign-off", ok: !!ck("pad")?.done, ev: ck("pad")?.evidence ?? "Waiting on " + (ck("pad")?.owner ?? "groundworks") },
    { name: "Site photographs", ok: ins.photos.length > 0, ev: ins.photos.length ? ins.photos.length + " on file" : "None yet" },
  ];
  const delivery: { name: string; ok: boolean; ev: string }[] = [
    { name: "All modules ready or dispatched", ok: f.all || ["delivered", "installed"].includes(ins.status), ev: f.us.length ? f.ready + " of " + f.us.length + " from the factory" : "Not on the line yet" },
    { name: "Transport booked", ok: true, ev: ins.transport },
    { name: "Crane booked", ok: true, ev: ins.crane },
    { name: "Delivery pack loaded", ok: f.all, ev: f.all ? "Loaded at dispatch by Gary Clarke" : "Loads at dispatch" },
    { name: "Customer briefed on the day", ok: !!ck("customer")?.done, ev: ck("customer")?.done ? "Emma Farrell" : "To do" },
  ];
  const subRole = (name: string) => ins.checks.filter((x) => x.owner === name).map((x) => SHORT[x.key] ?? x.label).join(", ") || (/Crane/.test(name) ? "crane and lift" : /Electrical/.test(name) ? "service connections" : "groundworks");
  return (
    <div className="ops-stack">
      <Card>
        <div className="ops-rd-head">
          <Who leadId={ins.leadId} sub={ins.orderId + " · " + (sel.lead(s, ins.leadId)?.model ?? "") + " · " + c.town} />
          <div className="ops-rd-when">
            <Chip tone={tone}>{label}</Chip>
            <span><b>{fmtDate(ins.date, true)}</b><small>{n === 0 ? "Today or past" : n + " working day" + (n === 1 ? "" : "s") + " away"}</small></span>
          </div>
        </div>
        {(ins.status === "blocked" || ins.status === "planned") && open.length > 0 && (
          <div className={"ops-banner" + (ins.status === "blocked" ? " is-bad" : " is-warn")} role="status">
            <b>{ins.status === "blocked" ? "Blocked: delivery in " + n + " working day" + (n === 1 ? "" : "s") : open.length + " site check" + (open.length === 1 ? "" : "s") + " open, delivery in " + n + " working days"}</b>
            <span>Outstanding: {open.map((x) => SHORT[x.key] ?? x.label).join(" and ")} ({open.map((x) => x.owner).filter((v, i, a) => a.indexOf(v) === i).join(", ")}).</span>
          </div>
        )}
        {ins.status === "ready" && (
          <Note tone="ok" action={<Btn variant="primary" size="sm" onClick={() => act.advanceInstall(ins.id)}>Confirm delivery</Btn>}>
            <b>Ready.</b> Every site check is done{f.us.length ? " and " + f.ready + " of " + f.us.length + " modules are ready" : ""}. Confirm once the modules are on site.
          </Note>
        )}
        {ins.status === "delivered" && (
          <Note tone="accent" action={<Btn variant="primary" size="sm" onClick={() => act.advanceInstall(ins.id)}>Mark installed</Btn>}>
            <b>Delivered.</b> Modules are on the foundations at {c.town}. A portal update is waiting for Emma to approve.
          </Note>
        )}
        {ins.status === "installed" && (
          <Note tone="ok" action={<Btn size="sm" onClick={() => goReadiness(setTab, ins.id, "handover")}>Open snagging and handover</Btn>}>
            <b>Installed.</b> Snagging, photos and the customer's handover signature are next.
          </Note>
        )}
      </Card>

      <Card pad={false} title="Site checks" meta={ins.checks.filter((x) => x.done).length + " of " + ins.checks.length + " done · each check has an owner and evidence"}>
        <div className="ops-checks">
          {ins.checks.map((x) => (
            <div key={x.key} className={"ops-check" + (x.done ? " is-done" : "")}>
              <Check checked={x.done} label={x.label} onChange={() => act.toggleCheck(ins.id, x.key)} />
              <span className="ops-check-label"><b>{x.label}</b><small>{x.owner}</small></span>
              <span className="ops-check-ev">{x.done ? x.evidence ?? "Confirmed" : "No evidence yet"}</span>
            </div>
          ))}
        </div>
      </Card>

      <div className="ui-grid is-2">
        <Card title="Site access documents">
          {docs.map((d) => <DocRow key={d.name} {...d} />)}
          {ins.photos.length > 0 && <div className="ops-thumbs">{ins.photos.slice(0, 4).map((p, i) => <Photo key={i} src={p} alt="Site photograph" />)}</div>}
        </Card>
        <Card title="Delivery checklist">
          {delivery.map((d) => <DocRow key={d.name} {...d} />)}
        </Card>
      </div>

      <Card title="Crew and subcontractors">
        <div className="ops-people">
          {ins.crew.map((id) => { const p = sel.staff(s, id); return <span key={id}><b>{p?.name}</b><small>{p?.role}</small></span>; })}
          {ins.subcontractors.map((n2) => <span key={n2}><b>{n2}</b><small>Subcontractor · {subRole(n2)}</small></span>)}
        </div>
      </Card>
    </div>
  );
}

function DocRow({ name, ok, ev }: { name: string; ok: boolean; ev: string }) {
  return (
    <div className="ops-doc">
      <Chip tone={ok ? "ok" : "warn"}>{ok ? "Done" : "Open"}</Chip>
      <b>{name}</b>
      <small>{ev}</small>
    </div>
  );
}

/* ── snagging and handover ──────────────────────────────────────────────── */

function Handover() {
  const s = usePod();
  const order: Record<Installation["status"], number> = { installed: 0, delivered: 1, ready: 2, blocked: 3, planned: 4, handed_over: 5 };
  const list = [...s.installs].sort((a, b) => order[a.status] - order[b.status] || (a.status === "handed_over" ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date)));
  const [cur, setId] = useFocused(list, list[0]?.id, "handover");
  const [snag, setSnag] = useState("");
  if (!cur) return <Empty title="No installations yet" />;
  const c = sel.customerOf(s, cur.leadId)!;
  const d = sel.latestDrawing(s, cur.leadId);
  const openSnags = cur.snags.filter((x) => !x.done).length;
  const canSign = cur.status === "installed";
  const add = () => { const t = snag.trim(); if (!t) return; act.addSnag(cur.id, t); setSnag(""); };
  return (
    <div className="ops-split">
      <InstallPicker list={list} cur={cur} onPick={setId} />
      <div className="ops-stack">
        <Card>
          <div className="ops-rd-head">
            <Who leadId={cur.leadId} sub={cur.orderId + " · delivery " + fmtDate(cur.date, true)} />
            <Chip tone={STATUS[cur.status][1]}>{STATUS[cur.status][0]}</Chip>
          </div>
          {!["installed", "handed_over", "delivered"].includes(cur.status) && <Note tone="neutral">Handover opens once this home is delivered and installed. Clear site readiness first.</Note>}
        </Card>

        <div className="ui-grid is-2">
          <Card pad={false} title="Snagging list" meta={cur.snags.length ? openSnags + " open of " + cur.snags.length : "No snags logged"}>
            <div className="ops-checks">
              {cur.snags.map((n) => (
                <div key={n.id} className={"ops-check" + (n.done ? " is-done" : "")}>
                  <Check checked={n.done} label={n.text} onChange={() => act.toggleSnag(cur.id, n.id)} />
                  <span className="ops-check-label"><b>{n.text}</b></span>
                  <span className="ops-check-ev">{n.done ? "Closed" : "Open"}</span>
                </div>
              ))}
            </div>
            <form className="ops-add" onSubmit={(e) => { e.preventDefault(); add(); }}>
              <input value={snag} onChange={(e) => setSnag(e.target.value)} placeholder="Add a snag, for example sealant at the patio door" aria-label="New snag" />
              <Btn size="sm" type="submit" disabled={!snag.trim()}>Add</Btn>
            </form>
          </Card>
          <Card title="Installation photographs" meta={cur.photos.length + " on file"}>
            {cur.photos.length ? <div className="ops-photos">{cur.photos.map((p, i) => <Photo key={i} src={p} alt={"Installation photograph " + (i + 1)} />)}</div> : <p className="pod-dim">Photos from the crew's phones land here on delivery day.</p>}
          </Card>
        </div>

        <div className="ui-grid is-2">
          <Card title="Handover signature" meta="Simulated e-signature">
            {cur.handover ? (
              <Note tone="ok">Signed by <b>{cur.handover.signedBy}</b> on {fmtDate(cur.handover.at.slice(0, 10))}.</Note>
            ) : (
              <>
                {canSign && openSnags > 0 && <Note tone="warn">{openSnags} snag{openSnags === 1 ? "" : "s"} still open. The customer can sign with snags listed in the pack.</Note>}
                <SignaturePad key={cur.id} name={c.name} disabled={!canSign} onSign={() => act.signHandover(cur.id)} />
              </>
            )}
          </Card>
          <Card title="Handover pack" meta="Built from the record, nothing typed by hand">
            <ul className="ops-pack">
              <li>Certificates: electrical (RECI), plumbing pressure test, steel frame, airtightness, BER, quality sign-off</li>
              <li>Warranty schedule</li>
              <li>Maintenance guide</li>
              <li>Drawings: {d ? d.title + " rev " + d.rev : "on file"}</li>
              <li>Snag list and signature record</li>
            </ul>
            <Btn variant="primary" onClick={() => { download("Handover pack " + c.name + ".html", handoverPackHtml(s, cur.id)); opsAct.packDownloaded(cur.leadId); }}>Download handover pack</Btn>
            <p className="ops-fine">All figures and certificates are synthetic demonstration data.</p>
          </Card>
        </div>
      </div>
    </div>
  );
}
