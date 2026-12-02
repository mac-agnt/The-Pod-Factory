import { useEffect, useState } from "react";
import { Chip, Drawer, Seg } from "../../components/ui";
import { eur, fmtDate, sel, usePod } from "../store";
import type { Drawing, Quote } from "../types";
import { quoteDiff } from "./logic";
import { Plan } from "./Plan";

/* Compare revisions, and preview a quotation or drawing as a page. */

export function CompareDrawer({ leadId, onClose }: { leadId: string; onClose: () => void }) {
  const s = usePod();
  const quotes = sel.quotesOf(s, leadId);
  const drawings = sel.drawingsOf(s, leadId);
  const c = sel.customerOf(s, leadId);
  const o = sel.orderOf(s, leadId);
  const lastQ = quotes[quotes.length - 1];
  const [rev, setRev] = useState(lastQ?.rev ?? "A");
  useEffect(() => { if (lastQ) setRev(lastQ.rev); }, [lastQ?.rev]); // eslint-disable-line react-hooks/exhaustive-deps
  const q = quotes.find((x) => x.rev === rev) ?? lastQ;
  const prevQ = q ? quotes[quotes.indexOf(q) - 1] : undefined;
  const diff = q ? quoteDiff(prevQ?.lines, q.lines) : [];
  const delta = q && prevQ ? q.total - prevQ.total : 0;
  const dNew = drawings.find((d) => d.rev === rev);
  const dOld = prevQ ? drawings.find((d) => d.rev === prevQ.rev) : undefined;
  const dLatest = drawings[drawings.length - 1];

  return (
    <Drawer open onClose={onClose} width={880} title={"Compare revisions · " + (c?.name ?? leadId)} sub={leadId + (o ? " · " + o.id : "") + " · quotation and drawing, side by side"}>
      {quotes.length > 1 && (
        <Seg size="sm" label="Quotation revision" value={q?.rev ?? ""} onPick={setRev}
          items={quotes.slice(1).map((x) => ({ id: x.rev, label: "Rev " + x.rev + " vs " + String.fromCharCode(x.rev.charCodeAt(0) - 1) }))} />
      )}
      {q && (
        <section className="dc-cmp">
          <div className="dc-cmp-head">
            <h4>Quotation rev {q.rev}{prevQ ? " against rev " + prevQ.rev : ""}</h4>
            <span>Imported from the existing quotation system · {fmtDate(q.date)}</span>
          </div>
          <div className="dc-lines">
            <div className="dc-line is-head"><span>Line item</span><span>Rev {prevQ?.rev ?? "-"}</span><span>Rev {q.rev}</span></div>
            {diff.map((dl) => (
              <div key={dl.label} className={"dc-line is-" + dl.kind}>
                <span>{dl.kind === "added" && <Chip tone="accent">Added</Chip>}{dl.kind === "removed" && <Chip tone="bad">Removed</Chip>}{dl.kind === "changed" && <Chip tone="warn">Changed</Chip>} {dl.label}</span>
                <span>{dl.before !== undefined ? eur(dl.before) : ""}</span>
                <span>{dl.after !== undefined ? eur(dl.after) : ""}</span>
              </div>
            ))}
            <div className="dc-line is-total">
              <span>Total</span><span>{prevQ ? eur(prevQ.total) : ""}</span><span>{eur(q.total)}</span>
            </div>
            {prevQ && <div className={"dc-delta" + (delta > 0 ? " is-up" : "")}>{delta >= 0 ? "+" : "-"}{eur(Math.abs(delta))} on rev {prevQ.rev}</div>}
          </div>
        </section>
      )}

      <section className="dc-cmp">
        <div className="dc-cmp-head">
          <h4>Drawing {dOld ? "rev " + dOld.rev : ""}{dOld ? " against " : ""}{dNew ? "rev " + dNew.rev : "rev " + rev}</h4>
          <span>Illustrative drawing preview · highlighted items are new in this revision</span>
        </div>
        <div className="dc-plans">
          <figure>
            {dOld ? <Plan s={s} d={dOld} /> : <div className="dc-noplan">No earlier drawing</div>}
            <figcaption>{dOld ? "Rev " + dOld.rev + " · " + dOld.changes.join(", ") : ""}</figcaption>
          </figure>
          <figure>
            {dNew ? <Plan s={s} d={dNew} /> : <div className="dc-noplan is-missing"><b>No drawing for rev {rev} yet</b><span>Latest drawing is rev {dLatest?.rev ?? "?"}. Production stays blocked until Niall uploads rev {rev}.</span></div>}
            <figcaption>{dNew ? "Rev " + dNew.rev + " · " + dNew.changes.join(", ") + " · " + dNew.status : ""}</figcaption>
          </figure>
        </div>
      </section>
      <p className="pod-dim">Pulse compares revisions and flags mismatches. It never edits CAD drawings, approves variations or releases production on its own.</p>
    </Drawer>
  );
}

export type Preview = { kind: "quote"; q: Quote } | { kind: "drawing"; d: Drawing };

export function PreviewDrawer({ p, onClose }: { p: Preview; onClose: () => void }) {
  const s = usePod();
  const leadId = p.kind === "quote" ? p.q.leadId : p.d.leadId;
  const c = sel.customerOf(s, leadId);
  const l = sel.lead(s, leadId);
  const title = p.kind === "quote" ? "Quotation rev " + p.q.rev : "Drawing rev " + p.d.rev;
  return (
    <Drawer open onClose={onClose} width={760} title={title + " · " + (c?.name ?? "")} sub={leadId + " · " + (p.kind === "quote" ? "Read from the existing quotation system" : p.d.source + " PDF export")}>
      <div className="dc-sheet">
        <div className="dc-sheet-top">
          <img src="/pod/logo.png" alt="The Pod Factory" />
          <div>
            <b>The Pod Factory</b>
            <span>Unit 1, Ballymurphy, Dunshaughlin, Co. Meath, A85 XV12</span>
          </div>
        </div>
        {p.kind === "quote" ? (
          <>
            <h3>Quotation {leadId} rev {p.q.rev}</h3>
            <div className="dc-sheet-kv">
              <span>Customer<b>{c?.name}</b></span>
              <span>Site<b>{c?.town}, Co. {c?.county}</b></span>
              <span>Home<b>{l?.model}</b></span>
              <span>Date<b>{fmtDate(p.q.date)}</b></span>
            </div>
            <div className="dc-lines is-sheet">
              <div className="dc-line is-head"><span>Item</span><span /><span>Amount</span></div>
              {p.q.lines.map((x) => <div key={x.label} className="dc-line"><span>{x.label}</span><span /><span>{eur(x.amount)}</span></div>)}
              <div className="dc-line is-total"><span>Total including VAT</span><span /><span>{eur(p.q.total)}</span></div>
            </div>
            <p className="dc-sheet-note">Status: {p.q.status}{p.q.note ? " · " + p.q.note : ""}. Sample document, synthetic data.</p>
          </>
        ) : (
          <>
            <div className="dc-sheet-plan"><Plan s={s} d={p.d} /></div>
            <div className="dc-title-block">
              <span>Project<b>{c?.name}, {c?.town}</b></span>
              <span>Drawing<b>{p.d.title}</b></span>
              <span>Revision<b>{p.d.rev} · matches quotation rev {p.d.quoteRev}</b></span>
              <span>Drawn<b>{sel.staffName(s, p.d.by)} · {fmtDate(p.d.date)}</b></span>
              <span>Status<b>{p.d.status}</b></span>
              <span>Changes<b>{p.d.changes.join(", ")}</b></span>
            </div>
            <p className="dc-sheet-note">Illustrative drawing preview. Sample document, synthetic data. Pulse does not open or edit the CAD file.</p>
          </>
        )}
      </div>
    </Drawer>
  );
}
