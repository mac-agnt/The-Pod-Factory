import { useState } from "react";
import { Chip } from "../../components/ui";
import { PortalBar } from "../PortalSwitch";
import { fmtTime, sel, usePod } from "../store";
import { STATIONS } from "../seed";
import type { Id } from "../types";
import { JobCard } from "../factory/JobCard";
import { Scanner } from "../factory/Scanner";
import { STATION_NOTE, STATUS_LABEL, factoryCustomer, floorPeople, isLate, statusTone, unitsAt } from "../factory/model";
import "../factory/factory.css";

/** The factory floor: one worker, their station's jobs, a big scan button, the job card. No money, no dashboards. */
export default function FactoryPortal() {
  const s = usePod();
  const [who, setWho] = useState<Id>("s-kevin");
  const [unit, setUnit] = useState<Id | null>(null);
  const [scan, setScan] = useState(false);
  const me = sel.staff(s, who);
  const stIdx = STATIONS.findIndex((st) => st.id === me?.station);
  const st = stIdx >= 0 ? STATIONS[stIdx] : undefined;
  const mine = stIdx >= 0 ? unitsAt(s, stIdx) : s.units.filter((u) => u.status === "blocked" || u.status === "qc_hold");

  return (
    <div className="fxp">
      <PortalBar title="Factory floor" />
      <main className="fxp-main">
        <div className="fxp-who">
          <label htmlFor="fxp-worker">Who's working</label>
          <select id="fxp-worker" className="fx-input fxp-select" value={who} onChange={(e) => { setWho(e.target.value); setUnit(null); }}>
            {floorPeople(s).map((p) => <option key={p.id} value={p.id}>{p.name} · {p.role}</option>)}
          </select>
          <small>{st ? "Station " + (stIdx + 1) + ": " + st.name : "Production manager: every station"}</small>
        </div>

        <button type="button" className="fxp-scan" onClick={() => setScan(true)}>
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8 M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8 M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16 M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16 M4 12h16" />
          </svg>
          Scan unit QR
        </button>

        {unit ? (
          <section className="fxp-card">
            <button type="button" className="fxp-back" onClick={() => setUnit(null)}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
              My station jobs
            </button>
            <JobCard key={unit} unitId={unit} layout="floor" signedIn={who} />
          </section>
        ) : (
          <section className="fxp-jobs" aria-label="My station jobs">
            <h2>{st ? "On " + st.name.toLowerCase() + " now" : "Blocked and held units"}</h2>
            {mine.length ? mine.map((u) => (
              <button key={u.id} type="button" className={"fxp-job is-" + u.status} onClick={() => setUnit(u.id)}>
                <span className="fxp-job-top">
                  <b>{u.id}</b>
                  <Chip tone={statusTone(u.status)}>{STATUS_LABEL[u.status]}</Chip>
                </span>
                <span>{factoryCustomer(s, u.leadId)} · {u.label}</span>
                <span className={isLate(u) ? "fx-warn-t" : "fxp-dim"}>Due off this station {fmtTime(u.planDone)}{isLate(u) ? ", running late" : ""}</span>
                {u.blocked && <span className="fx-bad-t">{u.blocked}</span>}
              </button>
            )) : <p className="fxp-empty">Nothing on your station right now. Scan a unit when it arrives.</p>}
          </section>
        )}
        <p className="fx-note fxp-note">{STATION_NOTE}</p>
      </main>
      <Scanner open={scan} onClose={() => setScan(false)} preferStation={stIdx >= 0 ? stIdx : undefined} onFound={(id) => { setScan(false); setUnit(id); }} />
    </div>
  );
}
