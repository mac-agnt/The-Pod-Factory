import { goPage } from "../nav";
import { act, canRelease, eur, fmtDate, sel } from "../store";
import type { Drawing, Order, PodState, Quote, QuoteLine, Variation } from "../types";

/* Design control logic: what an order needs next, its history, and the
   documents Pulse can produce. Reads the store; writes only through act. */

export type StepKey = "import" | "upload" | "approve" | "sign" | "deposit" | "release" | "released";
export interface NextStep { key: StepKey; label: string; hint: string; run?: () => void; who?: string }

export const OPEN_VAR: Variation["status"][] = ["requested", "quoted", "drawing_updated", "approved"];
const nextRev = (r: string) => String.fromCharCode(r.charCodeAt(0) + 1);

export function signedFor(o: Order, q?: Quote) { return !!q && q.status === "accepted" && o.approvals.customer?.rev === q.rev; }
export function approvedFor(o: Order, d?: Drawing) { return !!d && d.status === "approved" && o.approvals.internal?.rev === d.rev; }

/** The one thing this order needs next, in the order a person would do it. */
export function nextStep(s: PodState, o: Order): NextStep {
  const q = sel.latestQuote(s, o.leadId);
  const d = sel.latestDrawing(s, o.leadId);
  const c = sel.customerOf(s, o.leadId);
  const req = s.variations.find((v) => v.leadId === o.leadId && v.status === "requested");
  if (o.released) return { key: "released", label: "Open in manufacturing", hint: "Released " + (o.releasedAt ? fmtDate(o.releasedAt) : "") + " by " + sel.staffName(s, o.releasedBy) + ".", run: () => goPage("Factory", "units") };
  if (req && q) return {
    key: "import", label: "Import quotation rev " + nextRev(q.rev), who: "Laura Keane",
    hint: "Laura has priced \"" + req.title + "\" in the existing quotation system. Pulse reads the new revision; the price comes from that system, not from an agent.",
    run: () => act.importQuoteRevision(o.leadId),
  };
  if (q && (!d || d.quoteRev !== q.rev)) {
    const src = d?.source ?? "AutoCAD";
    return {
      key: "upload", label: "Upload rev " + q.rev + " from " + src + " (Niall)", who: "Niall Brady",
      hint: "Niall updates the drawing in " + src + " and uploads the PDF export. Pulse files it against " + o.leadId + " and checks it matches quotation rev " + q.rev + ".",
      run: () => act.uploadDrawing(o.leadId, "s-niall"),
    };
  }
  if (d && !approvedFor(o, d)) return {
    key: "approve", label: "Approve matching revisions", who: "Richard",
    hint: "Drawing rev " + d.rev + " matches quotation rev " + (q?.rev ?? d.quoteRev) + ". Only an authorised approver can approve it for production.",
    run: () => act.approveDrawing(o.leadId, "s-richard"),
  };
  if (q && !signedFor(o, q)) return {
    key: "sign", label: "Customer signs rev " + q.rev + " (simulated)", who: c?.name,
    hint: "Sent to " + (c?.first ?? "the customer") + "'s portal for e-signature of quotation and drawing rev " + q.rev + ". They can sign there too. Simulated: nothing leaves this demo.",
    run: () => act.customerSign(o.leadId),
  };
  if (o.depositPaid < o.depositDue) return {
    key: "deposit", label: "Chase deposit in Commercial", who: "Gráinne Walsh",
    hint: "The 50% deposit (" + eur(o.depositDue) + ") is not in yet. Gráinne records it in Commercial when it lands.",
    run: () => goPage("Finance", "cash"),
  };
  return {
    key: "release", label: "Release to manufacturing", who: "Richard",
    hint: "Every check passes. Releasing creates the factory units and a production update for the customer.",
    run: canRelease(s, o) ? () => act.release(o.leadId, "s-richard") : undefined,
  };
}

export interface PipeStep { key: string; label: string; done: boolean; now: boolean }
export function pipeline(s: PodState, o: Order): PipeStep[] {
  const q = sel.latestQuote(s, o.leadId);
  const d = sel.latestDrawing(s, o.leadId);
  const req = s.variations.some((v) => v.leadId === o.leadId && v.status === "requested");
  const raw = [
    { key: "import", label: "Quotation" + (q ? " rev " + q.rev : ""), done: !req && !!q },
    { key: "upload", label: "Drawing matches", done: !!q && !!d && d.quoteRev === q.rev },
    { key: "approve", label: "Approved internally", done: approvedFor(o, d) && !!q && d?.quoteRev === q.rev },
    { key: "sign", label: "Customer signed", done: signedFor(o, q) },
    { key: "deposit", label: "Deposit paid", done: o.depositPaid >= o.depositDue },
    { key: "release", label: "Released", done: o.released },
  ];
  const cur = nextStep(s, o).key;
  return raw.map((r) => ({ ...r, now: r.key === cur }));
}

export interface Ev { at: string; actor: string; text: string; kind: string }
/** The order's design history: seeded documents plus everything logged since. */
export function timeline(s: PodState, leadId: string): Ev[] {
  const o = sel.orderOf(s, leadId);
  const before = (iso: string) => iso.slice(0, 10) < s.today;
  const ev: Ev[] = [];
  sel.quotesOf(s, leadId).filter((q) => before(q.date)).forEach((q) => ev.push({ at: q.date + "T09:00:00", actor: "Quotation system", text: "Quotation rev " + q.rev + " imported, " + eur(q.total), kind: "design" }));
  sel.drawingsOf(s, leadId).filter((d) => before(d.date)).forEach((d) => ev.push({ at: d.date + "T14:00:00", actor: sel.staffName(s, d.by), text: "Uploaded drawing rev " + d.rev + " from " + d.source + (d.changes.length ? ": " + d.changes.join(", ") : ""), kind: "design" }));
  s.variations.filter((v) => v.leadId === leadId && before(v.requested)).forEach((v) => ev.push({ at: v.requested + "T11:00:00", actor: sel.label(s, leadId), text: "Asked for " + v.title.toLowerCase() + (v.amount ? " (" + eur(v.amount) + ")" : ""), kind: "comms" }));
  if (o?.approvals.internal && before(o.approvals.internal.at)) ev.push({ at: o.approvals.internal.at.slice(0, 10) + "T16:00:00", actor: sel.staffName(s, o.approvals.internal.by), text: "Approved drawing rev " + o.approvals.internal.rev, kind: "design" });
  if (o?.approvals.customer && before(o.approvals.customer.at)) ev.push({ at: o.approvals.customer.at.slice(0, 10) + "T18:00:00", actor: o.approvals.customer.name, text: "Signed quotation and drawing rev " + o.approvals.customer.rev + " (e-signature)", kind: "design" });
  s.activity.filter((a) => a.leadId === leadId && ["design", "agent", "factory", "comms"].includes(a.kind)).forEach((a) => ev.push({ at: a.at, actor: a.actor, text: a.text, kind: a.kind }));
  return ev.sort((a, b) => b.at.localeCompare(a.at));
}

export interface LineDiff { label: string; before?: number; after?: number; kind: "same" | "added" | "removed" | "changed" }
export function quoteDiff(prev: QuoteLine[] | undefined, next: QuoteLine[]): LineDiff[] {
  const p = new Map((prev ?? []).map((l) => [l.label, l.amount]));
  const out: LineDiff[] = next.map((l) => {
    if (!p.has(l.label)) return { label: l.label, after: l.amount, kind: prev ? "added" : "same" };
    const b = p.get(l.label)!;
    return { label: l.label, before: b, after: l.amount, kind: b === l.amount ? "same" : "changed" };
  });
  (prev ?? []).forEach((l) => { if (!next.some((n) => n.label === l.label)) out.push({ label: l.label, before: l.amount, kind: "removed" }); });
  return out;
}

/** The revision of the quotation a drawing was drawn against. */
export function quoteFor(s: PodState, d: Drawing) { return sel.quotesOf(s, d.leadId).find((q) => q.rev === d.quoteRev); }

const esc = (x: string) => x.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** A print-ready variation order, as a standalone HTML file. */
export function variationOrderHtml(s: PodState, v: Variation): string {
  const l = sel.lead(s, v.leadId);
  const c = sel.customerOf(s, v.leadId);
  const o = sel.orderOf(s, v.leadId);
  const q = v.quoteRev ? sel.quotesOf(s, v.leadId).find((x) => x.rev === v.quoteRev) : sel.latestQuote(s, v.leadId);
  const prior = q ? sel.quotesOf(s, v.leadId).find((x) => x.rev === String.fromCharCode(q.rev.charCodeAt(0) - 1)) : undefined;
  const revised = q && v.quoteRev ? q.total : (o?.contract ?? l?.value ?? 0) + v.amount;
  const before = prior && v.quoteRev ? prior.total : revised - v.amount;
  const logo = window.location.origin + "/pod/logo.png";
  const statusText: Record<Variation["status"], string> = { requested: "Requested, not yet priced", quoted: "Priced, awaiting drawing", drawing_updated: "Drawing updated, awaiting approval", approved: "Approved internally, awaiting customer signature", signed: "Signed by customer", rejected: "Rejected" };
  const row = (k: string, val: string) => "<tr><th>" + esc(k) + "</th><td>" + esc(val) + "</td></tr>";
  return `<!doctype html><html lang="en-IE"><head><meta charset="utf-8"><title>Variation order ${esc(v.id)}</title>
<style>
@page{size:A4;margin:18mm}
body{font-family:"Helvetica Neue",Arial,sans-serif;color:#1d1f1c;margin:0;padding:32px;max-width:780px;margin:auto;font-size:13px;line-height:1.5}
header{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #1d1f1c;padding-bottom:16px;margin-bottom:22px}
header img{height:46px}
header .co{text-align:right;font-size:11.5px;color:#555}
h1{font-size:22px;margin:0 0 4px;letter-spacing:-.3px}
.sub{color:#666;margin:0 0 20px}
table{width:100%;border-collapse:collapse;margin:0 0 18px}
th,td{text-align:left;padding:7px 10px;border-bottom:1px solid #ddd;vertical-align:top}
th{width:36%;color:#555;font-weight:600}
.money td{font-variant-numeric:tabular-nums}
.total td,.total th{font-weight:700;border-top:2px solid #1d1f1c}
.desc{padding:12px 14px;background:#f3f3f0;border-radius:6px;margin:0 0 18px}
.sig{display:grid;grid-template-columns:1fr 1fr;gap:28px;margin-top:34px}
.sig div{border-top:1px solid #1d1f1c;padding-top:6px;font-size:12px;color:#444;min-height:70px}
.note{margin-top:30px;font-size:11px;color:#888;border-top:1px solid #ddd;padding-top:10px}
.stamp{display:inline-block;padding:3px 9px;border:1px solid #1d1f1c;border-radius:4px;font-size:11px;font-weight:700}
</style></head><body>
<header><img src="${logo}" alt="The Pod Factory"><div class="co"><b>The Pod Factory</b><br>Unit 1, Ballymurphy, Dunshaughlin<br>Co. Meath, A85 XV12<br>046 902 6911 · thepodfactory.ie</div></header>
<h1>Variation order ${esc(v.id)}</h1>
<p class="sub">Issued ${esc(fmtDate(new Date().toISOString().slice(0, 10)))} · <span class="stamp">${esc(statusText[v.status])}</span></p>
<table>
${row("Customer", c?.name ?? "")}
${row("Site", [c?.town, c?.county ? "Co. " + c.county : "", c?.eircode].filter(Boolean).join(", "))}
${row("PD reference", v.leadId)}
${row("Order", o?.id ?? "Not yet ordered")}
${row("Home", l?.model ?? "")}
${row("Requested", fmtDate(v.requested))}
</table>
<h3>Change</h3>
<div class="desc"><b>${esc(v.title)}</b><br>${esc(v.detail)}</div>
<table class="money">
${row("Contract before this variation", eur(before))}
${row("This variation", (v.amount >= 0 ? "+" : "") + eur(v.amount))}
<tr class="total"><th>Revised contract total</th><td>${esc(eur(revised))}</td></tr>
</table>
<table>
${row("Quotation revision", v.quoteRev ? "Rev " + v.quoteRev + " (existing quotation system)" : "To be issued")}
${row("Drawing revision", v.drawingRev ? "Rev " + v.drawingRev : "To be updated by the design team")}
${row("Approved by", v.approvedBy ? sel.staffName(s, v.approvedBy) + " (authorised approver)" : "Awaiting internal approval")}
${row("Customer signature", v.signedAt ? "Signed " + fmtDate(v.signedAt) : "Awaiting signature")}
</table>
<p>Production will follow the drawing revision above once this variation order and the matching drawing are signed. Prices are as stated on the quotation revision and include VAT at the applicable rate.</p>
<div class="sig">
<div>For The Pod Factory<br><br>Name: ${esc(v.approvedBy ? sel.staffName(s, v.approvedBy) : "")}<br>Date:</div>
<div>Customer<br><br>Name: ${esc(c?.name ?? "")}<br>Date: ${esc(v.signedAt ? fmtDate(v.signedAt) : "")}</div>
</div>
<p class="note">Sample document, synthetic data. Generated by Pulse for The Pod Factory demonstration. Not a contract.</p>
</body></html>`;
}

export function downloadVariation(s: PodState, v: Variation) {
  const blob = new Blob([variationOrderHtml(s, v)], { type: "text/html" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "Variation-" + v.id + ".html";
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}
