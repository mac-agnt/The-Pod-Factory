/* The Pod Factory operating model. One typed graph: every customer, PD record,
   survey, quotation, drawing, variation, unit, installation, message, task and
   payment hangs off a PD record (Lead) by id. All figures are synthetic demo data. */

export type Id = string;

export type Stage =
  | "enquiry"
  | "qualified"
  | "showroom"
  | "survey"
  | "quoted"
  | "deposit"
  | "design"
  | "manufacturing"
  | "delivery"
  | "installation"
  | "handover"
  | "aftercare"
  | "nurture"
  | "lost";

export type Channel = "web" | "email" | "whatsapp" | "phone" | "estimator" | "showroom";

export type Team = "office" | "factory" | "install" | "subcontractor";

export interface Staff {
  id: Id;
  name: string;
  role: string;
  team: Team;
  email?: string;
  station?: string; // factory station id
  availability: "in" | "leave" | "site" | "off";
  load: number; // 0..100 workload
  training: { name: string; expires: string; ok: boolean }[];
  attendance?: { clockIn?: string; source: string }; // from attendance connector, no biometrics
}

export interface Customer {
  id: Id;
  name: string; // household name as the customer signs
  first: string;
  town: string;
  county: string;
  eircode: string;
  phone: string;
  email: string;
  photo?: string; // portal home imagery
}

export interface IntentSignal {
  label: string;
  points: number;
}

export interface Lead {
  id: Id; // PD reference, e.g. PD-26-2871
  customerId: Id;
  stage: Stage;
  model: string; // e.g. "Pod 72 · 3 bed"
  beds: number;
  sqm: number;
  value: number; // indicative contract value, EUR (synthetic)
  source: Channel;
  campaignId?: Id;
  owner?: Id; // staff id
  created: string; // ISO date
  lastContact: string; // ISO date
  nextAction?: string;
  nextDue?: string; // ISO date
  intent: number; // 0..100
  signals: IntentSignal[];
  planning: "Exempt (under 45 m²)" | "Approved" | "Pending" | "Not started" | "Not required";
  budget: string;
  notes: string[];
  lostReason?: string;
  nurture?: { sequence: string; step: number; of: number; nextSend: string };
  duplicateOf?: Id;
  flags?: string[];
}

export interface Enquiry {
  id: Id;
  channel: Channel;
  from: string;
  contact: string;
  at: string; // ISO datetime
  text: string;
  model?: string;
  town?: string;
  status: "new" | "linked" | "duplicate" | "spam";
  leadId?: Id;
  dupHint?: Id; // suspected duplicate PD record
}

export interface Appointment {
  id: Id;
  kind: "showroom" | "survey";
  leadId: Id;
  date: string; // ISO date
  time: string; // "10:30"
  host: Id; // staff id
  status: "booked" | "confirmed" | "done" | "no_show";
  prep: { label: string; done: boolean }[];
}

export interface SurveyData {
  photos: { id: Id; label: string; src: string }[];
  plotLength?: number;
  plotWidth?: number;
  footprintL?: number;
  footprintW?: number;
  slope?: string;
  access: string;
  roadWidth?: number;
  crane: string;
  craneDistance?: number;
  overhead: string;
  water: string;
  sewer: string;
  electric: string;
  groundworks: string;
  requirements: string;
  missing: string[];
}

export interface Survey {
  id: Id;
  leadId: Id;
  appointmentId: Id;
  surveyor: Id;
  status: "scheduled" | "draft" | "submitted" | "reviewed";
  submittedAt?: string;
  data: SurveyData;
}

export interface QuoteLine {
  label: string;
  amount: number;
}

export interface Quote {
  id: Id;
  leadId: Id;
  rev: string; // "A", "B", "C"
  date: string;
  total: number;
  lines: QuoteLine[];
  status: "draft" | "sent" | "accepted" | "superseded";
  source: string; // "Existing quotation system"
  note?: string;
}

export interface Drawing {
  id: Id;
  leadId: Id;
  rev: string;
  title: string;
  date: string;
  by: Id;
  status: "draft" | "approved" | "superseded";
  quoteRev: string; // the quotation revision this drawing matches
  changes: string[];
  source: string; // "AutoCAD" | "Revit"
}

export interface Variation {
  id: Id;
  leadId: Id;
  title: string;
  detail: string;
  amount: number;
  requested: string;
  status: "requested" | "quoted" | "drawing_updated" | "approved" | "signed" | "rejected";
  quoteRev?: string;
  drawingRev?: string;
  approvedBy?: Id;
  signedAt?: string;
}

export type ReleaseCheck = "deposit" | "quote_signed" | "drawing_matches" | "internal_approval" | "customer_signoff" | "materials";

export interface Order {
  id: Id; // PF-2614
  leadId: Id;
  contract: number;
  depositDue: number;
  depositPaid: number;
  received: number;
  invoiced: number;
  recognised: number;
  estCost: number;
  actualCost: number;
  materialVariance: number;
  payments: { label: string; amount: number; due: string; status: "paid" | "due" | "overdue" | "scheduled" }[];
  released: boolean;
  releasedAt?: string;
  releasedBy?: Id;
  approvals: { internal?: { by: Id; at: string; rev: string }; customer?: { at: string; name: string; rev: string } };
  deliveryWeek?: string;
}

export interface Station {
  id: string;
  name: string;
  short: string;
  hours: number;
  lead: Id;
  checklist: string[];
}

export interface Unit {
  id: Id; // PF-U-2609-A
  orderId: Id;
  leadId: Id;
  label: string; // "Module A of 2"
  station: number; // index into STATIONS, STATIONS.length = dispatched
  status: "queued" | "in_progress" | "blocked" | "qc_hold" | "ready" | "dispatched";
  stationStart: string;
  estDone: string;
  actualDone?: string;
  planDone: string;
  blocked?: string;
  materials: { item: string; ok: boolean }[];
  drawingRev: string;
  history: { station: string; by: Id; at: string; note?: string }[];
  issues: { id: Id; text: string; at: string; by: Id; open: boolean; photo?: string }[];
}

export interface Installation {
  id: Id;
  leadId: Id;
  orderId: Id;
  date: string;
  crew: Id[];
  subcontractors: string[];
  transport: string;
  crane: string;
  checks: { key: string; label: string; owner: string; done: boolean; evidence?: string }[];
  status: "planned" | "blocked" | "ready" | "delivered" | "installed" | "handed_over";
  snags: { id: Id; text: string; done: boolean }[];
  photos: string[];
  handover?: { signedBy: string; at: string };
}

export interface Message {
  id: Id;
  from: "customer" | "staff" | "agent" | "system";
  who: string;
  at: string;
  text: string;
  channel: Channel;
  internal?: boolean;
  attachments?: string[];
}

export interface Thread {
  id: Id;
  leadId: Id;
  channel: "email" | "whatsapp";
  subject: string;
  assignee?: Id;
  status: "open" | "waiting" | "answered" | "escalated";
  deadline?: string; // ISO datetime by which we should reply
  messages: Message[];
  draft?: { text: string; by: string; sources: string[]; guard: string[] };
}

export interface Task {
  id: Id;
  title: string;
  leadId?: Id;
  owner?: Id;
  due: string;
  priority: "High" | "Medium" | "Low";
  status: "open" | "done";
  source: string; // who created it
  area: "sales" | "survey" | "design" | "factory" | "install" | "finance" | "service";
}

export type AgentId = "sales" | "success" | "survey" | "design" | "factory" | "commercial";

export interface AgentRec {
  id: Id;
  agent: AgentId;
  title: string;
  detail: string;
  leadId?: Id;
  kind: "follow_up" | "reply" | "chase_survey" | "block_release" | "capacity" | "margin" | "deposit" | "update";
  status: "pending" | "approved" | "rejected" | "escalated" | "done";
  draft?: string;
  at: string;
  impact?: string;
}

export interface AgentRun {
  id: Id;
  agent: AgentId;
  at: string;
  summary: string;
  items: number;
  ok: boolean;
}

export interface CustomerUpdate {
  id: Id;
  leadId: Id;
  title: string;
  body: string;
  photo?: string;
  at: string;
  status: "pending" | "published" | "held";
  source: string; // what triggered it
  milestone?: string;
}

export interface Campaign {
  id: Id;
  name: string;
  channel: string;
  spend: number;
  enquiries: number;
  qualified: number;
  showroom: number;
  surveys: number;
  deposits: number;
  revenue: number;
  months: number[]; // enquiries per month, last 6
}

export interface Integration {
  id: Id;
  name: string;
  kind: string;
  mode: "simulated" | "proposed" | "existing";
  status: "synced" | "attention" | "proposed";
  lastSync?: string;
  records: number;
  maps: [string, string][];
  history: { at: string; text: string; ok: boolean }[];
  note: string;
}

export interface Activity {
  id: Id;
  at: string;
  actor: string;
  text: string;
  leadId?: Id;
  kind: "sales" | "survey" | "design" | "factory" | "install" | "finance" | "comms" | "agent" | "system";
}

export type Portal = "management" | "factory" | "surveyor" | "customer";

export interface PodState {
  portal: Portal;
  portalLead: Id; // which customer the customer portal shows
  focus?: { page: string; id?: Id; tab?: string; n: number };
  record?: Id; // PD record open in the 360 drawer
  v: number;
  today: string;
  staff: Staff[];
  customers: Customer[];
  leads: Lead[];
  enquiries: Enquiry[];
  appointments: Appointment[];
  surveys: Survey[];
  quotes: Quote[];
  drawings: Drawing[];
  variations: Variation[];
  orders: Order[];
  units: Unit[];
  installs: Installation[];
  threads: Thread[];
  tasks: Task[];
  recs: AgentRec[];
  runs: AgentRun[];
  updates: CustomerUpdate[];
  campaigns: Campaign[];
  integrations: Integration[];
  activity: Activity[];
  totals: { pdYear: number; enquiriesWeek: number; surveysWeek: number };
  seq: number;
}
