import { useEffect, useRef, useState, type MutableRefObject, type ReactNode } from "react";
import { Btn, Chip } from "../../components/ui";
import { Photo, AgentBadge } from "../kit";
import { act, fmtDate, sel, usePod } from "../store";
import { IMG } from "../seed";
import type { Id, SurveyData } from "../types";
import "./survey.css";

/* The tablet survey form Ciarán fills in on site. Tablet first: big targets,
   one column of sections, a progress mark per section, and a draft that saves
   itself to this device as he goes. Shared by the surveyor portal and the office. */

type Data = Omit<SurveyData, "missing">;
type SectionId = "photos" | "measure" | "access" | "crane" | "services" | "ground" | "reqs";

const SHOTS = [
  { label: "Site from the road", src: IMG.crane },
  { label: "Proposed footprint", src: IMG.pod52 },
  { label: "Access route and gate", src: IMG.extension },
  { label: "Rear boundary", src: IMG.homes },
  { label: "Existing house and services", src: IMG.pod72b },
  { label: "Crane standing area", src: IMG.frame },
];

const filled = (v: unknown) => (typeof v === "number" ? v > 0 : typeof v === "string" ? v.trim().length > 0 : false);

const SECTIONS: { id: SectionId; label: string; score: (d: Data) => [number, number] }[] = [
  { id: "photos", label: "Site photographs", score: (d) => [Math.min(d.photos.length, 4), 4] },
  { id: "measure", label: "Measurements", score: (d) => [[d.plotLength, d.plotWidth, d.footprintL, d.footprintW, d.slope].filter(filled).length, 5] },
  { id: "access", label: "Access", score: (d) => [[d.access, d.roadWidth].filter(filled).length, 2] },
  { id: "crane", label: "Crane", score: (d) => [[d.crane, d.craneDistance, d.overhead].filter(filled).length, 3] },
  { id: "services", label: "Services", score: (d) => [[d.water, d.sewer, d.electric].filter(filled).length, 3] },
  { id: "ground", label: "Groundworks", score: (d) => [filled(d.groundworks) ? 1 : 0, 1] },
  { id: "reqs", label: "Customer requirements", score: (d) => [filled(d.requirements) ? 1 : 0, 1] },
];

/** The same gaps the office will see when the survey is submitted. */
export function surveyGaps(d: Data) {
  const g: string[] = [];
  if (!d.footprintL || !d.footprintW) g.push("Footprint measurements");
  if (!d.crane) g.push("Crane position");
  if (!d.sewer) g.push("Sewer or septic details");
  if (!d.photos.length) g.push("Site photographs");
  return g;
}

function strip(d: SurveyData): Data {
  const { missing, ...rest } = d;
  void missing;
  return rest;
}

export default function SurveyForm({ id, onDone, onOffice }: { id: Id; onDone?: () => void; onOffice?: () => void }) {
  const s = usePod();
  const sv = s.surveys.find((x) => x.id === id);
  const [data, setData] = useState<Data>(() => (sv ? strip(sv.data) : strip({ photos: [], access: "", crane: "", overhead: "", water: "", sewer: "", electric: "", groundworks: "", requirements: "", missing: [] })));
  const [saved, setSaved] = useState<"idle" | "saving" | "saved">(sv && sv.status === "draft" ? "saved" : "idle");
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  const [tried, setTried] = useState(false);
  const pending = useRef<Data | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const refs = useRef<Partial<Record<SectionId, HTMLElement | null>>>({});
  const fileRef = useRef<HTMLInputElement>(null);

  const flush = () => {
    window.clearTimeout(timer.current);
    if (pending.current) {
      act.saveSurvey(id, pending.current);
      pending.current = null;
      setSaved("saved");
      setSavedAt(new Date());
    }
  };
  useEffect(() => () => flush(), []); // eslint-disable-line react-hooks/exhaustive-deps

  if (!sv) return <p className="pod-dim">That survey is no longer on this tablet.</p>;
  const l = sel.lead(s, sv.leadId);
  const c = sel.customerOf(s, sv.leadId);
  const ap = s.appointments.find((a) => a.id === sv.appointmentId);

  if (sv.status === "submitted" || sv.status === "reviewed") return <Submitted id={id} onDone={onDone} onOffice={onOffice} />;

  const set = <K extends keyof Data>(k: K, v: Data[K]) => {
    setData((prev) => {
      const next = { ...prev, [k]: v };
      pending.current = next;
      return next;
    });
    setSaved("saving");
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(flush, 700);
  };

  const scores = SECTIONS.map((sec) => sec.score(data));
  const done = scores.reduce((t, [a]) => t + a, 0);
  const total = scores.reduce((t, [, b]) => t + b, 0);
  const pct = Math.round((done / total) * 100);
  const gaps = surveyGaps(data);

  const addShot = () => {
    const next = SHOTS.find((x) => !data.photos.some((p) => p.label === x.label)) ?? SHOTS[data.photos.length % SHOTS.length];
    set("photos", data.photos.concat({ id: "ph" + Date.now(), label: next.label, src: next.src }));
  };
  const onFile = (files: FileList | null) => {
    if (!files || !files.length) return;
    const add = Array.from(files).map((f, i) => ({ id: "ph" + Date.now() + i, label: "Camera photo " + (data.photos.length + i + 1), src: URL.createObjectURL(f) }));
    set("photos", data.photos.concat(add));
    if (fileRef.current) fileRef.current.value = "";
  };
  const submit = () => {
    if (gaps.length && !tried) {
      setTried(true);
      refs.current.reqs?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    pending.current = pending.current ?? data;
    flush();
    act.submitSurvey(id);
  };
  const go = (sid: SectionId) => refs.current[sid]?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <div className="svf">
      <div className="svf-top">
        <div className="svf-who">
          <b>{c?.name}</b>
          <span>{sv.leadId} · {l?.model} · {c?.town}, Co. {c?.county} {c?.eircode}</span>
          {ap && <span>{fmtDate(ap.date, true)} at {ap.time} · {sel.staffName(s, sv.surveyor)}</span>}
        </div>
        <div className="svf-save" aria-live="polite">
          <span className={"svf-save-dot is-" + saved} />
          {saved === "saving" ? "Saving draft" : saved === "saved" ? "Draft saved" + (savedAt ? " " + savedAt.toLocaleTimeString("en-IE", { hour: "2-digit", minute: "2-digit" }) : "") : "Not started"}
        </div>
      </div>
      <div className="svf-progress" aria-label={pct + "% complete"}><i style={{ width: pct + "%" }} /><span>{pct}% complete</span></div>

      <nav className="svf-nav" aria-label="Survey sections">
        {SECTIONS.map((sec, i) => {
          const [a, b] = scores[i];
          return (
            <button key={sec.id} type="button" onClick={() => go(sec.id)} className={a >= b ? "is-done" : a > 0 ? "is-part" : ""}>
              <Ring a={a} b={b} />
              <span>{sec.label}</span>
            </button>
          );
        })}
      </nav>

      <Section id="photos" title="Site photographs" score={scores[0]} refs={refs} hint="At least four: road, footprint, access and a boundary.">
        <div className="svf-photos">
          {data.photos.map((p) => (
            <figure key={p.id} className="svf-photo">
              <Photo src={p.src} alt={p.label} className="svf-photo-img" />
              <figcaption>
                <input aria-label="Photo label" value={p.label} onChange={(e) => set("photos", data.photos.map((x) => (x.id === p.id ? { ...x, label: e.target.value } : x)))} />
                <button type="button" aria-label={"Remove " + p.label} onClick={() => set("photos", data.photos.filter((x) => x.id !== p.id))}>Remove</button>
              </figcaption>
            </figure>
          ))}
          <button type="button" className="svf-shot" onClick={addShot}>
            <CamIcon />
            <b>Take photo</b>
            <small>{(SHOTS.find((x) => !data.photos.some((p) => p.label === x.label)) ?? SHOTS[0]).label}</small>
          </button>
          <label className="svf-shot is-file">
            <UploadIcon />
            <b>Use the camera</b>
            <small>Or pick from the gallery</small>
            <input ref={fileRef} type="file" accept="image/*" capture="environment" multiple onChange={(e) => onFile(e.target.files)} />
          </label>
        </div>
      </Section>

      <Section id="measure" title="Measurements" score={scores[1]} refs={refs}>
        <div className="svf-grid">
          <Num label="Plot length" unit="m" value={data.plotLength} onChange={(v) => set("plotLength", v)} />
          <Num label="Plot width" unit="m" value={data.plotWidth} onChange={(v) => set("plotWidth", v)} />
          <Num label="Footprint length" unit="m" value={data.footprintL} onChange={(v) => set("footprintL", v)} missing={tried && !data.footprintL} />
          <Num label="Footprint width" unit="m" value={data.footprintW} onChange={(v) => set("footprintW", v)} missing={tried && !data.footprintW} />
        </div>
        <Pick label="Slope and levels" value={data.slope ?? ""} onChange={(v) => set("slope", v)} options={["Level", "Gentle fall to rear", "Falls to road", "Steep, retaining needed"]} />
      </Section>

      <Section id="access" title="Access" score={scores[2]} refs={refs}>
        <Pick label="Access route" value={data.access} onChange={(v) => set("access", v)} options={["Open frontage", "Gate 3.6 m", "Farm gate, widen to 4 m", "Shared lane"]} />
        <div className="svf-grid"><Num label="Road width at entrance" unit="m" value={data.roadWidth} onChange={(v) => set("roadWidth", v)} /></div>
      </Section>

      <Section id="crane" title="Crane" score={scores[3]} refs={refs}>
        <Pick label="Crane position" value={data.crane} onChange={(v) => set("crane", v)} options={["40 t crane from road", "50 t crane on road", "Crane in field to side", "Mobile crane in yard"]} missing={tried && !data.crane} />
        <div className="svf-grid"><Num label="Distance to footprint" unit="m" value={data.craneDistance} onChange={(v) => set("craneDistance", v)} /></div>
        <Pick label="Overhead lines" value={data.overhead} onChange={(v) => set("overhead", v)} options={["None", "ESB line crosses site", "Telecom line near entrance", "Trees over lift path"]} />
      </Section>

      <Section id="services" title="Services" score={scores[4]} refs={refs}>
        <Pick label="Water" value={data.water} onChange={(v) => set("water", v)} options={["Mains on road", "Extend from house", "Private well"]} />
        <Pick label="Sewer or septic" value={data.sewer} onChange={(v) => set("sewer", v)} options={["Mains sewer", "Connect to existing septic", "Septic tank and percolation area needed", "Treatment plant"]} missing={tried && !data.sewer} />
        <Pick label="Electricity" value={data.electric} onChange={(v) => set("electric", v)} options={["Extend from house", "New ESB connection", "Existing supply on site"]} />
      </Section>

      <Section id="ground" title="Groundworks" score={scores[5]} refs={refs}>
        <Pick label="Foundation approach" value={data.groundworks} onChange={(v) => set("groundworks", v)} options={["Raft slab", "Strip foundations, 300 mm stone", "Pad foundations", "Engineer to advise"]} />
      </Section>

      <Section id="reqs" title="Customer requirements" score={scores[6]} refs={refs}>
        <label className="svf-field">
          <span>What the customer asked for on the day</span>
          <textarea rows={4} value={data.requirements} onChange={(e) => set("requirements", e.target.value)} placeholder="Layout changes, access needs, finishes, timing" />
        </label>
        {gaps.length > 0 && (
          <div className={"svf-gaps" + (tried ? " is-tried" : "")}>
            <b>{tried ? "Still missing. You can submit now and the office will see these gaps." : "Still to capture before you leave site"}</b>
            <ul>{gaps.map((g) => <li key={g}>{g}</li>)}</ul>
          </div>
        )}
      </Section>

      <div className="svf-submit">
        <Btn variant="primary" className="svf-big" onClick={submit}>{gaps.length && tried ? "Submit with " + gaps.length + " gap" + (gaps.length === 1 ? "" : "s") : "Submit survey to the office"}</Btn>
        {onDone && <Btn className="svf-big" onClick={() => { flush(); onDone(); }}>Save and close</Btn>}
      </div>
    </div>
  );
}

function Submitted({ id, onDone, onOffice }: { id: Id; onDone?: () => void; onOffice?: () => void }) {
  const s = usePod();
  const sv = s.surveys.find((x) => x.id === id)!;
  const c = sel.customerOf(s, sv.leadId);
  const tasks = s.tasks.filter((t) => t.leadId === sv.leadId && t.source === "Survey Coordinator");
  const thread = s.threads.find((t) => t.leadId === sv.leadId && t.draft && t.draft.by === "Survey Coordinator");
  const rec = s.recs.find((r) => r.leadId === sv.leadId && r.agent === "survey");
  return (
    <div className="svf svf-done">
      <div className="svf-done-head">
        <AgentBadge agent="survey" size={44} state="complete" />
        <div>
          <b>Survey for {c?.name} is with the office</b>
          <span>Submitted {sv.submittedAt ? new Date(sv.submittedAt).toLocaleTimeString("en-IE", { hour: "2-digit", minute: "2-digit" }) : ""}{sv.data.missing.length ? " with " + sv.data.missing.length + " gap" + (sv.data.missing.length === 1 ? "" : "s") : ", nothing missing"}</span>
        </div>
      </div>
      <ul className="svf-done-list">
        {tasks.map((t) => <li key={t.id}><Chip tone={t.status === "done" ? "ok" : "accent"}>{t.status === "done" ? "Done" : "Task"}</Chip><span>{t.title}</span><em>{sel.staffName(s, t.owner)}</em></li>)}
        <li><Chip tone={thread ? "info" : "ok"}>{thread ? "Reply drafted" : "Reply sent"}</Chip><span>{thread ? "Findings email to " + (c?.first ?? "the customer") + ", waiting for a person to approve" : "The findings went to " + (c?.first ?? "the customer")}</span><em>Survey Coordinator</em></li>
        {rec && <li><Chip tone={rec.status === "pending" ? "warn" : "ok"}>{rec.status === "pending" ? "Coordinator notified" : "Handled"}</Chip><span>{rec.title}</span><em>Follow-ups</em></li>}
        {sv.data.missing.length > 0 && <li><Chip tone="warn">Gaps</Chip><span>{sv.data.missing.join(", ")}</span><em>Office will chase</em></li>}
      </ul>
      {thread?.draft && <blockquote className="svf-draft">{thread.draft.text}</blockquote>}
      <div className="svf-submit">
        {onOffice && <Btn variant="primary" className="svf-big" onClick={onOffice}>See it in office follow-ups</Btn>}
        {onDone && <Btn className="svf-big" onClick={onDone}>Back to my day</Btn>}
      </div>
    </div>
  );
}

function Section({ id, title, score, refs, hint, children }: { id: SectionId; title: string; score: [number, number]; refs: MutableRefObject<Partial<Record<SectionId, HTMLElement | null>>>; hint?: string; children: ReactNode }) {
  const [a, b] = score;
  return (
    <section className="svf-sec" ref={(el) => { refs.current[id] = el; }}>
      <header>
        <Ring a={a} b={b} size={26} />
        <h3>{title}</h3>
        <span>{a >= b ? "Complete" : a + " of " + b}</span>
      </header>
      {hint && <p className="svf-hint">{hint}</p>}
      {children}
    </section>
  );
}

function Ring({ a, b, size = 18 }: { a: number; b: number; size?: number }) {
  const r = size / 2 - 2;
  const C = 2 * Math.PI * r;
  const p = b ? a / b : 0;
  return (
    <svg className={"svf-ring" + (p >= 1 ? " is-done" : "")} width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
      <circle cx={size / 2} cy={size / 2} r={r} className="svf-ring-track" />
      <circle cx={size / 2} cy={size / 2} r={r} className="svf-ring-fill" strokeDasharray={C} strokeDashoffset={C * (1 - p)} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
      {p >= 1 && <path d={`M${size * 0.32} ${size * 0.52}l${size * 0.12} ${size * 0.12} ${size * 0.24}-${size * 0.26}`} className="svf-ring-tick" />}
    </svg>
  );
}

function Num({ label, unit, value, onChange, missing }: { label: string; unit: string; value?: number; onChange: (v: number | undefined) => void; missing?: boolean }) {
  return (
    <label className={"svf-field" + (missing ? " is-missing" : "")}>
      <span>{label}</span>
      <div className="svf-num">
        <input type="number" inputMode="decimal" step="0.1" min="0" value={value ?? ""} onChange={(e) => onChange(e.target.value === "" ? undefined : Number(e.target.value))} />
        <em>{unit}</em>
      </div>
    </label>
  );
}

function Pick({ label, value, onChange, options, missing }: { label: string; value: string; onChange: (v: string) => void; options: string[]; missing?: boolean }) {
  return (
    <div className={"svf-field" + (missing ? " is-missing" : "")}>
      <span>{label}</span>
      <div className="svf-chips" role="group" aria-label={label}>
        {options.map((o) => (
          <button key={o} type="button" aria-pressed={value === o} onClick={() => onChange(value === o ? "" : o)}>{o}</button>
        ))}
      </div>
      <input className="svf-text" value={value} onChange={(e) => onChange(e.target.value)} placeholder="Or type what you found" aria-label={label} />
    </div>
  );
}

const CamIcon = () => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2l1.5-2h6l1.5 2h2A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5v-9Z" />
    <circle cx="12" cy="13" r="3.5" />
  </svg>
);
const UploadIcon = () => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 15V4.5 M7.5 9 12 4.5 16.5 9 M4.5 15v3a1.5 1.5 0 0 0 1.5 1.5h12a1.5 1.5 0 0 0 1.5-1.5v-3" />
  </svg>
);
