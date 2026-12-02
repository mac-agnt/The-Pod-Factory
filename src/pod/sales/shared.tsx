import { createContext, useContext } from "react";
import { Avatar, type MenuItem } from "../../components/ui";
import { act, daysSince, sel, STAGE_LABEL } from "../store";
import type { Enquiry, Id, Lead, PodState } from "../types";
import { SALES_STAGES, SELLERS } from "./actions";

export type PanelKind = "lead" | "showroom" | "next" | "lost" | "nurture" | "new";
export interface Panel { kind: PanelKind; id?: Id }
export type Quick = "" | "neglected" | "unassigned" | "overdue" | "leave";

interface Ctx {
  open: (p: Panel | null) => void;
  quick: Quick;
  setQuick: (q: Quick) => void;
  setTab: (t: string) => void;
}
export const SalesCtx = createContext<Ctx>({ open: () => {}, quick: "", setQuick: () => {}, setTab: () => {} });
export const useSales = () => useContext(SalesCtx);

export const isActive = (l: Lead) => SALES_STAGES.includes(l.stage);
export const isOverdue = (l: Lead) => !!l.nextDue && daysSince(l.nextDue) > 0;
export const needsOwner = (l: Lead) => isActive(l) && !l.owner;
export const onLeave = (s: PodState, l: Lead) => !!l.owner && sel.staff(s, l.owner)?.availability === "leave";

export function ageLabel(iso: string) {
  const d = daysSince(iso);
  return d <= 0 ? "Today" : d === 1 ? "1 day" : d + " days";
}

export function OwnerAv({ s, id, size = 22 }: { s: PodState; id?: Id; size?: number }) {
  if (!id) return <span className="sl-av-none" style={{ width: size, height: size }} title="Unassigned" />;
  return <Avatar name={sel.staffName(s, id)} size={size} />;
}

/** The menu every lead row and card carries. */
export function leadMenu(s: PodState, l: Lead, open: (p: Panel) => void, extra: MenuItem[] = []): MenuItem[] {
  const assign: MenuItem[] = SELLERS.filter((id) => id !== l.owner && sel.staff(s, id)?.availability !== "leave").map((id) => ({
    label: "Assign to " + sel.staffName(s, id), onSelect: () => act.assign(l.id, id),
  }));
  const closed = l.stage === "lost" || l.stage === "nurture";
  return [
    { label: "Sales details", onSelect: () => open({ kind: "lead", id: l.id }) },
    { label: "Open full record", onSelect: () => act.openRecord(l.id) },
    "divider",
    ...assign,
    { label: "Set next action", onSelect: () => open({ kind: "next", id: l.id }) },
    { label: "Book showroom visit", onSelect: () => open({ kind: "showroom", id: l.id }) },
    ...extra,
    "divider",
    ...(closed
      ? [{ label: "Reactivate", onSelect: () => act.reactivate(l.id) } as MenuItem]
      : [{ label: "Move to nurture", onSelect: () => open({ kind: "nurture", id: l.id }) } as MenuItem, { label: "Mark as lost", danger: true, onSelect: () => open({ kind: "lost", id: l.id }) } as MenuItem]),
  ];
}

export function stageMoves(l: Lead): MenuItem[] {
  return SALES_STAGES.filter((st) => st !== l.stage).map((st) => ({ label: "Move to " + STAGE_LABEL[st], onSelect: () => act.setStage(l.id, st) }));
}

/* ── duplicate detection for the enquiry inbox ─────────────────────────── */
const norm = (x: string) => x.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9@.]/g, "");

export interface DupHit { lead?: Lead; why: string }
export function findDuplicate(s: PodState, e: Enquiry): DupHit | undefined {
  if (e.dupHint) {
    const l = sel.lead(s, e.dupHint);
    if (l) return { lead: l, why: "Same household: name, town and email match " + l.id };
  }
  const ref = e.text.match(/PD-\d{2}-\d{3,5}/);
  if (ref) {
    const l = sel.lead(s, ref[0]);
    return l ? { lead: l, why: "Quotes reference " + ref[0] } : { why: "Quotes reference " + ref[0] + ", which is not in this year's records" };
  }
  const name = norm(e.from), contact = norm(e.contact), town = norm(e.town ?? "");
  const last = norm(e.from.split(" ").slice(-1)[0] ?? "");
  for (const l of s.leads) {
    if (l.id === e.leadId) continue;
    const c = sel.customer(s, l.customerId);
    if (!c) continue;
    if (contact && (norm(c.email) === contact || norm(c.phone) === contact)) return { lead: l, why: "Same contact details as " + l.id };
    if (norm(c.name) === name && (!town || norm(c.town) === town)) return { lead: l, why: "Same name" + (town ? " and town" : "") + " as " + l.id };
  }
  for (const l of s.leads) {
    const c = sel.customer(s, l.customerId);
    if (c && town && norm(c.town) === town && norm(c.name.split(" ").slice(-1)[0]) === last && SALES_STAGES.includes(l.stage)) return { lead: l, why: "Same surname in " + c.town + ", open record " + l.id };
  }
  return undefined;
}
