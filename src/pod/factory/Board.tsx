import { Avatar, Chip } from "../../components/ui";
import { fmtDate, fmtTime, sel, usePod } from "../store";
import { STATIONS } from "../seed";
import type { Id, Unit } from "../types";
import { STATUS_LABEL, capOf, factoryCustomer, isLate, onLine, statusHue, statusTone, unitsAt, wipAt } from "./model";

const ORDER: Record<Unit["status"], number> = { blocked: 0, qc_hold: 1, in_progress: 2, ready: 3, queued: 4, dispatched: 5 };

/** Live production board: a column per station with the units on it now. */
export function LineBoard({ onOpen }: { onOpen: (id: Id) => void }) {
  const s = usePod();
  return (
    <div className="fx-board-wrap">
      <div className="fx-board">
        {STATIONS.map((st, i) => {
          const here = unitsAt(s, i).sort((a, b) => ORDER[a.status] - ORDER[b.status]);
          const cap = capOf(i);
          const wip = wipAt(s, i).length;
          const over = wip > cap;
          const lead = sel.staff(s, st.lead);
          return (
            <section key={st.id} className={"fx-col" + (over ? " is-over" : "")} aria-label={st.name}>
              <header className="fx-col-head">
                <div>
                  <small>{i + 1}</small>
                  <b>{st.name}</b>
                </div>
                <span className="fx-col-lead" title={lead ? lead.name + ", station lead" : ""}><Avatar name={lead?.name ?? "?"} size={24} /></span>
              </header>
              <div className="fx-wip">
                <span className="fx-wip-bar">{Array.from({ length: Math.max(cap, wip) }, (_, k) => <i key={k} className={k < wip ? (k >= cap ? "is-over" : "is-on") : ""} />)}</span>
                <em className={over ? "is-over" : ""}>{wip} of {cap} slots{over ? " · over capacity" : ""}{here.length > wip ? " · " + (here.length - wip) + " ready" : ""}</em>
              </div>
              <div className="fx-col-body">
                {here.map((u) => <UnitCard key={u.id} u={u} onOpen={onOpen} />)}
                {!here.length && <p className="fx-col-empty">Free</p>}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

function UnitCard({ u, onOpen }: { u: Unit; onOpen: (id: Id) => void }) {
  const s = usePod();
  const late = isLate(u);
  const short = u.materials.filter((m) => !m.ok).length;
  return (
    <button type="button" className={"fx-ucard is-" + u.status} onClick={() => onOpen(u.id)} style={{ ["--hue" as string]: statusHue(u.status) }}>
      <span className="fx-ucard-top">
        <b className="fx-mono">{u.id.replace("PF-U-", "")}</b>
        <Chip tone={statusTone(u.status)}>{STATUS_LABEL[u.status]}</Chip>
      </span>
      <span className="fx-ucard-who">{factoryCustomer(s, u.leadId)}</span>
      <span className="fx-ucard-sub">{u.label}</span>
      <span className={"fx-ucard-time" + (late ? " is-late" : "")}>
        Est {fmtDate(u.estDone)} {fmtTime(u.estDone)} · plan {fmtDate(u.planDone)}
      </span>
      {u.status === "blocked" && u.blocked && <span className="fx-ucard-block">{u.blocked}</span>}
      {u.issues.some((i) => i.open) && <span className="fx-ucard-block">{u.issues.find((i) => i.open)?.text}</span>}
      {short > 0 && <span className="fx-ucard-mat">{short} material{short === 1 ? "" : "s"} short</span>}
    </button>
  );
}

/** Illustrative factory layout: bays in sequence, the yard and the materials store. */
export function FloorMap({ onOpen }: { onOpen: (id: Id) => void }) {
  const s = usePod();
  const live = onLine(s);
  const yard = s.units.filter((u) => u.status === "dispatched").slice(-4);
  const BW = 104, GAP = 18, X0 = 30, Y0 = 70, BH = 150;
  const bx = (i: number) => X0 + i * (BW + GAP);
  return (
    <div className="fx-floor-wrap">
      <svg className="fx-floor" viewBox="0 0 1010 420" role="img" aria-label="Illustrative factory layout with units at their stations">
        <rect x="6" y="6" width="998" height="408" rx="18" className="fx-fl-shell" />
        <text x="30" y="40" className="fx-fl-title">Illustrative layout: production hall, Unit 1 Ballymurphy</text>
        <text x="980" y="40" textAnchor="end" className="fx-fl-dim">Line flows left to right</text>
        {STATIONS.map((st, i) => {
          const here = live.filter((u) => u.station === i);
          const over = wipAt(s, i).length > capOf(i);
          return (
            <g key={st.id}>
              <rect x={bx(i)} y={Y0} width={BW} height={BH} rx="10" className={"fx-fl-bay" + (over ? " is-over" : "")} />
              <text x={bx(i) + 10} y={Y0 + 20} className="fx-fl-num">{i + 1}</text>
              <text x={bx(i) + 10} y={Y0 + 36} className="fx-fl-name">{st.short}</text>
              {here.slice(0, 4).map((u, k) => (
                <g key={u.id} className="fx-fl-unit" role="button" tabIndex={0} aria-label={"Open job card " + u.id}
                  onClick={() => onOpen(u.id)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onOpen(u.id); } }}>
                  <rect x={bx(i) + 8} y={Y0 + 46 + k * 25} width={BW - 16} height="21" rx="5" style={{ fill: statusHue(u.status) }} />
                  <text x={bx(i) + BW / 2} y={Y0 + 60 + k * 25} textAnchor="middle" className="fx-fl-ulabel">{u.id.replace("PF-U-", "")}</text>
                </g>
              ))}
              {here.length > 4 && <text x={bx(i) + BW / 2} y={Y0 + BH - 6} textAnchor="middle" className="fx-fl-dim">+{here.length - 4} more</text>}
              {i < STATIONS.length - 1 && <path d={`M${bx(i) + BW + 3} ${Y0 + BH / 2}h${GAP - 8}`} className="fx-fl-arrow" markerEnd="url(#fx-arrow)" />}
            </g>
          );
        })}
        <defs>
          <marker id="fx-arrow" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M0 0L8 4L0 8z" className="fx-fl-arrowhead" />
          </marker>
        </defs>
        <rect x="30" y="262" width="330" height="128" rx="12" className="fx-fl-zone" />
        <text x="46" y="288" className="fx-fl-name">Materials store</text>
        <text x="46" y="308" className="fx-fl-dim">Steel from MFC, windows, kitchens, cladding, insulation</text>
        {["Steel", "Windows", "Kitchens", "Cladding", "Insulation"].map((m, i) => (
          <g key={m}>
            <rect x={46 + i * 61} y="322" width="54" height="46" rx="6" className="fx-fl-rack" />
            <text x={73 + i * 61} y="349" textAnchor="middle" className="fx-fl-dim">{m}</text>
          </g>
        ))}
        <path d="M82 262V228" className="fx-fl-arrow" markerEnd="url(#fx-arrow)" />
        <rect x="620" y="262" width="360" height="128" rx="12" className="fx-fl-zone" />
        <text x="636" y="288" className="fx-fl-name">Yard and dispatch</text>
        <text x="636" y="308" className="fx-fl-dim">Wrapped modules waiting for transport</text>
        {yard.map((u, k) => (
          <g key={u.id} className="fx-fl-unit" role="button" tabIndex={0} aria-label={"Open job card " + u.id} onClick={() => onOpen(u.id)}
            onKeyDown={(e) => { if (e.key === "Enter") onOpen(u.id); }}>
            <rect x={636 + k * 84} y="324" width="76" height="40" rx="6" style={{ fill: statusHue(u.status) }} />
            <text x={674 + k * 84} y="349" textAnchor="middle" className="fx-fl-ulabel">{u.id.replace("PF-U-", "")}</text>
          </g>
        ))}
        {!yard.length && <text x="636" y="350" className="fx-fl-dim">Yard is clear</text>}
        <path d={`M${bx(7) + BW / 2} ${Y0 + BH + 3}V255`} className="fx-fl-arrow" markerEnd="url(#fx-arrow)" />
        <text x="490" y="330" textAnchor="middle" className="fx-fl-dim">Loading bay</text>
      </svg>
      <div className="fx-legend">
        {(["in_progress", "blocked", "qc_hold", "ready", "queued"] as Unit["status"][]).map((k) => (
          <span key={k}><i style={{ background: statusHue(k) }} />{STATUS_LABEL[k]}</span>
        ))}
      </div>
    </div>
  );
}
