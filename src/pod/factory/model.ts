/* Manufacturing: derived figures and the few actions this area adds.
   Stations are proposed demo stages for the new Swedish line, not confirmed details. */
import { helpers, mutate, pod, sel } from "../store";
import { STATIONS } from "../seed";
import type { Id, PodState, Staff, Unit } from "../types";

export const STATION_NOTE = "Stations shown are proposed demo stages for the new Swedish line, not confirmed details.";

/** Modules a station can hold at once (demo assumption). */
export const capOf = (i: number) => (STATIONS[i]?.id === "walls" ? 3 : 2);

export const onLine = (s: PodState) => s.units.filter((u) => u.status !== "dispatched" && u.station < STATIONS.length);
export const unitsAt = (s: PodState, i: number) => onLine(s).filter((u) => u.station === i);
/** Units taking up a slot at a station: ready units wait in the yard, so they don't count. */
export const wipAt = (s: PodState, i: number) => unitsAt(s, i).filter((u) => u.status !== "ready");
export const isLate = (u: Unit) => u.status !== "dispatched" && new Date(u.estDone).getTime() > new Date(u.planDone).getTime();
export const stationName = (u: Unit) => (u.station >= STATIONS.length ? "Dispatched" : STATIONS[u.station].name);

export const STATUS_LABEL: Record<Unit["status"], string> = {
  queued: "Queued", in_progress: "In progress", blocked: "Blocked", qc_hold: "QC hold", ready: "Ready", dispatched: "Dispatched",
};
export const statusTone = (st: Unit["status"]) =>
  st === "blocked" ? "bad" : st === "qc_hold" ? "warn" : st === "ready" ? "ok" : st === "in_progress" ? "accent" : "neutral";

/** Data-viz hue for a unit block on the floor plan and board. */
export const statusHue = (st: Unit["status"]) =>
  st === "blocked" ? "var(--bad)" : st === "qc_hold" ? "var(--warn)" : st === "ready" || st === "dispatched" ? "var(--ok)" : st === "in_progress" ? "#8fc1ee" : "var(--faint)";

/** The drawing revision approved for this home, if any. */
export function approvedRev(s: PodState, leadId: Id): string | undefined {
  return sel.drawingsOf(s, leadId).filter((d) => d.status === "approved").pop()?.rev;
}

/** First name and town only: what the factory floor needs to know about the customer. */
export function factoryCustomer(s: PodState, leadId: Id) {
  const c = sel.customerOf(s, leadId);
  return c ? c.first + ", " + c.town : leadId;
}

export const crewAt = (s: PodState, i: number): Staff[] => s.staff.filter((p) => p.team === "factory" && p.station === STATIONS[i]?.id);

/** Who may complete the station a unit is at: its lead, operatives on it, or the production manager. */
export function canComplete(s: PodState, u: Unit, staffId: Id): { ok: boolean; why: string } {
  if (u.station >= STATIONS.length) return { ok: false, why: "This unit has been dispatched." };
  const st = STATIONS[u.station];
  const p = sel.staff(s, staffId);
  if (!p) return { ok: false, why: "Pick who is signed in." };
  if (u.status === "blocked") return { ok: false, why: "Blocked: " + (u.blocked ?? "waiting on the production manager") + "." };
  if (u.status === "qc_hold") return { ok: false, why: "On QC hold until open issues are closed." };
  if (staffId === "s-paddy" || st.lead === staffId || p.station === st.id) return { ok: true, why: "" };
  return { ok: false, why: p.name.split(" ")[0] + " is not on " + st.name.toLowerCase() + ". Only its lead, its operatives or Paddy can complete it." };
}

/** People who can sign in on the factory floor. */
export const floorPeople = (s: PodState) => s.staff.filter((p) => p.team === "factory");

/* ── load model for scheduling (demo assumptions, stated on screen) ───── */
export const TURNS_PER_WEEK = 1.5; // a slot turns a module about one and a half times a week
export interface Load { needed: number; available: number; modules: number }

/** Hours each station needs in each of the next three weeks against what its slots and crew can give. */
export function stationLoads(s: PodState): Load[][] {
  const units = onLine(s).filter((u) => u.status !== "ready");
  const pipeline = s.orders.filter((o) => !o.released).length * 2; // modules waiting on release
  return STATIONS.map((st, j) => {
    const crew = crewAt(s, j);
    const inNow = crew.filter((p) => p.availability === "in").length;
    const crewShare = crew.length ? inNow / crew.length : 1;
    const available = Math.round(capOf(j) * st.hours * TURNS_PER_WEEK * crewShare);
    const weeks: [number, number][] = [[0, 1], [2, 3], [4, 6]]; // stations upstream reaching j in week w
    return weeks.map(([a, b], w) => {
      let modules = units.filter((u) => j - u.station >= a && j - u.station <= b).length;
      if (w === 1 && j <= 1) modules += Math.ceil(pipeline / 2);
      if (w === 2 && j <= 3) modules += Math.floor(pipeline / 2);
      return { needed: modules * st.hours, available, modules };
    });
  });
}

/* ── actions added by this area ───────────────────────────────────────── */

/** Shrink a photo to a small JPEG data URL so it survives a reload. */
export function photoToDataUrl(file: File, max = 520): Promise<string> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * k);
      c.height = Math.round(img.height * k);
      c.getContext("2d")?.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      try { resolve(c.toDataURL("image/jpeg", 0.72)); } catch { resolve(url); }
    };
    img.onerror = () => resolve(url);
    img.src = url;
  });
}

/** History notes that carry a photo start with this marker: "photo|<src>|<caption>". */
export const PHOTO_MARK = "photo|";
export function parsePhoto(note?: string): { src: string; caption: string } | null {
  if (!note || !note.startsWith(PHOTO_MARK)) return null;
  const rest = note.slice(PHOTO_MARK.length);
  const cut = rest.lastIndexOf("|");
  return cut < 0 ? { src: rest, caption: "" } : { src: rest.slice(0, cut), caption: rest.slice(cut + 1) };
}

export const factoryAct = {
  /** A station photo, kept on the unit's job card history. */
  addPhoto(unitId: Id, src: string, by: Id, caption: string) {
    mutate((s) => {
      const u = s.units.find((x) => x.id === unitId);
      if (!u) return;
      const where = u.station >= STATIONS.length ? "Dispatch" : STATIONS[u.station].name;
      u.history.push({ station: where, by, at: new Date().toISOString(), note: PHOTO_MARK + src + "|" + (caption || "Station photo") });
      helpers.log(s, sel.staffName(s, by), "Added a photo to " + u.id + " at " + where.toLowerCase(), "factory", u.leadId);
    });
  },
};

/** What a station completion set off downstream, read back from the store. */
export function downstreamOf(unitId: Id, fromStation: number) {
  const s = pod.get();
  const u = s.units.find((x) => x.id === unitId);
  const from = STATIONS[fromStation];
  const next = STATIONS[fromStation + 1];
  const task = next ? s.tasks.find((t) => t.status === "open" && t.title === "Handover: " + unitId + " ready for " + next.name.toLowerCase()) : undefined;
  const update = s.updates.find((x) => x.status === "pending" && x.source === "Station complete: " + from.name + " on " + unitId);
  const activity = s.activity.find((a) => a.text.includes(unitId));
  return { unit: u, from, next, task, update, activity };
}
