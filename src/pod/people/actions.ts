import { daysUntil, helpers, mutate, sel } from "../store";
import { dayISO } from "../seed";
import type { Id, PodState, Staff } from "../types";

/* People and resources actions. Same write path as the store's own actions. */

/** Title used for a renewal task, so the page can tell a renewal is already booked. */
export function renewalTitle(name: string, course: string) {
  const c = course.toLowerCase();
  return "Renew " + name + "'s " + c + (/(certificate|registration|cert|pass|competency|training)$/.test(c) ? "" : " training");
}

export function isBooked(s: PodState, name: string, course: string) {
  const t = renewalTitle(name, course);
  return s.tasks.some((k) => k.title === t && k.status === "open");
}

/** Days until a training record expires (negative when expired). */
export const expiresIn = (iso: string) => daysUntil(iso);
export type TrainState = "expired" | "soon" | "ok";
export const trainState = (iso: string): TrainState => (expiresIn(iso) < 0 ? "expired" : expiresIn(iso) <= 30 ? "soon" : "ok");

/** Who looks after a person while they are away: Seán's cover is Laura. */
export const COVER: Record<Id, Id> = { "s-sean": "s-laura", "s-laura": "s-richard", "s-emma": "s-laura", "s-ciaran": "s-laura", "s-niall": "s-richard", "s-grainne": "s-richard" };

export const people = {
  /** Hand a person's open records and tasks to their cover while they are on leave. */
  cover(from: Id, to: Id) {
    mutate((s) => {
      const open = ["lost", "nurture", "handover", "aftercare"];
      const leads = s.leads.filter((l) => l.owner === from && !open.includes(l.stage));
      leads.forEach((l) => { l.owner = to; });
      const tasks = s.tasks.filter((t) => t.owner === from && t.status === "open");
      tasks.forEach((t) => { t.owner = to; });
      s.threads.filter((t) => t.assignee === from && t.status !== "answered").forEach((t) => { t.assignee = to; });
      helpers.log(s, "Richard", "Handed " + sel.staffName(s, from) + "'s " + leads.length + " open records and " + tasks.length + " tasks to " + sel.staffName(s, to) + " while on leave", "system");
    });
  },
  /** Move a factory operative to another station for the day. */
  moveStation(staffId: Id, station: string, stationName: string) {
    mutate((s) => {
      const p = s.staff.find((x) => x.id === staffId);
      if (!p) return;
      p.station = station;
      helpers.log(s, "Paddy Reilly", "Moved " + p.name + " to " + stationName.toLowerCase(), "factory");
    });
  },
  /** Book a renewal: a task for the right person to arrange it. */
  bookRenewal(staffId: Id, course: string) {
    mutate((s) => {
      const p = s.staff.find((x) => x.id === staffId);
      if (!p) return;
      const owner = p.team === "factory" ? "s-paddy" : p.team === "install" ? "s-dermot" : p.team === "subcontractor" ? "s-dermot" : "s-grainne";
      const expires = p.training.find((t) => t.name === course)?.expires ?? dayISO(0);
      helpers.addTask(s, { title: renewalTitle(p.name, course), owner, due: daysUntil(expires) < 7 ? dayISO(2) : expires, priority: daysUntil(expires) < 0 ? "High" : "Medium", source: "People and resources", area: p.team === "factory" ? "factory" : p.team === "office" ? "service" : "install" });
      helpers.log(s, "Richard", "Booked a " + course.toLowerCase() + " renewal for " + p.name, "system");
    });
  },
};

export const teamOf = (s: PodState, team: Staff["team"]) => s.staff.filter((p) => p.team === team);
