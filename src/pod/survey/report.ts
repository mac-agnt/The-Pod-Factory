import { fmtDate, sel } from "../store";
import type { PodState, Survey } from "../types";

/* A print-ready site survey report built from one survey record. It is a
   standalone HTML document with its own light print styles, so it reads the
   same in a browser tab, a PDF printer or an email attachment. */

const esc = (v: unknown) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string);

const abs = (src: string) => (/^(https?:|blob:|data:)/.test(src) ? src : window.location.origin + src);
const m = (n?: number) => (n || n === 0 ? n + " m" : "");

function rows(items: [string, string][]) {
  return items
    .map(([k, v]) => `<tr><th>${esc(k)}</th><td>${v ? esc(v) : '<span class="gap">Not recorded</span>'}</td></tr>`)
    .join("");
}

export function surveyReportHtml(s: PodState, sv: Survey, opts: { forDownload?: boolean } = {}) {
  const l = sel.lead(s, sv.leadId);
  const c = sel.customerOf(s, sv.leadId);
  const ap = s.appointments.find((a) => a.id === sv.appointmentId);
  const d = sv.data;
  const surveyor = sel.staffName(s, sv.surveyor);
  const owner = sel.staffName(s, l?.owner);
  const status = { scheduled: "Scheduled", draft: "Draft in progress", submitted: "Submitted, awaiting office review", reviewed: "Reviewed by the office" }[sv.status];
  const photos = d.photos
    .map((p) => {
      const local = p.src.startsWith("blob:");
      if (local && opts.forDownload) return `<figure><div class="ph-missing">Captured on the tablet, held in the app</div><figcaption>${esc(p.label)}</figcaption></figure>`;
      return `<figure><img src="${esc(abs(p.src))}" alt="${esc(p.label)}"/><figcaption>${esc(p.label)}</figcaption></figure>`;
    })
    .join("");
  const missing = d.missing.length ? d.missing : [];
  return `<!doctype html>
<html lang="en-IE"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/>
<title>Site survey ${esc(sv.leadId)} ${esc(c?.name ?? "")}</title>
<style>
  @page{size:A4;margin:16mm 14mm}
  *{box-sizing:border-box}
  body{margin:0;background:#eeeeec;color:#1c1d1f;font:14px/1.55 -apple-system,BlinkMacSystemFont,"Segoe UI",Helvetica,Arial,sans-serif}
  .page{max-width:820px;margin:24px auto;padding:36px 40px;background:#fff;border-radius:10px}
  header{display:flex;align-items:center;gap:16px;padding-bottom:18px;border-bottom:2px solid #1c1d1f}
  header img{width:56px;height:56px;object-fit:contain}
  header .co{flex:1}
  header .co b{display:block;font-size:19px;letter-spacing:-.2px}
  header .co span{font-size:12px;color:#5d6066}
  header .ref{text-align:right;font-size:12px;color:#5d6066}
  header .ref b{display:block;font-family:"SF Mono",Menlo,Consolas,monospace;font-size:16px;color:#1c1d1f}
  h1{margin:22px 0 4px;font-size:24px;letter-spacing:-.4px}
  .sub{margin:0 0 18px;color:#5d6066}
  .facts{display:grid;grid-template-columns:repeat(3,1fr);gap:10px 18px;margin:0 0 8px;padding:14px 16px;background:#f5f5f3;border-radius:8px}
  .facts div span{display:block;font-size:11px;color:#6b6e74}
  .facts div b{font-weight:600}
  h2{margin:26px 0 8px;font-size:15px;letter-spacing:-.1px;break-after:avoid}
  table{width:100%;border-collapse:collapse;break-inside:avoid}
  th,td{padding:7px 0;text-align:left;vertical-align:top;border-bottom:1px solid #e6e6e3;font-size:13px}
  th{width:38%;font-weight:500;color:#5d6066}
  .gap{color:#a05a12}
  .req{padding:12px 14px;border:1px solid #e6e6e3;border-radius:8px;white-space:pre-wrap}
  .missing{padding:12px 14px;border-radius:8px;background:#fbf1e2;color:#6d3f0b}
  .missing.ok{background:#e8f4ec;color:#12603b}
  .photos{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
  figure{margin:0;break-inside:avoid}
  figure img,.ph-missing{display:block;width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:6px;background:#efefec}
  .ph-missing{display:flex;align-items:center;justify-content:center;padding:8px;text-align:center;font-size:11px;color:#6b6e74}
  figcaption{margin-top:4px;font-size:11.5px;color:#5d6066}
  .sign{display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-top:30px}
  .sign div{padding-top:30px;border-top:1px solid #1c1d1f;font-size:12px;color:#5d6066}
  footer{margin-top:28px;padding-top:12px;border-top:1px solid #e6e6e3;font-size:11px;color:#6b6e74}
  @media print{body{background:#fff}.page{margin:0;padding:0;max-width:none;border-radius:0}}
  @media (max-width:600px){.page{padding:22px 18px;margin:0}.facts{grid-template-columns:1fr 1fr}.photos{grid-template-columns:1fr 1fr}}
</style></head>
<body><div class="page">
<header>
  <img src="${esc(abs("/pod/logo.png"))}" alt="The Pod Factory"/>
  <div class="co"><b>The Pod Factory</b><span>Unit 1, Ballymurphy, Dunshaughlin, Co. Meath, A85 XV12 · 046 902 6911 · thepodfactory.ie</span></div>
  <div class="ref">PD reference<b>${esc(sv.leadId)}</b></div>
</header>
<h1>Site survey report</h1>
<p class="sub">${esc(c?.name ?? "")}, ${esc(c?.town ?? "")}, Co. ${esc(c?.county ?? "")} ${esc(c?.eircode ?? "")}</p>
<div class="facts">
  <div><span>Model</span><b>${esc(l?.model ?? "")}</b></div>
  <div><span>Survey date</span><b>${esc(ap ? fmtDate(ap.date, true) + ", " + ap.time : "Not booked")}</b></div>
  <div><span>Surveyor</span><b>${esc(surveyor)}</b></div>
  <div><span>Status</span><b>${esc(status)}</b></div>
  <div><span>Submitted</span><b>${esc(sv.submittedAt ? fmtDate(sv.submittedAt, true) : "Not yet")}</b></div>
  <div><span>Sales owner</span><b>${esc(owner)}</b></div>
</div>

<h2>Measurements</h2>
<table>${rows([["Plot length", m(d.plotLength)], ["Plot width", m(d.plotWidth)], ["Proposed footprint", d.footprintL && d.footprintW ? d.footprintL + " m by " + d.footprintW + " m" : ""], ["Slope and levels", d.slope ?? ""]])}</table>

<h2>Access</h2>
<table>${rows([["Access route", d.access], ["Road width at entrance", m(d.roadWidth)]])}</table>

<h2>Crane</h2>
<table>${rows([["Crane position", d.crane], ["Distance to footprint", m(d.craneDistance)], ["Overhead lines", d.overhead]])}</table>

<h2>Services</h2>
<table>${rows([["Water", d.water], ["Sewer or septic", d.sewer], ["Electricity", d.electric]])}</table>

<h2>Groundworks</h2>
<table>${rows([["Foundation approach", d.groundworks]])}</table>

<h2>Customer requirements</h2>
<div class="req">${d.requirements ? esc(d.requirements) : '<span class="gap">Not recorded</span>'}</div>

<h2>Information still needed</h2>
<div class="missing${missing.length ? "" : " ok"}">${missing.length ? esc(missing.join(", ")) : "Nothing missing. The survey is complete."}</div>

<h2>Site photographs (${d.photos.length})</h2>
${d.photos.length ? `<div class="photos">${photos}</div>` : '<p class="gap">No photographs attached.</p>'}

<div class="sign"><div>Surveyor: ${esc(surveyor)}</div><div>Reviewed by</div></div>
<footer>Sample report generated by Pulse for The Pod Factory on ${esc(fmtDate(new Date().toISOString(), true))}. All names, measurements and figures are synthetic demonstration data, not a real survey.</footer>
</div></body></html>`;
}

export function downloadSurveyReport(s: PodState, sv: Survey) {
  const blob = new Blob([surveyReportHtml(s, sv, { forDownload: true })], { type: "text/html" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "Survey-" + sv.leadId + ".html";
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function printSurveyReport(s: PodState, sv: Survey) {
  const w = window.open("", "_blank");
  if (!w) {
    downloadSurveyReport(s, sv);
    return;
  }
  w.document.open();
  w.document.write(surveyReportHtml(s, sv));
  w.document.close();
  const go = () => { w.focus(); w.print(); };
  if (w.document.readyState === "complete") window.setTimeout(go, 400);
  else w.addEventListener("load", () => window.setTimeout(go, 200));
}
