import { useState } from "react";
import { Avatar, Btn, Card, Check, Chip, Drawer } from "../../components/ui";
import { Kv, Note, PdLink, Progress, Who } from "../kit";
import { act, fmtDate, sel, usePod, STAGE_LABEL } from "../store";
import { dayISO } from "../seed";
import type { Appointment, Id, PodState } from "../types";
import { SURVEY_CAPACITY, surveyAct, weekStartOffset } from "./actions";

const AVAIL: Record<string, string> = { in: "In the office", site: "On site", leave: "On leave this week", off: "Off today" };

export function weekDays() {
  const start = weekStartOffset();
  return Array.from({ length: 6 }, (_, i) => dayISO(start + i));
}

export function weekAppointments(s: PodState) {
  const days = weekDays();
  return s.appointments.filter((a) => days.includes(a.date));
}

export function surveySlotsUsed(s: PodState) {
  return weekAppointments(s).filter((a) => a.kind === "survey" && a.status !== "no_show").length;
}

export default function CalendarTab({ openSurvey }: { openSurvey: (id: Id) => void }) {
  const s = usePod();
  const [open, setOpen] = useState<Id | null>(null);
  const days = weekDays();
  const today = dayISO(0);
  const appts = weekAppointments(s);
  const used = surveySlotsUsed(s);
  const hosts = ["s-laura", "s-sean", "s-richard", "s-ciaran"].map((id) => sel.staff(s, id)).filter((x) => !!x);
  const ap = open ? s.appointments.find((a) => a.id === open) : undefined;

  return (
    <div className="sv-stack">
      <Card title="Who is hosting this week" meta="Showroom visits run from Dunshaughlin. Site surveys are Ciarán's." actions={
        <div className="sv-cap">
          <span><b>{used} of {SURVEY_CAPACITY}</b> survey slots used this week</span>
          <Progress value={(used / SURVEY_CAPACITY) * 100} tone={used >= SURVEY_CAPACITY ? "var(--bad)" : used >= SURVEY_CAPACITY - 2 ? "var(--warn)" : undefined} />
        </div>
      }>
        <div className="sv-people">
          {hosts.map((p) => {
            const n = appts.filter((a) => a.host === p!.id && a.date >= today).length;
            return (
              <div key={p!.id} className={"sv-person" + (p!.availability === "leave" ? " is-away" : "")}>
                <Avatar name={p!.name} size={30} />
                <div>
                  <b>{p!.name}</b>
                  <small>{AVAIL[p!.availability]}{p!.availability === "leave" ? ", visits moved to Laura" : " · " + n + " still to come"}</small>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      <Card pad={false} title={"Week of " + fmtDate(days[0])} meta={appts.filter((a) => a.kind === "showroom").length + " showroom visits, " + appts.filter((a) => a.kind === "survey").length + " site surveys"} actions={
        <span className="sv-legend"><span><i className="sv-k-showroom" />Showroom</span><span><i className="sv-k-survey" />Site survey</span></span>
      }>
        <div className="sv-scroll">
          <div className="sv-week">
            {days.map((d) => {
              const list = appts.filter((a) => a.date === d).sort((a, b) => a.time.localeCompare(b.time));
              return (
                <div key={d} className={"sv-day" + (d === today ? " is-today" : d < today ? " is-past" : "")}>
                  <div className="sv-day-head"><b>{d === today ? "Today" : fmtDate(d, true).split(" ")[0]}</b><span>{fmtDate(d)}</span></div>
                  {list.length === 0 && <div className="sv-day-empty">Nothing booked</div>}
                  {list.map((a) => <ApptCard key={a.id} a={a} onOpen={() => setOpen(a.id)} />)}
                </div>
              );
            })}
          </div>
        </div>
      </Card>

      {ap && <ApptDrawer a={ap} onClose={() => setOpen(null)} openSurvey={(id) => { setOpen(null); openSurvey(id); }} />}
    </div>
  );
}

function ApptCard({ a, onOpen }: { a: Appointment; onOpen: () => void }) {
  const s = usePod();
  const c = sel.customerOf(s, a.leadId);
  const l = sel.lead(s, a.leadId);
  const done = a.status === "done" || a.status === "no_show";
  return (
    <button type="button" className={"sv-appt is-" + a.kind + (done ? " is-done" : "")} onClick={onOpen}>
      <span className="sv-appt-top"><em>{a.time}</em><span>{a.status === "no_show" ? "No show" : a.status === "done" ? "Done" : a.kind === "survey" ? "Survey" : "Showroom"}</span></span>
      <b>{c?.name ?? a.leadId}</b>
      <small>{a.kind === "survey" ? (c?.town ?? "") + " · " + sel.staffName(s, a.host).split(" ")[0] : (l?.model ?? "") + " · " + sel.staffName(s, a.host).split(" ")[0]}</small>
    </button>
  );
}

function ApptDrawer({ a, onClose, openSurvey }: { a: Appointment; onClose: () => void; openSurvey: (id: Id) => void }) {
  const s = usePod();
  const l = sel.lead(s, a.leadId);
  const c = sel.customerOf(s, a.leadId);
  const sv = s.surveys.find((x) => x.appointmentId === a.id);
  const prepDone = a.prep.filter((p) => p.done).length;
  const reqs = a.kind === "survey" ? sv?.data.requirements || l?.notes[0] : l?.notes[0];
  return (
    <Drawer open onClose={onClose} width={520} title={(a.kind === "survey" ? "Site survey" : "Showroom visit") + ", " + (c?.name ?? "")}
      sub={fmtDate(a.date, true) + " at " + a.time + " · " + sel.staffName(s, a.host)}
      actions={a.kind === "survey"
        ? <Btn size="sm" variant="primary" onClick={() => openSurvey(surveyAct.ensureSurvey(a.id))}>Open survey</Btn>
        : <Btn size="sm" onClick={() => { onClose(); act.openRecord(a.leadId); }}>Open record</Btn>}>
      <Who leadId={a.leadId} />
      <div className="sv-block">
        <Kv k="PD reference" v={<PdLink id={a.leadId} />} />
        <Kv k="Model" v={l?.model ?? ""} />
        <Kv k="Stage" v={l ? STAGE_LABEL[l.stage] : ""} />
        <Kv k={a.kind === "survey" ? "Site" : "Lives in"} v={(c?.town ?? "") + ", Co. " + (c?.county ?? "") + " " + (c?.eircode ?? "")} />
        <Kv k="Phone" v={c?.phone || "Not given"} />
        <Kv k="Budget" v={l?.budget ?? ""} />
        <Kv k="Status" v={<Chip tone={a.status === "confirmed" ? "ok" : a.status === "no_show" ? "bad" : a.status === "done" ? "neutral" : "info"}>{a.status === "no_show" ? "No show" : a.status[0].toUpperCase() + a.status.slice(1)}</Chip>} />
      </div>
      <h4 className="sv-sec-title">Visit preparation · {prepDone} of {a.prep.length}</h4>
      <div className="sv-list">
        {a.prep.map((p, i) => (
          <div key={p.label} className={"sv-prep" + (p.done ? " is-done" : "")}>
            <Check checked={p.done} onChange={() => act.togglePrep(a.id, i)} label={p.label} />
            <span>{p.label}</span>
          </div>
        ))}
      </div>
      <h4 className="sv-sec-title">Customer requirements</h4>
      <p className="sv-quote">{reqs || "Nothing noted yet. Ask on the day and record it."}</p>
      {l && l.signals.length > 0 && (
        <>
          <h4 className="sv-sec-title">Why they are a good prospect</h4>
          <div className="sv-list">{l.signals.map((g) => <Kv key={g.label} k={g.label} v={"+" + g.points} />)}</div>
        </>
      )}
      {a.kind === "survey" && sv && sv.status !== "scheduled" && (
        <Note tone={sv.status === "submitted" ? "warn" : "neutral"}>
          Survey is <b>{sv.status}</b>{sv.data.missing.length ? ", missing " + sv.data.missing.join(", ").toLowerCase() : ""}.
        </Note>
      )}
    </Drawer>
  );
}
