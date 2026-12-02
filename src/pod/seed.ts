import type {
  AgentRec, AgentRun, Appointment, Campaign, Customer, CustomerUpdate, Drawing, Enquiry, Installation, Integration,
  Lead, Order, PodState, Quote, Staff, Station, Survey, Task, Thread, Unit, Variation, Activity, Channel, Stage,
} from "./types";

/* Synthetic demonstration data for The Pod Factory. Every name, price and figure
   here is invented for the demo. Dates are relative to the day the demo opens. */

export const IMG = {
  logo: "/pod/logo.png",
  pod72: "/pod/pod72-render.png",
  pod72b: "/pod/pod72.jpg",
  pod52: "/pod/pod52.jpg",
  pod52hero: "/pod/pod52-hero.jpg",
  pod22: "/pod/pod22.jpg",
  homes: "/pod/homes.jpg",
  crane: "/pod/crane.jpg",
  frame: "/pod/steel-frame.jpg",
  team: "/pod/team.jpg",
  extension: "/pod/extension.jpg",
};

const DAY = 86400000;
export function dayISO(offset: number, base = new Date()): string {
  const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + offset, 12);
  return d.toISOString().slice(0, 10);
}
export function atISO(offset: number, hhmm: string, base = new Date()): string {
  const [h, m] = hhmm.split(":").map(Number);
  const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + offset, h, m);
  return d.toISOString();
}
/** Monday-based working day offset that skips weekends. */
function workday(offset: number): number {
  const base = new Date();
  let n = 0, step = offset >= 0 ? 1 : -1, d = 0;
  while (n !== offset) {
    d += step;
    const wd = new Date(base.getTime() + d * DAY).getDay();
    if (wd !== 0 && wd !== 6) n += step;
  }
  return d;
}

function rng(seed: number) {
  let a = seed;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ── factory line: proposed demo stages, not confirmed details of the Swedish line ── */
export const STATIONS: Station[] = [
  { id: "steel", name: "Steel framing", short: "Steel", hours: 14, lead: "s-marek", checklist: ["Frame squared within 3 mm", "Welds and fixings checked", "Lifting points fitted"] },
  { id: "floor", name: "Floor assembly", short: "Floor", hours: 10, lead: "s-liam", checklist: ["Joists and deck fixed", "Underfloor insulation fitted", "Floor level checked"] },
  { id: "walls", name: "Walls and roof", short: "Walls/roof", hours: 18, lead: "s-jonas", checklist: ["Wall panels to approved drawing", "Window and door openings measured", "Roof membrane sealed"] },
  { id: "mep", name: "Electrical and plumbing", short: "M&E", hours: 16, lead: "s-kevin", checklist: ["First fix electrics tested", "Pressure test on pipework", "Penetrations sealed"] },
  { id: "insul", name: "Insulation", short: "Insulation", hours: 8, lead: "s-andrei", checklist: ["Wall and roof insulation to spec", "Airtightness tape continuous", "Thermal photo taken"] },
  { id: "finish", name: "Finishing", short: "Finishing", hours: 22, lead: "s-shane", checklist: ["Kitchen and bathroom fitted", "Joinery and paint complete", "Cladding complete"] },
  { id: "qc", name: "Quality inspection", short: "QC", hours: 4, lead: "s-darius", checklist: ["Against approved drawing", "Electrical certificate attached", "Snag list clear"] },
  { id: "dispatch", name: "Dispatch", short: "Dispatch", hours: 3, lead: "s-gary", checklist: ["Wrapped and strapped", "Transport booked", "Delivery pack loaded"] },
];

/* ── models (synthetic indicative prices) ── */
export const MODELS = [
  { name: "Pod 72 · 3 bed", beds: 3, sqm: 77, price: 178000, w: 30, img: IMG.pod72 },
  { name: "3-4 bed House", beds: 4, sqm: 104, price: 226000, w: 18, img: IMG.homes },
  { name: "Pod 52 · 2 bed", beds: 2, sqm: 61, price: 139000, w: 26, img: IMG.pod52 },
  { name: "Pod 45 · Exempt", beds: 1, sqm: 45, price: 86000, w: 14, img: IMG.pod22 },
  { name: "Pod 22 · 1 bed", beds: 1, sqm: 27, price: 64000, w: 7, img: IMG.pod22 },
  { name: "Pod Extension", beds: 0, sqm: 32, price: 72000, w: 5, img: IMG.extension },
];

const STAFF: Staff[] = [
  { id: "s-richard", name: "Richard", role: "Managing Director", team: "office", email: "richard@thepodfactory.ie", availability: "in", load: 82, training: [{ name: "Manual handling", expires: dayISO(210), ok: true }], attendance: { clockIn: "07:41", source: "Attendance system" } },
  { id: "s-laura", name: "Laura Keane", role: "Sales Manager", team: "office", email: "laura@thepodfactory.ie", availability: "in", load: 74, training: [{ name: "GDPR refresher", expires: dayISO(120), ok: true }], attendance: { clockIn: "08:02", source: "Attendance system" } },
  { id: "s-sean", name: "Seán Daly", role: "Sales Executive", team: "office", email: "sean@thepodfactory.ie", availability: "leave", load: 0, training: [{ name: "GDPR refresher", expires: dayISO(-4), ok: false }] },
  { id: "s-emma", name: "Emma Farrell", role: "Customer Success", team: "office", email: "emma@thepodfactory.ie", availability: "in", load: 88, training: [{ name: "GDPR refresher", expires: dayISO(95), ok: true }], attendance: { clockIn: "08:10", source: "Attendance system" } },
  { id: "s-ciaran", name: "Ciarán Moran", role: "Site Surveyor", team: "office", email: "ciaran@thepodfactory.ie", availability: "site", load: 91, training: [{ name: "Working at height", expires: dayISO(40), ok: true }, { name: "Safe Pass", expires: dayISO(18), ok: true }], attendance: { clockIn: "07:30", source: "Attendance system" } },
  { id: "s-niall", name: "Niall Brady", role: "Design Lead (CAD)", team: "office", email: "niall@thepodfactory.ie", availability: "in", load: 79, training: [{ name: "Revit update", expires: dayISO(300), ok: true }], attendance: { clockIn: "08:20", source: "Attendance system" } },
  { id: "s-grainne", name: "Gráinne Walsh", role: "Accounts", team: "office", email: "grainne@thepodfactory.ie", availability: "in", load: 63, training: [{ name: "GDPR refresher", expires: dayISO(150), ok: true }], attendance: { clockIn: "08:45", source: "Attendance system" } },
  { id: "s-paddy", name: "Paddy Reilly", role: "Production Manager", team: "factory", availability: "in", load: 86, training: [{ name: "Forklift", expires: dayISO(60), ok: true }, { name: "First aid", expires: dayISO(22), ok: true }], attendance: { clockIn: "06:58", source: "Attendance system" } },
  { id: "s-marek", name: "Marek Kowalski", role: "Steel framing lead", team: "factory", station: "steel", availability: "in", load: 78, training: [{ name: "Welding cert", expires: dayISO(180), ok: true }], attendance: { clockIn: "07:02", source: "Attendance system" } },
  { id: "s-liam", name: "Liam Byrne", role: "Floor assembly lead", team: "factory", station: "floor", availability: "in", load: 64, training: [{ name: "Manual handling", expires: dayISO(90), ok: true }], attendance: { clockIn: "07:05", source: "Attendance system" } },
  { id: "s-jonas", name: "Jonas Petrauskas", role: "Walls and roof lead", team: "factory", station: "walls", availability: "in", load: 97, training: [{ name: "Working at height", expires: dayISO(12), ok: true }], attendance: { clockIn: "06:55", source: "Attendance system" } },
  { id: "s-kevin", name: "Kevin Dunne", role: "Electrician (RECI)", team: "factory", station: "mep", availability: "in", load: 83, training: [{ name: "RECI registration", expires: dayISO(240), ok: true }], attendance: { clockIn: "07:10", source: "Attendance system" } },
  { id: "s-eoin", name: "Eoin Carroll", role: "Plumber", team: "factory", station: "mep", availability: "in", load: 70, training: [{ name: "Gas Safe", expires: dayISO(200), ok: true }], attendance: { clockIn: "07:12", source: "Attendance system" } },
  { id: "s-andrei", name: "Andrei Popescu", role: "Insulation and airtightness", team: "factory", station: "insul", availability: "in", load: 58, training: [{ name: "Airtightness testing", expires: dayISO(130), ok: true }], attendance: { clockIn: "07:00", source: "Attendance system" } },
  { id: "s-shane", name: "Shane Murray", role: "Finishing lead", team: "factory", station: "finish", availability: "in", load: 92, training: [{ name: "Manual handling", expires: dayISO(-9), ok: false }], attendance: { clockIn: "07:04", source: "Attendance system" } },
  { id: "s-darius", name: "Darius Nowak", role: "Quality inspector", team: "factory", station: "qc", availability: "in", load: 67, training: [{ name: "QA inspection", expires: dayISO(300), ok: true }], attendance: { clockIn: "07:15", source: "Attendance system" } },
  { id: "s-gary", name: "Gary Clarke", role: "Dispatch and yard", team: "factory", station: "dispatch", availability: "in", load: 55, training: [{ name: "Slinger signaller", expires: dayISO(75), ok: true }], attendance: { clockIn: "07:20", source: "Attendance system" } },
  { id: "s-dermot", name: "Dermot Hughes", role: "Installation lead", team: "install", availability: "site", load: 80, training: [{ name: "Safe Pass", expires: dayISO(160), ok: true }, { name: "Slinger signaller", expires: dayISO(75), ok: true }], attendance: { clockIn: "07:00", source: "Attendance system" } },
  { id: "s-ronan", name: "Ronan Tighe", role: "Installer", team: "install", availability: "site", load: 72, training: [{ name: "Safe Pass", expires: dayISO(33), ok: true }] },
  { id: "s-mulligan", name: "Mulligan Groundworks", role: "Groundworks subcontractor", team: "subcontractor", availability: "site", load: 85, training: [{ name: "Insurance certificate", expires: dayISO(48), ok: true }] },
  { id: "s-hennessy", name: "Hennessy Crane Hire", role: "Crane subcontractor", team: "subcontractor", availability: "in", load: 60, training: [{ name: "Lift plan competency", expires: dayISO(200), ok: true }] },
  { id: "s-quinn", name: "Quinn Electrical", role: "ESB connection subcontractor", team: "subcontractor", availability: "in", load: 40, training: [{ name: "Insurance certificate", expires: dayISO(-2), ok: false }] },
];
const FACTORY_FILL = ["Tomasz Zielinski", "Karl Doyle", "Mantas Jankus", "Brian Fox", "Piotr Mazur", "Conor Lally", "Vlad Ionescu", "Jamie Corcoran", "Darren Kiernan", "Lukas Novak", "Adam Flood", "Ivan Petrov", "Stephen Rooney", "Florin Matei", "Patrick Gaffney", "Robert Lis"];
FACTORY_FILL.forEach((n, i) => {
  const st = STATIONS[i % 6];
  STAFF.push({ id: "s-f" + i, name: n, role: st.name + " operative", team: "factory", station: st.id, availability: i === 5 ? "off" : "in", load: 50 + ((i * 13) % 45), training: [{ name: "Manual handling", expires: dayISO(30 + i * 17), ok: true }], attendance: i === 5 ? undefined : { clockIn: "07:0" + (i % 9), source: "Attendance system" } });
});

const FIRST = ["Siobhán", "Declan", "Aoife", "Mark", "Noreen", "Gerard", "Tom", "Mairéad", "Ciara", "Pádraig", "Orla", "Fergal", "Gráinne", "Colm", "Deirdre", "Eamon", "Róisín", "Kieran", "Sinéad", "Brendan", "Úna", "Cathal", "Maeve", "Shay", "Bríd", "Dónal", "Niamh", "Barry", "Eileen", "Ruairí", "Clodagh", "Fintan", "Lorraine", "Aidan", "Trish", "Oisín", "Hazel", "Enda", "Yvonne", "Liam"];
const LAST = ["Brennan", "Kavanagh", "Fitzgerald", "Lynch", "Doherty", "Byrne", "O'Sullivan", "McCormack", "Gilsenan", "Tierney", "Mangan", "Reilly", "Smyth", "Cassidy", "Farrelly", "Dolan", "McKenna", "Clarke", "Kiernan", "Halpin", "Rooney", "Duffy", "Corrigan", "Flanagan", "Nugent", "Mulvany", "Keogh", "Sheridan", "Plunkett", "Geraghty", "Brady", "Lenihan", "Coffey", "Hand", "Cosgrave", "Lally"];
const TOWNS: [string, string, string][] = [
  ["Trim", "Meath", "C15"], ["Navan", "Meath", "C15"], ["Ratoath", "Meath", "A85"], ["Kells", "Meath", "A82"], ["Athboy", "Meath", "C15"],
  ["Dunboyne", "Meath", "A86"], ["Ashbourne", "Meath", "A84"], ["Slane", "Meath", "C15"], ["Clonee", "Meath", "D15"], ["Enfield", "Meath", "A83"],
  ["Mullingar", "Westmeath", "N91"], ["Kinnegad", "Westmeath", "N91"], ["Drogheda", "Louth", "A92"], ["Ardee", "Louth", "A92"], ["Dundalk", "Louth", "A91"],
  ["Naas", "Kildare", "W91"], ["Maynooth", "Kildare", "W23"], ["Kilcock", "Kildare", "W23"], ["Celbridge", "Kildare", "W23"], ["Cavan", "Cavan", "H12"],
  ["Virginia", "Cavan", "A82"], ["Balbriggan", "Dublin", "K32"], ["Skerries", "Dublin", "K34"], ["Lusk", "Dublin", "K45"], ["Tullamore", "Offaly", "R35"],
  ["Edenderry", "Offaly", "R45"], ["Carrickmacross", "Monaghan", "A81"], ["Longford", "Longford", "N39"], ["Wicklow", "Wicklow", "A67"], ["Oldcastle", "Meath", "A82"],
];
const LOST_REASONS = ["Budget below range", "Planning refused", "Went with stick-build", "Timeline too long", "Site access not possible", "Finance not approved", "Chose competitor", "No response after survey"];

const eircode = (r: () => number, p: string) => p + " " + "ACDEFHKNPRTVWXY"[Math.floor(r() * 15)] + Math.floor(r() * 9) + "ACDEFHKNPRTVWXY"[Math.floor(r() * 15)] + Math.floor(r() * 9);

function cust(id: string, first: string, last: string, townIdx: number, r: () => number, extra: Partial<Customer> = {}): Customer {
  const [town, county, pre] = TOWNS[townIdx % TOWNS.length];
  return {
    id, first, name: first + " " + last, town, county, eircode: eircode(r, pre),
    phone: "08" + (5 + Math.floor(r() * 3)) + " " + (100 + Math.floor(r() * 899)) + " " + (1000 + Math.floor(r() * 8999)),
    email: (first[0] + last).toLowerCase().replace(/[^a-z]/g, "") + "@" + ["gmail.com", "eircom.net", "outlook.ie", "yahoo.ie"][Math.floor(r() * 4)],
    ...extra,
  };
}

export function buildSeed(): Omit<PodState, "portal" | "portalLead"> {
  const r = rng(2611);
  const today = dayISO(0);
  const customers: Customer[] = [];
  const leads: Lead[] = [];

  /* ── hero records: the demo's story threads ───────────────────────────── */
  customers.push(cust("c-brennan", "Siobhán", "Brennan", 0, r, { name: "Siobhán & Declan Brennan", photo: IMG.pod72 }));
  customers.push(cust("c-lynch", "Gerard", "Lynch", 1, r, { name: "Gerard & Ciara Lynch", photo: IMG.pod52 }));
  customers.push(cust("c-kavanagh", "Aoife", "Kavanagh", 2, r, { name: "Aoife & Mark Kavanagh", photo: IMG.pod72 }));
  customers.push(cust("c-fitzgerald", "Noreen", "Fitzgerald", 3, r, { name: "Noreen Fitzgerald", photo: IMG.pod52hero }));
  customers.push(cust("c-doherty", "Tom", "Doherty", 4, r, { name: "Tom & Mairéad Doherty", photo: IMG.pod72b }));
  customers.push(cust("c-byrne", "Fergal", "Byrne", 7, r, { name: "Fergal & Orla Byrne", photo: IMG.homes }));
  customers.push(cust("c-osullivan", "Deirdre", "O'Sullivan", 8, r, { name: "Deirdre O'Sullivan", photo: IMG.pod72 }));
  customers.push(cust("c-mccormack", "Colm", "McCormack", 5, r, { name: "Colm & Úna McCormack", photo: IMG.homes }));
  customers.push(cust("c-tierney", "Róisín", "Tierney", 10, r, { name: "Róisín Tierney" }));
  customers.push(cust("c-gilsenan", "Pádraig", "Gilsenan", 19, r, { name: "Pádraig Gilsenan" }));

  const L = (p: Partial<Lead> & Pick<Lead, "id" | "customerId" | "stage" | "model">): Lead => {
    const m = MODELS.find((x) => x.name === p.model) || MODELS[0];
    return {
      beds: m.beds, sqm: m.sqm, value: m.price, source: "web", created: dayISO(-40), lastContact: dayISO(-2), intent: 50,
      signals: [], planning: "Not started", budget: "€150k to €200k", notes: [], ...p,
    } as Lead;
  };

  leads.push(L({
    id: "PD-26-2871", customerId: "c-brennan", stage: "showroom", model: "Pod 72 · 3 bed", value: 189500, source: "estimator", campaignId: "cmp-google",
    owner: "s-sean", created: dayISO(-23), lastContact: dayISO(-6), intent: 91, planning: "Approved", budget: "€175k to €200k",
    nextAction: "Call back with delivery slots for spring", nextDue: dayISO(-3),
    signals: [
      { label: "Visited the showroom twice", points: 22 },
      { label: "Planning permission approved", points: 18 },
      { label: "Used the budget estimator 3 times", points: 15 },
      { label: "Budget matches Pod 72 spec", points: 14 },
      { label: "Asked about spring delivery slots", points: 12 },
      { label: "Credit Union finance pre-approval", points: 10 },
    ],
    notes: ["Wants the larger kitchen layout from the showroom unit.", "Declan works in Dublin; calls after 5pm suit."],
    flags: ["neglected"],
  }));
  leads.push(L({
    id: "PD-26-2790", customerId: "c-lynch", stage: "survey", model: "Pod 52 · 2 bed", value: 146200, source: "whatsapp", owner: "s-laura",
    created: dayISO(-31), lastContact: dayISO(-1), intent: 78, planning: "Exempt (under 45 m²)", budget: "€125k to €150k",
    nextAction: "Site survey today 10:30, Ciarán", nextDue: dayISO(0),
    signals: [{ label: "Booked survey within a week", points: 20 }, { label: "Sent site photos on WhatsApp", points: 14 }, { label: "Budget matches Pod 52", points: 12 }],
    notes: ["For Gerard's mother; level access important."],
  }));
  leads[1].planning = "Pending";
  leads.push(L({
    id: "PD-26-2614", customerId: "c-kavanagh", stage: "design", model: "Pod 72 · 3 bed", value: 196500, source: "showroom", campaignId: "cmp-showroom", owner: "s-laura",
    created: dayISO(-96), lastContact: dayISO(-1), intent: 96, planning: "Approved", budget: "€175k to €200k",
    nextAction: "Price the patio door variation", nextDue: dayISO(0),
    signals: [{ label: "Deposit paid", points: 40 }, { label: "Signed quotation rev B", points: 30 }],
    notes: ["Kitchen upgrade agreed at rev B.", "Delivery wanted before the May bank holiday."],
  }));
  leads.push(L({
    id: "PD-26-2609", customerId: "c-fitzgerald", stage: "manufacturing", model: "Pod 52 · 2 bed", value: 151800, source: "web", campaignId: "cmp-google", owner: "s-emma",
    created: dayISO(-118), lastContact: dayISO(-9), intent: 98, planning: "Approved", budget: "€150k to €175k",
    nextAction: "Send factory progress update", nextDue: dayISO(0),
    signals: [{ label: "Deposit paid", points: 40 }, { label: "In production", points: 40 }],
    notes: ["Downsizing beside her daughter's house in Kells.", "Asked twice when she will see photos."],
  }));
  leads.push(L({
    id: "PD-26-2577", customerId: "c-doherty", stage: "installation", model: "Pod 72 · 3 bed", value: 192300, source: "phone", owner: "s-emma",
    created: dayISO(-151), lastContact: dayISO(-2), intent: 99, planning: "Approved",
    nextAction: "Clear site readiness for delivery", nextDue: dayISO(workday(3)),
    signals: [{ label: "Balance scheduled", points: 40 }],
    notes: ["Narrow lane, crane on road. Garda notified."],
  }));
  leads.push(L({ id: "PD-26-2621", customerId: "c-byrne", stage: "design", model: "3-4 bed House", value: 238400, source: "showroom", campaignId: "cmp-showroom", owner: "s-laura", created: dayISO(-74), lastContact: dayISO(-3), intent: 95, planning: "Approved", budget: "€200k to €250k", nextAction: "Approve drawing rev C", nextDue: dayISO(-1), signals: [{ label: "Deposit paid", points: 40 }] }));
  leads.push(L({ id: "PD-26-2630", customerId: "c-osullivan", stage: "design", model: "Pod 72 · 3 bed", value: 183900, source: "web", owner: "s-laura", created: dayISO(-69), lastContact: dayISO(-4), intent: 94, planning: "Approved", nextAction: "Approve drawing rev B", nextDue: dayISO(0), signals: [{ label: "Deposit paid", points: 40 }] }));
  leads.push(L({ id: "PD-26-2588", customerId: "c-mccormack", stage: "manufacturing", model: "3-4 bed House", value: 244700, source: "web", campaignId: "cmp-google", owner: "s-emma", created: dayISO(-140), lastContact: dayISO(-5), intent: 97, planning: "Approved", nextAction: "Confirm cladding colour", nextDue: dayISO(1), signals: [{ label: "In production", points: 40 }] }));
  leads.push(L({ id: "PD-26-2855", customerId: "c-tierney", stage: "quoted", model: "Pod 72 · 3 bed", value: 181200, source: "email", campaignId: "cmp-referral", owner: "s-sean", created: dayISO(-19), lastContact: dayISO(-7), intent: 86, planning: "Approved", nextAction: "Walk through quotation", nextDue: dayISO(-2),
    signals: [{ label: "Referral from a past customer", points: 20 }, { label: "Opened quotation 5 times", points: 18 }, { label: "Planning approved", points: 18 }], flags: ["neglected"] }));
  leads.push(L({ id: "PD-26-2862", customerId: "c-gilsenan", stage: "survey", model: "3-4 bed House", value: 229800, source: "web", campaignId: "cmp-google", owner: "s-sean", created: dayISO(-15), lastContact: dayISO(-5), intent: 83, planning: "Pending", nextAction: "Send survey findings", nextDue: dayISO(-1),
    signals: [{ label: "Survey completed", points: 20 }, { label: "Asked about groundworks cost", points: 12 }, { label: "Budget over €200k", points: 14 }], flags: ["neglected"] }));

  /* ── the long tail: a representative slice of the 3,000 PD records ── */
  const stageMix: [Stage, number][] = [["enquiry", 34], ["qualified", 26], ["showroom", 14], ["survey", 12], ["quoted", 16], ["deposit", 3], ["design", 0], ["manufacturing", 6], ["delivery", 2], ["installation", 2], ["handover", 2], ["aftercare", 10], ["nurture", 30], ["lost", 20]];
  const pickStage = () => {
    const tot = stageMix.reduce((t, s) => t + s[1], 0);
    let x = r() * tot;
    for (const [s, w] of stageMix) { if ((x -= w) < 0) return s; }
    return "enquiry" as Stage;
  };
  const pickModel = () => {
    const tot = MODELS.reduce((t, m) => t + m.w, 0);
    let x = r() * tot;
    for (const m of MODELS) { if ((x -= m.w) < 0) return m; }
    return MODELS[0];
  };
  const sources: Channel[] = ["web", "web", "estimator", "email", "whatsapp", "phone", "showroom"];
  const owners = ["s-laura", "s-sean", "s-emma", "s-laura", "s-richard"];
  const camps = ["cmp-google", "cmp-meta45", "cmp-showroom", "cmp-referral", "cmp-insta", "cmp-classified"];
  let pd = 2650;
  for (let i = 0; i < 196; i++) {
    const f = FIRST[Math.floor(r() * FIRST.length)], l = LAST[Math.floor(r() * LAST.length)];
    const c = cust("c-g" + i, f, l, Math.floor(r() * TOWNS.length), r);
    customers.push(c);
    const st = pickStage();
    const m = pickModel();
    const early = ["enquiry", "qualified", "nurture", "lost"].includes(st);
    const created = -Math.floor(early ? r() * 60 : 20 + r() * 160);
    const intent = Math.round(st === "lost" ? 10 + r() * 20 : st === "nurture" ? 25 + r() * 30 : early ? 30 + r() * 55 : 60 + r() * 38);
    // Only the three story buyers have gone quiet: everyone else above 80 was spoken to this week.
    const last = Math.max(created, -Math.floor(r() * (st === "nurture" ? 40 : intent >= 80 ? 5 : 9)));
    const id = "PD-26-" + (pd += 1 + Math.floor(r() * 3));
    const camp = camps[Math.floor(r() * camps.length)];
    const lead: Lead = {
      id, customerId: c.id, stage: st, model: m.name, beds: m.beds, sqm: m.sqm,
      value: Math.round((m.price * (0.94 + r() * 0.16)) / 100) * 100,
      source: sources[Math.floor(r() * sources.length)], campaignId: camp,
      owner: st === "enquiry" && r() < 0.35 ? undefined : owners[Math.floor(r() * owners.length)],
      created: dayISO(created), lastContact: dayISO(last), intent,
      signals: [{ label: "Enquiry form completed", points: 8 }, ...(intent > 60 ? [{ label: "Budget matches model", points: 12 }] : []), ...(intent > 75 ? [{ label: "Planning progressing", points: 14 }] : [])],
      planning: m.sqm <= 45 ? "Exempt (under 45 m²)" : (["Approved", "Pending", "Not started"] as const)[Math.floor(r() * 3)],
      budget: m.price > 200000 ? "€200k to €250k" : m.price > 150000 ? "€150k to €200k" : m.price > 100000 ? "€100k to €150k" : "Under €100k",
      notes: [],
      nextAction: st === "lost" ? undefined : st === "nurture" ? "Nurture sequence" : early ? ["First call", "Book showroom visit", "Send brochure and price guide", "Qualify site and planning"][Math.floor(r() * 4)] : ["Follow up quotation", "Confirm survey slot", "Chase signed drawings", "Send progress photos", "Book aftercare visit"][Math.floor(r() * 5)],
      nextDue: st === "lost" ? undefined : dayISO(Math.floor(r() * 9) - 3),
    };
    if (st === "lost") lead.lostReason = LOST_REASONS[Math.floor(r() * LOST_REASONS.length)];
    if (st === "nurture") lead.nurture = { sequence: ["Planning in progress", "Saving for deposit", "Next year build"][Math.floor(r() * 3)], step: 1 + Math.floor(r() * 5), of: 6, nextSend: dayISO(1 + Math.floor(r() * 20)) };
    if (st === "enquiry" && !lead.owner) lead.nextAction = "Assign an owner";
    leads.push(lead);
  }
  // One accepted quotation whose deposit hasn't arrived: the Commercial agent's story.
  const depLead = leads.find((l) => l.stage === "quoted" && l.id > "PD-26-2900" && l.sqm >= 61);
  if (depLead && !leads.some((l, i) => i > 9 && l.stage === "deposit")) {
    Object.assign(depLead, { stage: "deposit", intent: 90, nextAction: "Chase 50% deposit", nextDue: dayISO(-2), lastContact: dayISO(-3) });
  }
  // A known duplicate: same couple enquired twice on different channels.
  const dupCust = cust("c-dup", "Siobhán", "Brennan", 0, r, { name: "Siobhan Brennan" });
  customers.push(dupCust);

  /* ── enquiry inbox: today's arrivals ── */
  const enquiries: Enquiry[] = [
    { id: "enq-1", channel: "web", from: "Siobhan Brennan", contact: customers[0].email, at: atISO(0, "07:12"), text: "Hi, we were in the showroom twice about the Pod 72. Is there any update on spring delivery dates? Nobody got back to us.", model: "Pod 72 · 3 bed", town: "Trim", status: "new", dupHint: "PD-26-2871" },
    { id: "enq-2", channel: "whatsapp", from: "Barry Coffey", contact: "087 412 8830", at: atISO(0, "07:48"), text: "Looking for a 2 bed for my parents at the back of our house in Ashbourne. Do you need planning?", model: "Pod 52 · 2 bed", town: "Ashbourne", status: "new" },
    { id: "enq-3", channel: "estimator", from: "Hazel Duffy", contact: "hazel.duffy@gmail.com", at: atISO(0, "08:05"), text: "Budget estimator: 3-4 bed House, 104 m², rural site, septic tank needed. Estimate shown €221k to €247k.", model: "3-4 bed House", town: "Mullingar", status: "new" },
    { id: "enq-4", channel: "phone", from: "Enda Sheridan", contact: "086 220 4471", at: atISO(0, "08:31"), text: "Call logged by reception: wants a 3 bed on family land near Kells, planning lodged last month. Call back after 1pm.", model: "Pod 72 · 3 bed", town: "Kells", status: "new" },
    { id: "enq-5", channel: "email", from: "Yvonne Halpin", contact: "yhalpin@outlook.ie", at: atISO(0, "08:52"), text: "Could you send the price guide and the floor plan for the Pod 72? We have full planning in Enfield.", model: "Pod 72 · 3 bed", town: "Enfield", status: "new" },
    { id: "enq-6", channel: "web", from: "Oisín Keogh", contact: "oisin.keogh@gmail.com", at: atISO(-1, "21:40"), text: "Pod 45 garden studio, no planning needed? What's the lead time?", model: "Pod 45 · Exempt", town: "Naas", status: "new" },
    { id: "enq-7", channel: "whatsapp", from: "Trish Nugent", contact: "085 771 2093", at: atISO(-1, "19:02"), text: "Hi, saw your Instagram reel. Price for the 1 bed?", model: "Pod 22 · 1 bed", town: "Drogheda", status: "new" },
    { id: "enq-8", channel: "web", from: "Fintan Geraghty", contact: "fgeraghty@eircom.net", at: atISO(-1, "16:22"), text: "We're replacing a mobile home on our farm in Cavan. 3 bed, need wheelchair access throughout.", model: "Pod 72 · 3 bed", town: "Cavan", status: "new" },
    { id: "enq-9", channel: "email", from: "Lorraine Plunkett", contact: "lorraine.p@yahoo.ie", at: atISO(-1, "11:15"), text: "Following up on my enquiry from September, ref PD-26-2412. Has the price changed for 2027 builds?", model: "Pod 52 · 2 bed", town: "Slane", status: "new" },
  ];

  /* ── appointments: showroom visits and site surveys ── */
  const apps: Appointment[] = [];
  const prepShow = () => [{ label: "Pull PD record and estimator result", done: true }, { label: "Print floor plan for chosen model", done: false }, { label: "Finance options sheet", done: false }];
  const prepSurvey = () => [{ label: "Planning map and site photos reviewed", done: true }, { label: "Crane route checked on map", done: false }, { label: "Customer reminded by WhatsApp", done: true }];
  apps.push({ id: "ap-lynch", kind: "survey", leadId: "PD-26-2790", date: dayISO(0), time: "10:30", host: "s-ciaran", status: "confirmed", prep: prepSurvey() });
  const surveyLeads = leads.filter((l) => l.stage === "survey" && !["PD-26-2790", "PD-26-2862"].includes(l.id)).slice(0, 9);
  const showLeads = leads.filter((l) => l.stage === "showroom" || l.stage === "qualified").slice(0, 16);
  const showHosts = ["s-laura", "s-sean", "s-richard", "s-laura"];
  showLeads.forEach((l, i) => {
    const d = workday(Math.floor(i / 3) - 1);
    apps.push({ id: "ap-s" + i, kind: "showroom", leadId: l.id, date: dayISO(d), time: ["10:00", "11:30", "14:00", "15:30", "17:30"][i % 5], host: showHosts[i % 4] === "s-sean" ? "s-laura" : showHosts[i % 4], status: d < 0 ? (i % 5 === 0 ? "no_show" : "done") : i % 3 === 0 ? "booked" : "confirmed", prep: prepShow() });
  });
  surveyLeads.forEach((l, i) => {
    // Surveys already reviewed happened over the last fortnight; the rest are this week.
    const d = i < 6 ? workday(-(2 + i * 2)) : i === 6 ? workday(-1) : workday(i - 5);
    apps.push({ id: "ap-v" + i, kind: "survey", leadId: l.id, date: dayISO(d), time: ["08:30", "12:00", "14:30"][i % 3], host: "s-ciaran", status: d < 0 ? "done" : "confirmed", prep: prepSurvey() });
  });

  /* ── surveys ── */
  const blankData = () => ({ photos: [], access: "", crane: "", overhead: "", water: "", sewer: "", electric: "", groundworks: "", requirements: "", missing: [] as string[] });
  const surveys: Survey[] = [
    { id: "sv-lynch", leadId: "PD-26-2790", appointmentId: "ap-lynch", surveyor: "s-ciaran", status: "scheduled", data: { ...blankData(), requirements: "Level access for Gerard's mother. Bedroom 2 as a home office." } },
    {
      id: "sv-gilsenan", leadId: "PD-26-2862", appointmentId: "ap-gil", surveyor: "s-ciaran", status: "reviewed", submittedAt: atISO(-5, "15:20"),
      data: { photos: [{ id: "p1", label: "Site from road", src: IMG.crane }, { id: "p2", label: "Rear boundary", src: IMG.homes }], plotLength: 42, plotWidth: 26, footprintL: 14.2, footprintW: 7.4, slope: "Gentle fall to rear, 0.6 m", access: "Farm gate 3.4 m, widen to 4 m", roadWidth: 4.8, crane: "50 t crane on road, 18 m reach", craneDistance: 18, overhead: "ESB line crosses front corner", water: "Mains on road", sewer: "Septic tank and percolation area needed", electric: "New ESB connection", groundworks: "Strip foundations, 300 mm stone", requirements: "4 bed with utility; wants solar PV.", missing: [] },
    },
  ];
  // Six more completed surveys still waiting on a customer response.
  surveyLeads.slice(0, 6).forEach((l, i) => {
    surveys.push({
      id: "sv-w" + i, leadId: l.id, appointmentId: "ap-v" + i, surveyor: "s-ciaran", status: "reviewed", submittedAt: atISO(-(2 + i * 2), "16:00"),
      data: { photos: [{ id: "p1", label: "Site", src: [IMG.homes, IMG.crane, IMG.extension][i % 3] }], plotLength: 30 + i * 4, plotWidth: 18 + i, footprintL: 10.7, footprintW: 7.2, slope: "Level", access: i % 2 ? "Gate 3.6 m" : "Open frontage", roadWidth: 5 + (i % 3), crane: "40 t crane from road", craneDistance: 12 + i, overhead: i === 3 ? "Telecom line near entrance" : "None", water: "Mains", sewer: i % 2 ? "Septic tank" : "Mains sewer", electric: "Extend from house", groundworks: "Raft slab", requirements: "Standard spec", missing: i === 2 ? ["Percolation test result"] : [] },
    });
    l.flags = (l.flags || []).concat("awaiting_response");
    l.nextAction = "Send survey findings and quotation";
    l.nextDue = dayISO(-(i % 3));
  });
  leads.find((l) => l.id === "PD-26-2862")!.flags!.push("awaiting_response");
  apps.push({ id: "ap-gil", kind: "survey", leadId: "PD-26-2862", date: dayISO(-5), time: "13:00", host: "s-ciaran", status: "done", prep: prepSurvey() });
  // And one survey Ciarán started on the tablet yesterday.
  if (surveyLeads[6]) surveys.push({ id: "sv-d1", leadId: surveyLeads[6].id, appointmentId: "ap-v6", surveyor: "s-ciaran", status: "draft", data: { ...blankData(), plotLength: 36, plotWidth: 21, access: "Gate 3.2 m", requirements: "Wants vaulted living room." } });

  /* ── quotations, drawings and variations ── */
  const quotes: Quote[] = [];
  const drawings: Drawing[] = [];
  const variations: Variation[] = [];
  const baseLines = (total: number): { label: string; amount: number }[] => {
    const shell = Math.round(total * 0.58 / 100) * 100, fit = Math.round(total * 0.22 / 100) * 100, trans = Math.round(total * 0.07 / 100) * 100;
    return [{ label: "Steel frame, shell and envelope", amount: shell }, { label: "Internal fit-out and finishes", amount: fit }, { label: "Delivery, crane and installation", amount: trans }, { label: "Electrical, plumbing and heating", amount: total - shell - fit - trans }];
  };
  // Kavanagh: rev A then rev B (kitchen upgrade), both drawings matched; a patio door change is waiting.
  quotes.push({ id: "q-2614-A", leadId: "PD-26-2614", rev: "A", date: dayISO(-80), total: 189800, lines: baseLines(189800), status: "superseded", source: "Existing quotation system" });
  quotes.push({ id: "q-2614-B", leadId: "PD-26-2614", rev: "B", date: dayISO(-61), total: 196500, lines: [...baseLines(189800), { label: "Kitchen upgrade (island and larder)", amount: 6700 }], status: "accepted", source: "Existing quotation system", note: "Signed by customer" });
  drawings.push({ id: "d-2614-A", leadId: "PD-26-2614", rev: "A", title: "Pod 72 GA plan and elevations", date: dayISO(-79), by: "s-niall", status: "superseded", quoteRev: "A", changes: ["Base Pod 72 layout"], source: "AutoCAD" });
  drawings.push({ id: "d-2614-B", leadId: "PD-26-2614", rev: "B", title: "Pod 72 GA plan and elevations", date: dayISO(-60), by: "s-niall", status: "approved", quoteRev: "B", changes: ["Kitchen island added", "Larder unit on north wall"], source: "AutoCAD" });
  variations.push({ id: "var-2614-1", leadId: "PD-26-2614", title: "Kitchen upgrade", detail: "Island and larder unit", amount: 6700, requested: dayISO(-64), status: "signed", quoteRev: "B", drawingRev: "B", approvedBy: "s-richard", signedAt: dayISO(-58) });
  variations.push({ id: "var-2614-2", leadId: "PD-26-2614", title: "Second patio door and two external sockets", detail: "Add a 1.8 m sliding patio door to bedroom 1 and two weatherproof sockets on the deck. Customer asked on WhatsApp.", amount: 2000, requested: dayISO(-1), status: "requested" });

  // Byrne and O'Sullivan: drawings waiting on internal approval, so they cannot enter manufacturing.
  quotes.push({ id: "q-2621-C", leadId: "PD-26-2621", rev: "C", date: dayISO(-6), total: 238400, lines: [...baseLines(231600), { label: "Utility room and second bathroom", amount: 6800 }], status: "accepted", source: "Existing quotation system" });
  drawings.push({ id: "d-2621-B", leadId: "PD-26-2621", rev: "B", title: "3-4 bed House GA", date: dayISO(-30), by: "s-niall", status: "superseded", quoteRev: "B", changes: ["Base layout"], source: "Revit" });
  drawings.push({ id: "d-2621-C", leadId: "PD-26-2621", rev: "C", title: "3-4 bed House GA", date: dayISO(-2), by: "s-niall", status: "draft", quoteRev: "C", changes: ["Utility room moved to rear", "Second bathroom added"], source: "Revit" });
  variations.push({ id: "var-2621-1", leadId: "PD-26-2621", title: "Utility room and second bathroom", detail: "Layout change agreed at showroom", amount: 6800, requested: dayISO(-12), status: "drawing_updated", quoteRev: "C", drawingRev: "C" });
  quotes.push({ id: "q-2630-B", leadId: "PD-26-2630", rev: "B", date: dayISO(-9), total: 183900, lines: baseLines(183900), status: "accepted", source: "Existing quotation system" });
  drawings.push({ id: "d-2630-B", leadId: "PD-26-2630", rev: "B", title: "Pod 72 GA plan", date: dayISO(-3), by: "s-niall", status: "draft", quoteRev: "B", changes: ["Window moved for planning condition 4"], source: "AutoCAD" });
  variations.push({ id: "var-2630-1", leadId: "PD-26-2630", title: "Window relocation (planning condition)", detail: "No cost change", amount: 0, requested: dayISO(-10), status: "drawing_updated", quoteRev: "B", drawingRev: "B" });

  // Quotes for the other live opportunities, from the existing quotation system.
  leads.filter((l) => ["quoted", "deposit", "manufacturing", "delivery", "installation", "handover", "aftercare"].includes(l.stage) && !quotes.some((q) => q.leadId === l.id)).forEach((l) => {
    const signedEarlier = l.stage !== "quoted";
    quotes.push({ id: "q-" + l.id.slice(6) + "-A", leadId: l.id, rev: "A", date: dayISO(signedEarlier ? -48 : -12), total: l.value, lines: baseLines(l.value), status: l.stage === "quoted" ? "sent" : "accepted", source: "Existing quotation system" });
    drawings.push({ id: "d-" + l.id.slice(6) + "-A", leadId: l.id, rev: "A", title: l.model + " GA plan", date: dayISO(signedEarlier ? -46 : -11), by: "s-niall", status: l.stage === "quoted" ? "draft" : "approved", quoteRev: "A", changes: ["Standard layout"], source: l.sqm > 90 ? "Revit" : "AutoCAD" });
  });

  /* ── orders ── */
  const orders: Order[] = [];
  const orderLeads = leads.filter((l) => ["deposit", "design", "manufacturing", "delivery", "installation", "handover", "aftercare"].includes(l.stage));
  orderLeads.forEach((l, i) => {
    const half = Math.round(l.value / 2);
    const late = ["manufacturing", "delivery", "installation"].includes(l.stage);
    const done = ["handover", "aftercare"].includes(l.stage);
    const pre = l.stage === "deposit";
    const recog = done ? l.value : l.stage === "installation" ? Math.round(l.value * 0.85) : l.stage === "delivery" ? Math.round(l.value * 0.7) : late ? Math.round(l.value * 0.35) : 0;
    const est = Math.round(l.value * (0.71 + ((i * 7) % 9) / 100));
    const o: Order = {
      id: "PF-" + l.id.slice(6), leadId: l.id, contract: l.value, depositDue: half, depositPaid: pre ? 0 : half,
      received: pre ? 0 : done ? l.value : l.stage === "installation" ? Math.round(l.value * 0.8) : half,
      invoiced: pre ? half : done ? l.value : l.stage === "installation" ? l.value : half,
      recognised: recog, estCost: est, actualCost: Math.round(est * (late || done ? 0.55 + (done ? 0.47 : 0) : 0.18)),
      materialVariance: Math.round(est * (((i * 13) % 7) - 2) / 100),
      payments: [
        { label: "Deposit (50%)", amount: half, due: dayISO(-60 + i), status: pre ? (i % 2 ? "overdue" : "due") : "paid" },
        { label: "On delivery (30%)", amount: Math.round(l.value * 0.3), due: dayISO(14 + i * 3), status: done || l.stage === "installation" ? "paid" : "scheduled" },
        { label: "Handover balance (20%)", amount: l.value - half - Math.round(l.value * 0.3), due: dayISO(24 + i * 4), status: done ? "paid" : "scheduled" },
      ],
      released: late || done, releasedAt: late || done ? dayISO(-38) : undefined, releasedBy: late || done ? "s-richard" : undefined,
      approvals: late || done ? { internal: { by: "s-richard", at: dayISO(-42), rev: "A" }, customer: { at: dayISO(-40), name: customers.find((c) => c.id === l.customerId)?.name ?? "", rev: "A" } } : {},
      deliveryWeek: dayISO(14 + i * 3),
    };
    orders.push(o);
  });
  const ord = (id: string) => orders.find((o) => o.id === id)!;
  // Story overrides
  Object.assign(ord("PF-2614"), { approvals: { internal: { by: "s-richard", at: dayISO(-59), rev: "B" }, customer: { at: dayISO(-58), name: "Aoife Kavanagh", rev: "B" } }, released: false, deliveryWeek: dayISO(workday(38)) });
  Object.assign(ord("PF-2609"), { deliveryWeek: dayISO(workday(16)) });
  Object.assign(ord("PF-2577"), { received: Math.round(192300 * 0.5), invoiced: Math.round(192300 * 0.8), deliveryWeek: dayISO(workday(3)) });
  ord("PF-2577").payments[1].status = "due";
  ord("PF-2577").payments[1].due = dayISO(workday(2));
  Object.assign(ord("PF-2588"), { materialVariance: 5240, estCost: 185800 });
  Object.assign(ord("PF-2621"), { approvals: {}, released: false });
  Object.assign(ord("PF-2630"), { approvals: {}, released: false });
  // One unpaid deposit the Commercial agent should flag.
  const unpaid = orders.find((o) => o.depositPaid === 0);

  /* ── units on the line ── */
  const units: Unit[] = [];
  const mats = (ok: boolean[]) => ["Steel sections (MFC)", "Windows and doors", "Kitchen units", "Cladding", "Insulation"].map((item, i) => ({ item, ok: ok[i] ?? true }));
  const unit = (orderId: string, leadId: string, suffix: string, label: string, station: number, status: Unit["status"], extra: Partial<Unit> = {}): Unit => ({
    id: "PF-U-" + orderId.slice(3) + "-" + suffix, orderId, leadId, label, station, status,
    stationStart: atISO(-1, "07:30"), estDone: atISO(0, "14:30"), planDone: atISO(0, "15:00"),
    materials: mats([true, true, true, true, true]), drawingRev: "A", history: [], issues: [], ...extra,
  });
  const hist = (upTo: number) => STATIONS.slice(0, upTo).map((s, i) => ({ station: s.name, by: s.lead, at: atISO(-(upTo - i) * 2, "15:30") }));
  units.push(unit("PF-2609", "PD-26-2609", "A", "Module A of 2", 3, "in_progress", { drawingRev: "A", history: hist(3), stationStart: atISO(-1, "07:20"), planDone: atISO(0, "15:00"), estDone: atISO(0, "14:30") }));
  units.push(unit("PF-2609", "PD-26-2609", "B", "Module B of 2", 2, "in_progress", { drawingRev: "A", history: hist(2), planDone: atISO(1, "12:00"), estDone: atISO(1, "11:00") }));
  units.push(unit("PF-2588", "PD-26-2588", "A", "Module A of 3", 5, "in_progress", { history: hist(5), planDone: atISO(0, "12:00"), estDone: atISO(1, "15:00"), materials: mats([true, true, true, false, true]) }));
  units.push(unit("PF-2588", "PD-26-2588", "B", "Module B of 3", 2, "blocked", { history: hist(2), blocked: "Walls and roof over capacity: Jonas's crew is on two modules this week", planDone: atISO(-1, "15:00"), estDone: atISO(2, "15:00") }));
  units.push(unit("PF-2588", "PD-26-2588", "C", "Module C of 3", 1, "in_progress", { history: hist(1) }));
  units.push(unit("PF-2577", "PD-26-2577", "A", "Module A of 2", 8, "dispatched", { history: hist(8) }));
  units.push(unit("PF-2577", "PD-26-2577", "B", "Module B of 2", 7, "ready", { history: hist(7), estDone: atISO(1, "10:00") }));
  // Fill the rest of the board from other live orders.
  orders.filter((o) => o.released && !["PF-2609", "PF-2588", "PF-2577"].includes(o.id)).forEach((o, i) => {
    const l = leads.find((x) => x.id === o.leadId)!;
    if (["handover", "aftercare"].includes(l.stage)) return;
    // Spread filler modules so no station runs over its normal load (2 per station).
    const load = (k: number) => units.filter((u) => u.station === k && u.status !== "dispatched").length;
    const st = l.stage === "installation" || l.stage === "delivery" ? 7 : [0, 1, 4, 6, 3, 5, 0, 1, 4].find((k) => load(k) < 2) ?? 0;
    units.push(unit(o.id, o.leadId, "A", "Module A of " + (l.sqm > 70 ? 2 : 1), st, st >= 7 ? "ready" : i === 2 ? "qc_hold" : "in_progress", {
      history: hist(st), issues: i === 2 ? [{ id: "iss-q1", text: "Bathroom tray fall incorrect, rework before QC sign-off", at: atISO(0, "08:40"), by: "s-darius", open: true }] : [],
      materials: mats([true, i % 3 !== 1, true, true, true]),
      planDone: atISO(i % 3, "15:00"), estDone: atISO(i % 3, i === 3 ? "17:30" : "14:00"),
    }));
    if (l.sqm > 70) {
      const stB = st >= 7 ? 7 : [0, 1, 4, 6, 3, 5].find((k) => k <= st && load(k) < 2) ?? 0;
      units.push(unit(o.id, o.leadId, "B", "Module B of 2", stB, stB >= 7 ? "ready" : "in_progress", { history: hist(stB), planDone: atISO((i % 3) + 1, "15:00"), estDone: atISO((i % 3) + 1, "14:00") }));
    }
  });
  // Queue: the newest released module waits for steel framing.
  const fresh = units.find((u) => u.station === 0 && u.status === "in_progress" && !["PF-2609", "PF-2588", "PF-2577"].includes(u.orderId));
  if (fresh) Object.assign(fresh, { status: "queued", stationStart: atISO(1, "07:30") });

  /* ── installations ── */
  const installs: Installation[] = [{
    id: "ins-2577", leadId: "PD-26-2577", orderId: "PF-2577", date: dayISO(workday(3)), crew: ["s-dermot", "s-ronan"], subcontractors: ["Mulligan Groundworks", "Hennessy Crane Hire"],
    transport: "2 x extendable low-loaders, Garda escort from N3", crane: "100 t mobile crane, 24 m radius, set up on road",
    checks: [
      { key: "pad", label: "Foundation pad inspected and signed off", owner: "Mulligan Groundworks", done: false },
      { key: "lift", label: "Lift plan approved by crane supplier", owner: "Hennessy Crane Hire", done: true, evidence: "Lift plan rev 2.pdf" },
      { key: "route", label: "Access route and road closure confirmed", owner: "Dermot Hughes", done: true, evidence: "Meath County Council permit" },
      { key: "services", label: "Water, sewer and ESB ducts in place", owner: "Mulligan Groundworks", done: true, evidence: "Photos 14 Nov" },
      { key: "payment", label: "Delivery stage payment received (30%)", owner: "Gráinne Walsh", done: false },
      { key: "customer", label: "Customer briefed on delivery day", owner: "Emma Farrell", done: true },
    ],
    status: "blocked", snags: [], photos: [IMG.crane],
  }];
  orders.filter((o) => o.released && o.id !== "PF-2577").slice(0, 6).forEach((o, i) => {
    const l = leads.find((x) => x.id === o.leadId)!;
    const done = ["handover", "aftercare"].includes(l.stage);
    installs.push({
      id: "ins-" + o.id.slice(3), leadId: l.id, orderId: o.id, date: done ? dayISO(-20 - i * 6) : dayISO(workday(8 + i * 4)), crew: ["s-dermot", "s-ronan"], subcontractors: ["Mulligan Groundworks", "Hennessy Crane Hire"],
      transport: "Low-loader", crane: i % 2 ? "60 t crane" : "80 t crane",
      checks: [
        { key: "pad", label: "Foundation pad inspected and signed off", owner: "Mulligan Groundworks", done: done || i % 2 === 0 },
        { key: "lift", label: "Lift plan approved by crane supplier", owner: "Hennessy Crane Hire", done: done || i < 3 },
        { key: "route", label: "Access route confirmed", owner: "Dermot Hughes", done: true },
        { key: "services", label: "Water, sewer and ESB ducts in place", owner: "Mulligan Groundworks", done: done },
        { key: "payment", label: "Delivery stage payment received (30%)", owner: "Gráinne Walsh", done: done },
        { key: "customer", label: "Customer briefed on delivery day", owner: "Emma Farrell", done: done },
      ],
      status: done ? "handed_over" : "planned", snags: done ? [{ id: "sn" + i, text: "Touch up paint at door frame", done: i % 2 === 0 }] : [], photos: done ? [IMG.crane, IMG.pod72b] : [],
      handover: done ? { signedBy: customers.find((c) => c.id === l.customerId)!.name, at: dayISO(-18 - i * 6) } : undefined,
    });
  });

  /* ── conversations ── */
  const T = (t: Thread) => t;
  const threads: Thread[] = [
    T({
      id: "th-kav", leadId: "PD-26-2614", channel: "whatsapp", subject: "Patio door and sockets", assignee: "s-emma", status: "open", deadline: atISO(0, "17:00"),
      messages: [
        { id: "m1", from: "customer", who: "Aoife Kavanagh", at: atISO(-1, "20:14"), channel: "whatsapp", text: "Hi Emma, Mark and I would love a second patio door off bedroom 1 onto the deck, and two outside sockets. Can we still add that? Happy to pay the extra." },
        { id: "m2", from: "staff", who: "Emma Farrell", at: atISO(-1, "20:31"), channel: "whatsapp", text: "Hi Aoife, I'll get Niall and Laura to price it in the morning and come back to you." },
        { id: "m3", from: "agent", who: "Design Controller", at: atISO(0, "07:05"), channel: "whatsapp", internal: true, text: "Order PF-2614 is not released yet. A change now needs a new quotation revision and a matching drawing revision before release." },
      ],
      draft: { text: "Hi Aoife, good news, we can add the second patio door and the two external sockets. Laura will send you the updated quotation today and Niall will update your drawings to match. Once you sign both, your home goes into production with the change included. Emma", by: "Customer Success agent", sources: ["Order PF-2614", "Variation request", "Production calendar"], guard: ["Price comes from the quotation system, not the agent", "No delivery date promised"] },
    }),
    T({
      id: "th-fitz", leadId: "PD-26-2609", channel: "email", subject: "When will we see our home?", assignee: "s-emma", status: "open", deadline: atISO(0, "12:00"),
      messages: [
        { id: "m1", from: "customer", who: "Noreen Fitzgerald", at: atISO(-9, "10:02"), channel: "email", text: "Hello, just wondering how things are going. We paid the deposit in the summer and haven't heard much since." },
        { id: "m2", from: "staff", who: "Emma Farrell", at: atISO(-9, "15:40"), channel: "email", text: "Hi Noreen, your home is in the schedule. I'll send an update soon." },
        { id: "m3", from: "customer", who: "Noreen Fitzgerald", at: atISO(-1, "18:22"), channel: "email", text: "Hi Emma, sorry to bother you again. Would it be possible to see a photo? My daughter keeps asking." },
      ],
      draft: { text: "Hi Noreen, no bother at all. Your home is in the factory now: the steel frame, floor, walls and roof are done and the electricians are working on it today. I've attached two photos from this week. You can follow every step in your customer portal too. Emma", by: "Customer Success agent", sources: ["Unit PF-U-2609-A job card", "Approved progress photos"], guard: ["Delivery date not mentioned until production confirms it"] },
    }),
    T({
      id: "th-dohe", leadId: "PD-26-2577", channel: "whatsapp", subject: "Delivery day", assignee: "s-emma", status: "waiting",
      messages: [
        { id: "m1", from: "customer", who: "Tom Doherty", at: atISO(-2, "09:12"), channel: "whatsapp", text: "All set for Thursday? The lads finished the pad last week." },
        { id: "m2", from: "staff", who: "Emma Farrell", at: atISO(-2, "09:40"), channel: "whatsapp", text: "Hi Tom, Dermot is confirming the crane today. We'll need the pad sign-off from Mulligan's before we can lift." },
      ],
    }),
    T({
      id: "th-gil", leadId: "PD-26-2862", channel: "email", subject: "Survey results and groundworks", assignee: "s-sean", status: "open", deadline: atISO(-1, "17:00"),
      messages: [
        { id: "m1", from: "customer", who: "Pádraig Gilsenan", at: atISO(-4, "08:44"), channel: "email", text: "Thanks for the survey on Monday. Any idea yet what the septic tank and groundworks will add?" },
      ],
      draft: { text: "Hi Pádraig, thanks for your patience. Ciarán's survey found a gentle fall to the rear and you'll need a septic tank and percolation area, which your engineer will size. We'll send your full quotation with groundworks itemised this week. Laura", by: "Survey Coordinator", sources: ["Survey sv-gilsenan", "Approved product information"], guard: ["Groundworks price not quoted by the agent", "No planning advice given"] },
    }),
    T({
      id: "th-tier", leadId: "PD-26-2855", channel: "email", subject: "Questions on the quotation", assignee: "s-sean", status: "open", deadline: atISO(-2, "17:00"),
      messages: [
        { id: "m1", from: "customer", who: "Róisín Tierney", at: atISO(-7, "13:10"), channel: "email", text: "Is the heat pump included in the Pod 72 price, or is that extra?" },
      ],
      draft: { text: "Hi Róisín, the heating system listed on your quotation is the one included. If you'd like a heat pump instead, we'll price it as an option on a revised quotation. Can I call you tomorrow to go through it? Laura", by: "Sales agent", sources: ["Quotation PD-26-2855 rev A"], guard: ["Did not state a price for the heat pump"] },
    }),
    T({
      id: "th-byrne", leadId: "PD-26-2621", channel: "email", subject: "Updated drawings", assignee: "s-niall", status: "waiting",
      messages: [
        { id: "m1", from: "customer", who: "Orla Byrne", at: atISO(-2, "11:00"), channel: "email", text: "Thanks Niall, we're happy with the utility room moving to the back. When can we sign?" },
        { id: "m2", from: "staff", who: "Niall Brady", at: atISO(-2, "12:20"), channel: "email", text: "Rev C is with Richard for internal approval, then it comes to you for signature." },
      ],
    }),
  ];
  // A long tail of quieter threads
  leads.filter((l) => ["quoted", "survey", "showroom"].includes(l.stage) && !threads.some((t) => t.leadId === l.id)).slice(0, 10).forEach((l, i) => {
    const c = customers.find((x) => x.id === l.customerId)!;
    threads.push({
      id: "th-g" + i, leadId: l.id, channel: i % 2 ? "whatsapp" : "email", subject: ["Price guide", "Survey date", "Finance options", "Delivery lead time", "Floor plan"][i % 5],
      assignee: i % 3 ? "s-laura" : undefined, status: i % 4 === 0 ? "answered" : "open", deadline: atISO(i % 3, "17:00"),
      messages: [{ id: "m1", from: "customer", who: c.name, at: atISO(-(i % 4) - 1, "1" + (i % 9) + ":15"), channel: i % 2 ? "whatsapp" : "email", text: ["Could you send the price guide for the " + l.model + "?", "Is next Tuesday still OK for the survey?", "Do you work with the Credit Union for finance?", "What's the lead time if we sign this month?", "Can we see the floor plan with the bedroom swapped?"][i % 5] }],
    });
  });

  /* ── tasks ── */
  const tasks: Task[] = [
    { id: "t1", title: "Approve drawing rev C for the Byrnes", leadId: "PD-26-2621", owner: "s-richard", due: dayISO(-1), priority: "High", status: "open", source: "Design Controller", area: "design" },
    { id: "t2", title: "Approve drawing rev B for Deirdre O'Sullivan", leadId: "PD-26-2630", owner: "s-richard", due: dayISO(0), priority: "High", status: "open", source: "Design Controller", area: "design" },
    { id: "t3", title: "Chase pad sign-off from Mulligan Groundworks", leadId: "PD-26-2577", owner: "s-dermot", due: dayISO(0), priority: "High", status: "open", source: "Manufacturing agent", area: "install" },
    { id: "t4", title: "Price patio door variation in the quotation system", leadId: "PD-26-2614", owner: "s-laura", due: dayISO(0), priority: "High", status: "open", source: "Emma Farrell", area: "design" },
    { id: "t5", title: "Send survey findings to the Gilsenans", leadId: "PD-26-2862", owner: "s-sean", due: dayISO(-1), priority: "High", status: "open", source: "Survey Coordinator", area: "survey" },
    { id: "t6", title: "Rebalance walls and roof crew for week " + weekNo(), owner: "s-paddy", due: dayISO(1), priority: "Medium", status: "open", source: "Manufacturing agent", area: "factory" },
    { id: "t7", title: "Collect 30% delivery payment from the Dohertys", leadId: "PD-26-2577", owner: "s-grainne", due: dayISO(1), priority: "High", status: "open", source: "Commercial agent", area: "finance" },
    { id: "t8", title: "Renew Shane Murray's manual handling training", owner: "s-paddy", due: dayISO(5), priority: "Low", status: "open", source: "Attendance and training", area: "factory" },
  ];

  /* ── agent recommendations ── */
  const notFramed = orders.filter((o) => !o.released || units.some((u) => u.orderId === o.id && u.station === 0)).length;
  const recs: AgentRec[] = [
    { id: "r-brennan", agent: "sales", title: "Siobhán and Declan Brennan have gone 6 days without contact", detail: "Intent 91. Planning approved, two showroom visits, asked about spring delivery. Their owner Seán is on leave. Suggest Laura takes the record and calls today after 5pm.", leadId: "PD-26-2871", kind: "follow_up", status: "pending", at: atISO(0, "06:30"), impact: "€189,500 opportunity",
      draft: "Hi Siobhán, it's Laura from The Pod Factory. Apologies for the delay getting back to you. I'm looking after your Pod 72 now and I'd love to talk through spring delivery slots. Would a call after 5pm today suit you and Declan?" },
    { id: "r-tierney", agent: "sales", title: "Róisín Tierney opened her quotation 5 times and has no reply for 7 days", detail: "Referral lead, planning approved. Her heat pump question is still unanswered.", leadId: "PD-26-2855", kind: "follow_up", status: "pending", at: atISO(0, "06:30"), impact: "€181,200 opportunity" },
    { id: "r-gil", agent: "survey", title: "7 completed surveys are waiting on a customer response", detail: "Oldest is 12 days. The Gilsenan findings are drafted and ready to approve. One survey is missing a percolation test result.", leadId: "PD-26-2862", kind: "chase_survey", status: "pending", at: atISO(0, "06:40") },
    { id: "r-design", agent: "design", title: "2 homes cannot enter manufacturing until revised drawings are approved", detail: "Byrne (PF-2621) rev C and O'Sullivan (PF-2630) rev B match their quotations and are waiting on your approval.", leadId: "PD-26-2621", kind: "block_release", status: "pending", at: atISO(0, "06:45") },
    { id: "r-fitz", agent: "success", title: "Noreen Fitzgerald has had no progress update for 9 days", detail: "Two questions unanswered. Her module is at electrical and plumbing today. A reply with approved photos is drafted.", leadId: "PD-26-2609", kind: "reply", status: "pending", at: atISO(0, "06:50") },
    { id: "r-cap", agent: "factory", title: "Walls and roof is over capacity this week", detail: "Four modules need the station; it can take three. PF-2588 module B is held. Moving two operatives from finishing on Thursday keeps the McCormack delivery date.", leadId: "PD-26-2588", kind: "capacity", status: "pending", at: atISO(0, "06:55"), impact: "Protects a €244,700 delivery" },
    { id: "r-steel", agent: "commercial", title: "Steel sections are up 6.2% on the last MFC price list", detail: "Affects " + notFramed + " orders not yet framed. Margin on PF-2588 falls from 24.1% to 21.9% with the cladding change. Review pricing for new quotations.", leadId: "PD-26-2588", kind: "margin", status: "pending", at: atISO(0, "07:00"), impact: "€5,240 variance" },
  ];
  if (unpaid) recs.push({ id: "r-dep", agent: "commercial", title: "Deposit for " + unpaid.id + " is unpaid", detail: "Quotation accepted but the 50% deposit hasn't arrived. Release is held until it does.", leadId: unpaid.leadId, kind: "deposit", status: "pending", at: atISO(0, "07:02"), impact: "€" + unpaid.depositDue.toLocaleString("en-IE") + " deposit" });

  const runs: AgentRun[] = [
    { id: "run1", agent: "sales", at: atISO(0, "06:30"), summary: "Scored 214 open PD records, found 3 high-intent buyers without contact in 5+ days", items: 214, ok: true },
    { id: "run2", agent: "survey", at: atISO(0, "06:40"), summary: "Checked 9 surveys: 7 waiting on a response, 1 missing information", items: 9, ok: true },
    { id: "run3", agent: "design", at: atISO(0, "06:45"), summary: "Compared 31 quotation and drawing pairs: all matched, 2 awaiting approval", items: 31, ok: true },
    { id: "run4", agent: "success", at: atISO(0, "06:50"), summary: "Read 46 conversations, drafted 4 replies from approved product information", items: 46, ok: true },
    { id: "run5", agent: "factory", at: atISO(0, "06:55"), summary: "Planned 18 modules against station capacity, 1 conflict", items: 18, ok: true },
    { id: "run6", agent: "commercial", at: atISO(0, "07:00"), summary: "Reconciled deposits and stage payments on 24 orders", items: 24, ok: true },
    { id: "run7", agent: "sales", at: atISO(-1, "06:30"), summary: "Re-engaged 12 nurture contacts, 2 booked showroom visits", items: 12, ok: true },
    { id: "run8", agent: "success", at: atISO(-1, "06:50"), summary: "Published 3 approved progress updates to customer portals", items: 3, ok: true },
  ];

  const updates: CustomerUpdate[] = [
    { id: "u1", leadId: "PD-26-2609", title: "Your deposit is received", body: "Thank you, Noreen. Your Pod 52 is booked into our production schedule.", at: atISO(-104, "10:00"), status: "published", source: "Deposit received", milestone: "Deposit" },
    { id: "u2", leadId: "PD-26-2609", title: "Your drawings are signed", body: "Your signed drawings are now the production specification for your home.", at: atISO(-40, "10:00"), status: "published", source: "Design sign-off", milestone: "Design signed" },
    { id: "u3", leadId: "PD-26-2609", title: "Your steel frame is built", body: "Your home's light gauge steel frame was built and checked in our Dunshaughlin factory this week.", photo: IMG.frame, at: atISO(-12, "16:00"), status: "published", source: "Station complete: Steel framing", milestone: "Frame" },
    { id: "u4", leadId: "PD-26-2577", title: "Your home is finished and inspected", body: "Both modules passed quality inspection. Delivery is planned for this week.", photo: IMG.pod72b, at: atISO(-3, "15:00"), status: "published", source: "Station complete: Quality inspection", milestone: "Inspected" },
    { id: "u5", leadId: "PD-26-2614", title: "Your drawings are signed", body: "Rev B with the kitchen island is your production specification.", at: atISO(-58, "11:00"), status: "published", source: "Design sign-off", milestone: "Design signed" },
  ];

  const campaigns: Campaign[] = [
    { id: "cmp-google", name: "Google search: modular homes Ireland", channel: "Search", spend: 14200, enquiries: 612, qualified: 301, showroom: 118, surveys: 74, deposits: 19, revenue: 3610000, months: [88, 94, 101, 106, 110, 113] },
    { id: "cmp-meta45", name: "Meta: Pod 45 no-planning studio", channel: "Social", spend: 9800, enquiries: 1384, qualified: 211, showroom: 41, surveys: 12, deposits: 3, revenue: 258000, months: [140, 190, 236, 251, 270, 297] },
    { id: "cmp-showroom", name: "Showroom open weekends", channel: "Event", spend: 6100, enquiries: 246, qualified: 198, showroom: 246, surveys: 96, deposits: 27, revenue: 5420000, months: [30, 36, 41, 38, 49, 52] },
    { id: "cmp-referral", name: "Customer referrals", channel: "Referral", spend: 3000, enquiries: 138, qualified: 112, showroom: 71, surveys: 52, deposits: 16, revenue: 3140000, months: [18, 20, 22, 24, 26, 28] },
    { id: "cmp-insta", name: "Instagram reels: factory build", channel: "Social", spend: 4400, enquiries: 522, qualified: 164, showroom: 52, surveys: 23, deposits: 6, revenue: 1080000, months: [62, 71, 80, 91, 104, 114] },
    { id: "cmp-classified", name: "Property classifieds listing", channel: "Listings", spend: 2600, enquiries: 309, qualified: 96, showroom: 28, surveys: 15, deposits: 4, revenue: 702000, months: [44, 48, 50, 53, 55, 59] },
  ];

  const integrations: Integration[] = [
    { id: "int-web", name: "Website and budget estimator", kind: "Lead capture", mode: "simulated", status: "synced", lastSync: atISO(0, "08:05"), records: 3042, maps: [["Estimator result", "PD record · budget and model"], ["Contact form", "Enquiry inbox"], ["Planning status field", "PD record · planning"]], history: [{ at: atISO(0, "08:05"), text: "1 estimator result created enquiry for Hazel Duffy", ok: true }, { at: atISO(-1, "21:40"), text: "Contact form enquiry from Oisín Keogh", ok: true }], note: "Estimator is still being built; Pulse reads its results once it is live." },
    { id: "int-mail", name: "Email (shared sales inbox)", kind: "Communication", mode: "simulated", status: "synced", lastSync: atISO(0, "08:52"), records: 18420, maps: [["Sender address", "Customer"], ["PD reference in subject", "PD record"], ["Attachment", "Files"]], history: [{ at: atISO(0, "08:52"), text: "Matched 1 email to a new enquiry", ok: true }], note: "Demo connector. Nothing is sent from this demo." },
    { id: "int-wa", name: "WhatsApp Business", kind: "Communication", mode: "simulated", status: "synced", lastSync: atISO(0, "07:48"), records: 6210, maps: [["Phone number", "Customer"], ["Photo", "Survey and site files"]], history: [{ at: atISO(0, "07:48"), text: "New chat from Barry Coffey linked to the enquiry inbox", ok: true }], note: "Demo connector. Messages are simulated." },
    { id: "int-csv", name: "Excel and CSV imports", kind: "Data", mode: "simulated", status: "attention", lastSync: atISO(-1, "17:30"), records: 2896, maps: [["PD number column", "PD record"], ["Eircode", "Customer address"]], history: [{ at: atISO(-1, "17:30"), text: "Imported 412 rows from the 2026 PD register. 2 rows share an Eircode with existing records and need a decision", ok: false }, { at: atISO(-8, "17:30"), text: "Imported 398 rows", ok: true }], note: "Two rows need a person to choose merge or keep separate." },
    { id: "int-quote", name: "Existing quotation system", kind: "Quotations", mode: "existing", status: "synced", lastSync: atISO(0, "07:58"), records: 1310, maps: [["Quotation number and revision", "Quote revision"], ["Line items", "Quote lines"], ["Customer reference", "PD record"]], history: [{ at: atISO(0, "07:58"), text: "Read 6 new quotation revisions", ok: true }], note: "Stays as it is: it already produces a standard quotation in about ten minutes. Pulse reads revisions; it never edits prices." },
    { id: "int-acad", name: "AutoCAD drawings", kind: "Design", mode: "simulated", status: "synced", lastSync: atISO(-2, "16:40"), records: 744, maps: [["Drawing title block revision", "Drawing revision"], ["PDF export", "Drawing preview"]], history: [{ at: atISO(-2, "16:40"), text: "Picked up PD-26-2630 rev B PDF export", ok: true }], note: "Pulse reads PDF exports and title-block revisions. It never changes CAD files." },
    { id: "int-revit", name: "Autodesk Revit models", kind: "Design", mode: "simulated", status: "synced", lastSync: atISO(-2, "11:10"), records: 96, maps: [["Model revision", "Drawing revision"], ["Room schedule", "Specification"]], history: [{ at: atISO(-2, "11:10"), text: "Read PD-26-2621 rev C sheet set", ok: true }], note: "Read-only, through exported sheets." },
    { id: "int-steel", name: "Steel design and cost tracking", kind: "Manufacturing", mode: "existing", status: "synced", lastSync: atISO(0, "06:10"), records: 288, maps: [["Frame job number", "Unit"], ["Section price list", "Material cost"]], history: [{ at: atISO(0, "06:10"), text: "New section price list: +6.2% on average", ok: true }], note: "Existing system used with MFC. Pulse reads job costs and prices." },
    { id: "int-canva", name: "Canva", kind: "Marketing", mode: "simulated", status: "synced", lastSync: atISO(-3, "10:00"), records: 42, maps: [["Welcome pack template", "Welcome pack"], ["Brand kit", "Customer updates"]], history: [{ at: atISO(-3, "10:00"), text: "Welcome pack template updated", ok: true }], note: "Used for welcome packs and showroom invitations." },
    { id: "int-att", name: "Attendance system", kind: "People", mode: "existing", status: "synced", lastSync: atISO(0, "07:45"), records: 34, maps: [["Clock-in time", "Staff availability"], ["Employee number", "Staff record"]], history: [{ at: atISO(0, "07:45"), text: "31 clock-ins received", ok: true }], note: "Stays in place. Pulse receives clock-in times only. No face images or biometric data are collected, stored or shown." },
    { id: "int-line", name: "Swedish manufacturing line", kind: "Manufacturing", mode: "proposed", status: "proposed", records: 0, maps: [["Station complete signal", "Unit station progress"], ["Line speed", "Capacity plan"]], history: [], note: "Proposed. Connection depends on what the line's control system exposes; to be confirmed with the supplier during installation." },
  ];

  const activity: Activity[] = [
    { id: "a1", at: atISO(0, "08:52"), actor: "Email", text: "New enquiry from Yvonne Halpin (Pod 72, Enfield)", kind: "sales" },
    { id: "a2", at: atISO(0, "08:31"), actor: "Reception", text: "Logged a call from Enda Sheridan", kind: "sales" },
    { id: "a3", at: atISO(0, "08:05"), actor: "Budget estimator", text: "Hazel Duffy estimated a 3-4 bed House", kind: "sales" },
    { id: "a4", at: atISO(0, "07:58"), actor: "Quotation system", text: "6 quotation revisions read", kind: "system" },
    { id: "a5", at: atISO(0, "07:20"), actor: "Kevin Dunne", text: "Started electrical and plumbing on PF-U-2609-A", leadId: "PD-26-2609", kind: "factory" },
    { id: "a6", at: atISO(0, "07:05"), actor: "Design Controller", text: "Flagged PF-2614: change request needs a quotation and drawing revision", leadId: "PD-26-2614", kind: "agent" },
    { id: "a7", at: atISO(0, "06:30"), actor: "Sales agent", text: "Scored 214 open PD records", kind: "agent" },
    { id: "a8", at: atISO(-1, "17:40"), actor: "Shane Murray", text: "Completed finishing on PF-U-2577-B", leadId: "PD-26-2577", kind: "factory" },
    { id: "a9", at: atISO(-1, "16:10"), actor: "Gráinne Walsh", text: "Recorded deposit for PD-26-2801", kind: "finance" },
  ];

  return {
    v: 1, today, staff: STAFF, customers, leads, enquiries, appointments: apps, surveys, quotes, drawings, variations, orders, units, installs,
    threads, tasks, recs, runs, updates, campaigns, integrations, activity,
    totals: { pdYear: 3042, enquiriesWeek: 104, surveysWeek: 10 },
    seq: 100,
  };
}

export function weekNo(d = new Date()): number {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  const y = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  return Math.ceil(((t.getTime() - y.getTime()) / DAY + 1) / 7);
}
