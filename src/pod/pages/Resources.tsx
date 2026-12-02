import { useMemo, useState } from "react";
import { Avatar, Btn, Card, Chip, Menu, PageHead, SectionHead, Seg, Stat, type Tone } from "../../components/ui";
import { Note, PdLink, PodPage, Progress, StationTrack } from "../kit";
import { fmtDate, relDay, sel, usePod } from "../store";
import { STATIONS } from "../seed";
import type { PodState, Staff } from "../types";
import { COVER, expiresIn, isBooked, people, teamOf, trainState } from "../people/actions";
import "../people/people.css";

/* People and resources: six office staff, the factory crew, installers and
   subcontractors, kept light. Workload, cover, clock-ins and training. */

const RESP: Record<string, string> = {
  "s-richard": "Runs the business. Approves drawings, releases and anything an agent escalates.",
  "s-laura": "Sales pipeline, quotations from the existing system, showroom visits.",
  "s-sean": "High-intent buyers from the website and estimator, follow-up calls.",
  "s-emma": "Customer conversations, portal updates, delivery day briefings.",
  "s-ciaran": "Site surveys on the tablet, crane positions, services checks.",
  "s-niall": "Drawings in AutoCAD and Revit, revisions to match quotations.",
  "s-grainne": "Deposits, stage payments, supplier invoices.",
};

const AVAIL: Record<Staff["availability"], { label: string; tone: Tone }> = {
  in: { label: "In today", tone: "ok" },
  leave: { label: "On leave", tone: "warn" },
  site: { label: "On site", tone: "info" },
  off: { label: "Off today", tone: "neutral" },
};

const loadTone = (n: number) => (n >= 90 ? "var(--bad)" : n >= 80 ? "var(--warn)" : "var(--ok)");

export default function Resources({ tab }: { tab: string; setTab: (t: string) => void }) {
  const s = usePod();
  const office = teamOf(s, "office");
  const factory = teamOf(s, "factory");
  const install = teamOf(s, "install");
  const subs = teamOf(s, "subcontractor");
  const clocked = s.staff.filter((p) => p.attendance?.clockIn).length;
  return (
    <PodPage>
      <PageHead
        title="People and resources"
        sub={office.length + " in the office, " + factory.length + " in the factory, " + install.length + " installers and " + subs.length + " subcontractors. " + clocked + " clocked in today."}
      />
      {tab === "factory" ? <FactoryTab s={s} /> : tab === "subs" ? <SubsTab s={s} /> : tab === "training" ? <TrainingTab s={s} /> : <TeamTab s={s} />}
    </PodPage>
  );
}

/* ── team ──────────────────────────────────────────────────────────────── */

function TeamTab({ s }: { s: PodState }) {
  const office = teamOf(s, "office");
  const away = office.filter((p) => p.availability === "leave");
  const openTasks = (id: string) => s.tasks.filter((t) => t.owner === id && t.status === "open");
  return (
    <>
      {away.map((p) => {
        const cover = COVER[p.id] ?? "s-richard";
        const leads = s.leads.filter((l) => l.owner === p.id && !["lost", "nurture", "handover", "aftercare"].includes(l.stage));
        const tasks = openTasks(p.id);
        const left = leads.length + tasks.length;
        return (
          <Note key={p.id} tone={left ? "warn" : "ok"}
            action={left ? <Btn size="sm" variant="primary" onClick={() => people.cover(p.id, cover)}>Hand {left} items to {sel.staffName(s, cover).split(" ")[0]}</Btn> : undefined}>
            {left
              ? <><b>{p.name}</b> is on leave this week. {sel.staffName(s, cover)} covers. Still with {p.name.split(" ")[0]}: {leads.length} open records and {tasks.length} tasks.</>
              : <><b>{p.name}</b> is on leave this week. All of {p.name.split(" ")[0]}'s records and tasks are with {sel.staffName(s, cover)}.</>}
          </Note>
        );
      })}
      <SectionHead title="Office" meta={office.filter((p) => p.availability !== "leave").length + " of " + office.length + " working today"} />
      <div className="pp-team">
        {office.map((p, i) => {
          const tasks = openTasks(p.id);
          const leads = s.leads.filter((l) => l.owner === p.id && !["lost", "nurture", "handover", "aftercare"].includes(l.stage)).length;
          const a = AVAIL[p.availability];
          return (
            <Card key={p.id} className="pp-person" style={{ ["--i" as string]: i }}>
              <div className="pp-person-head">
                <Avatar name={p.name} size={40} />
                <div>
                  <b>{p.name}</b>
                  <small>{p.role}</small>
                </div>
                <Chip tone={a.tone}>{a.label}</Chip>
              </div>
              <p className="pp-resp">{RESP[p.id]}</p>
              <div className="pp-load">
                <span>Workload</span>
                <Progress value={p.load} tone={loadTone(p.load)} />
                <em>{p.availability === "leave" ? "Away" : p.load + "%"}</em>
              </div>
              <div className="pp-facts">
                <span><b>{tasks.length}</b> open tasks</span>
                <span><b>{leads}</b> live records</span>
                <span>{p.attendance?.clockIn ? "In at " + p.attendance.clockIn : p.availability === "leave" ? "Back next week" : "No clock-in"}</span>
              </div>
              {p.availability === "leave" && <p className="pp-cover">Covered by {sel.staffName(s, COVER[p.id] ?? "s-richard")}</p>}
              {tasks.length > 0 && (
                <ul className="pp-tasks">
                  {tasks.slice(0, 3).map((t) => (
                    <li key={t.id}>
                      <span>{t.title}</span>
                      <em className={t.due < s.today ? "is-late" : ""}>{relDay(t.due)}</em>
                    </li>
                  ))}
                  {tasks.length > 3 && <li className="pp-more">and {tasks.length - 3} more</li>}
                </ul>
              )}
            </Card>
          );
        })}
      </div>
    </>
  );
}

/* ── factory crew ──────────────────────────────────────────────────────── */

function FactoryTab({ s }: { s: PodState }) {
  const factory = teamOf(s, "factory");
  const install = teamOf(s, "install");
  const paddy = factory.find((p) => p.id === "s-paddy");
  const first = factory.filter((p) => p.attendance?.clockIn).sort((a, b) => ((a.attendance?.clockIn ?? "") < (b.attendance?.clockIn ?? "") ? -1 : 1))[0];
  const crewAt = (id: string) => factory.filter((p) => p.station === id);
  const clocked = factory.filter((p) => p.attendance?.clockIn).length;
  const avg = Math.round(factory.reduce((t, p) => t + p.load, 0) / factory.length);
  return (
    <>
      <Note tone="neutral">Attendance connector: clock-in times only. No face images or biometric data are collected, stored or shown.</Note>
      <div className="pp-stats">
        <Card><Stat label="Clocked in" value={clocked + " of " + factory.length} note={first ? "First in: " + first.name + " at " + first.attendance?.clockIn : undefined} /></Card>
        <Card><Stat label="Off today" value={factory.length - clocked} note="No clock-in recorded" /></Card>
        <Card><Stat label="Average workload" value={avg + "%"} tone={avg >= 85 ? "warn" : undefined} /></Card>
        <Card><Stat label="Modules on the line" value={s.units.filter((u) => u.status !== "dispatched").length} note={s.units.filter((u) => u.status === "blocked" || u.status === "qc_hold").length + " held"} /></Card>
      </div>
      <SectionHead title="By station" meta="Stations are proposed demo stages, not confirmed details of the new Swedish line" />
      <div className="pp-stations">
        {STATIONS.map((st, i) => {
          const crew = crewAt(st.id);
          const here = s.units.filter((u) => u.station === i && u.status !== "dispatched");
          const inNow = crew.filter((p) => p.attendance?.clockIn).length;
          const load = crew.length ? Math.round(crew.reduce((t, p) => t + p.load, 0) / crew.length) : 0;
          const over = here.length > Math.max(1, Math.ceil(inNow / 2));
          return (
            <Card key={st.id} className="pp-station" style={{ ["--i" as string]: i }}>
              <div className="pp-station-head">
                <div>
                  <small>Station {i + 1}</small>
                  <b>{st.name}</b>
                </div>
                <Chip tone={over ? "warn" : "neutral"}>{here.length} module{here.length === 1 ? "" : "s"}</Chip>
              </div>
              <div className="pp-load">
                <span>Crew load</span>
                <Progress value={load} tone={loadTone(load)} />
                <em>{load}%</em>
              </div>
              {here.length > 0 && (
                <div className="pp-units">
                  {here.map((u) => (
                    <span key={u.id} className={u.status === "blocked" || u.status === "qc_hold" ? "is-held" : ""}>
                      <PdLink id={u.leadId}>{u.id}</PdLink>
                      <StationTrack station={u.station} blocked={u.status === "blocked" || u.status === "qc_hold"} />
                    </span>
                  ))}
                </div>
              )}
              <ul className="pp-crew">
                {crew.map((p) => (
                  <li key={p.id} className={p.attendance?.clockIn ? "" : "is-off"}>
                    <Avatar name={p.name} size={24} />
                    <span>
                      <b>{p.name}{p.id === st.lead ? <i> · lead</i> : null}</b>
                      <small>{p.role}</small>
                    </span>
                    <em>{p.attendance?.clockIn ?? "Off"}</em>
                    <Menu label={"Move " + p.name} align="end"
                      trigger={(_o, toggle) => <button type="button" className="pp-move" onClick={toggle} aria-label={"Move " + p.name + " to another station"}>Move</button>}
                      items={STATIONS.filter((x) => x.id !== st.id).map((x) => ({ label: "Move to " + x.name.toLowerCase(), onSelect: () => people.moveStation(p.id, x.id, x.name) }))} />
                  </li>
                ))}
                {crew.length === 0 && <li className="pp-none">Nobody assigned</li>}
              </ul>
            </Card>
          );
        })}
      </div>
      <SectionHead title="Installation crew" meta={install.length + " on the road"} />
      <div className="pp-team is-small">
        {install.concat(paddy ? [paddy] : []).map((p) => (
          <Card key={p.id} className="pp-person">
            <div className="pp-person-head">
              <Avatar name={p.name} size={34} />
              <div><b>{p.name}</b><small>{p.role}</small></div>
              <Chip tone={AVAIL[p.availability].tone}>{AVAIL[p.availability].label}</Chip>
            </div>
            <div className="pp-load"><span>Workload</span><Progress value={p.load} tone={loadTone(p.load)} /><em>{p.load}%</em></div>
            <div className="pp-facts"><span>{p.attendance?.clockIn ? "In at " + p.attendance.clockIn : "No clock-in"}</span><span><b>{s.tasks.filter((t) => t.owner === p.id && t.status === "open").length}</b> open tasks</span></div>
          </Card>
        ))}
      </div>
    </>
  );
}

/* ── subcontractors ────────────────────────────────────────────────────── */

function SubsTab({ s }: { s: PodState }) {
  const subs = teamOf(s, "subcontractor");
  return (
    <>
      <SectionHead title="Subcontractors" meta={subs.length + " on the books · synthetic names for the demo"} />
      <div className="pp-subs">
        {subs.map((p, i) => {
          const jobs = s.installs.filter((ins) => ins.subcontractors.includes(p.name) && ins.status !== "handed_over");
          const docs = p.training;
          return (
            <Card key={p.id} className="pp-sub" style={{ ["--i" as string]: i }}>
              <div className="pp-person-head">
                <Avatar name={p.name} size={40} />
                <div><b>{p.name}</b><small>{p.role}</small></div>
                <Chip tone={jobs.length ? "accent" : "neutral"}>{jobs.length} current job{jobs.length === 1 ? "" : "s"}</Chip>
              </div>
              {docs.map((d) => {
                const st = trainState(d.expires);
                const booked = isBooked(s, p.name, d.name);
                return (
                  <div key={d.name} className={"pp-doc is-" + st}>
                    <span>
                      <b>{d.name}</b>
                      <small>{st === "expired" ? "Expired " + fmtDate(d.expires) : "Expires " + fmtDate(d.expires) + (st === "soon" ? ", in " + expiresIn(d.expires) + " days" : "")}</small>
                    </span>
                    {st !== "ok" && (booked ? <Chip tone="ok">Requested</Chip> : <Btn size="sm" variant={st === "expired" ? "primary" : "secondary"} onClick={() => people.bookRenewal(p.id, d.name)}>Request new copy</Btn>)}
                    {st === "ok" && <Chip tone="ok">Valid</Chip>}
                  </div>
                );
              })}
              {jobs.length > 0 ? (
                <ul className="pp-jobs">
                  {jobs.map((ins) => {
                    const mine = ins.checks.filter((c) => c.owner === p.name);
                    const open = mine.filter((c) => !c.done);
                    return (
                      <li key={ins.id}>
                        <div>
                          <b>{sel.label(s, ins.leadId)}</b>
                          <small><PdLink id={ins.leadId} /> · {fmtDate(ins.date, true)}</small>
                        </div>
                        {mine.length > 0 && (
                          <Chip tone={open.length ? (ins.status === "blocked" ? "bad" : "warn") : "ok"}>
                            {open.length ? open.length + " of " + mine.length + " checks open" : "Checks done"}
                          </Chip>
                        )}
                        {open.map((c) => <p key={c.key}>{c.label}</p>)}
                      </li>
                    );
                  })}
                </ul>
              ) : <p className="pp-none">No live installations booked with {p.name.split(" ")[0]}.</p>}
            </Card>
          );
        })}
      </div>
    </>
  );
}

/* ── training ──────────────────────────────────────────────────────────── */

function TrainingTab({ s }: { s: PodState }) {
  const [view, setView] = useState("attention");
  const all = s.staff.filter((p) => p.training.length);
  const courses = useMemo(() => {
    const m = new Map<string, number>();
    all.forEach((p) => p.training.forEach((t) => m.set(t.name, (m.get(t.name) || 0) + 1)));
    return [...m.entries()].sort((a, b) => b[1] - a[1]).map(([n]) => n);
  }, [all]);
  const records = all.flatMap((p) => p.training.map((t) => ({ p, t, st: trainState(t.expires) })));
  const expired = records.filter((r) => r.st === "expired");
  const soon = records.filter((r) => r.st === "soon");
  const booked = records.filter((r) => r.st !== "ok" && isBooked(s, r.p.name, r.t.name));
  const needs = (p: Staff) => p.training.some((t) => trainState(t.expires) !== "ok");
  const rows = (view === "attention" ? all.filter(needs) : all).slice().sort((a, b) => {
    const w = (p: Staff) => Math.min(...p.training.map((t) => expiresIn(t.expires)));
    return w(a) - w(b);
  });
  const cols = view === "attention" ? courses.filter((c) => rows.some((p) => p.training.some((t) => t.name === c))) : courses;
  return (
    <>
      <div className="pp-stats">
        <Card><Stat label="Expired" value={expired.length} tone={expired.length ? "bad" : "ok"} note={expired.map((r) => r.p.name.split(" ")[0]).join(", ") || "None"} /></Card>
        <Card><Stat label="Expiring in 30 days" value={soon.length} tone={soon.length ? "warn" : undefined} /></Card>
        <Card><Stat label="Renewals booked" value={booked.length} note={"of " + (expired.length + soon.length) + " needed"} /></Card>
        <Card><Stat label="Records tracked" value={records.length} note={all.length + " people, " + courses.length + " courses"} /></Card>
      </div>
      <SectionHead title="Training records" meta="Certificates and insurance included"
        actions={<Seg size="sm" label="Show" value={view} onPick={setView} items={[{ id: "attention", label: "Needs attention", count: all.filter(needs).length }, { id: "all", label: "Everyone", count: all.length }]} />} />
      <Card pad={false} className="pp-matrix-card">
        <div className="pp-matrix" style={{ ["--cols" as string]: cols.length }}>
          <table>
            <thead>
              <tr>
                <th scope="col">Person</th>
                {cols.map((c) => <th key={c} scope="col">{c}</th>)}
              </tr>
            </thead>
            <tbody>
              {rows.map((p) => (
                <tr key={p.id}>
                  <th scope="row">
                    <span className="pp-mx-who"><Avatar name={p.name} size={24} /><span><b>{p.name}</b><small>{p.role}</small></span></span>
                  </th>
                  {cols.map((c) => {
                    const t = p.training.find((x) => x.name === c);
                    if (!t) return <td key={c} className="is-na" aria-label="Not required">·</td>;
                    const st = trainState(t.expires);
                    const b = st !== "ok" && isBooked(s, p.name, c);
                    return (
                      <td key={c} className={"is-" + st}>
                        <span className="pp-cell">
                          <b>{st === "expired" ? "Expired" : fmtDate(t.expires)}</b>
                          <small>{st === "expired" ? fmtDate(t.expires) : st === "soon" ? expiresIn(t.expires) + " days" : "Valid"}</small>
                          {st !== "ok" && (b ? <i>Booked</i> : <button type="button" onClick={() => people.bookRenewal(p.id, c)}>Book renewal</button>)}
                        </span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
          {rows.length === 0 && <p className="pp-none" style={{ padding: 24 }}>Everyone's training is in date.</p>}
        </div>
      </Card>
      <p className="pp-foot">Booking a renewal creates a task for the person who arranges it: Paddy for the factory, Dermot for installs and subcontractors, Gráinne for the office.</p>
    </>
  );
}
