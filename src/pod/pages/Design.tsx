import { useEffect, useMemo, useState } from "react";
import { PageHead } from "../../components/ui";
import { Note, PodPage } from "../kit";
import { releaseChecks, sel, usePod } from "../store";
import { Toasts } from "../inbox/Toast";
import { CompareDrawer } from "../design/Docs";
import { DocumentsTab } from "../design/Documents";
import { OPEN_VAR } from "../design/logic";
import { ReleaseCard } from "../design/Release";
import { VariationsTab } from "../design/Variations";
import "../design/design.css";

/* Quotes and design control: nothing goes into the factory until the quotation,
   the drawing and both signatures agree. Pulse checks; people approve. */

const ORDER = ["PF-2614", "PF-2621", "PF-2630"];

export default function Design({ tab }: { tab: string; setTab: (t: string) => void }) {
  const s = usePod();
  const t = tab === "variations" || tab === "documents" ? tab : "control";
  const [compare, setCompare] = useState<string | null>(null);

  // Focus from elsewhere: an order id (PF-xxxx) or a PD reference.
  const f = s.focus?.page === "Design" ? s.focus.id : undefined;
  const focusOrder = f ? (s.orders.find((o) => o.id === f) ?? sel.orderOf(s, f)) : undefined;
  const focusLead = f ? (focusOrder?.leadId ?? (sel.lead(s, f) ? f : undefined)) : undefined;

  const orders = useMemo(() => {
    const live = s.orders.filter((o) => !o.released || (o.releasedAt && o.releasedAt.slice(0, 10) >= s.today));
    const rank = (id: string) => { const i = ORDER.indexOf(id); return i < 0 ? 10 : i; };
    return live.sort((a, b) => rank(a.id) - rank(b.id) || a.id.localeCompare(b.id));
  }, [s.orders, s.today]);

  useEffect(() => {
    if (t !== "control" || !focusOrder) return;
    const el = document.getElementById("rc-" + focusOrder.id);
    if (el) window.setTimeout(() => el.scrollIntoView({ behavior: "smooth", block: "start" }), 120);
  }, [t, focusOrder?.id, s.focus?.n]); // eslint-disable-line react-hooks/exhaustive-deps

  const waiting = orders.filter((o) => !o.released);
  const blocked = waiting.filter((o) => releaseChecks(s, o).some((c) => !c.ok)).length;
  const mismatched = waiting.filter((o) => { const q = sel.latestQuote(s, o.leadId); const d = sel.latestDrawing(s, o.leadId); return q && d && d.quoteRev !== q.rev; }).length;
  const openVars = s.variations.filter((v) => OPEN_VAR.includes(v.status)).length;
  const sub =
    t === "control" ? waiting.length + " homes waiting for release · " + blocked + " blocked · " + mismatched + " quotation and drawing mismatch" + (mismatched === 1 ? "" : "es")
    : t === "variations" ? openVars + " open variations · " + s.variations.length + " in total"
    : s.quotes.length + " quotation revisions and " + s.drawings.length + " drawing revisions on file";

  return (
    <PodPage>
      <PageHead title={t === "control" ? "Release control" : t === "variations" ? "Variations" : "Quotes and drawings"} sub={sub} />
      <Note tone="accent">
        <span><b>Pulse never edits CAD drawings, approves variations or releases production on its own.</b> It reads quotation revisions from the existing quotation system, checks them against the drawings and holds release until a person approves and the customer signs.</span>
      </Note>

      {t === "control" && (
        <div className="dc-list">
          {orders.map((o) => <ReleaseCard key={o.id} o={o} focused={focusOrder?.id === o.id} onCompare={() => setCompare(o.leadId)} />)}
          {orders.length === 0 && <p className="pod-dim">Every order is released.</p>}
        </div>
      )}
      {t === "variations" && <VariationsTab />}
      {t === "documents" && <DocumentsTab focusLead={focusLead} />}

      {compare && <CompareDrawer leadId={compare} onClose={() => setCompare(null)} />}
      <Toasts />
    </PodPage>
  );
}
