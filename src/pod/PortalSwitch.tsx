import { act, usePod } from "./store";
import type { Portal } from "./types";
import FactoryPortal from "./portals/FactoryPortal";
import SurveyorPortal from "./portals/SurveyorPortal";
import CustomerPortal from "./portals/CustomerPortal";
import { DemoGuide } from "./DemoGuide";
import "./portal.css";

export const PORTALS: { id: Portal; label: string; who: string }[] = [
  { id: "management", label: "Management", who: "Richard and the office" },
  { id: "factory", label: "Factory", who: "Station crews, on the floor" },
  { id: "surveyor", label: "Surveyor", who: "Ciarán on site, tablet" },
  { id: "customer", label: "Customer", who: "A homeowner's own view" },
];

/** The rail's "View as" switch between the management platform and the three portals. */
export function PortalSwitch() {
  const s = usePod();
  return (
    <div className="pod-switch" role="group" aria-label="Switch experience">
      <small>View Pulse as</small>
      <div className="pod-switch-grid">
        {PORTALS.map((p) => (
          <button key={p.id} type="button" aria-pressed={s.portal === p.id} title={p.who} onClick={() => act.setPortal(p.id)}>{p.label}</button>
        ))}
      </div>
      <DemoGuide />
    </div>
  );
}

/** The bar every portal carries: which portal, switch back, and the demo reset. */
export function PortalBar({ title, children }: { title: string; children?: React.ReactNode }) {
  const s = usePod();
  return (
    <header className="pt-bar">
      <div className="pt-bar-brand">
        <span className="pt-logo"><img src="/pod/logo.png" alt="The Pod Factory" /></span>
        <b>{title}</b>
      </div>
      {children}
      <div className="pt-bar-switch" role="group" aria-label="Switch experience">
        {PORTALS.map((p) => (
          <button key={p.id} type="button" aria-pressed={s.portal === p.id} onClick={() => act.setPortal(p.id)}>{p.label}</button>
        ))}
      </div>
    </header>
  );
}

export function PortalHost() {
  const s = usePod();
  if (s.portal === "factory") return <FactoryPortal />;
  if (s.portal === "surveyor") return <SurveyorPortal />;
  if (s.portal === "customer") return <CustomerPortal />;
  return null;
}
