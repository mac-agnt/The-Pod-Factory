import { useEffect, useMemo, useState } from "react";
import { Btn, PageHead } from "../../components/ui";
import { PodPage } from "../kit";
import { sel, usePod } from "../store";
import type { Id } from "../types";
import Enquiries from "../sales/Enquiries";
import Nurture from "../sales/Nurture";
import { SalesPanels } from "../sales/panels";
import Pipeline from "../sales/Pipeline";
import Records from "../sales/Records";
import { isActive, isOverdue, onLeave, SalesCtx, type Panel, type Quick } from "../sales/shared";
import "../sales/sales.css";

/* The last act.focus this page has acted on, kept across mounts. */
let handledFocus = 0;

/* Sales and CRM: enquiries in, pipeline, every PD record, nurture and lost.
   Tabs come from the rail (inbox, board, table, nurture). */
export default function Sales({ tab, setTab }: { tab: string; setTab: (t: string) => void }) {
  const s = usePod();
  const [panel, setPanel] = useState<Panel | null>(null);
  const [quick, setQuick] = useState<Quick>("");
  const [enqFocus, setEnqFocus] = useState<Id | undefined>();

  /* Other screens can land here on a record or an enquiry through act.focus. */
  useEffect(() => {
    const f = s.focus;
    if (!f || f.page !== "Sales" || f.n === handledFocus) return;
    handledFocus = f.n;
    if (f.tab) setTab(f.tab);
    if (f.id?.startsWith("enq")) { setEnqFocus(f.id); setTab("inbox"); }
    else if (f.id && sel.lead(s, f.id)) setPanel({ kind: "lead", id: f.id });
  }, [s, setTab]);

  const active = s.leads.filter(isActive);
  const counts = {
    neglected: sel.neglected(s).length,
    unassigned: active.filter((l) => !l.owner).length,
    overdue: active.filter(isOverdue).length,
    leave: active.filter((l) => onLeave(s, l)).length,
  };
  const newEnq = s.enquiries.filter((e) => e.status === "new").length;

  const ctx = useMemo(() => ({ open: setPanel, quick, setQuick, setTab }), [quick, setTab]);
  const go = (q: Quick) => { setQuick(quick === q && tab === "table" ? "" : q); setTab("table"); };
  const view = tab === "board" ? <Pipeline /> : tab === "table" ? <Records /> : tab === "nurture" ? <Nurture /> : <Enquiries focusId={enqFocus} />;

  const strip: { q: Quick; n: number; label: string; tone: string }[] = [
    { q: "neglected", n: counts.neglected, label: counts.neglected === 1 ? "high-intent buyer not contacted in 5 days" : "high-intent buyers not contacted in 5 days", tone: "bad" },
    { q: "unassigned", n: counts.unassigned, label: "open records with no owner", tone: "warn" },
    { q: "overdue", n: counts.overdue, label: "next actions overdue", tone: "warn" },
    { q: "leave", n: counts.leave, label: "records with an owner on leave", tone: "warn" },
  ];

  return (
    <SalesCtx.Provider value={ctx}>
      <PodPage>
        <PageHead
          title="Sales"
          sub={s.totals.enquiriesWeek + " enquiries this week · " + s.totals.pdYear.toLocaleString("en-IE") + " PD records in 2026 · " + active.length + " open opportunities" + (newEnq ? " · " + newEnq + " new in the inbox" : "")}
          actions={<Btn variant="primary" onClick={() => setPanel({ kind: "new" })}>New PD record</Btn>}
        />
        <nav className="sl-strip" aria-label="Needs attention">
          {strip.map((x) => (
            <button key={x.q} type="button" className={"sl-strip-item is-" + (x.n ? x.tone : "clear") + (quick === x.q && tab === "table" ? " is-on" : "")} onClick={() => go(x.q)} aria-pressed={quick === x.q && tab === "table"}>
              <b>{x.n}</b><span>{x.label}</span>
            </button>
          ))}
        </nav>
        {view}
        <SalesPanels panel={panel} open={setPanel} />
      </PodPage>
    </SalesCtx.Provider>
  );
}
