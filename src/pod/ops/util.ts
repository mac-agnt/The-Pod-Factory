/* Small helpers shared by the Delivery and install, Commercial and Marketing pages. */
import { dayISO } from "../seed";

/** Trigger a browser download of a text file built in the page. */
export function download(name: string, body: string, type = "text/html") {
  const blob = new Blob([body], { type: type + ";charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c] as string);

const noon = (iso: string) => new Date(iso.slice(0, 10) + "T12:00:00");

/** Working days (Mon to Fri) from today to the date; 0 when it is today or past. */
export function workingDaysUntil(iso: string): number {
  const end = noon(iso);
  const d = noon(dayISO(0));
  let n = 0;
  while (d < end) {
    d.setDate(d.getDate() + 1);
    const wd = d.getDay();
    if (wd !== 0 && wd !== 6) n++;
  }
  return n;
}

/** Monday of the week the date falls in, as an ISO date. */
export function mondayOf(iso: string): string {
  const d = noon(iso);
  const wd = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - wd);
  return d.toISOString().slice(0, 10);
}

/** Whole weeks from this week's Monday to the date's week (0 = this week). */
export function weekIndex(iso: string): number {
  const a = noon(mondayOf(dayISO(0))).getTime();
  const b = noon(mondayOf(iso)).getTime();
  return Math.round((b - a) / (7 * 86400000));
}

export function addDays(iso: string, n: number): string {
  const d = noon(iso);
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}

export const pct = (n: number, d: number, dp = 0) => (d ? ((100 * n) / d).toFixed(dp) : "0") + "%";

/** Data-viz hues (allowed outside the theme tokens). */
export const VIZ = { blue: "#5aa9e6", amber: "#e9a23b", violet: "#a48be0", teal: "#3fc1b0" };
