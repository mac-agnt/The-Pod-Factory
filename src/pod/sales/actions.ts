/* Sales-only actions. Written through the shared store's mutate and helpers,
   so every change shows across Pulse (activity, briefing, record 360). */
import { CHANNEL_LABEL, daysSince, eur, helpers, mutate, sel } from "../store";
import { MODELS, dayISO } from "../seed";
import type { Channel, Id, IntentSignal, Stage } from "../types";

export const SALES_STAGES: Stage[] = ["enquiry", "qualified", "showroom", "survey", "quoted", "deposit"];
/** People who own sales records. Seán is on leave this week. */
export const SELLERS: Id[] = ["s-laura", "s-sean", "s-emma", "s-richard"];
export const LOST_REASONS = ["Budget below range", "Planning refused", "Went with stick-build", "Timeline too long", "Site access not possible", "Finance not approved", "Chose competitor", "No response after survey"];
export const NURTURE_SEQS = ["Planning in progress", "Saving for deposit", "Next year build"];
export const SHOW_SLOTS = ["10:00", "11:30", "14:00", "15:30", "17:30"];
export const BUDGETS = ["To confirm", "Under €100k", "€100k to €150k", "€150k to €200k", "€175k to €200k", "€200k to €250k"];
export const MODEL_NAMES = MODELS.map((m) => m.name);

export interface NewLeadInput {
  first: string;
  last: string;
  town: string;
  county: string;
  phone: string;
  email: string;
  model: string;
  source: Channel;
  owner?: Id;
  budget: string;
  planning: "Approved" | "Pending" | "Not started";
  note: string;
}

export const salesAct = {
  /** A PD record typed in by the office (phone call, walk-in, referral). */
  createLead(p: NewLeadInput): Id {
    let id = "";
    mutate((s) => {
      const max = Math.max(...s.leads.map((l) => Number(l.id.slice(6)) || 0));
      id = "PD-26-" + (max + 1);
      const cid = helpers.nid(s, "c-n");
      const name = (p.first + " " + p.last).trim();
      s.customers.push({ id: cid, first: p.first, name, town: p.town, county: p.county, eircode: "", phone: p.phone, email: p.email });
      const m = MODELS.find((x) => x.name === p.model) ?? MODELS[0];
      const signals: IntentSignal[] = [{ label: "Enquiry via " + CHANNEL_LABEL[p.source], points: 8 }, { label: "Chose a model: " + m.name, points: 10 }];
      if (p.budget !== "To confirm") signals.push({ label: "Gave a budget up front", points: 10 });
      if (p.planning === "Approved") signals.push({ label: "Planning permission approved", points: 18 });
      else if (p.planning === "Pending") signals.push({ label: "Planning lodged", points: 8 });
      if (p.phone) signals.push({ label: "Left a phone number", points: 6 });
      const intent = signals.reduce((t, x) => t + x.points, 0);
      s.leads.unshift({
        id, customerId: cid, stage: "enquiry", model: m.name, beds: m.beds, sqm: m.sqm, value: m.price, source: p.source, owner: p.owner,
        created: dayISO(0), lastContact: dayISO(0), intent, signals, planning: m.sqm <= 45 ? "Exempt (under 45 m²)" : p.planning, budget: p.budget,
        notes: p.note ? [p.note] : [], nextAction: p.owner ? "First call" : "Assign an owner", nextDue: dayISO(0),
      });
      s.totals.pdYear += 1;
      if (p.owner) helpers.addTask(s, { title: "First call to " + name, leadId: id, owner: p.owner, due: dayISO(0), priority: "Medium", source: "Sales", area: "sales" });
      helpers.log(s, "Laura Keane", "Created " + id + " for " + name + " (" + CHANNEL_LABEL[p.source] + ")", "sales", id);
    });
    return id;
  },

  markSpam(enqId: Id) {
    mutate((s) => {
      const e = s.enquiries.find((x) => x.id === enqId);
      if (!e) return;
      e.status = "spam";
      helpers.log(s, "Laura Keane", "Marked an enquiry from " + e.from + " as spam", "sales");
    });
  },

  restoreEnquiry(enqId: Id) {
    mutate((s) => {
      const e = s.enquiries.find((x) => x.id === enqId);
      if (e && e.status === "spam") e.status = "new";
    });
  },

  /** Ask the Sales Agent for a follow-up a person can approve. */
  draftFollowUp(leadId: Id) {
    mutate((s) => {
      const l = s.leads.find((x) => x.id === leadId);
      if (!l) return;
      if (s.recs.some((r) => r.leadId === leadId && r.agent === "sales" && r.status === "pending")) return;
      const onLeave = !l.owner || sel.staff(s, l.owner)?.availability === "leave";
      const owner = onLeave ? "s-laura" : l.owner!;
      const ownerFirst = sel.staffName(s, owner).split(" ")[0];
      const name = helpers.custName(s, leadId);
      const days = daysSince(l.lastContact);
      s.recs.unshift({
        id: helpers.nid(s, "r"), agent: "sales", kind: "follow_up", leadId, status: "pending", at: new Date().toISOString(),
        title: name + (days > 0 ? " has gone " + days + " days without contact" : " is due a follow-up"),
        detail: "Intent " + l.intent + ". " + (onLeave ? (l.owner ? "Their owner is on leave, so " : "Nobody owns this record, so ") + ownerFirst + " takes it. " : "") + "Last agreed step: " + (l.nextAction ?? "none set") + ".",
        impact: eur(l.value) + " opportunity",
        draft: "Hi " + helpers.firstName(s, leadId) + ", it's " + ownerFirst + " from The Pod Factory. I wanted to check in on your " + l.model.split(" · ")[0] + " and answer anything that's come up since we last spoke. When suits for a quick call?",
      });
      helpers.log(s, "Sales Agent", "Drafted a follow-up for " + name + " for approval", "agent", leadId);
    });
  },

  /** Reactivate a batch in one approval (Sales Agent suggestion). */
  reactivateMany(ids: Id[]) {
    mutate((s) => {
      ids.forEach((id) => {
        const l = s.leads.find((x) => x.id === id);
        if (!l) return;
        l.stage = "qualified"; l.lostReason = undefined; l.nurture = undefined; l.owner = l.owner && sel.staff(s, l.owner)?.availability !== "leave" ? l.owner : "s-laura";
        l.nextAction = "Reactivation call"; l.nextDue = dayISO(1); l.intent = Math.max(l.intent, 55);
      });
      helpers.log(s, "Sales Agent", "Reactivated " + ids.length + " lost records for budget or timing (approved by Laura)", "sales");
    });
  },
};
