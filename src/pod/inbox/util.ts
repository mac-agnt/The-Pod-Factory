import { useEffect, useState } from "react";
import type { AgentId, PodState, Thread } from "../types";
import { sel } from "../store";

export type Bucket = "open" | "waiting" | "escalated" | "answered" | "all";
export const BUCKET_LABEL: Record<Bucket, string> = { open: "Needs reply", waiting: "Waiting", escalated: "Escalated", answered: "Answered", all: "All" };

/** Re-render on a timer so countdowns stay live. */
export function useNow(ms = 30000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), ms);
    return () => window.clearInterval(t);
  }, [ms]);
  return now;
}

/** "2h 10m left", "Overdue 3h", or nothing when no reply is owed. */
export function countdown(t: Thread, now: number): { text: string; late: boolean; soon: boolean } | null {
  if (!t.deadline || t.status === "answered" || t.status === "waiting") return null;
  const diff = new Date(t.deadline).getTime() - now;
  const abs = Math.abs(diff);
  const m = Math.round(abs / 60000);
  const span = m < 60 ? m + "m" : m < 60 * 24 ? Math.floor(m / 60) + "h " + (m % 60) + "m" : (Math.round(m / 1440) === 1 ? "1 day" : Math.round(m / 1440) + " days");
  if (diff < 0) return { text: "Overdue " + span, late: true, soon: false };
  return { text: span + " left", late: false, soon: diff < 3 * 3600000 };
}

export function lastOf(t: Thread) {
  return t.messages[t.messages.length - 1];
}
export function lastCustomer(t: Thread) {
  return [...t.messages].reverse().find((m) => !m.internal) ?? lastOf(t);
}

/** Which of the six agents wrote a draft, from the label it signed with. */
export function agentFromLabel(by: string): AgentId {
  const b = by.toLowerCase();
  if (b.includes("survey")) return "survey";
  if (b.includes("sales")) return "sales";
  if (b.includes("design")) return "design";
  if (b.includes("manufactur")) return "factory";
  if (b.includes("commercial")) return "commercial";
  return "success";
}

export function matches(s: PodState, t: Thread, q: string) {
  if (!q.trim()) return true;
  const needle = q.trim().toLowerCase();
  const c = sel.customerOf(s, t.leadId);
  const o = sel.orderOf(s, t.leadId);
  return [c?.name, c?.town, t.leadId, o?.id, t.subject].some((x) => x && x.toLowerCase().includes(needle));
}

export function sortThreads(list: Thread[], now: number) {
  const key = (t: Thread) => {
    const c = countdown(t, now);
    if (c) return new Date(t.deadline!).getTime() - now - 1e13; // owed replies first, soonest deadline first
    return -new Date(lastOf(t)?.at ?? 0).getTime();
  };
  return [...list].sort((a, b) => key(a) - key(b));
}
