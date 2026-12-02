import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { Btn, Card, Chip, Empty, IconBtn, Menu, SearchField } from "../../components/ui";
import { IntentMeter, PdLink, StageChip } from "../kit";
import { CHANNEL_LABEL, daysSince, eurK, PIPELINE, relDay, sel, STAGE_LABEL, usePod } from "../store";
import type { Channel, Lead, Stage } from "../types";
import { SELLERS } from "./actions";
import { Dots, matchLead, NeglectedPanel } from "./Pipeline";
import { ageLabel, isActive, isOverdue, leadMenu, onLeave, OwnerAv, useSales, type Quick } from "./shared";

type SortKey = "pd" | "name" | "stage" | "owner" | "intent" | "value" | "last" | "due";
const ORDER: Stage[] = [...PIPELINE, "nurture", "lost"];
const PAGE = 50;
const QUICK_LABEL: Record<Exclude<Quick, "">, string> = {
  neglected: "High-intent, no contact in 5 days", unassigned: "Open and unassigned", overdue: "Next action overdue", leave: "Owner on leave",
};
const CHANNELS: Channel[] = ["web", "estimator", "email", "whatsapp", "phone", "showroom"];

export default function Records() {
  const s = usePod();
  const { open, quick, setQuick } = useSales();
  const [q, setQ] = useState("");
  const [stage, setStage] = useState("open");
  const [owner, setOwner] = useState("all");
  const [source, setSource] = useState("all");
  const [band, setBand] = useState("all");
  const [sort, setSort] = useState<{ k: SortKey; dir: 1 | -1 }>({ k: "intent", dir: -1 });
  const [limit, setLimit] = useState(PAGE);
  useEffect(() => setLimit(PAGE), [q, stage, owner, source, band, quick]);

  const neglected = useMemo(() => new Set(sel.neglected(s).map((l) => l.id)), [s]);
  const rows = useMemo(() => {
    const f = s.leads.filter((l) => {
      if (quick === "neglected" && !neglected.has(l.id)) return false;
      if (quick === "unassigned" && !(isActive(l) && !l.owner)) return false;
      if (quick === "overdue" && !(isActive(l) && isOverdue(l))) return false;
      if (quick === "leave" && !(isActive(l) && onLeave(s, l))) return false;
      if (stage === "open" ? !isActive(l) : stage !== "all" && l.stage !== stage) return false;
      if (owner !== "all" && (owner === "none" ? !!l.owner : l.owner !== owner)) return false;
      if (source !== "all" && l.source !== source) return false;
      if (band === "high" && l.intent < 80) return false;
      if (band === "mid" && (l.intent < 55 || l.intent >= 80)) return false;
      if (band === "low" && l.intent >= 55) return false;
      return matchLead(s, l, q);
    });
    const key = (l: Lead): string | number => {
      switch (sort.k) {
        case "pd": return Number(l.id.slice(6));
        case "name": return sel.label(s, l.id);
        case "stage": return ORDER.indexOf(l.stage);
        case "owner": return l.owner ? sel.staffName(s, l.owner) : "~";
        case "intent": return l.intent;
        case "value": return l.value;
        case "last": return -daysSince(l.lastContact);
        case "due": return l.nextDue ?? "9999";
      }
    };
    return f.sort((a, b) => {
      const x = key(a), y = key(b);
      return (typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y))) * sort.dir;
    });
  }, [s, q, stage, owner, source, band, sort, quick, neglected]);

  const shown = rows.slice(0, limit);
  const H = ({ k, children, end }: { k: SortKey; children: string; end?: boolean }) => (
    <button type="button" className={"sl-th" + (end ? " is-end" : "") + (sort.k === k ? " is-on" : "")} aria-sort={sort.k === k ? (sort.dir === 1 ? "ascending" : "descending") : "none"}
      onClick={() => setSort((p) => ({ k, dir: p.k === k ? (p.dir === 1 ? -1 : 1) : k === "name" || k === "owner" || k === "due" || k === "stage" ? 1 : -1 }))}>
      {children}{sort.k === k && <i aria-hidden="true">{sort.dir === 1 ? "↑" : "↓"}</i>}
    </button>
  );
  const clearAll = () => { setQ(""); setStage("open"); setOwner("all"); setSource("all"); setBand("all"); setQuick(""); };

  return (
    <>
      {quick === "neglected" && <NeglectedPanel />}
      <div className="sl-toolbar">
        <div className="sl-search"><SearchField value={q} onChange={setQ} placeholder="Search name, town, PD ref, phone, email" /></div>
        <select className="sl-select" value={stage} onChange={(e) => setStage(e.target.value)} aria-label="Stage">
          <option value="open">Open sales stages</option>
          <option value="all">Every stage</option>
          {ORDER.map((st) => <option key={st} value={st}>{STAGE_LABEL[st]}</option>)}
        </select>
        <select className="sl-select" value={owner} onChange={(e) => setOwner(e.target.value)} aria-label="Owner">
          <option value="all">Any owner</option>
          {SELLERS.map((id) => <option key={id} value={id}>{sel.staffName(s, id)}</option>)}
          <option value="none">Unassigned</option>
        </select>
        <select className="sl-select" value={source} onChange={(e) => setSource(e.target.value)} aria-label="Source">
          <option value="all">Any source</option>
          {CHANNELS.map((c) => <option key={c} value={c}>{CHANNEL_LABEL[c]}</option>)}
        </select>
        <select className="sl-select" value={band} onChange={(e) => setBand(e.target.value)} aria-label="Intent">
          <option value="all">Any intent</option>
          <option value="high">High (80 and over)</option>
          <option value="mid">Warm (55 to 79)</option>
          <option value="low">Cool (under 55)</option>
        </select>
      </div>
      {quick && (
        <div className="sl-quick-on">
          <Chip tone="accent">{QUICK_LABEL[quick]}</Chip>
          <button type="button" className="pod-rd-link" onClick={() => setQuick("")}>Clear</button>
        </div>
      )}

      <Card pad={false} className="sl-table-card">
        <div className="sl-table-scroll">
          <div className="ui-table sl-table">
            <div className="ui-tr is-head">
              <H k="pd">PD ref</H><H k="name">Customer</H><span>Model</span><H k="stage">Stage</H><H k="owner">Owner</H>
              <H k="intent">Intent</H><H k="value" end>Value</H><H k="last">Last contact</H><H k="due">Next action</H><span />
            </div>
            {shown.map((l, i) => {
              const c = sel.customerOf(s, l.id);
              const act = isActive(l);
              const late = act && isOverdue(l);
              const noOwner = act && !l.owner;
              const away = act && onLeave(s, l);
              return (
                <div key={l.id} className={"ui-tr is-click sl-tr" + (noOwner || late || (act && !l.nextAction) ? " is-flag" : "")} style={{ "--i": Math.min(i, 12) } as CSSProperties}
                  onClick={() => open({ kind: "lead", id: l.id })}>
                  <span className="ui-td sl-td-pd" data-l="PD ref"><PdLink id={l.id} /></span>
                  <span className="ui-td sl-td-name" data-l="Customer"><b>{c?.name}</b><small>{c?.town}{c?.county ? ", Co. " + c.county : ""}</small></span>
                  <span className="ui-td" data-l="Model">{l.model}</span>
                  <span className="ui-td" data-l="Stage"><StageChip stage={l.stage} /></span>
                  <span className="ui-td sl-td-owner" data-l="Owner">
                    {l.owner ? <><OwnerAv s={s} id={l.owner} /><span>{sel.staffName(s, l.owner).split(" ")[0]}</span>{away && <Chip tone="warn">Leave</Chip>}</> : act ? <Chip tone="bad">Unassigned</Chip> : <span className="pod-dim">None</span>}
                  </span>
                  <span className="ui-td" data-l="Intent"><IntentMeter value={l.intent} /></span>
                  <span className="ui-td is-num" data-l="Value">{l.value ? eurK(l.value) : "To quote"}</span>
                  <span className={"ui-td" + (act && daysSince(l.lastContact) >= 5 ? " sl-warn" : "")} data-l="Last contact">{daysSince(l.lastContact) <= 0 ? "Today" : ageLabel(l.lastContact) + " ago"}</span>
                  <span className="ui-td sl-td-next" data-l="Next action">
                    {l.stage === "lost" ? <span className="pod-dim">{l.lostReason}</span> : l.stage === "nurture" ? <span className="pod-dim">{l.nurture?.sequence}, step {l.nurture?.step} of 6</span> : l.nextAction ? (
                      <><b>{l.nextAction}</b>{l.nextDue && <small className={late ? "is-late" : ""}>{late ? "Overdue " + daysSince(l.nextDue) + " days" : relDay(l.nextDue)}</small>}</>
                    ) : act ? <Chip tone="bad">No next action</Chip> : <span className="pod-dim">None</span>}
                  </span>
                  <span className="ui-td is-end sl-td-menu" onClick={(e) => e.stopPropagation()}>
                    <Menu label={"Actions for " + l.id} align="end" items={leadMenu(s, l, open)} trigger={(o, t) => <IconBtn label="Actions" className="sl-dots" onClick={t}><Dots open={o} /></IconBtn>} />
                  </span>
                </div>
              );
            })}
          </div>
        </div>
        {rows.length === 0 && <Empty title="No PD records match" sub="Loosen a filter or clear the search." action={<Btn size="sm" onClick={clearAll}>Clear filters</Btn>} />}
        <div className="sl-table-foot">
          <span>Showing {shown.length} of {rows.length} matching · {s.leads.length} records synced here from {s.totals.pdYear.toLocaleString("en-IE")} in 2026</span>
          {rows.length > limit && <Btn size="sm" onClick={() => setLimit((n) => n + PAGE)}>Show {Math.min(PAGE, rows.length - limit)} more</Btn>}
        </div>
      </Card>
    </>
  );
}

