import { useEffect, useMemo, useState } from "react";
import { Btn, Card, Chip, Empty, SearchField } from "../../components/ui";
import { PdLink, StageChip } from "../kit";
import { goPage } from "../nav";
import { act, eur, fmtDate, sel, usePod } from "../store";
import { PreviewDrawer, type Preview } from "./Docs";
import { Plan } from "./Plan";

const HERO = ["PD-26-2614", "PD-26-2621", "PD-26-2630"];

export function DocumentsTab({ focusLead }: { focusLead?: string }) {
  const s = usePod();
  const [q, setQ] = useState("");
  const [lead, setLead] = useState<string>(focusLead ?? HERO[0]);
  const [preview, setPreview] = useState<Preview | null>(null);
  useEffect(() => { if (focusLead) setLead(focusLead); }, [focusLead]);

  const leads = useMemo(() => {
    const ids = Array.from(new Set(s.quotes.map((x) => x.leadId)));
    const rank = (id: string) => {
      const h = HERO.indexOf(id);
      if (h >= 0) return h;
      const o = sel.orderOf(s, id);
      return (o && !o.released ? 10 : 100) + (sel.quotesOf(s, id).length > 1 ? 0 : 50);
    };
    return ids
      .filter((id) => {
        if (!q.trim()) return true;
        const n = q.toLowerCase();
        return [id, sel.label(s, id), sel.orderOf(s, id)?.id].some((x) => x && x.toLowerCase().includes(n));
      })
      .sort((a, b) => rank(a) - rank(b) || b.localeCompare(a));
  }, [s, q]);

  const l = sel.lead(s, lead);
  const quotes = l ? [...sel.quotesOf(s, l.id)].reverse() : [];
  const drawings = l ? [...sel.drawingsOf(s, l.id)].reverse() : [];
  const vars = l ? s.variations.filter((v) => v.leadId === l.id) : [];
  const threads = l ? sel.threadsOf(s, l.id) : [];
  const o = l ? sel.orderOf(s, l.id) : undefined;

  return (
    <div className="dc-docs">
      <aside className="dc-docs-list">
        <SearchField value={q} onChange={setQ} placeholder="Customer, PD or PF order" />
        <div className="dc-docs-rows">
          {leads.slice(0, 60).map((id) => {
            const lq = sel.latestQuote(s, id);
            const ld = sel.latestDrawing(s, id);
            const ok = lq && ld && ld.quoteRev === lq.rev;
            return (
              <button key={id} type="button" className={"dc-docs-row" + (id === lead ? " is-on" : "")} onClick={() => setLead(id)}>
                <b>{sel.label(s, id)}</b>
                <span><code>{id}</code><Chip tone={ok ? "ok" : "bad"}>{ok ? "Q " + lq?.rev + " = D " + ld?.rev : "Q " + (lq?.rev ?? "-") + " vs D " + (ld?.rev ?? "-")}</Chip></span>
              </button>
            );
          })}
        </div>
      </aside>

      {!l ? <Card><Empty title="Pick a record" /></Card> : (
        <div className="dc-docs-main">
          <Card title={sel.label(s, l.id)} meta={l.id + " · " + l.model + (o ? " · " + o.id : "")} actions={<>
            <StageChip stage={l.stage} />
            <Btn size="sm" onClick={() => act.openRecord(l.id)}>Open record</Btn>
          </>}>
            <h4 className="dc-h4">Quotation revisions <span>Imported from existing quotation system</span></h4>
            <div className="dc-qlist">
              {quotes.map((x) => (
                <button key={x.id} type="button" className="dc-qrow" onClick={() => setPreview({ kind: "quote", q: x })}>
                  <span className="dc-qdoc" aria-hidden="true"><i /><i /><i /><i /></span>
                  <span><b>Rev {x.rev}</b><small>{fmtDate(x.date)} · {x.lines.length} lines{x.note ? " · " + x.note : ""}</small></span>
                  <span className="dc-mono">{eur(x.total)}</span>
                  <Chip tone={x.status === "accepted" ? "ok" : x.status === "superseded" ? "neutral" : "warn"}>{x.status === "sent" ? "Sent, not signed" : x.status}</Chip>
                </button>
              ))}
            </div>

            <h4 className="dc-h4">Drawing revisions <span>PDF exports from AutoCAD and Revit</span></h4>
            {drawings.length === 0 && <p className="pod-dim">No drawings yet.</p>}
            <div className="dc-dgrid">
              {drawings.map((d) => {
                const latestQ = sel.latestQuote(s, l.id);
                const current = d.rev === sel.latestDrawing(s, l.id)?.rev;
                return (
                  <button key={d.id} type="button" className="dc-dcard" onClick={() => setPreview({ kind: "drawing", d })}>
                    <span className="dc-thumb"><Plan s={s} d={d} small /></span>
                    <span className="dc-dmeta">
                      <b>Rev {d.rev} · {d.source}</b>
                      <small>{d.title} · {sel.staffName(s, d.by)} · {fmtDate(d.date)}</small>
                      <span className="dc-dchips">
                        <Chip tone={d.status === "approved" ? "ok" : d.status === "draft" ? "warn" : "neutral"}>{d.status === "draft" ? "Awaiting approval" : d.status}</Chip>
                        <Chip tone={current ? (latestQ?.rev === d.quoteRev ? "ok" : "bad") : "neutral"}>Matches quotation rev {d.quoteRev}</Chip>
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </Card>

          <Card title="Customer change requests" meta={vars.length ? vars.length + " on this record" : "None on this record"}>
            {vars.length === 0 && <p className="pod-dim">No changes requested.</p>}
            {vars.map((v) => (
              <div key={v.id} className="dc-cr">
                <span><b>{v.title}</b><small>{v.detail}</small></span>
                <span className="dc-mono">{v.amount ? "+" + eur(v.amount) : eur(0)}</span>
                <Chip tone={v.status === "signed" ? "ok" : v.status === "rejected" ? "neutral" : "warn"}>{v.status.replace("_", " ")}</Chip>
                {threads[0] && <Btn size="sm" variant="ghost" onClick={() => { act.focus("Inbox", (threads.find((t) => t.channel === "whatsapp") ?? threads[0]).id); goPage("Inbox"); }}>Conversation</Btn>}
              </div>
            ))}
            {o && !o.released && <button type="button" className="pod-rd-link" onClick={() => { act.focus("Design", o.id, "control"); goPage("Design", "control"); }}>Open {o.id} in release control</button>}
            {!o && <p className="pod-dim">No order yet: <PdLink id={l.id} /> is at quotation stage.</p>}
          </Card>
        </div>
      )}
      {preview && <PreviewDrawer p={preview} onClose={() => setPreview(null)} />}
    </div>
  );
}
