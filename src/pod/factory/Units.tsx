import { useState } from "react";
import { Btn, Card, Check, Chip, Empty, Menu, SearchField, Seg } from "../../components/ui";
import { act, ago, fmtDate, fmtTime, sel, usePod } from "../store";
import { PdLink, StationTrack } from "../kit";
import type { Id, Unit } from "../types";
import { QrCode } from "./QrCode";
import { STATUS_LABEL, approvedRev, factoryCustomer, isLate, stationName, statusTone } from "./model";

const FILTERS: { id: string; label: string; test: (u: Unit) => boolean }[] = [
  { id: "all", label: "All", test: () => true },
  { id: "in_progress", label: "In progress", test: (u) => u.status === "in_progress" || u.status === "queued" },
  { id: "held", label: "Blocked or held", test: (u) => u.status === "blocked" || u.status === "qc_hold" },
  { id: "ready", label: "Ready", test: (u) => u.status === "ready" },
  { id: "dispatched", label: "Dispatched", test: (u) => u.status === "dispatched" },
];

export function UnitsTable({ onOpen }: { onOpen: (id: Id) => void }) {
  const s = usePod();
  const [q, setQ] = useState("");
  const [f, setF] = useState("all");
  const test = FILTERS.find((x) => x.id === f)!.test;
  const n = q.trim().toLowerCase();
  const rows = s.units.filter(test).filter((u) => {
    if (!n) return true;
    const c = sel.customerOf(s, u.leadId);
    return [u.id, u.leadId, u.label, c?.name, c?.town].some((x) => x?.toLowerCase().includes(n));
  });
  return (
    <Card pad={false}>
      <div className="fx-toolbar">
        <SearchField value={q} onChange={setQ} placeholder="Search unit, PD reference, customer or town" />
        <Seg size="sm" label="Filter units by status" value={f} onPick={setF}
          items={FILTERS.map((x) => ({ id: x.id, label: x.label, count: s.units.filter(x.test).length }))} />
      </div>
      <div className="fx-table-scroll">
        <div className="ui-table fx-units" style={{ ["--cols" as string]: "48px 128px minmax(150px,1.2fr) 120px 140px 110px 120px 90px minmax(150px,1fr)" }}>
          <div className="ui-tr is-head">
            <span>QR</span><span>Unit</span><span>Customer</span><span>Module</span><span>Station</span><span>Status</span><span>Drawing</span><span>Materials</span><span>Est against plan</span>
          </div>
          {rows.map((u, i) => {
            const ok = approvedRev(s, u.leadId);
            const match = ok === u.drawingRev;
            const ready = u.materials.filter((m) => m.ok).length;
            const late = isLate(u);
            return (
              <div key={u.id} className="ui-tr is-click" style={{ ["--i" as string]: Math.min(i, 12) }} onClick={() => onOpen(u.id)}>
                <span className="ui-td"><QrCode value={u.id} size={36} /></span>
                <span className="ui-td fx-mono">{u.id}</span>
                <span className="ui-td"><PdLink id={u.leadId} /> · {factoryCustomer(s, u.leadId)}</span>
                <span className="ui-td">{u.label}</span>
                <span className="ui-td fx-td-stack"><StationTrack station={u.station} blocked={u.status === "blocked" || u.status === "qc_hold"} /><small>{stationName(u)}</small></span>
                <span className="ui-td"><Chip tone={statusTone(u.status)}>{STATUS_LABEL[u.status]}</Chip></span>
                <span className="ui-td"><Chip tone={match ? "ok" : "bad"}>Rev {u.drawingRev}{match ? " approved" : " not approved"}</Chip></span>
                <span className={"ui-td is-num" + (ready < u.materials.length ? " fx-warn-t" : "")}>{ready}/{u.materials.length}</span>
                <span className={"ui-td" + (late ? " fx-warn-t" : "")}>
                  {u.status === "dispatched" && u.actualDone ? "Done " + fmtDate(u.actualDone) : fmtDate(u.estDone) + " " + fmtTime(u.estDone) + " / " + fmtDate(u.planDone)}
                </span>
              </div>
            );
          })}
        </div>
        {!rows.length && <Empty title="No units match" sub="Clear the search or pick another status." />}
      </div>
    </Card>
  );
}

const UNBLOCK = ["Move two finishing operatives on Thursday", "Approve Saturday overtime for the crew", "Resequence: run this unit next"];

export function Quality({ onOpen }: { onOpen: (id: Id) => void }) {
  const s = usePod();
  const issues = s.units.flatMap((u) => u.issues.filter((i) => i.open).map((i) => ({ u, i })));
  const held = s.units.filter((u) => u.status === "blocked" || u.status === "qc_hold");
  const live = s.units.filter((u) => u.status !== "dispatched");
  const mats = live[0]?.materials.map((m) => m.item) ?? [];
  const short = live.reduce((t, u) => t + u.materials.filter((m) => !m.ok).length, 0);
  return (
    <>
      <div className="ui-grid is-2 fx-gap">
        <Card title="Rework and quality exceptions" meta={issues.length + " open"} pad={false}>
          {issues.length ? (
            <div className="fx-list">
              {issues.map(({ u, i }) => (
                <div key={i.id} className="fx-list-row">
                  {i.photo ? <img className="fx-thumb" src={i.photo} alt="Issue photo" /> : <Chip tone="warn">Rework</Chip>}
                  <span className="fx-list-main">
                    <b>{i.text}</b>
                    <small><button type="button" className="pod-pd" onClick={() => onOpen(u.id)}>{u.id}</button> · {stationName(u)} · {sel.staffName(s, i.by)} · {ago(i.at)}</small>
                  </span>
                  <Btn size="sm" onClick={() => act.resolveIssue(u.id, i.id)}>Resolve</Btn>
                </div>
              ))}
            </div>
          ) : <Empty title="No open rework" sub="Issues reported on the floor land here for Darius." />}
        </Card>
        <Card title="Blocked and on QC hold" meta={held.length + (held.length === 1 ? " unit" : " units")} pad={false}>
          {held.length ? (
            <div className="fx-list">
              {held.map((u) => (
                <div key={u.id} className="fx-list-row">
                  <Chip tone={statusTone(u.status)}>{STATUS_LABEL[u.status]}</Chip>
                  <span className="fx-list-main">
                    <b><button type="button" className="pod-pd" onClick={() => onOpen(u.id)}>{u.id}</button> · {factoryCustomer(s, u.leadId)}</b>
                    <small className={u.status === "blocked" ? "fx-bad-t" : ""}>{u.status === "blocked" ? u.blocked ?? "Blocked" : u.issues.filter((x) => x.open).length + " open issue(s) at " + stationName(u).toLowerCase()}</small>
                  </span>
                  {u.status === "blocked" ? (
                    <Menu label="Unblock" align="end" trigger={(open, toggle) => <Btn size="sm" on={open} onClick={toggle}>Unblock</Btn>}
                      items={UNBLOCK.map((how) => ({ label: how, onSelect: () => act.unblock(u.id, how) }))} />
                  ) : <Btn size="sm" onClick={() => onOpen(u.id)}>Job card</Btn>}
                </div>
              ))}
            </div>
          ) : <Empty title="Nothing held" sub="Every unit on the line is free to move." />}
        </Card>
      </div>

      <Card title="Materials readiness" meta={short ? short + " items short across " + live.length + " units" : "Everything on the line has its materials"} pad={false} className="fx-gap-top">
        <div className="fx-table-scroll">
          <div className="fx-mgrid" style={{ ["--n" as string]: mats.length }}>
            <span className="fx-mgrid-h">Unit</span>
            {mats.map((m) => <span key={m} className="fx-mgrid-h">{m}</span>)}
            {live.map((u) => (
              <div key={u.id} className="fx-mgrid-row">
                <span className="fx-mgrid-unit"><button type="button" className="pod-pd" onClick={() => onOpen(u.id)}>{u.id}</button><small>{stationName(u)}</small></span>
                {u.materials.map((m, i) => (
                  <span key={m.item} className={"fx-mgrid-cell" + (m.ok ? "" : " is-short")}>
                    <Check checked={m.ok} onChange={() => act.toggleMaterial(u.id, i)} label={m.item + " for " + u.id + (m.ok ? " ready" : " short")} />
                    {!m.ok && <em>Short</em>}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </Card>
    </>
  );
}
