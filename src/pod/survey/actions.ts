import { daysSince, helpers, mutate, sel } from "../store";
import { atISO } from "../seed";
import type { Id, PodState, Survey } from "../types";

/* Survey-area actions. Same write path as the store's own actions. */
export const surveyAct = {
  /** Make sure an appointment has a survey record the tablet can fill in. */
  ensureSurvey(apId: Id): Id {
    let id = "";
    mutate((s) => {
      const existing = s.surveys.find((x) => x.appointmentId === apId);
      if (existing) { id = existing.id; return; }
      const ap = s.appointments.find((a) => a.id === apId)!;
      id = helpers.nid(s, "sv");
      s.surveys.push({ id, leadId: ap.leadId, appointmentId: apId, surveyor: ap.host, status: "scheduled",
        data: { photos: [], access: "", crane: "", overhead: "", water: "", sewer: "", electric: "", groundworks: "", requirements: "", missing: [] } });
    });
    return id;
  },
  /** Survey Coordinator drafts a findings reply from a completed survey. */
  draftReply(leadId: Id) {
    mutate((s) => {
      const sv = latestSurvey(s, leadId);
      if (!sv) return;
      const d = sv.data;
      const t = helpers.threadFor(s, leadId, "email", "Your site survey");
      const size = d.footprintL && d.footprintW ? d.footprintL + " m by " + d.footprintW + " m" : "your chosen model";
      const owner = sel.lead(s, leadId)?.owner;
      const from = sel.staffName(s, !owner || owner === "s-sean" ? "s-laura" : owner).split(" ")[0];
      t.draft = {
        text: "Hi " + helpers.firstName(s, leadId) + ", here are the findings from Ciarán's site survey. Your site takes " + size + " comfortably" + (d.access ? " and access is " + d.access.toLowerCase() : "") + ". " + (d.crane ? "Crane plan: " + d.crane.toLowerCase() + ". " : "") + (d.sewer ? "On services: " + d.sewer.toLowerCase() + ". " : "") + "Your quotation with groundworks itemised follows from " + from + ". Any questions, just reply here.",
        by: "Survey Coordinator",
        sources: ["Survey " + sv.id + " by " + sel.staffName(s, sv.surveyor), "Approved product information"],
        guard: ["No price quoted by the agent", "No planning advice given", d.missing.length ? "Missing: " + d.missing.join(", ") : "Survey complete"],
      };
      t.status = "open";
      t.deadline = atISO(1, "17:00");
      t.assignee = t.assignee || "s-emma";
      helpers.log(s, "Survey Coordinator", "Drafted survey findings for " + helpers.custName(s, leadId), "agent", leadId);
    });
  },
};

export function latestSurvey(s: PodState, leadId: Id): Survey | undefined {
  return s.surveys
    .filter((x) => x.leadId === leadId && x.submittedAt)
    .sort((a, b) => (b.submittedAt ?? "").localeCompare(a.submittedAt ?? ""))[0]
    ?? s.surveys.find((x) => x.leadId === leadId);
}

export function daysWaiting(s: PodState, leadId: Id) {
  const sv = latestSurvey(s, leadId);
  return sv?.submittedAt ? Math.max(0, daysSince(sv.submittedAt)) : 0;
}

/** Monday of the current week, as an offset in days from today. */
export function weekStartOffset() {
  const wd = new Date().getDay();
  return -((wd + 6) % 7);
}

export const SURVEY_CAPACITY = 10;
