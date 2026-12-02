/* Actions owned by the operations area (install, commercial, marketing).
   Same write path as the store's own actions: mutate + helpers. */
import { helpers, mutate } from "../store";
import type { PodState } from "../types";
import { dayISO } from "../seed";
import type { Id } from "../types";

export const opsAct = {
  /** Gráinne sends a deposit or stage-payment reminder (simulated email). */
  sendPaymentReminder(orderId: Id, label: string) {
    mutate((s) => {
      const o = s.orders.find((x) => x.id === orderId);
      if (!o) return;
      const first = helpers.firstName(s, o.leadId);
      const t = helpers.threadFor(s, o.leadId, "email", "Your payment schedule");
      helpers.sendOn(s, t, "Gráinne Walsh", "Hi " + first + ", a quick reminder that the " + label.toLowerCase() + " on order " + o.id + " is now due. Bank details are on your invoice. Any questions, just reply. Gráinne");
      helpers.addTask(s, { title: "Confirm " + label.toLowerCase() + " received for " + helpers.custName(s, o.leadId), leadId: o.leadId, owner: "s-grainne", due: dayISO(3), priority: "Medium", source: "Commercial", area: "finance" });
      helpers.log(s, "Gráinne Walsh", "Sent a payment reminder to " + helpers.custName(s, o.leadId) + " for " + o.id + " (simulated)", "finance", o.leadId);
    });
  },
  /** Marketing recommendation turned into a task for Laura. */
  budgetTask(text: string) {
    mutate((s) => {
      helpers.addTask(s, { title: text, owner: "s-laura", due: dayISO(2), priority: "Medium", source: "Marketing attribution", area: "sales" });
      helpers.log(s, "Richard", "Asked Laura to review campaign budget: " + text, "sales");
    });
  },
  /** A welcome pack was generated from the Canva template (simulated). */
  packGenerated(leadId: Id) {
    mutate((s) => {
      helpers.log(s, "Emma Farrell", "Generated a welcome pack for " + helpers.custName(s, leadId) + " from the Canva template (simulated)", "comms", leadId);
      const i = s.integrations.find((x) => x.id === "int-canva");
      if (i) { i.records += 1; i.lastSync = new Date().toISOString(); i.history.unshift({ at: new Date().toISOString(), text: "Welcome pack generated for " + helpers.custName(s, leadId), ok: true }); }
    });
  },
  /** A handover pack was downloaded. */
  packDownloaded(leadId: Id) {
    mutate((s) => helpers.log(s, "Dermot Hughes", "Downloaded the handover pack for " + helpers.custName(s, leadId), "install", leadId));
  },
};

/** True once a reminder for this payment has an open follow-up task. */
export const reminded = (s: PodState, leadId: Id, label: string) =>
  s.tasks.some((t) => t.leadId === leadId && t.status === "open" && t.title.startsWith("Confirm " + label.toLowerCase() + " received"));
