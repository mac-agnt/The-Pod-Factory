import { useSyncExternalStore } from "react";
import type { AgentId, AgentRec, Channel, CustomerUpdate, Id, Lead, Order, PodState, Portal, ReleaseCheck, Stage, Survey, SurveyData, Task, Thread } from "./types";
import { IMG, STATIONS, atISO, buildSeed, dayISO } from "./seed";

/* One shared store for the whole demo. Every workspace and every portal reads
   from it and writes through the actions below, so a change made anywhere
   shows everywhere. State is kept in this browser (localStorage) until Reset. */

const KEY = "pod.state.v4";
type Listener = () => void;
const listeners = new Set<Listener>();

function fresh(): PodState {
  return { ...buildSeed(), portal: "management", portalLead: "PD-26-2609" } as PodState;
}
function load(): PodState {
  try {
    const raw = typeof localStorage !== "undefined" ? localStorage.getItem(KEY) : null;
    if (raw) {
      const s = JSON.parse(raw) as PodState;
      if (s && s.v === 1 && Array.isArray(s.leads)) return s;
    }
  } catch { /* storage blocked: run from memory */ }
  return fresh();
}

let state: PodState = load();
let saveT: number | undefined;
function save() {
  if (typeof window === "undefined") return;
  window.clearTimeout(saveT);
  saveT = window.setTimeout(() => {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* ignore */ }
  }, 120);
}
function commit(next: PodState) {
  state = next;
  save();
  listeners.forEach((l) => l());
}
/** Mutate a deep copy, then publish it. */
function update(fn: (s: PodState) => void) {
  const next = structuredClone(state);
  fn(next);
  commit(next);
}

// Another tab changed the demo: follow it, so two open tabs never fight.
if (typeof window !== "undefined") {
  window.addEventListener("storage", (e) => {
    if (e.key !== KEY) return;
    if (!e.newValue) { state = fresh(); listeners.forEach((l) => l()); return; }
    try { state = JSON.parse(e.newValue) as PodState; listeners.forEach((l) => l()); } catch { /* ignore */ }
  });
}

export const pod = {
  get: () => state,
  subscribe(l: Listener) { listeners.add(l); return () => { listeners.delete(l); }; },
};
export function usePod(): PodState {
  return useSyncExternalStore(pod.subscribe, pod.get, pod.get);
}

/* ── small helpers ─────────────────────────────────────────────────────── */
export const eur = (n: number, dp = 0) => "€" + n.toLocaleString("en-IE", { minimumFractionDigits: dp, maximumFractionDigits: dp });
export const eurK = (n: number) => (Math.abs(n) >= 1e6 ? "€" + (n / 1e6).toFixed(2).replace(/\.?0+$/, "") + "m" : Math.abs(n) >= 1e4 ? "€" + Math.round(n / 1000) + "k" : eur(n));
/** Whole calendar days between a date (or datetime) and today, local time. */
export const daysSince = (iso: string) => {
  const d = new Date(iso.length === 10 ? iso + "T12:00:00" : iso);
  const a = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  const n = new Date();
  return Math.round((Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) - a) / 86400000);
};
export const daysUntil = (iso: string) => -daysSince(iso);
export function fmtDate(iso: string, withDay = false) {
  const d = new Date(iso.length === 10 ? iso + "T12:00:00" : iso);
  return d.toLocaleDateString("en-IE", withDay ? { weekday: "short", day: "numeric", month: "short" } : { day: "numeric", month: "short" });
}
export function fmtTime(iso: string) {
  return new Date(iso).toLocaleTimeString("en-IE", { hour: "2-digit", minute: "2-digit" });
}
export function relDay(iso: string) {
  const n = daysUntil(iso.slice(0, 10));
  return n === 0 ? "Today" : n === 1 ? "Tomorrow" : n === -1 ? "Yesterday" : n < 0 ? -n + " days ago" : n < 7 ? fmtDate(iso, true) : fmtDate(iso);
}
export function ago(iso: string) {
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (m < -1) return "at " + fmtTime(iso);
  if (m < 1) return "just now";
  if (m < 60) return m + " min ago";
  const h = Math.round(m / 60);
  if (h < 24) return h + "h ago";
  const d = Math.round(h / 24);
  return d === 1 ? "yesterday" : d + " days ago";
}

export const STAGE_LABEL: Record<Stage, string> = {
  enquiry: "Enquiry", qualified: "Qualified", showroom: "Showroom", survey: "Survey", quoted: "Quoted", deposit: "Deposit",
  design: "Design sign-off", manufacturing: "Manufacturing", delivery: "Delivery", installation: "Installation",
  handover: "Handover", aftercare: "Aftercare", nurture: "Nurture", lost: "Lost",
};
export const PIPELINE: Stage[] = ["enquiry", "qualified", "showroom", "survey", "quoted", "deposit", "design", "manufacturing", "delivery", "installation", "handover", "aftercare"];
export const CHANNEL_LABEL: Record<Channel, string> = { web: "Website", email: "Email", whatsapp: "WhatsApp", phone: "Phone", estimator: "Estimator", showroom: "Showroom" };
export const AGENT_NAME: Record<AgentId, string> = { sales: "Sales Agent", success: "Customer Success Agent", survey: "Survey Coordinator", design: "Design Controller", factory: "Manufacturing Agent", commercial: "Commercial Agent" };

/* ── lookups ───────────────────────────────────────────────────────────── */
export const sel = {
  lead: (s: PodState, id?: Id) => s.leads.find((l) => l.id === id),
  customer: (s: PodState, id?: Id) => s.customers.find((c) => c.id === id),
  customerOf: (s: PodState, leadId?: Id) => s.customers.find((c) => c.id === s.leads.find((l) => l.id === leadId)?.customerId),
  staff: (s: PodState, id?: Id) => s.staff.find((p) => p.id === id),
  staffName: (s: PodState, id?: Id) => s.staff.find((p) => p.id === id)?.name ?? "Unassigned",
  orderOf: (s: PodState, leadId?: Id) => s.orders.find((o) => o.leadId === leadId),
  quotesOf: (s: PodState, leadId: Id) => s.quotes.filter((q) => q.leadId === leadId).sort((a, b) => a.rev.localeCompare(b.rev)),
  drawingsOf: (s: PodState, leadId: Id) => s.drawings.filter((d) => d.leadId === leadId).sort((a, b) => a.rev.localeCompare(b.rev)),
  latestQuote: (s: PodState, leadId: Id) => sel.quotesOf(s, leadId).filter((q) => q.status !== "superseded").pop() || sel.quotesOf(s, leadId).pop(),
  latestDrawing: (s: PodState, leadId: Id) => sel.drawingsOf(s, leadId).filter((d) => d.status !== "superseded").pop() || sel.drawingsOf(s, leadId).pop(),
  unitsOf: (s: PodState, leadId: Id) => s.units.filter((u) => u.leadId === leadId),
  installOf: (s: PodState, leadId: Id) => s.installs.find((i) => i.leadId === leadId),
  threadsOf: (s: PodState, leadId: Id) => s.threads.filter((t) => t.leadId === leadId),
  label: (s: PodState, leadId?: Id) => {
    const c = sel.customerOf(s, leadId);
    return c ? c.name : leadId ?? "";
  },
  /** High-intent buyers nobody has spoken to for five days or more. */
  neglected: (s: PodState) => s.leads.filter((l) => l.intent >= 80 && !["lost", "nurture", "manufacturing", "delivery", "installation", "handover", "aftercare", "design", "deposit"].includes(l.stage) && daysSince(l.lastContact) >= 5),
  awaitingSurveyResponse: (s: PodState) => s.leads.filter((l) => l.flags?.includes("awaiting_response")),
  openTasks: (s: PodState) => s.tasks.filter((t) => t.status === "open"),
  pendingRecs: (s: PodState) => s.recs.filter((r) => r.status === "pending"),
  blockedUnits: (s: PodState) => s.units.filter((u) => u.status === "blocked" || u.status === "qc_hold"),
  blockedInstalls: (s: PodState) => s.installs.filter((i) => i.status === "blocked"),
  pendingUpdates: (s: PodState) => s.updates.filter((u) => u.status === "pending"),
  unanswered: (s: PodState) => s.threads.filter((t) => t.status !== "answered" && t.messages[t.messages.length - 1]?.from === "customer"),
};

export interface CheckResult { key: ReleaseCheck | "no_open_change"; label: string; ok: boolean; detail: string }

/** Everything that must be true before a home can be released to the factory. */
export function releaseChecks(s: PodState, o: Order): CheckResult[] {
  const q = sel.latestQuote(s, o.leadId);
  const d = sel.latestDrawing(s, o.leadId);
  const open = s.variations.filter((v) => v.leadId === o.leadId && ["requested", "quoted", "drawing_updated", "approved"].includes(v.status));
  const match = !!q && !!d && d.quoteRev === q.rev;
  return [
    { key: "deposit", label: "50% deposit received", ok: o.depositPaid >= o.depositDue, detail: eur(o.depositPaid) + " of " + eur(o.depositDue) },
    { key: "no_open_change", label: "No open change requests", ok: open.length === 0, detail: open.length ? open.map((v) => v.title + (v.amount ? " (+" + eur(v.amount) + ")" : "")).join(", ") : "All variations closed" },
    { key: "drawing_matches", label: "Drawing matches quotation", ok: match, detail: q && d ? (match ? "Quotation rev " + q.rev + " = drawing rev " + d.rev : "Quotation is rev " + q.rev + ", drawing rev " + d.rev + " matches rev " + d.quoteRev) : "Missing quotation or drawing" },
    { key: "internal_approval", label: "Drawing approved internally", ok: match && !!d && d.status === "approved" && o.approvals.internal?.rev === d.rev, detail: !match ? "Needs a drawing that matches rev " + (q?.rev ?? "?") : o.approvals.internal && d && o.approvals.internal.rev === d.rev ? "Approved by " + sel.staffName(s, o.approvals.internal.by) : "Waiting on an authorised approver" },
    { key: "customer_signoff", label: "Customer signed this revision", ok: !!q && q.status === "accepted" && o.approvals.customer?.rev === q.rev, detail: o.approvals.customer && q && o.approvals.customer.rev === q.rev ? "Signed " + fmtDate(o.approvals.customer.at) : "Not signed for rev " + (q?.rev ?? "?") },
    { key: "materials", label: "Long-lead materials ordered", ok: true, detail: "Steel and windows on order" },
  ];
}
export const canRelease = (s: PodState, o: Order) => !o.released && releaseChecks(s, o).every((c) => c.ok);

/* ── internal helpers that write ───────────────────────────────────────── */
function nid(s: PodState, p: string) { s.seq += 1; return p + s.seq; }
function log(s: PodState, actor: string, text: string, kind: PodState["activity"][number]["kind"], leadId?: Id) {
  s.activity.unshift({ id: nid(s, "a"), at: new Date().toISOString(), actor, text, kind, leadId });
  if (s.activity.length > 200) s.activity.length = 200;
}
function addTask(s: PodState, t: Omit<Task, "id" | "status">) {
  const task: Task = { ...t, id: nid(s, "t"), status: "open" };
  s.tasks.unshift(task);
  return task;
}
function leadOf(s: PodState, id: Id) { return s.leads.find((l) => l.id === id)!; }
function custName(s: PodState, leadId: Id) { return sel.customerOf(s, leadId)?.name ?? leadId; }
function firstName(s: PodState, leadId: Id) { return sel.customerOf(s, leadId)?.first ?? ""; }
function threadFor(s: PodState, leadId: Id, channel: "email" | "whatsapp", subject: string): Thread {
  let t = s.threads.find((x) => x.leadId === leadId && x.channel === channel);
  if (!t) {
    t = { id: nid(s, "th"), leadId, channel, subject, status: "open", messages: [] };
    s.threads.unshift(t);
  }
  return t;
}
function sendOn(s: PodState, t: Thread, who: string, text: string) {
  t.messages.push({ id: nid(s, "m"), from: "staff", who, at: new Date().toISOString(), text, channel: t.channel });
  t.status = "answered";
  t.draft = undefined;
  const l = leadOf(s, t.leadId);
  l.lastContact = dayISO(0);
  l.flags = (l.flags || []).filter((f) => f !== "neglected");
}
function queueUpdate(s: PodState, leadId: Id, title: string, body: string, source: string, milestone?: string, photo?: string) {
  const u: CustomerUpdate = { id: nid(s, "u"), leadId, title, body, source, milestone, photo, at: new Date().toISOString(), status: "pending" };
  s.updates.unshift(u);
  s.recs.unshift({ id: nid(s, "r"), agent: "success", kind: "update", leadId, status: "pending", at: u.at,
    title: "Publish \"" + title + "\" to " + custName(s, leadId) + "'s portal", detail: "Triggered by " + source + ". Checked against publishing rules: no prices, dates or internal notes. Needs a person to approve before the customer sees it.", draft: u.id });
  return u;
}

/* ── actions ───────────────────────────────────────────────────────────── */
export const act = {
  /** Back to this morning: clears the saved demo and reloads, so Pulse's own state starts fresh too. */
  reset() {
    try { localStorage.removeItem(KEY); } catch { /* ignore */ }
    commit(fresh());
    if (typeof window !== "undefined") window.setTimeout(() => window.location.reload(), 60);
  },
  setPortal(p: Portal, lead?: Id) { update((s) => { s.portal = p; if (lead) s.portalLead = lead; }); },
  openRecord(id?: Id) { update((s) => { s.record = id; }); },
  focus(page: string, id?: Id, tab?: string) { update((s) => { s.focus = { page, id, tab, n: (s.focus?.n || 0) + 1 }; }); },

  /* sales */
  assign(leadId: Id, owner: Id) {
    update((s) => {
      const l = leadOf(s, leadId);
      l.owner = owner;
      log(s, "Richard", "Assigned " + custName(s, leadId) + " to " + sel.staffName(s, owner), "sales", leadId);
    });
  },
  setNext(leadId: Id, action: string, due: string) {
    update((s) => { const l = leadOf(s, leadId); l.nextAction = action; l.nextDue = due; });
  },
  setStage(leadId: Id, stage: Stage, reason?: string) {
    update((s) => {
      const l = leadOf(s, leadId);
      l.stage = stage;
      if (stage === "lost") { l.lostReason = reason || "Not specified"; l.nextAction = undefined; }
      if (stage === "nurture") l.nurture = { sequence: reason || "Planning in progress", step: 1, of: 6, nextSend: dayISO(7) };
      log(s, "Laura Keane", "Moved " + custName(s, leadId) + " to " + STAGE_LABEL[stage] + (reason ? " (" + reason + ")" : ""), "sales", leadId);
    });
  },
  reactivate(leadId: Id) {
    update((s) => {
      const l = leadOf(s, leadId);
      l.stage = "qualified"; l.lostReason = undefined; l.nurture = undefined; l.owner = l.owner || "s-laura";
      l.nextAction = "Reactivation call"; l.nextDue = dayISO(1); l.intent = Math.max(l.intent, 55);
      log(s, "Sales Agent", "Reactivated " + custName(s, leadId) + " from the lost and nurture list", "sales", leadId);
    });
  },
  logContact(leadId: Id, note: string, by = "Laura Keane") {
    update((s) => {
      const l = leadOf(s, leadId);
      l.lastContact = dayISO(0); l.notes.unshift(note);
      l.flags = (l.flags || []).filter((f) => f !== "neglected");
      log(s, by, "Logged contact with " + custName(s, leadId) + ": " + note, "sales", leadId);
    });
  },
  /** Turn an inbox enquiry into a new PD record, or link it to an existing one. */
  convertEnquiry(enqId: Id, owner = "s-laura"): Id {
    let created = "";
    update((s) => {
      const e = s.enquiries.find((x) => x.id === enqId)!;
      const max = Math.max(...s.leads.map((l) => Number(l.id.slice(6)) || 0));
      created = "PD-26-" + (max + 1);
      const [first, ...rest] = e.from.split(" ");
      const cid = nid(s, "c-n");
      s.customers.push({ id: cid, first, name: e.from, town: e.town || "", county: "", eircode: "", phone: e.contact.includes("@") ? "" : e.contact, email: e.contact.includes("@") ? e.contact : "" });
      void rest;
      s.leads.unshift({ id: created, customerId: cid, stage: "enquiry", model: e.model || "Pod 72 · 3 bed", beds: 3, sqm: 77, value: 0, source: e.channel, owner, created: dayISO(0), lastContact: dayISO(0),
        intent: e.channel === "estimator" ? 62 : 48, signals: [{ label: "Enquiry via " + CHANNEL_LABEL[e.channel], points: 8 }].concat(e.channel === "estimator" ? [{ label: "Completed budget estimator", points: 14 }] : []),
        planning: "Not started", budget: "To confirm", notes: [e.text], nextAction: "First call", nextDue: dayISO(0) });
      e.status = "linked"; e.leadId = created;
      s.totals.pdYear += 1;
      addTask(s, { title: "First call to " + e.from, leadId: created, owner, due: dayISO(0), priority: "Medium", source: "Enquiry inbox", area: "sales" });
      log(s, sel.staffName(s, owner), "Created " + created + " for " + e.from + " from " + CHANNEL_LABEL[e.channel], "sales", created);
    });
    return created;
  },
  linkDuplicate(enqId: Id, leadId: Id) {
    update((s) => {
      const e = s.enquiries.find((x) => x.id === enqId)!;
      e.status = "duplicate"; e.leadId = leadId;
      const l = leadOf(s, leadId);
      l.notes.unshift("New " + CHANNEL_LABEL[e.channel] + " message merged: " + e.text);
      l.intent = Math.min(99, l.intent + 2);
      log(s, "Sales Agent", "Merged a duplicate enquiry into " + leadId + " (" + custName(s, leadId) + ")", "sales", leadId);
    });
  },
  bookShowroom(leadId: Id, date: string, time: string, host: Id) {
    update((s) => {
      s.appointments.push({ id: nid(s, "ap"), kind: "showroom", leadId, date, time, host, status: "booked", prep: [{ label: "Pull PD record and estimator result", done: true }, { label: "Print floor plan for chosen model", done: false }, { label: "Finance options sheet", done: false }] });
      const l = leadOf(s, leadId);
      if (["enquiry", "qualified", "nurture"].includes(l.stage)) l.stage = "showroom";
      l.nextAction = "Showroom visit " + fmtDate(date, true) + " " + time; l.nextDue = date; l.lastContact = dayISO(0);
      const t = threadFor(s, leadId, "whatsapp", "Showroom visit");
      sendOn(s, t, sel.staffName(s, host), "Hi " + firstName(s, leadId) + ", you're booked in to our Dunshaughlin showroom on " + fmtDate(date, true) + " at " + time + ". " + sel.staffName(s, host).split(" ")[0] + " will meet you. Unit 1, Ballymurphy, A85 XV12. Reply here if you need to move it.");
      log(s, "Laura Keane", "Booked a showroom visit for " + custName(s, leadId) + " on " + fmtDate(date, true), "sales", leadId);
    });
  },
  togglePrep(appId: Id, i: number) {
    update((s) => { const a = s.appointments.find((x) => x.id === appId)!; a.prep[i].done = !a.prep[i].done; });
  },
  bookSurvey(leadId: Id, date: string, time: string) {
    update((s) => {
      const apId = nid(s, "ap");
      s.appointments.push({ id: apId, kind: "survey", leadId, date, time, host: "s-ciaran", status: "booked", prep: [{ label: "Planning map and site photos reviewed", done: false }, { label: "Crane route checked on map", done: false }, { label: "Customer reminded by WhatsApp", done: false }] });
      s.surveys.push({ id: nid(s, "sv"), leadId, appointmentId: apId, surveyor: "s-ciaran", status: "scheduled", data: { photos: [], access: "", crane: "", overhead: "", water: "", sewer: "", electric: "", groundworks: "", requirements: "", missing: [] } });
      const l = leadOf(s, leadId); l.stage = "survey"; l.nextAction = "Site survey " + fmtDate(date, true); l.nextDue = date;
      log(s, "Laura Keane", "Booked a site survey for " + custName(s, leadId), "survey", leadId);
    });
  },

  /* surveys */
  saveSurvey(id: Id, patch: Partial<SurveyData>) {
    update((s) => {
      const sv = s.surveys.find((x) => x.id === id)!;
      sv.data = { ...sv.data, ...patch };
      if (sv.status === "scheduled") sv.status = "draft";
    });
  },
  /** Surveyor submits from the tablet: the office follow-up starts on its own. */
  submitSurvey(id: Id) {
    update((s) => {
      const sv = s.surveys.find((x) => x.id === id)!;
      const d = sv.data;
      const missing: string[] = [];
      if (!d.footprintL || !d.footprintW) missing.push("Footprint measurements");
      if (!d.crane) missing.push("Crane position");
      if (!d.sewer) missing.push("Sewer or septic details");
      if (!d.photos.length) missing.push("Site photographs");
      d.missing = missing;
      sv.status = "submitted"; sv.submittedAt = new Date().toISOString();
      const l = leadOf(s, sv.leadId);
      l.flags = Array.from(new Set((l.flags || []).concat("awaiting_response")));
      l.nextAction = "Send survey findings"; l.nextDue = dayISO(1);
      const ap = s.appointments.find((a) => a.id === sv.appointmentId); if (ap) ap.status = "done";
      const name = custName(s, sv.leadId);
      addTask(s, { title: "Review survey and send findings to " + name, leadId: sv.leadId, owner: l.owner || "s-laura", due: dayISO(1), priority: "High", source: "Survey Coordinator", area: "survey" });
      if (d.crane) addTask(s, { title: "Check crane plan: " + d.crane, leadId: sv.leadId, owner: "s-dermot", due: dayISO(3), priority: "Medium", source: "Survey Coordinator", area: "install" });
      const t = threadFor(s, sv.leadId, "email", "Your site survey");
      const size = d.footprintL && d.footprintW ? d.footprintL + " m by " + d.footprintW + " m" : "the agreed footprint";
      t.draft = {
        text: "Hi " + firstName(s, sv.leadId) + ", thanks for having Ciarán out today. Your site takes " + size + " comfortably" + (d.access ? ", and access is " + d.access.toLowerCase() : "") + ". " + (d.crane ? "We'll lift your home in with a " + d.crane.toLowerCase().replace(/^an? /, "") + ". " : "") + (d.sewer ? "On services: " + d.sewer.toLowerCase() + ". " : "") + "Your quotation with groundworks itemised will follow from Laura. If anything on site changes before then, just reply here.",
        by: "Survey Coordinator", sources: ["Survey " + sv.id + " submitted by Ciarán Moran", "Approved product information"], guard: ["No price quoted by the agent", "No planning advice given", missing.length ? "Missing: " + missing.join(", ") : "Survey complete"],
      };
      t.deadline = atISO(1, "17:00"); t.assignee = l.owner || "s-laura"; t.status = "open";
      s.recs.unshift({ id: nid(s, "r"), agent: "survey", kind: "chase_survey", leadId: sv.leadId, status: "pending", at: new Date().toISOString(),
        title: "Survey for " + name + " is in: reply drafted", detail: (missing.length ? "Missing: " + missing.join(", ") + ". " : "Nothing missing. ") + "Task created for " + sel.staffName(s, l.owner || "s-laura") + " and a customer reply drafted from the survey." });
      s.runs.unshift({ id: nid(s, "run"), agent: "survey", at: new Date().toISOString(), summary: "Processed survey for " + name + ": 1 task, 1 draft reply" + (missing.length ? ", " + missing.length + " gaps" : ""), items: 1, ok: true });
      log(s, "Ciarán Moran", "Submitted the site survey for " + name + " from the tablet", "survey", sv.leadId);
      log(s, "Survey Coordinator", "Created a follow-up task and drafted the customer response for " + name, "agent", sv.leadId);
    });
  },
  reviewSurvey(id: Id) {
    update((s) => { const sv = s.surveys.find((x) => x.id === id)!; sv.status = "reviewed"; log(s, "Laura Keane", "Reviewed the survey for " + custName(s, sv.leadId), "survey", sv.leadId); });
  },

  /* communications */
  sendDraft(threadId: Id, text?: string, who = "Emma Farrell") {
    update((s) => {
      const t = s.threads.find((x) => x.id === threadId)!;
      const body = text ?? t.draft?.text ?? "";
      sendOn(s, t, who, body);
      const l = leadOf(s, t.leadId);
      if (l.flags?.includes("awaiting_response") && /survey/i.test(t.subject + (t.draft?.by ?? "") + body)) {
        l.flags = l.flags.filter((f) => f !== "awaiting_response");
        s.tasks.filter((k) => k.leadId === t.leadId && k.area === "survey").forEach((k) => (k.status = "done"));
        if (l.stage === "survey") l.stage = "quoted";
      }
      s.recs.filter((r) => r.leadId === t.leadId && (r.kind === "reply" || r.kind === "chase_survey") && r.status === "pending").forEach((r) => (r.status = "done"));
      log(s, who, "Sent " + (t.channel === "whatsapp" ? "a WhatsApp" : "an email") + " to " + custName(s, t.leadId) + " (simulated)", "comms", t.leadId);
    });
  },
  editDraft(threadId: Id, text: string) {
    update((s) => { const t = s.threads.find((x) => x.id === threadId)!; if (t.draft) t.draft.text = text; else t.draft = { text, by: "Emma Farrell", sources: [], guard: [] }; });
  },
  assignThread(threadId: Id, who: Id) {
    update((s) => { const t = s.threads.find((x) => x.id === threadId)!; t.assignee = who; log(s, "Emma Farrell", "Assigned the " + t.subject + " conversation to " + sel.staffName(s, who), "comms", t.leadId); });
  },
  escalateThread(threadId: Id) {
    update((s) => {
      const t = s.threads.find((x) => x.id === threadId)!; t.status = "escalated"; t.assignee = "s-richard";
      addTask(s, { title: "Escalated: " + t.subject + " (" + custName(s, t.leadId) + ")", leadId: t.leadId, owner: "s-richard", due: dayISO(0), priority: "High", source: "Customer Success", area: "service" });
      log(s, "Emma Farrell", "Escalated " + custName(s, t.leadId) + "'s conversation to Richard", "comms", t.leadId);
    });
  },
  addNote(threadId: Id, text: string, who = "Emma Farrell") {
    update((s) => { const t = s.threads.find((x) => x.id === threadId)!; t.messages.push({ id: nid(s, "m"), from: "staff", who, at: new Date().toISOString(), text, channel: t.channel, internal: true }); });
  },
  /** A customer writes in from their portal. */
  customerAsk(leadId: Id, text: string) {
    update((s) => {
      const t = threadFor(s, leadId, "email", "Question from the portal");
      t.messages.push({ id: nid(s, "m"), from: "customer", who: custName(s, leadId), at: new Date().toISOString(), text, channel: "email" });
      t.status = "open"; t.deadline = atISO(1, "12:00"); t.assignee = t.assignee || "s-emma";
      t.draft = { text: "Hi " + firstName(s, leadId) + ", thanks for your question. I'm checking with the team and will come back to you by tomorrow lunchtime. Emma", by: "Customer Success agent", sources: ["Customer portal"], guard: ["Holding reply: no commitments made"] };
      log(s, custName(s, leadId), "Asked a question from the customer portal", "comms", leadId);
    });
  },

  /* design control */
  importQuoteRevision(leadId: Id) {
    update((s) => {
      const v = s.variations.find((x) => x.leadId === leadId && x.status === "requested");
      const prev = sel.latestQuote(s, leadId)!;
      const rev = String.fromCharCode(prev.rev.charCodeAt(0) + 1);
      prev.status = "superseded";
      const amount = v?.amount ?? 0;
      s.quotes.push({ id: "q-" + leadId.slice(6) + "-" + rev, leadId, rev, date: dayISO(0), total: prev.total + amount, lines: prev.lines.concat(v ? [{ label: v.title, amount }] : []), status: "sent", source: "Existing quotation system", note: v ? "Variation " + v.id : undefined });
      if (v) { v.status = "quoted"; v.quoteRev = rev; }
      const o = sel.orderOf(s, leadId); if (o) o.contract = prev.total + amount;
      const d = sel.latestDrawing(s, leadId);
      s.recs.unshift({ id: nid(s, "r"), agent: "design", kind: "block_release", leadId, status: "pending", at: new Date().toISOString(),
        title: "Mismatch on " + (o?.id ?? leadId) + ": quotation rev " + rev + " has no matching drawing", detail: "Quotation rev " + rev + " adds " + eur(amount) + " (" + (v?.title ?? "change") + ") but the approved drawing is still rev " + (d?.rev ?? "?") + ". Manufacturing release is blocked until a matching drawing is uploaded, approved and signed. Pulse will not change the CAD file.", impact: eur(amount) + " variation" });
      addTask(s, { title: "Update drawing to rev " + rev + " for " + custName(s, leadId), leadId, owner: "s-niall", due: dayISO(1), priority: "High", source: "Design Controller", area: "design" });
      s.tasks.filter((t) => t.leadId === leadId && /Price .*variation/.test(t.title)).forEach((t) => (t.status = "done"));
      log(s, "Quotation system", "Imported quotation rev " + rev + " for " + custName(s, leadId) + " (+" + eur(amount) + ")", "design", leadId);
      log(s, "Design Controller", "Blocked manufacturing release: drawing rev " + (d?.rev ?? "?") + " does not match quotation rev " + rev, "agent", leadId);
    });
  },
  uploadDrawing(leadId: Id, by = "s-niall") {
    update((s) => {
      const q = sel.latestQuote(s, leadId)!;
      const prev = sel.latestDrawing(s, leadId);
      if (prev) prev.status = "superseded";
      const v = s.variations.find((x) => x.leadId === leadId && x.status === "quoted");
      s.drawings.push({ id: "d-" + leadId.slice(6) + "-" + q.rev, leadId, rev: q.rev, title: prev?.title ?? "GA plan", date: dayISO(0), by, status: "draft", quoteRev: q.rev, changes: v ? [v.title] : ["Revision to match quotation"], source: prev?.source ?? "AutoCAD" });
      if (v) { v.status = "drawing_updated"; v.drawingRev = q.rev; }
      s.tasks.filter((t) => t.leadId === leadId && /Update drawing/.test(t.title)).forEach((t) => (t.status = "done"));
      addTask(s, { title: "Approve drawing rev " + q.rev + " for " + custName(s, leadId), leadId, owner: "s-richard", due: dayISO(0), priority: "High", source: "Design Controller", area: "design" });
      log(s, sel.staffName(s, by), "Uploaded drawing rev " + q.rev + " (PDF export from " + (prev?.source ?? "AutoCAD") + ")", "design", leadId);
    });
  },
  approveDrawing(leadId: Id, by = "s-richard") {
    update((s) => {
      const d = sel.latestDrawing(s, leadId)!;
      d.status = "approved";
      const o = sel.orderOf(s, leadId)!;
      o.approvals.internal = { by, at: new Date().toISOString(), rev: d.rev };
      s.variations.filter((v) => v.leadId === leadId && v.status === "drawing_updated").forEach((v) => { v.status = "approved"; v.approvedBy = by; });
      s.tasks.filter((t) => t.leadId === leadId && /Approve drawing/.test(t.title)).forEach((t) => (t.status = "done"));
      s.recs.filter((r) => r.leadId === leadId && r.agent === "design" && r.status === "pending").forEach((r) => (r.status = "done"));
      log(s, sel.staffName(s, by), "Approved drawing rev " + d.rev + " and quotation rev " + d.quoteRev + " for " + custName(s, leadId), "design", leadId);
      queueUpdate(s, leadId, "Your updated drawings are ready to sign", "Rev " + d.rev + " of your drawings matches your updated quotation. Please review and sign both in your portal.", "Internal approval of rev " + d.rev, "Design", IMG.pod72);
    });
  },
  /** Simulated e-signature by the customer (from the portal or the office). */
  customerSign(leadId: Id) {
    update((s) => {
      const q = sel.latestQuote(s, leadId)!;
      const o = sel.orderOf(s, leadId)!;
      q.status = "accepted";
      const c = sel.customerOf(s, leadId)!;
      o.approvals.customer = { at: new Date().toISOString(), name: c.name, rev: q.rev };
      s.variations.filter((v) => v.leadId === leadId && v.status === "approved").forEach((v) => { v.status = "signed"; v.signedAt = dayISO(0); });
      s.updates.filter((u) => u.leadId === leadId && u.status === "pending" && /sign/i.test(u.title)).forEach((u) => (u.status = "published"));
      s.recs.filter((r) => r.leadId === leadId && r.kind === "update" && r.status === "pending").forEach((r) => (r.status = "done"));
      log(s, c.name, "Signed quotation and drawing rev " + q.rev + " (simulated e-signature)", "design", leadId);
    });
  },
  release(leadId: Id, by = "s-richard") {
    update((s) => {
      const o = sel.orderOf(s, leadId)!;
      if (!releaseChecks(s, o).every((c) => c.ok)) return;
      o.released = true; o.releasedAt = new Date().toISOString(); o.releasedBy = by;
      const l = leadOf(s, leadId); l.stage = "manufacturing"; l.nextAction = "In production"; l.nextDue = o.deliveryWeek;
      const d = sel.latestDrawing(s, leadId)!;
      const n = l.sqm > 70 ? 2 : 1;
      for (let i = 0; i < n; i++) {
        s.units.push({ id: "PF-U-" + o.id.slice(3) + "-" + "AB"[i], orderId: o.id, leadId, label: "Module " + "AB"[i] + " of " + n, station: 0, status: "queued", stationStart: atISO(1, "07:30"), estDone: atISO(2 + i, "15:00"), planDone: atISO(2 + i, "15:00"), materials: ["Steel sections (MFC)", "Windows and doors", "Kitchen units", "Cladding", "Insulation"].map((item) => ({ item, ok: true })), drawingRev: d.rev, history: [], issues: [] });
      }
      addTask(s, { title: "Schedule " + o.id + " onto steel framing", leadId, owner: "s-paddy", due: dayISO(1), priority: "Medium", source: "Release", area: "factory" });
      log(s, sel.staffName(s, by), "Released " + o.id + " to manufacturing with drawing rev " + d.rev, "factory", leadId);
      queueUpdate(s, leadId, "Your home is going into production", "Your signed drawings are now with our factory team in Dunshaughlin. We'll share photos as each stage is finished.", "Manufacturing release", "Production", IMG.frame);
    });
  },

  /* factory */
  completeStation(unitId: Id, by: Id, note?: string) {
    update((s) => {
      const u = s.units.find((x) => x.id === unitId)!;
      if (u.status === "blocked" || u.station >= STATIONS.length) return;
      const st = STATIONS[u.station];
      u.history.push({ station: st.name, by, at: new Date().toISOString(), note });
      u.actualDone = new Date().toISOString();
      u.station += 1;
      u.stationStart = new Date().toISOString();
      u.estDone = atISO(1, "15:00"); u.planDone = atISO(1, "15:00");
      u.status = u.station >= STATIONS.length ? "dispatched" : u.station === STATIONS.length - 1 ? "ready" : "in_progress";
      const next = STATIONS[u.station];
      log(s, sel.staffName(s, by), "Completed " + st.name.toLowerCase() + " on " + u.id + " (scanned)", "factory", u.leadId);
      if (next) {
        addTask(s, { title: "Handover: " + u.id + " ready for " + next.name.toLowerCase(), leadId: u.leadId, owner: next.lead, due: dayISO(0), priority: "Medium", source: st.name + " station", area: "factory" });
      }
      const name = custName(s, u.leadId);
      const first = firstName(s, u.leadId);
      const milestones: Record<string, [string, string, string?]> = {
        steel: ["Your steel frame is built", "The light gauge steel frame for " + u.label.toLowerCase() + " is built and checked.", IMG.frame],
        walls: ["Walls and roof are on", "Hi " + first + ", " + u.label.toLowerCase() + " now has its walls and roof. It's starting to look like home.", IMG.pod72b],
        mep: ["Electrics and plumbing are in", "Our electrician and plumber have finished the first fix in " + u.label.toLowerCase() + ", and it's been tested.", IMG.frame],
        finish: ["Your home is fitted out", "Kitchen, bathroom, joinery and cladding are complete on " + u.label.toLowerCase() + ".", IMG.pod52hero],
        qc: ["Your home passed inspection", u.label + " passed our quality inspection against your signed drawings.", IMG.pod72],
      };
      const m = milestones[st.id];
      if (m) queueUpdate(s, u.leadId, m[0], m[1], "Station complete: " + st.name + " on " + u.id, st.name, m[2]);
      if (st.id === "dispatch") {
        const all = s.units.filter((x) => x.leadId === u.leadId).every((x) => x.status === "dispatched");
        if (all) { const l = leadOf(s, u.leadId); l.stage = "delivery"; }
      }
      void name;
    });
  },
  reportIssue(unitId: Id, text: string, by: Id, photo?: string) {
    update((s) => {
      const u = s.units.find((x) => x.id === unitId)!;
      u.issues.unshift({ id: nid(s, "iss"), text, at: new Date().toISOString(), by, open: true, photo });
      u.status = "qc_hold";
      addTask(s, { title: "Resolve issue on " + u.id + ": " + text, leadId: u.leadId, owner: "s-darius", due: dayISO(0), priority: "High", source: sel.staffName(s, by), area: "factory" });
      log(s, sel.staffName(s, by), "Reported an issue on " + u.id + ": " + text, "factory", u.leadId);
    });
  },
  resolveIssue(unitId: Id, issueId: Id, by = "s-darius") {
    update((s) => {
      const u = s.units.find((x) => x.id === unitId)!;
      const i = u.issues.find((x) => x.id === issueId); if (i) i.open = false;
      if (!u.issues.some((x) => x.open) && u.status === "qc_hold") u.status = "in_progress";
      log(s, sel.staffName(s, by), "Closed rework on " + u.id, "factory", u.leadId);
    });
  },
  unblock(unitId: Id, how: string) {
    update((s) => {
      const u = s.units.find((x) => x.id === unitId)!;
      u.status = "in_progress"; u.blocked = undefined; u.estDone = atISO(1, "15:00");
      log(s, "Paddy Reilly", "Unblocked " + u.id + ": " + how, "factory", u.leadId);
    });
  },
  toggleMaterial(unitId: Id, i: number) {
    update((s) => { const u = s.units.find((x) => x.id === unitId)!; u.materials[i].ok = !u.materials[i].ok; });
  },

  /* delivery and installation */
  toggleCheck(installId: Id, key: string, by = "Dermot Hughes") {
    update((s) => {
      const ins = s.installs.find((x) => x.id === installId)!;
      const c = ins.checks.find((x) => x.key === key)!;
      c.done = !c.done;
      if (c.done) c.evidence = c.evidence || "Confirmed by " + by + " " + fmtDate(dayISO(0));
      const allDone = ins.checks.every((x) => x.done);
      if (["planned", "blocked", "ready"].includes(ins.status)) ins.status = allDone ? "ready" : ins.status === "planned" ? "planned" : "blocked";
      if (key === "payment" && c.done) {
        const o = s.orders.find((x) => x.id === ins.orderId)!;
        const p = o.payments[1]; if (p && p.status !== "paid") { p.status = "paid"; o.received += p.amount; }
        s.tasks.filter((t) => t.leadId === ins.leadId && /30% delivery payment/.test(t.title)).forEach((t) => (t.status = "done"));
      }
      if (key === "pad" && c.done) s.tasks.filter((t) => t.leadId === ins.leadId && /pad sign-off/.test(t.title)).forEach((t) => (t.status = "done"));
      log(s, by, (c.done ? "Confirmed " : "Reopened ") + c.label.toLowerCase() + " for " + custName(s, ins.leadId), "install", ins.leadId);
      if (allDone && ins.status === "ready") log(s, "Manufacturing Agent", "Installation for " + custName(s, ins.leadId) + " is clear to go", "agent", ins.leadId);
    });
  },
  advanceInstall(installId: Id) {
    update((s) => {
      const ins = s.installs.find((x) => x.id === installId)!;
      const l = leadOf(s, ins.leadId);
      if (ins.status === "ready") {
        ins.status = "delivered"; l.stage = "installation";
        s.units.filter((u) => u.leadId === ins.leadId).forEach((u) => { u.status = "dispatched"; u.station = STATIONS.length; });
        log(s, "Dermot Hughes", "Delivered " + custName(s, ins.leadId) + "'s modules to site", "install", ins.leadId);
        queueUpdate(s, ins.leadId, "Your home has arrived", "Your modules were delivered and craned onto your foundations today.", "Delivery confirmed", "Delivered", IMG.crane);
      } else if (ins.status === "delivered") {
        ins.status = "installed";
        ins.photos.push(IMG.pod72b);
        log(s, "Dermot Hughes", "Installation complete for " + custName(s, ins.leadId), "install", ins.leadId);
      }
    });
  },
  addSnag(installId: Id, text: string) {
    update((s) => { const ins = s.installs.find((x) => x.id === installId)!; ins.snags.push({ id: nid(s, "sn"), text, done: false }); });
  },
  toggleSnag(installId: Id, id: Id) {
    update((s) => { const ins = s.installs.find((x) => x.id === installId)!; const n = ins.snags.find((x) => x.id === id)!; n.done = !n.done; });
  },
  signHandover(installId: Id) {
    update((s) => {
      const ins = s.installs.find((x) => x.id === installId)!;
      const c = sel.customerOf(s, ins.leadId)!;
      ins.status = "handed_over"; ins.handover = { signedBy: c.name, at: new Date().toISOString() };
      const l = leadOf(s, ins.leadId); l.stage = "handover";
      log(s, c.name, "Signed the handover (simulated e-signature)", "install", ins.leadId);
      queueUpdate(s, ins.leadId, "Welcome home", "Your handover pack, warranty and certificates are in your documents.", "Handover signed", "Handover");
    });
  },

  /* customer portal */
  publishUpdate(id: Id) {
    update((s) => {
      const u = s.updates.find((x) => x.id === id)!;
      u.status = "published"; u.at = new Date().toISOString();
      s.recs.filter((r) => r.kind === "update" && r.draft === id).forEach((r) => (r.status = "done"));
      const l = leadOf(s, u.leadId); l.lastContact = dayISO(0);
      log(s, "Emma Farrell", "Approved and published \"" + u.title + "\" to " + custName(s, u.leadId) + "'s portal", "comms", u.leadId);
    });
  },
  holdUpdate(id: Id) {
    update((s) => { const u = s.updates.find((x) => x.id === id)!; u.status = "held"; s.recs.filter((r) => r.kind === "update" && r.draft === id).forEach((r) => (r.status = "rejected")); });
  },
  aftercare(leadId: Id, text: string) {
    update((s) => {
      addTask(s, { title: "Aftercare: " + text, leadId, owner: "s-emma", due: dayISO(3), priority: "Medium", source: "Customer portal", area: "service" });
      log(s, custName(s, leadId), "Raised an aftercare request: " + text, "comms", leadId);
    });
  },

  /* agents */
  approveRec(id: Id, editedDraft?: string) {
    update((s) => {
      const r = s.recs.find((x) => x.id === id)!;
      const leadId = r.leadId;
      r.status = "approved";
      if (r.kind === "follow_up" && leadId) {
        const l = leadOf(s, leadId);
        if (!l.owner || sel.staff(s, l.owner)?.availability === "leave") l.owner = "s-laura";
        const t = threadFor(s, leadId, "whatsapp", "Following up");
        sendOn(s, t, sel.staffName(s, l.owner), editedDraft ?? r.draft ?? ("Hi " + firstName(s, leadId) + ", it's " + sel.staffName(s, l.owner).split(" ")[0] + " from The Pod Factory, following up on your enquiry. When suits for a quick call?"));
        l.nextAction = "Call after 5pm today"; l.nextDue = dayISO(0);
        addTask(s, { title: "Call " + custName(s, leadId) + " after 5pm", leadId, owner: l.owner, due: dayISO(0), priority: "High", source: "Sales Agent", area: "sales" });
        log(s, "Sales Agent", "Reassigned " + custName(s, leadId) + " to " + sel.staffName(s, l.owner) + " and sent the follow-up (approved by Richard)", "agent", leadId);
        r.status = "done";
      } else if ((r.kind === "reply" || r.kind === "chase_survey") && leadId) {
        const t = s.threads.find((x) => x.leadId === leadId && x.draft);
        if (t) {
          sendOn(s, t, "Emma Farrell", editedDraft ?? t.draft!.text);
          const l = leadOf(s, leadId);
          if (r.kind === "chase_survey" && l.flags?.includes("awaiting_response")) {
            l.flags = l.flags.filter((f) => f !== "awaiting_response");
            s.tasks.filter((k) => k.leadId === leadId && k.area === "survey").forEach((k) => (k.status = "done"));
            if (l.stage === "survey") l.stage = "quoted";
          }
          log(s, AGENT_NAME[r.agent], "Sent the approved reply to " + custName(s, leadId) + " (simulated)", "agent", leadId);
        }
        r.status = "done";
      } else if (r.kind === "capacity") {
        const u = s.units.find((x) => x.status === "blocked" && x.leadId === leadId);
        if (u) { u.status = "in_progress"; u.blocked = undefined; u.estDone = atISO(1, "15:00"); }
        s.tasks.filter((t) => /Rebalance walls/.test(t.title)).forEach((t) => (t.status = "done"));
        log(s, "Manufacturing Agent", "Moved 2 finishing operatives to walls and roof on Thursday (approved by Richard)", "agent", leadId);
        r.status = "done";
      } else if (r.kind === "margin") {
        addTask(s, { title: "Review steel pricing in quotation templates", owner: "s-richard", due: dayISO(2), priority: "Medium", source: "Commercial Agent", area: "finance" });
        r.status = "done";
      } else if (r.kind === "deposit" && leadId) {
        const t = threadFor(s, leadId, "email", "Your deposit");
        sendOn(s, t, "Gráinne Walsh", "Hi " + firstName(s, leadId) + ", a friendly reminder that your 50% deposit secures your build slot. Bank details are on your invoice. Any questions, just reply. Gráinne");
        addTask(s, { title: "Confirm deposit received for " + custName(s, leadId), leadId, owner: "s-grainne", due: dayISO(3), priority: "Medium", source: "Commercial Agent", area: "finance" });
        r.status = "done";
      } else if (r.kind === "update" && r.draft) {
        const u = s.updates.find((x) => x.id === r.draft);
        if (u) { u.status = "published"; u.at = new Date().toISOString(); }
        log(s, "Emma Farrell", "Approved a portal update for " + custName(s, leadId || ""), "comms", leadId);
        r.status = "done";
      } else {
        r.status = "done";
      }
    });
  },
  rejectRec(id: Id) { update((s) => { const r = s.recs.find((x) => x.id === id)!; r.status = "rejected"; log(s, "Richard", "Rejected: " + r.title, "agent", r.leadId); }); },
  escalateRec(id: Id) {
    update((s) => {
      const r = s.recs.find((x) => x.id === id)!; r.status = "escalated";
      addTask(s, { title: "Decide: " + r.title, leadId: r.leadId, owner: "s-richard", due: dayISO(0), priority: "High", source: AGENT_NAME[r.agent], area: "service" });
      log(s, AGENT_NAME[r.agent], "Escalated to Richard: " + r.title, "agent", r.leadId);
    });
  },
  editRec(id: Id, draft: string) { update((s) => { const r = s.recs.find((x) => x.id === id)!; r.draft = draft; }); },
  runAgent(agent: AgentId) {
    update((s) => {
      const n = s.recs.filter((r) => r.agent === agent && r.status === "pending").length;
      s.runs.unshift({ id: nid(s, "run"), agent, at: new Date().toISOString(), summary: "Manual run: checked live records, " + n + " item" + (n === 1 ? "" : "s") + " still waiting on a decision", items: n, ok: true });
      log(s, AGENT_NAME[agent], "Ran on demand", "agent");
    });
  },
  toggleTask(id: Id) { update((s) => { const t = s.tasks.find((x) => x.id === id)!; t.status = t.status === "open" ? "done" : "open"; }); },
  resolveSync(intId: Id, how: string) {
    update((s) => {
      const i = s.integrations.find((x) => x.id === intId)!;
      i.status = "synced"; i.lastSync = new Date().toISOString();
      i.history.unshift({ at: new Date().toISOString(), text: "2 rows resolved: " + how, ok: true });
      log(s, "Gráinne Walsh", "Resolved 2 CSV rows (" + how + ")", "system");
    });
  },
};

/* For area modules that add their own actions: same write path as the actions above. */
export const mutate = update;
export const helpers = { nid, log, addTask, queueUpdate, threadFor, sendOn, custName, firstName };

export function stageTone(st: Stage): "neutral" | "ok" | "warn" | "bad" | "accent" | "info" {
  if (st === "lost") return "bad";
  if (st === "nurture") return "neutral";
  if (["manufacturing", "delivery", "installation"].includes(st)) return "accent";
  if (["handover", "aftercare"].includes(st)) return "ok";
  if (["deposit", "design"].includes(st)) return "info";
  return "neutral";
}

export type { Lead, Order, Survey };
