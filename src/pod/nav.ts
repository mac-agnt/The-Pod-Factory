/* Lets any Pod Factory screen move the Pulse shell to another page and tab.
   AppShell registers PulseLogic's go() on every render. */
type Go = (page: string, extra?: Record<string, unknown>) => void;
let goFn: Go | null = null;
let tabsFn: (() => Record<string, string>) | null = null;

export function registerNav(go: Go, tabs: () => Record<string, string>) {
  goFn = go;
  tabsFn = tabs;
}

/** Go to a Pulse page (Home, Brief, Agents, Approvals, Records, Work, Activity, Dashboard)
    or an Operations page, optionally on one of its tabs. */
export function goPage(page: string, tab?: string) {
  if (!goFn) return;
  if (tab) goFn(page, { opsTab: Object.assign({}, tabsFn ? tabsFn() : {}, { [page]: tab }) });
  else goFn(page);
}
