import { useEffect, useRef } from "react";
import { act, pod, sel } from "./store";
import type { PodState } from "./types";

/* Keeps Pulse's own decisions (Approvals, the island, the Brief, Home's inbox)
   and the shared Pod Factory store saying the same thing.
   Forward: a decision taken in Pulse runs the matching store action once.
   Back: work finished in an Operations page or a portal clears the Pulse item. */

type Link = {
  key: string; // ITEMS / NOTIFY key
  approval?: string; // APPROVALS id
  run: () => void; // store action for a decision taken in Pulse
  done: (s: PodState) => boolean; // is it already handled in the store?
};

const recDone = (s: PodState, id: string) => {
  const r = s.recs.find((x) => x.id === id);
  return !r || r.status !== "pending";
};
const drawingApproved = (s: PodState, leadId: string) => sel.latestDrawing(s, leadId)?.status === "approved";

const LINKS: Link[] = [
  { key: "drawings", approval: "a1",
    run: () => ["PD-26-2621", "PD-26-2630"].forEach((id) => { if (!drawingApproved(pod.get(), id)) act.approveDrawing(id); }),
    done: (s) => drawingApproved(s, "PD-26-2621") && drawingApproved(s, "PD-26-2630") },
  { key: "brennan", approval: "a2", run: () => { if (!recDone(pod.get(), "r-brennan")) act.approveRec("r-brennan"); }, done: (s) => recDone(s, "r-brennan") },
  { key: "noreen", approval: "a3", run: () => { if (!recDone(pod.get(), "r-fitz")) act.approveRec("r-fitz"); }, done: (s) => recDone(s, "r-fitz") },
  { key: "steel", approval: "a4", run: () => { if (!recDone(pod.get(), "r-steel")) act.approveRec("r-steel"); }, done: (s) => recDone(s, "r-steel") },
  { key: "deposit", run: () => {}, done: (s) => recDone(s, "r-dep") },
  { key: "doherty", run: () => {}, done: (s) => s.installs.find((i) => i.id === "ins-2577")?.status !== "blocked" },
];

type Notify = {
  resolved: Record<string, boolean>;
  approved: Record<string, boolean>;
  resolve: (key: string, approval?: string) => void;
};

export function PodBridge({ notify, pod: s }: { notify: Notify; pod: PodState }) {
  const seen = useRef<Record<string, boolean>>({});
  useEffect(() => {
    LINKS.forEach((l) => {
      const decided = !!notify.resolved[l.key] || (!!l.approval && !!notify.approved[l.approval]);
      const handled = l.done(s);
      if (decided && !handled && !seen.current[l.key]) {
        seen.current[l.key] = true;
        l.run();
      } else if (handled && !decided) {
        seen.current[l.key] = true;
        notify.resolve(l.key, l.approval);
      }
    });
  }, [notify.resolved, notify.approved, s, notify]);
  return null;
}
