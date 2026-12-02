import { useEffect, useState } from "react";
import { Btn, Drawer, PageHead } from "../../components/ui";
import { Note, PodPage } from "../kit";
import { act, fmtDate, sel, STAGE_LABEL, usePod } from "../store";
import { dayISO } from "../seed";
import type { Id } from "../types";
import CalendarTab, { surveySlotsUsed, weekAppointments } from "../survey/CalendarTab";
import SurveysTab, { SurveyDetail } from "../survey/SurveysTab";
import FollowupsTab from "../survey/FollowupsTab";
import SurveyForm from "../survey/SurveyForm";
import { SURVEY_CAPACITY } from "../survey/actions";
import "../survey/survey.css";

/* Showroom and surveys: the week's visits, every site survey, and the
   surveys still waiting on a customer response. */

export default function Surveys({ tab, setTab }: { tab: string; setTab: (t: string) => void }) {
  const s = usePod();
  const [detail, setDetail] = useState<Id | null>(null);
  const [form, setForm] = useState<Id | null>(null);
  const [book, setBook] = useState<"showroom" | "survey" | null>(null);

  // Deep links from elsewhere: act.focus("Surveys", surveyId)
  useEffect(() => {
    const f = s.focus;
    if (f && f.page === "Surveys" && f.id && s.surveys.some((x) => x.id === f.id)) setDetail(f.id);
  }, [s.focus?.n]); // eslint-disable-line react-hooks/exhaustive-deps

  const appts = weekAppointments(s);
  const awaiting = sel.awaitingSurveyResponse(s).length;
  const submitted = s.surveys.filter((x) => x.status === "submitted").length;
  const t = tab === "surveys" || tab === "followups" ? tab : "calendar";
  const sub =
    t === "calendar" ? appts.filter((a) => a.kind === "showroom").length + " showroom visits and " + appts.filter((a) => a.kind === "survey").length + " site surveys this week, " + surveySlotsUsed(s) + " of " + SURVEY_CAPACITY + " survey slots used"
    : t === "surveys" ? s.surveys.length + " surveys, " + submitted + " submitted and waiting to be imported"
    : awaiting + " completed survey" + (awaiting === 1 ? "" : "s") + " waiting on a customer response";

  return (
    <PodPage>
      <PageHead title="Showroom and surveys" sub={sub} actions={
        <>
          <Btn onClick={() => setBook("showroom")}>Book showroom visit</Btn>
          <Btn variant="primary" onClick={() => setBook("survey")}>Book survey</Btn>
        </>
      } />
      {t === "calendar" && <CalendarTab openSurvey={setDetail} />}
      {t === "surveys" && <SurveysTab openSurvey={setDetail} />}
      {t === "followups" && <FollowupsTab openSurvey={setDetail} />}

      {detail && <SurveyDetail id={detail} onClose={() => setDetail(null)} onForm={(id) => { setDetail(null); setForm(id); }} />}
      {form && (
        <Drawer open onClose={() => setForm(null)} width={920} title="Site survey" sub="The same form Ciarán uses on the tablet">
          <SurveyForm key={form} id={form} onDone={() => setForm(null)} onOffice={() => { setForm(null); setTab("followups"); }} />
        </Drawer>
      )}
      {book && <BookDrawer kind={book} onClose={() => setBook(null)} onBooked={() => { setBook(null); setTab("calendar"); }} />}
    </PodPage>
  );
}

const TIMES = ["08:30", "10:00", "10:30", "11:30", "12:00", "14:00", "14:30", "15:30", "17:30"];

function BookDrawer({ kind, onClose, onBooked }: { kind: "showroom" | "survey"; onClose: () => void; onBooked: () => void }) {
  const s = usePod();
  const open = s.leads
    .filter((l) => (kind === "showroom" ? ["enquiry", "qualified", "showroom", "nurture"] : ["qualified", "showroom", "survey", "quoted"]).includes(l.stage))
    .filter((l) => !s.appointments.some((a) => a.leadId === l.id && a.kind === kind && a.date >= dayISO(0) && a.status !== "no_show"))
    .sort((a, b) => b.intent - a.intent);
  const hosts = s.staff.filter((p) => ["s-laura", "s-sean", "s-richard", "s-emma"].includes(p.id));
  const [lead, setLead] = useState<Id>(open[0]?.id ?? "");
  const [date, setDate] = useState(dayISO(1));
  const [time, setTime] = useState(kind === "survey" ? "10:30" : "11:30");
  const [host, setHost] = useState<Id>("s-laura");
  const hostOk = sel.staff(s, host)?.availability !== "leave";
  const surveysThatDay = s.appointments.filter((a) => a.kind === "survey" && a.date === date).length;
  const l = sel.lead(s, lead);
  const submit = () => {
    if (!lead) return;
    if (kind === "survey") act.bookSurvey(lead, date, time);
    else act.bookShowroom(lead, date, time, host);
    onBooked();
  };
  return (
    <Drawer open onClose={onClose} width={480} title={kind === "survey" ? "Book a site survey" : "Book a showroom visit"}
      sub={kind === "survey" ? "Ciarán Moran surveys every site" : "Unit 1, Ballymurphy, Dunshaughlin"}>
      <div className="sv-form">
        <label>Customer
          <select value={lead} onChange={(e) => setLead(e.target.value)}>
            {open.map((x) => <option key={x.id} value={x.id}>{sel.label(s, x.id)} · {x.id} · {STAGE_LABEL[x.stage]} · intent {x.intent}</option>)}
          </select>
        </label>
        {l && <Note>{l.model} · {l.budget}{l.notes[0] ? ". " + l.notes[0] : ""}</Note>}
        <div className="sv-form-row">
          <label>Date<input type="date" value={date} min={dayISO(0)} onChange={(e) => setDate(e.target.value)} /></label>
          <label>Time
            <select value={time} onChange={(e) => setTime(e.target.value)}>{TIMES.map((x) => <option key={x}>{x}</option>)}</select>
          </label>
        </div>
        {kind === "showroom" ? (
          <label>Host
            <select value={host} onChange={(e) => setHost(e.target.value)}>
              {hosts.map((p) => <option key={p.id} value={p.id}>{p.name}{p.availability === "leave" ? " (on leave)" : ""}</option>)}
            </select>
          </label>
        ) : (
          <Note tone={surveysThatDay >= 3 ? "warn" : "neutral"}>Ciarán has {surveysThatDay} survey{surveysThatDay === 1 ? "" : "s"} on {fmtDate(date, true)}. {surveysThatDay >= 3 ? "That day is full; pick another if you can." : "There is room."}</Note>
        )}
        {kind === "showroom" && !hostOk && <Note tone="warn">{sel.staffName(s, host)} is on leave this week. Pick someone in the office.</Note>}
        <div className="sv-actions">
          <Btn variant="primary" disabled={!lead || (kind === "showroom" && !hostOk)} onClick={submit}>{kind === "survey" ? "Book survey" : "Book visit and send WhatsApp"}</Btn>
          <Btn onClick={onClose}>Cancel</Btn>
        </div>
        {kind === "showroom" && <span className="pod-dim">The customer gets a WhatsApp confirmation (simulated).</span>}
      </div>
    </Drawer>
  );
}
