import { useState } from "react";
import { Btn, Card, Chip, Drawer, Empty, Seg, type Tone } from "../../components/ui";
import { Kv, Note, Photo, Who } from "../kit";
import { act, fmtDate, sel, usePod } from "../store";
import { dayISO } from "../seed";
import type { Id, Survey } from "../types";
import { downloadSurveyReport, printSurveyReport } from "./report";

export const SURVEY_STATUS: Record<Survey["status"], { label: string; tone: Tone }> = {
  scheduled: { label: "Scheduled", tone: "neutral" },
  draft: { label: "Draft", tone: "info" },
  submitted: { label: "Submitted", tone: "warn" },
  reviewed: { label: "Reviewed", tone: "ok" },
};
const ORDER: Survey["status"][] = ["submitted", "draft", "scheduled", "reviewed"];

export default function SurveysTab({ openSurvey }: { openSurvey: (id: Id) => void }) {
  const s = usePod();
  const [f, setF] = useState<"all" | Survey["status"]>("all");
  const count = (st: Survey["status"]) => s.surveys.filter((x) => x.status === st).length;
  const list = s.surveys
    .filter((x) => f === "all" || x.status === f)
    .slice()
    .sort((a, b) => ORDER.indexOf(a.status) - ORDER.indexOf(b.status) || dateOf(s, b).localeCompare(dateOf(s, a)));
  return (
    <div className="sv-stack">
      <div className="sv-scroll">
        <Seg label="Filter surveys by status" value={f} onPick={(v) => setF(v as typeof f)} size="sm" items={[
          { id: "all", label: "All", count: s.surveys.length },
          ...ORDER.map((st) => ({ id: st, label: SURVEY_STATUS[st].label, count: count(st) })),
        ]} />
      </div>
      <Card pad={false}>
        {list.length === 0 ? <Empty title="No surveys here" sub="Pick another status, or book a survey from the calendar." /> : (
          <div className="sv-scroll">
            <div className="ui-table sv-table">
              <div className="ui-tr is-head"><span>Customer</span><span>Status</span><span>Surveyor</span><span>Date</span><span>Missing information</span><span /></div>
              {list.map((sv, i) => {
                const st = SURVEY_STATUS[sv.status];
                return (
                  <div key={sv.id} className="ui-tr is-click" style={{ ["--i" as string]: i }} onClick={() => openSurvey(sv.id)}>
                    <span className="ui-td"><Who leadId={sv.leadId} /></span>
                    <span className="ui-td"><Chip tone={st.tone}>{st.label}</Chip></span>
                    <span className="ui-td">{sel.staffName(s, sv.surveyor)}</span>
                    <span className="ui-td">{dayLabel(dateOf(s, sv))}</span>
                    <span className="ui-td">{sv.data.missing.length ? <Chip tone="warn">{sv.data.missing.join(", ")}</Chip> : sv.status === "submitted" || sv.status === "reviewed" ? <span className="pod-dim">Complete</span> : <span className="pod-dim">Not submitted yet</span>}</span>
                    <span className="ui-td is-end">
                      {sv.status === "submitted"
                        ? <Btn size="sm" variant="primary" onClick={(e) => { e.stopPropagation(); act.reviewSurvey(sv.id); }}>Import</Btn>
                        : <Btn size="sm" variant="ghost" onClick={(e) => { e.stopPropagation(); openSurvey(sv.id); }}>Open</Btn>}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}

/** Calendar-day label: compares dates, not hours, so this morning never reads as tomorrow. */
function dayLabel(iso: string) {
  const n = Math.round((new Date(iso + "T12:00:00").getTime() - new Date(dayISO(0) + "T12:00:00").getTime()) / 86400000);
  return n === 0 ? "Today" : n === 1 ? "Tomorrow" : n === -1 ? "Yesterday" : n < 0 ? -n + " days ago" : fmtDate(iso, true);
}

function dateOf(s: ReturnType<typeof usePod>, sv: Survey) {
  if (sv.submittedAt) {
    const d = new Date(sv.submittedAt);
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  return s.appointments.find((a) => a.id === sv.appointmentId)?.date ?? s.today;
}

export function SurveyDetail({ id, onClose, onForm }: { id: Id; onClose: () => void; onForm: (id: Id) => void }) {
  const s = usePod();
  const sv = s.surveys.find((x) => x.id === id);
  if (!sv) return null;
  const c = sel.customerOf(s, sv.leadId);
  const l = sel.lead(s, sv.leadId);
  const ap = s.appointments.find((a) => a.id === sv.appointmentId);
  const d = sv.data;
  const st = SURVEY_STATUS[sv.status];
  const mm = (n?: number) => (n || n === 0 ? n + " m" : "Not recorded");
  const t = (v?: string) => v || "Not recorded";
  return (
    <Drawer open onClose={onClose} width={640} title={"Survey, " + (c?.name ?? sv.leadId)}
      sub={sv.leadId + " · " + (l?.model ?? "") + " · " + (ap ? fmtDate(ap.date, true) + " " + ap.time : "") + " · " + sel.staffName(s, sv.surveyor)}
      actions={<Btn size="sm" onClick={() => printSurveyReport(s, sv)}>Open printable</Btn>}>
      <div className="sv-actions">
        <Chip tone={st.tone}>{st.label}</Chip>
        {sv.submittedAt && <Chip>Submitted {fmtDate(sv.submittedAt, true)}</Chip>}
      </div>
      {sv.status === "submitted" && (
        <Note tone="warn" action={<Btn size="sm" variant="primary" onClick={() => act.reviewSurvey(sv.id)}>Import completed survey</Btn>}>
          Ciarán submitted this from the tablet. Import it to file it against <b>{sv.leadId}</b> and mark it reviewed.
        </Note>
      )}
      {(sv.status === "scheduled" || sv.status === "draft") && (
        <Note action={<Btn size="sm" variant="primary" onClick={() => onForm(sv.id)}>{sv.status === "draft" ? "Continue survey" : "Open survey form"}</Btn>}>
          {sv.status === "draft" ? "A draft is saved on Ciarán's tablet. You can finish it here." : "Not started. Ciarán fills this in on site."}
        </Note>
      )}
      {sv.status === "reviewed" && <Note tone="ok">Imported and reviewed. The findings are on {sv.leadId}.</Note>}
      <div className="sv-actions">
        <Btn size="sm" onClick={() => downloadSurveyReport(s, sv)}>Download sample survey report</Btn>
        <Btn size="sm" variant="ghost" onClick={() => { onClose(); act.openRecord(sv.leadId); }}>Open PD record</Btn>
      </div>

      <div className="sv-detail-grid">
        <section>
          <h4>Measurements</h4>
          <Kv k="Plot" v={d.plotLength && d.plotWidth ? d.plotLength + " m by " + d.plotWidth + " m" : "Not recorded"} />
          <Kv k="Footprint" v={d.footprintL && d.footprintW ? d.footprintL + " m by " + d.footprintW + " m" : "Not recorded"} />
          <Kv k="Slope" v={t(d.slope)} />
        </section>
        <section>
          <h4>Access</h4>
          <Kv k="Route" v={t(d.access)} />
          <Kv k="Road width" v={mm(d.roadWidth)} />
        </section>
        <section>
          <h4>Crane</h4>
          <Kv k="Position" v={t(d.crane)} />
          <Kv k="Distance" v={mm(d.craneDistance)} />
          <Kv k="Overhead" v={t(d.overhead)} />
        </section>
        <section>
          <h4>Services</h4>
          <Kv k="Water" v={t(d.water)} />
          <Kv k="Sewer" v={t(d.sewer)} />
          <Kv k="Electricity" v={t(d.electric)} />
        </section>
      </div>
      <div className="sv-block">
        <h4>Groundworks</h4>
        <p className="sv-quote">{t(d.groundworks)}</p>
      </div>
      <div className="sv-block">
        <h4>Customer requirements</h4>
        <p className="sv-quote">{t(d.requirements)}</p>
      </div>
      {d.missing.length > 0 && <Note tone="warn">Missing: <b>{d.missing.join(", ")}</b>. The Survey Coordinator will chase it.</Note>}
      <div className="sv-block">
        <h4>Site photographs · {d.photos.length}</h4>
        {d.photos.length ? (
          <div className="sv-photos">
            {d.photos.map((p) => <figure key={p.id}><Photo src={p.src} alt={p.label} /><figcaption>{p.label}</figcaption></figure>)}
          </div>
        ) : <p className="pod-dim">No photographs yet.</p>}
      </div>
    </Drawer>
  );
}
