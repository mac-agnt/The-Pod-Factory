import { Avatar, Card, Check, Chip, Empty, SectionHead } from "../../components/ui";
import { act, fmtDate, fmtTime, relDay, sel, usePod } from "../store";
import { STATIONS } from "../seed";
import { PdLink, RecCard } from "../kit";
import type { Id } from "../types";
import { TURNS_PER_WEEK, capOf, crewAt, factoryCustomer, isLate, onLine, stationLoads, stationName } from "./model";

const WEEKS = ["This week", "Next week", "In two weeks"];

export function Schedule({ onOpen }: { onOpen: (id: Id) => void }) {
  const s = usePod();
  const loads = stationLoads(s);
  const handovers = s.tasks.filter((t) => t.area === "factory" && t.status === "open");
  const threatened = onLine(s).filter(isLate).sort((a, b) => new Date(b.estDone).getTime() - new Date(a.estDone).getTime());
  const capRec = s.recs.find((r) => r.id === "r-cap");
  return (
    <>
      <Card title="Station load, next three weeks" meta={"Hours needed against what each station's slots and crew can give (" + TURNS_PER_WEEK + " modules per slot a week). Demo planning model."} pad={false}>
        <div className="fx-load-scroll">
          <div className="fx-load">
            <div className="fx-load-row is-head">
              <span>Station</span>
              {WEEKS.map((w) => <span key={w}>{w}</span>)}
            </div>
            {STATIONS.map((st, j) => {
              const crew = crewAt(s, j);
              const inNow = crew.filter((p) => p.availability === "in").length;
              return (
                <div key={st.id} className="fx-load-row">
                  <span className="fx-load-st">
                    <b>{st.name}</b>
                    <small>{inNow} of {crew.length} crew in · {capOf(j)} slots · {st.hours} h a module</small>
                  </span>
                  {loads[j].map((l, w) => {
                    const pct = l.available ? Math.round((l.needed / l.available) * 100) : 0;
                    const over = l.needed > l.available;
                    return (
                      <span key={w} className={"fx-load-cell" + (over ? " is-over" : "")} title={l.modules + " modules"}>
                        <span className="fx-load-bar"><i style={{ width: Math.min(100, pct) + "%" }} /></span>
                        <em>{l.needed} of {l.available} h{over ? " · " + pct + "%" : ""}</em>
                      </span>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </Card>

      {capRec && (
        <>
          <SectionHead title="Capacity conflict" meta="Walls and roof this week" />
          <RecCard id={capRec.id} />
        </>
      )}

      <div className="ui-grid is-2 fx-gap">
        <Card title="Trade handovers" meta={handovers.length + " open between stations and trades"} pad={false}>
          {handovers.length ? (
            <div className="fx-list">
              {handovers.map((t) => (
                <div key={t.id} className="fx-list-row">
                  <Check checked={false} onChange={() => act.toggleTask(t.id)} label={"Mark done: " + t.title} />
                  <span className="fx-list-main"><b>{t.title}</b><small>{t.source} · due {relDay(t.due).toLowerCase()}</small></span>
                  <Avatar name={sel.staffName(s, t.owner)} size={24} />
                </div>
              ))}
            </div>
          ) : <Empty title="No open handovers" sub="Completing a station creates the next one here." />}
        </Card>
        <Card title="Delivery dates under threat" meta={threatened.length + (threatened.length === 1 ? " unit" : " units") + " running behind plan"} pad={false}>
          {threatened.length ? (
            <div className="fx-list">
              {threatened.map((u) => {
                const hrs = Math.round((new Date(u.estDone).getTime() - new Date(u.planDone).getTime()) / 3600000);
                const install = sel.installOf(s, u.leadId);
                return (
                  <button key={u.id} type="button" className="fx-list-row is-click" onClick={() => onOpen(u.id)}>
                    <Chip tone={hrs >= 24 ? "bad" : "warn"}>{hrs >= 24 ? Math.round(hrs / 24) + " d late" : hrs + " h late"}</Chip>
                    <span className="fx-list-main">
                      <b><span className="fx-mono">{u.id}</span> · {factoryCustomer(s, u.leadId)}</b>
                      <small>{stationName(u)} · est {fmtDate(u.estDone, true)} {fmtTime(u.estDone)} against plan {fmtDate(u.planDone, true)}{install ? " · install " + fmtDate(install.date, true) : ""}</small>
                    </span>
                    <PdLink id={u.leadId} />
                  </button>
                );
              })}
            </div>
          ) : <Empty title="Everything is on plan" />}
        </Card>
      </div>
    </>
  );
}
