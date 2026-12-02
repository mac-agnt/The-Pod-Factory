import { Menu } from "../components/ui";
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

/** "View as" in Richard's card at the foot of the rail: the management platform or one of the three portals. */
export function PortalSwitch() {
  const s = usePod();
  const cur = PORTALS.find((p) => p.id === s.portal) ?? PORTALS[0];
  return (
    <div className="me-viewas" role="group" aria-label="View Pulse as">
      <div className="me-viewas-grid">
        {PORTALS.map((p) => (
          <button key={p.id} type="button" aria-pressed={s.portal === p.id} title={p.who} onClick={() => act.setPortal(p.id)}>{p.label}</button>
        ))}
      </div>
      <p className="me-status-note">{cur.id === "management" ? "Richard and the office: everything, all workspaces." : cur.who + "."}</p>
      <DemoGuide />
    </div>
  );
}

/** The same switch for the collapsed rail: one button with a menu. */
export function PortalMini() {
  return (
    <Menu label="Switch experience" items={PORTALS.map((p) => ({ label: "View as " + p.label, onSelect: () => act.setPortal(p.id) }))}
      trigger={(_, toggle) => (
        <button type="button" className="pod-mini-switch" onClick={toggle} aria-label="Switch between management and the portals" title="View Pulse as">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M7 4 3.5 7.5 7 11 M3.5 7.5h13 M17 13l3.5 3.5L17 20 M20.5 16.5h-13" />
          </svg>
        </button>
      )} />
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
