import { useState } from "react";
import { Btn, Chip, Drawer } from "../components/ui";
import { goPage } from "./nav";
import { act, canRelease, sel, usePod } from "./store";

/* The presenter's guide: the eight live scenarios, each with where to start and
   whether it has been played through in this browser. Reset puts the demo back. */

type Step = { n: number; title: string; how: string; go: () => void; done: (s: ReturnType<typeof usePod>) => boolean };

const STEPS: Step[] = [
  { n: 1, title: "Neglected high-intent lead", how: "Sales › Pipeline or Home. Approve the Sales Agent's follow-up for the Brennans: Laura takes the record and the message goes out.",
    go: () => goPage("Sales", "board"), done: (s) => s.recs.find((r) => r.id === "r-brennan")?.status === "done" },
  { n: 2, title: "iPad site survey to office", how: "View as Surveyor. Open the Lynch survey, fill it in and submit. Then Showroom and surveys › Follow-ups.",
    go: () => act.setPortal("surveyor"), done: (s) => s.surveys.find((v) => v.id === "sv-lynch")?.status === "submitted" || s.surveys.find((v) => v.id === "sv-lynch")?.status === "reviewed" },
  { n: 3, title: "€2,000 variation blocks release", how: "Quotes and design › Release control. Import quotation rev C for the Kavanaghs: the drawing no longer matches.",
    go: () => goPage("Design", "control"), done: (s) => s.quotes.some((q) => q.id === "q-2614-C") },
  { n: 4, title: "Matching revisions unlock manufacturing", how: "Upload drawing rev C, approve it as Richard, have the customer sign, then release.",
    go: () => goPage("Design", "control"), done: (s) => !!s.orders.find((o) => o.id === "PF-2614")?.released },
  { n: 5, title: "Factory scan completes a station", how: "View as Factory. Scan PF-U-2609-A, tick the checklist and complete Electrical and plumbing.",
    go: () => act.setPortal("factory"), done: (s) => (s.units.find((u) => u.id === "PF-U-2609-A")?.station ?? 0) > 3 },
  { n: 6, title: "Customer portal shows the approved update", how: "Approve the pending update (Customer inbox or Home), then View as Customer for Noreen Fitzgerald.",
    go: () => act.setPortal("customer", "PD-26-2609"), done: (s) => s.updates.some((u) => u.leadId === "PD-26-2609" && u.status === "published" && /Electrics/.test(u.title)) },
  { n: 7, title: "Richard's executive briefing", how: "Briefing, top of the rail. Every line links to the record and the action.",
    go: () => goPage("Brief"), done: () => false },
  { n: 8, title: "Installation blocked until the site is ready", how: "Delivery and install › Site readiness. Clear the pad sign-off and the 30% payment for the Dohertys.",
    go: () => goPage("Install", "readiness"), done: (s) => s.installs.find((i) => i.id === "ins-2577")?.status !== "blocked" },
];

export function DemoGuide() {
  const s = usePod();
  const [open, setOpen] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const played = STEPS.filter((x) => x.done(s)).length;
  const kav = s.orders.find((o) => o.id === "PF-2614");
  return (
    <>
      <div className="pod-guide-row">
        <button type="button" className="pod-guide-btn" onClick={() => setOpen(true)}>Demo guide <span>{played}/8</span></button>
        <button type="button" className="pod-guide-btn is-quiet" onClick={() => setConfirm(true)} title="Put every record back to the start">Reset</button>
      </div>
      <Drawer open={open} onClose={() => setOpen(false)} title="Live demo scenarios" sub="Each one runs on the same shared records. Changes stay in this browser until you reset.">
        {STEPS.map((x) => (
          <div key={x.n} className="pod-guide-step">
            <span className="pod-guide-n">{x.n}</span>
            <div>
              <b>{x.title}</b>
              <p>{x.how}</p>
              {x.n === 4 && kav && !kav.released && <p className="pod-dim">Release is {canRelease(s, kav) ? "available now" : "still blocked"}.</p>}
            </div>
            <div className="pod-guide-act">
              {x.done(s) ? <Chip tone="ok">Played</Chip> : <Btn size="sm" onClick={() => { setOpen(false); x.go(); }}>Go</Btn>}
            </div>
          </div>
        ))}
        <p className="pod-dim">Open tasks: {sel.openTasks(s).length} · Agent items waiting: {sel.pendingRecs(s).length} · Every name, price and figure is synthetic demo data.</p>
      </Drawer>
      <Drawer open={confirm} onClose={() => setConfirm(false)} title="Reset the demo?" sub="Every record goes back to this morning's starting point. Changes made in this browser are cleared."
        width={440} actions={<Btn variant="danger" onClick={() => { act.reset(); setConfirm(false); }}>Reset demo</Btn>}>
        <p className="pod-dim">Nothing outside this browser is affected. All integrations and messages in this demo are simulated.</p>
      </Drawer>
    </>
  );
}
