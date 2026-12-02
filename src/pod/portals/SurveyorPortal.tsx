import { useState } from "react";
import { Btn, Chip } from "../../components/ui";
import { PortalBar } from "../PortalSwitch";
import { Photo } from "../kit";
import { act, fmtDate, sel, usePod } from "../store";
import { dayISO } from "../seed";
import { goPage } from "../nav";
import type { Appointment, Id } from "../types";
import SurveyForm from "../survey/SurveyForm";
import { surveyAct } from "../survey/actions";
import { weekDays } from "../survey/CalendarTab";
import "../survey/survey.css";

/* Ciarán's tablet: today's sites first, then the rest of the week. Start a
   survey and it opens full width; drafts save to this tablet as he goes. */

const ME = "s-ciaran";

export default function SurveyorPortal() {
  const s = usePod();
  const [active, setActive] = useState<Id | null>(null);
  const today = dayISO(0);
  const days = weekDays();
  const mine = s.appointments.filter((a) => a.host === ME && a.kind === "survey" && days.includes(a.date));
  const svOf = (a: Appointment) => s.surveys.find((x) => x.appointmentId === a.id);
  const isDone = (a: Appointment) => {
    const sv = svOf(a);
    return a.status === "done" || sv?.status === "submitted" || sv?.status === "reviewed";
  };
  const byTime = (a: Appointment, b: Appointment) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time);
  const todays = mine.filter((a) => a.date === today).sort((a, b) => Number(isDone(a)) - Number(isDone(b)) || byTime(a, b));
  const later = mine.filter((a) => a.date > today).sort(byTime);
  const earlier = mine.filter((a) => a.date < today).sort(byTime);
  const next = todays.find((a) => !isDone(a));
  const drafts = s.surveys.filter((x) => x.surveyor === ME && x.status === "draft").length;
  const start = (a: Appointment) => { setActive(surveyAct.ensureSurvey(a.id)); window.scrollTo?.(0, 0); };
  const toOffice = () => { act.setPortal("management"); goPage("Surveys", "followups"); };
  const now = new Date();

  return (
    <>
      <PortalBar title="Surveyor · Ciarán Moran" />
      <main className="sp">
        {active ? (
          <>
            <Btn className="sp-back" onClick={() => setActive(null)}>Back to my day</Btn>
            <SurveyForm key={active} id={active} onDone={() => setActive(null)} onOffice={toOffice} />
          </>
        ) : (
          <>
            <div className="sp-hello">
              <div>
                <h1>Morning, Ciarán</h1>
                <p>{now.toLocaleDateString("en-IE", { weekday: "long", day: "numeric", month: "long" })} · {todays.length} site{todays.length === 1 ? "" : "s"} today, {later.length} more this week</p>
              </div>
              <span className="sp-offline"><i />Offline drafts saved on this tablet{drafts ? " · " + drafts + " in progress" : ""}</span>
            </div>

            {next && <NextUp a={next} onStart={() => start(next)} />}

            <h2 className="sp-h2">Today</h2>
            <div className="sp-list">
              {todays.length === 0 && <p className="pod-dim">No surveys today.</p>}
              {todays.filter((a) => a !== next).map((a) => <Row key={a.id} a={a} done={isDone(a)} onStart={() => start(a)} />)}
              {next && todays.length === 1 && <p className="pod-dim">Nothing else booked today.</p>}
            </div>

            <h2 className="sp-h2">Rest of the week</h2>
            <div className="sp-list">
              {later.length === 0 && <p className="pod-dim">Nothing else booked this week.</p>}
              {later.map((a) => <Row key={a.id} a={a} done={isDone(a)} onStart={() => start(a)} showDay />)}
            </div>

            {earlier.length > 0 && (
              <>
                <h2 className="sp-h2">Earlier this week</h2>
                <div className="sp-list">{earlier.map((a) => <Row key={a.id} a={a} done={isDone(a)} onStart={() => start(a)} showDay />)}</div>
              </>
            )}
          </>
        )}
      </main>
    </>
  );
}

function NextUp({ a, onStart }: { a: Appointment; onStart: () => void }) {
  const s = usePod();
  const l = sel.lead(s, a.leadId);
  const c = sel.customerOf(s, a.leadId);
  const sv = s.surveys.find((x) => x.appointmentId === a.id);
  const reqs = sv?.data.requirements || l?.notes[0];
  return (
    <section className="sp-next">
      <Photo src={c?.photo} alt={l?.model ?? "Site"} />
      <div className="sp-next-body">
        <div className="sp-time"><b>{a.time}</b><Chip tone="accent">Next up</Chip>{sv?.status === "draft" && <Chip tone="info">Draft saved</Chip>}</div>
        <h2>{c?.name}</h2>
        <span className="sp-addr">{c?.town}, Co. {c?.county} · {c?.eircode} · {c?.phone}</span>
        <span className="sp-addr">{a.leadId} · {l?.model}</span>
        {reqs && <div className="sp-req"><small>Customer requirements</small>{reqs}</div>}
        <ul className="sp-notes">
          {a.prep.map((p) => <li key={p.label}>{p.label}{p.done ? "" : " (not yet)"}</li>)}
          {l?.signals.slice(0, 2).map((g) => <li key={g.label}>{g.label}</li>)}
        </ul>
        <Btn variant="primary" className="svf-big" onClick={onStart}>{sv?.status === "draft" ? "Continue survey" : "Start survey"}</Btn>
      </div>
    </section>
  );
}

function Row({ a, done, onStart, showDay }: { a: Appointment; done: boolean; onStart: () => void; showDay?: boolean }) {
  const s = usePod();
  const l = sel.lead(s, a.leadId);
  const c = sel.customerOf(s, a.leadId);
  const sv = s.surveys.find((x) => x.appointmentId === a.id);
  const reqs = sv?.data.requirements || l?.notes[0];
  return (
    <div className={"sp-row" + (done ? " is-done" : "")}>
      <div className="sp-row-time"><b>{a.time}</b><small>{showDay ? fmtDate(a.date, true).split(" ")[0] + " " + fmtDate(a.date) : "Today"}</small></div>
      <div className="sp-row-main">
        <b>{c?.name}</b>
        <span>{c?.town}, Co. {c?.county} · {c?.eircode} · {l?.model}</span>
        {reqs && <span>{reqs}</span>}
      </div>
      {done
        ? <Chip tone="ok">Submitted</Chip>
        : <Btn variant={sv?.status === "draft" ? "primary" : "secondary"} onClick={onStart}>{sv?.status === "draft" ? "Continue survey" : "Start survey"}</Btn>}
    </div>
  );
}
