import { useState } from "react";
import { Btn, Card, Chip, Drawer, Empty, Stat } from "../../components/ui";
import { RecCard, Who } from "../kit";
import { act, sel, usePod } from "../store";
import type { Id } from "../types";
import { daysWaiting, latestSurvey, surveyAct } from "./actions";

const TARGET = 2;

export default function FollowupsTab({ openSurvey }: { openSurvey: (id: Id) => void }) {
  const s = usePod();
  const [edit, setEdit] = useState<Id | null>(null);
  const rows = sel.awaitingSurveyResponse(s)
    .map((l) => ({ l, days: daysWaiting(s, l.id), thread: s.threads.find((t) => t.leadId === l.id && t.draft) }))
    .sort((a, b) => b.days - a.days);
  const drafted = rows.filter((r) => r.thread).length;
  const avg = rows.length ? rows.reduce((t, r) => t + r.days, 0) / rows.length : 0;
  const oldest = rows[0]?.days ?? 0;
  const recs = s.recs.filter((r) => r.agent === "survey").sort((a, b) => (a.status === "pending" ? 0 : 1) - (b.status === "pending" ? 0 : 1) || b.at.localeCompare(a.at)).slice(0, 4);
  const t = edit ? s.threads.find((x) => x.id === edit) : undefined;

  return (
    <div className="sv-stack">
      <div className="sv-stats">
        <Card><Stat label="Waiting on a response" value={rows.length} note="Completed surveys, customer not told yet" tone={rows.length ? "warn" : "ok"} /></Card>
        <Card><Stat label="Oldest" value={oldest + " days"} note={rows[0] ? sel.label(s, rows[0].l.id) : "None"} /></Card>
        <Card><Stat label="Average wait" value={avg.toFixed(1) + " days"} note={"Target is " + TARGET + " days"} /></Card>
        <Card><Stat label="Replies drafted" value={drafted + " of " + rows.length} note="Ready for a person to send" tone={drafted ? "ok" : undefined} /></Card>
      </div>

      <div className="sv-fu">
        <Card pad={false} title="Surveys waiting on a customer response" meta="Oldest first. Every reply is drafted from the survey and needs a person to send it.">
          {rows.length === 0 ? <Empty title="Every customer has their survey findings" sub="New surveys land here when Ciarán submits them from the tablet." /> : rows.map(({ l, days, thread }) => {
            const owner = sel.staff(s, l.owner);
            const sv = latestSurvey(s, l.id);
            return (
              <div key={l.id} className="sv-fu-row">
                <div className="sv-fu-head">
                  <Who leadId={l.id} sub={<>{l.id} · {l.model} · {owner ? owner.name : "Unassigned"}</>} />
                  {owner?.availability === "leave" && (
                    <>
                      <Chip tone="warn">{owner.name.split(" ")[0]} on leave</Chip>
                      <Btn size="sm" variant="ghost" onClick={() => act.assign(l.id, "s-laura")}>Give to Laura</Btn>
                    </>
                  )}
                  <div className="sv-days"><b className={days > TARGET ? "is-late" : ""}>{days === 0 ? "Today" : days}</b><small>{days === 0 ? "submitted" : "days waiting"}</small></div>
                </div>
                {thread?.draft ? (
                  <>
                    <div className="sv-draft"><small>Drafted by {thread.draft.by} · {thread.channel === "whatsapp" ? "WhatsApp" : "Email"}: {thread.subject}</small><p>{thread.draft.text}</p></div>
                    <div className="sv-actions">
                      <Btn size="sm" variant="primary" onClick={() => act.sendDraft(thread.id, undefined, owner && owner.availability !== "leave" ? owner.name : "Laura Keane")}>Send</Btn>
                      <Btn size="sm" onClick={() => setEdit(thread.id)}>Edit</Btn>
                      {sv && <Btn size="sm" variant="ghost" onClick={() => openSurvey(sv.id)}>View survey</Btn>}
                    </div>
                  </>
                ) : (
                  <div className="sv-actions">
                    <span className="pod-dim">No reply drafted yet.</span>
                    <Btn size="sm" onClick={() => surveyAct.draftReply(l.id)}>Draft reply from survey</Btn>
                    {sv && <Btn size="sm" variant="ghost" onClick={() => openSurvey(sv.id)}>View survey</Btn>}
                  </div>
                )}
              </div>
            );
          })}
        </Card>

        <div className="sv-stack">
          <Card title="Time from survey to customer response" meta="Customers hear back far later than they should.">
            <div className="sv-gap-bar">
              <div className="sv-gap-line"><span>Today</span><i><b style={{ width: "100%", background: "var(--bad)" }} /></i><em>7 to 10 d</em></div>
              <div className="sv-gap-line"><span>Waiting now</span><i><b style={{ width: Math.min(100, (avg / 10) * 100) + "%", background: "var(--warn)" }} /></i><em>{avg.toFixed(1)} d</em></div>
              <div className="sv-gap-line"><span>Target</span><i><b style={{ width: (TARGET / 10) * 100 + "%", background: "var(--ok)" }} /></i><em>{TARGET} d</em></div>
            </div>
            <p className="pod-dim" style={{ marginTop: 12 }}>Responses take 7 to 10 days today against a target of {TARGET}. With the reply drafted the moment Ciarán submits, the office only has to read and send.</p>
          </Card>
          {recs.map((r) => <RecCard key={r.id} id={r.id} />)}
        </div>
      </div>

      {t && <EditDraft threadId={t.id} onClose={() => setEdit(null)} />}
    </div>
  );
}

function EditDraft({ threadId, onClose }: { threadId: Id; onClose: () => void }) {
  const s = usePod();
  const t = s.threads.find((x) => x.id === threadId)!;
  const [text, setText] = useState(t.draft?.text ?? "");
  const c = sel.customerOf(s, t.leadId);
  return (
    <Drawer open onClose={onClose} width={560} title={"Reply to " + (c?.name ?? "")} sub={(t.channel === "whatsapp" ? "WhatsApp" : "Email") + " · " + t.subject}>
      <div className="sv-form">
        <label>Message<textarea value={text} onChange={(e) => setText(e.target.value)} /></label>
        {t.draft && t.draft.guard.length > 0 && (
          <div className="sv-list">{t.draft.guard.map((g) => <span key={g} className="pod-dim">{g}</span>)}</div>
        )}
        {t.draft && t.draft.sources.length > 0 && <span className="pod-dim">Drawn from: {t.draft.sources.join(", ")}</span>}
        <div className="sv-actions">
          <Btn variant="primary" onClick={() => { act.editDraft(t.id, text); act.sendDraft(t.id, text, "Laura Keane"); onClose(); }}>Save and send</Btn>
          <Btn onClick={() => { act.editDraft(t.id, text); onClose(); }}>Save draft</Btn>
        </div>
        <span className="pod-dim">Sending is simulated in this demo. Nothing leaves Pulse.</span>
      </div>
    </Drawer>
  );
}
