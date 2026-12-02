/* The Pod Factory's operating workspaces. They sit in their own rail group,
   "Operations", after the locked Pulse groups (Home, Briefing, Dashboards, Workspace).
   page = the PulseLogic page key; d = an SVG path for the rail icon. */
export interface OpsPage { page: string; label: string; d: string; tabs: { id: string; label: string }[] }

export const OPS_PAGES: OpsPage[] = [
  { page: "Sales", label: "Sales", d: "M4 19.5h16 M6.5 16V11 M11 16V7 M15.5 16v-6 M20 16V4.5", tabs: [
    { id: "inbox", label: "Enquiries" }, { id: "board", label: "Pipeline" }, { id: "table", label: "All PD records" }, { id: "nurture", label: "Nurture and lost" }] },
  { page: "Surveys", label: "Showroom and surveys", d: "M8 4v3 M16 4v3 M4.5 9.5h15 M6.4 6h11.2A1.9 1.9 0 0 1 19.5 8v10a1.9 1.9 0 0 1-1.9 1.9H6.4A1.9 1.9 0 0 1 4.5 18V8a1.9 1.9 0 0 1 1.9-2Z M8.5 14.5l2 2 4-4", tabs: [
    { id: "calendar", label: "Calendar" }, { id: "surveys", label: "Surveys" }, { id: "followups", label: "Follow-ups" }] },
  { page: "Inbox", label: "Customer inbox", d: "M3 13h4l1.5 3h7l1.5-3h4 M3 13l2.4-7A2 2 0 0 1 7.3 4.6h9.4a2 2 0 0 1 1.9 1.4L21 13v5a1.6 1.6 0 0 1-1.6 1.6H4.6A1.6 1.6 0 0 1 3 18v-5Z", tabs: [] },
  { page: "Design", label: "Quotes and design", d: "M4 20h4L19 9a2.4 2.4 0 0 0-3.4-3.4L4.6 16.6V20Z M14 7l3 3", tabs: [
    { id: "control", label: "Release control" }, { id: "variations", label: "Variations" }, { id: "documents", label: "Quotes and drawings" }] },
  { page: "Factory", label: "Manufacturing", d: "M3.5 20V10l5 3V10l5 3V10l5 3V5h2v15H3.5Z M7 17h2 M11.5 17h2 M16 17h2", tabs: [
    { id: "line", label: "Line board" }, { id: "floor", label: "Factory floor" }, { id: "schedule", label: "Schedule and capacity" }, { id: "units", label: "Units" }, { id: "quality", label: "Quality" }] },
  { page: "Install", label: "Delivery and install", d: "M3 16.5V7.5h11v9 M14 10.5h4l3 3v3h-7 M6.5 18.5a1.8 1.8 0 1 0 0-.01 M17 18.5a1.8 1.8 0 1 0 0-.01", tabs: [
    { id: "calendar", label: "Schedule" }, { id: "readiness", label: "Site readiness" }, { id: "handover", label: "Snagging and handover" }] },
  { page: "Finance", label: "Commercial", d: "M12 3v18 M16.5 7.5c-.8-1.4-2.5-2.2-4.5-2.2-2.6 0-4.4 1.3-4.4 3.2 0 4.6 9 2.4 9 7 0 2-1.9 3.3-4.6 3.3-2.2 0-4-.9-4.8-2.4", tabs: [
    { id: "overview", label: "Overview" }, { id: "orders", label: "Order book" }, { id: "cash", label: "Cash and deposits" }, { id: "margin", label: "Costs and margin" }] },
  { page: "Marketing", label: "Marketing", d: "M4 10v4l3 .5 7 4.5V5L7 9.5 4 10Z M17 9a4 4 0 0 1 0 6 M7.5 14.5 9 20", tabs: [
    { id: "attribution", label: "Attribution" }, { id: "cohorts", label: "Cohorts" }, { id: "packs", label: "Welcome packs" }] },
  { page: "Resources", label: "People and resources", d: "M9 12a3.2 3.2 0 1 0 0-6.4A3.2 3.2 0 0 0 9 12Z M16.5 12.5a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2Z M3.5 19.5c.6-3 2.8-4.7 5.5-4.7s4.9 1.7 5.5 4.7 M14.6 15.2c2.6-.4 4.9 1 5.9 4.3", tabs: [
    { id: "team", label: "Team" }, { id: "factory", label: "Factory crew" }, { id: "subs", label: "Subcontractors" }, { id: "training", label: "Training" }] },
  { page: "Integrations", label: "Integrations", d: "M9 7V3.5 M15 7V3.5 M7 7h10v4a5 5 0 0 1-10 0V7Z M12 16v4.5", tabs: [] },
];

export const isOpsPage = (p: string) => OPS_PAGES.some((o) => o.page === p);
