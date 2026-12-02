import { useState } from "react";
import { Avatar, Btn, Check, Chip, Drawer } from "../../components/ui";
import { act, ago, fmtDate, fmtTime, sel, usePod } from "../store";
import { STATIONS } from "../seed";
import { StationTrack } from "../kit";
import type { Id } from "../types";
import { QrCode } from "./QrCode";
import { DrawingPreview } from "./DrawingPreview";
import {
  STATUS_LABEL, approvedRev, canComplete, downstreamOf, factoryAct, factoryCustomer, floorPeople, isLate, parsePhoto, photoToDataUrl, stationName, statusTone,
} from "./model";
import "./factory.css";

type Result = ReturnType<typeof downstreamOf>;

/** A unit's job card: what the crew at the station needs, and nothing about money.
    Shared by the Manufacturing workspace (desk) and the Factory floor portal (floor). */
export function JobCard({ unitId, layout = "desk", signedIn, onSignedIn }: {
  unitId: Id;
  layout?: "desk" | "floor";
  signedIn: Id;
  onSignedIn?: (id: Id) => void;
}) {
  const s = usePod();
  const u = s.units.find((x) => x.id === unitId);
  const [ticks, setTicks] = useState<Record<string, boolean[]>>({});
  const [showDwg, setShowDwg] = useState(false);
  const [issue, setIssue] = useState("");
  const [issuePhoto, setIssuePhoto] = useState<string | undefined>();
  const [result, setResult] = useState<Result | null>(null);
  const [busy, setBusy] = useState(false);
  if (!u) return <p className="pod-dim">Unit {unitId} is not on record.</p>;

  const lead = sel.lead(s, u.leadId);
  const atLine = u.station < STATIONS.length;
  const st = atLine ? STATIONS[u.station] : undefined;
  const key = u.id + ":" + u.station;
  const tk = ticks[key] ?? (st ? st.checklist.map(() => false) : []);
  const allTicked = tk.length > 0 && tk.every(Boolean);
  const auth = canComplete(s, u, signedIn);
  const okRev = approvedRev(s, u.leadId);
  const revMatches = !!okRev && okRev === u.drawingRev;
  const person = sel.staff(s, signedIn);
  const floor = layout === "floor";

  const tick = (i: number, v: boolean) => setTicks((t) => ({ ...t, [key]: (t[key] ?? tk).map((x, j) => (j === i ? v : x)) }));
  const complete = () => {
    if (!st || !allTicked || !auth.ok) return;
    const from = u.station;
    act.completeStation(u.id, signedIn, "Checklist complete: " + st.checklist.join(", "));
    setResult(downstreamOf(u.id, from));
  };
  const addPhoto = async (file?: File) => {
    if (!file) return;
    setBusy(true);
    const src = await photoToDataUrl(file);
    factoryAct.addPhoto(u.id, src, signedIn, (st?.name ?? "Dispatch") + " photo by " + (person?.name.split(" ")[0] ?? "crew"));
    setBusy(false);
  };
  const report = () => {
    if (!issue.trim()) return;
    act.reportIssue(u.id, issue.trim(), signedIn, issuePhoto);
    setIssue("");
    setIssuePhoto(undefined);
  };

  const history = [...u.history].reverse();
  const openIssues = u.issues.filter((i) => i.open);

  return (
    <div className={"fx-job" + (floor ? " is-floor" : "")}>
      <div className="fx-job-hero">
        <QrCode value={u.id} size={floor ? 132 : 150} />
        <div className="fx-job-id">
          <b className="fx-mono">{u.id}</b>
          <span>{factoryCustomer(s, u.leadId)}</span>
          <span>{u.label} · {lead?.model ?? ""}</span>
          <div className="fx-job-chips">
            <Chip tone={statusTone(u.status)}>{STATUS_LABEL[u.status]}</Chip>
            {isLate(u) && <Chip tone="warn">Late</Chip>}
          </div>
          <StationTrack station={u.station} blocked={u.status === "blocked" || u.status === "qc_hold"} />
          <small>{atLine ? "At " + stationName(u) + ", started " + ago(u.stationStart) : "Left the factory"} · due {fmtDate(u.planDone, true)} {fmtTime(u.planDone)}</small>
        </div>
      </div>

      {u.status === "blocked" && <div className="fx-alert is-bad">Blocked: {u.blocked ?? "waiting on the production manager"}</div>}
      {u.status === "qc_hold" && <div className="fx-alert is-warn">QC hold: {openIssues.length} open issue{openIssues.length === 1 ? "" : "s"} to close before this unit moves on.</div>}

      <section className="fx-sec">
        <div className="fx-sec-head">
          <h4>Approved drawing</h4>
          <Chip tone={revMatches ? "ok" : "bad"}>{revMatches ? "Rev " + u.drawingRev + " matches approved" : "Rev " + u.drawingRev + " is not the approved rev" + (okRev ? " (" + okRev + ")" : "")}</Chip>
        </div>
        <Btn className={floor ? "fx-big" : ""} onClick={() => setShowDwg((v) => !v)} aria-expanded={showDwg}>{showDwg ? "Hide drawing" : "View approved drawing"}</Btn>
        {showDwg && <DrawingPreview unitId={u.id} label={u.label} model={lead?.model ?? ""} rev={okRev ?? u.drawingRev} approved={!!okRev} />}
      </section>

      {result && (
        <section className="fx-sec fx-result" aria-live="polite">
          <h4>{result.from.name} complete</h4>
          <ul>
            <li><b>{u.id}</b> moved to {result.next ? result.next.name.toLowerCase() : "the yard, dispatched"}.</li>
            {result.task && <li>Handover task for {sel.staffName(s, result.task.owner)}: {result.task.title.replace("Handover: ", "")}.</li>}
            {result.update && <li>Customer update queued for approval: "{result.update.title}". The office approves it before {sel.customerOf(s, u.leadId)?.first ?? "the customer"} sees it.</li>}
            {result.activity && <li>Logged: {result.activity.text}.</li>}
          </ul>
          <Btn size="sm" variant="ghost" onClick={() => setResult(null)}>Dismiss</Btn>
        </section>
      )}

      {st && (
        <section className="fx-sec">
          <div className="fx-sec-head">
            <h4>{st.name} checklist</h4>
            <span className="fx-meta">{tk.filter(Boolean).length} of {tk.length}</span>
          </div>
          <div className="fx-checklist">
            {st.checklist.map((c, i) => (
              <div key={c} className={"fx-check-row" + (tk[i] ? " is-on" : "")} onClick={() => tick(i, !tk[i])} role="presentation">
                <Check checked={!!tk[i]} onChange={(v) => tick(i, v)} label={c} />
                <span>{c}</span>
              </div>
            ))}
          </div>
          <div className="fx-signin">
            <label htmlFor={"fx-who-" + u.id}>Signed in as</label>
            {onSignedIn ? (
              <select id={"fx-who-" + u.id} className="fx-input" value={signedIn} onChange={(e) => onSignedIn(e.target.value)}>
                {floorPeople(s).map((p) => <option key={p.id} value={p.id}>{p.name} · {p.role}</option>)}
              </select>
            ) : (
              <span className="fx-who"><Avatar name={person?.name ?? "?"} size={26} />{person?.name} · {person?.role}</span>
            )}
          </div>
          <Btn variant="primary" className="fx-complete" disabled={!allTicked || !auth.ok} onClick={complete}>Complete {st.name.toLowerCase()}</Btn>
          {!auth.ok ? <p className="fx-err">{auth.why}</p> : !allTicked ? <p className="fx-hint">Tick every check to complete the station.</p> : null}
        </section>
      )}

      <section className="fx-sec">
        <div className="fx-sec-head"><h4>Photos and issues</h4></div>
        <div className="fx-photo-row">
          <label className={"ui-btn is-secondary fx-file" + (floor ? " fx-big" : "")}>
            <input type="file" accept="image/*" capture="environment" onChange={(e) => { addPhoto(e.target.files?.[0]); e.currentTarget.value = ""; }} />
            {busy ? "Saving photo" : "Add station photo"}
          </label>
        </div>
        <div className="fx-issue-form">
          <label htmlFor={"fx-issue-" + u.id}>Report an issue</label>
          <textarea id={"fx-issue-" + u.id} className="fx-input" rows={floor ? 3 : 2} value={issue} placeholder="What's wrong, and where on the unit" onChange={(e) => setIssue(e.target.value)} />
          <div className="fx-issue-actions">
            <label className="ui-btn is-ghost fx-file">
              <input type="file" accept="image/*" capture="environment" onChange={async (e) => { const f = e.target.files?.[0]; e.currentTarget.value = ""; if (f) setIssuePhoto(await photoToDataUrl(f)); }} />
              {issuePhoto ? "Photo attached" : "Attach photo"}
            </label>
            <Btn variant="danger" className={floor ? "fx-big" : ""} disabled={!issue.trim()} onClick={report}>Report issue</Btn>
          </div>
          <p className="fx-hint">Reporting puts the unit on QC hold and sends it to Darius.</p>
        </div>
        {u.issues.length > 0 && (
          <div className="fx-issues">
            {u.issues.map((i) => (
              <div key={i.id} className={"fx-issue" + (i.open ? "" : " is-closed")}>
                {i.photo && <img src={i.photo} alt="Issue photo" />}
                <div>
                  <b>{i.text}</b>
                  <small>{sel.staffName(s, i.by)} · {ago(i.at)}</small>
                </div>
                {i.open ? (!floor ? <Btn size="sm" onClick={() => act.resolveIssue(u.id, i.id)}>Resolve</Btn> : <Chip tone="warn">Open</Chip>) : <Chip tone="ok">Closed</Chip>}
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="fx-sec">
        <div className="fx-sec-head"><h4>Materials</h4><span className="fx-meta">{u.materials.filter((m) => m.ok).length} of {u.materials.length} ready</span></div>
        <div className="fx-mats">
          {u.materials.map((m, i) => (
            <div key={m.item} className="fx-mat">
              {floor ? <Chip tone={m.ok ? "ok" : "bad"}>{m.ok ? "Ready" : "Short"}</Chip> : <Check checked={m.ok} onChange={() => act.toggleMaterial(u.id, i)} label={m.item + " ready"} />}
              <span>{m.item}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="fx-sec">
        <div className="fx-sec-head"><h4>History</h4></div>
        {history.length ? (
          <ol className="fx-timeline">
            {history.map((h, i) => {
              const ph = parsePhoto(h.note);
              return (
                <li key={h.at + i}>
                  <b>{ph ? "Photo at " + h.station.toLowerCase() : h.station + " complete"}</b>
                  <small>{sel.staffName(s, h.by)} · {fmtDate(h.at, true)} {fmtTime(h.at)}</small>
                  {ph && <img src={ph.src} alt={ph.caption} />}
                </li>
              );
            })}
          </ol>
        ) : <p className="pod-dim">Nothing completed yet. The first scan starts the record.</p>}
      </section>
    </div>
  );
}

/** The job card in a side drawer, for the Manufacturing workspace. */
export function JobCardDrawer({ unitId, onClose }: { unitId: Id | null; onClose: () => void }) {
  const s = usePod();
  const u = unitId ? s.units.find((x) => x.id === unitId) : undefined;
  const [who, setWho] = useState<Id | null>(null);
  if (!u) return null;
  const signedIn = who ?? (u.station < STATIONS.length ? STATIONS[u.station].lead : "s-paddy");
  return (
    <Drawer open onClose={() => { setWho(null); onClose(); }} width={600} title={"Job card " + u.id} sub={factoryCustomer(s, u.leadId) + " · " + u.label}
      actions={<Btn size="sm" onClick={() => act.openRecord(u.leadId)}>PD record</Btn>}>
      <JobCard key={u.id} unitId={u.id} signedIn={signedIn} onSignedIn={setWho} />
    </Drawer>
  );
}
