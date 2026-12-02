/* Agents › Org chart seed for The Pod Factory: bespoke modular homes in light gauge steel, built at
   Unit 1, Ballymurphy, Dunshaughlin, Co. Meath. Part of MFC Modular Group. Every figure is
   synthetic demo data (docs/POD_STORY.md). Agents never send, sign, approve variations, edit CAD
   or release production on their own: a person approves, and every external send is simulated.

   Same schema as the org chart design, so its original data can be pasted in:
   DEPTS, ORCH, AGENTS (built with A), EX, ACT, SCENARIOS and DATA.
   Pulse adds a few optional fields, all safe to leave out:
   - DEPTS[].lead: the team lead's id when it is not the team's own id.
   - shape, tint on any agent: its AgentFace. An agent whose id is an AGENT_DEFS id
     takes that agent's real shape and tint, and Message opens its chat in Agents › Team.
   - ask on any other agent: what its Message button asks Helios instead.
   Team colours are the agent tints in FACE_TINTS, so the chart adds no new colours. */
import { AGENT_DEFS, FACE_SHAPES, FACE_TINTS } from "./data";

const TINT = Object.fromEntries(FACE_TINTS.map((t) => [t[1], { tint: t[0], color: t[2] }]));
const REAL = Object.fromEntries(AGENT_DEFS.map((a) => [a.id, a]));
/** A real agent's role line from AGENT_DEFS, or the fallback while it is not defined there. */
const roleOf = (id, fallback) => (REAL[id] && REAL[id].role) || fallback;

/* Left to right as a home moves through the business: enquiry, customer, survey, design, factory, money. */
export const DEPTS = [
  { id: "salesteam", short: "Sales", name: "Sales", lead: "sales", ...TINT.Sky },
  { id: "successteam", short: "Customers", name: "Customer Success", lead: "success", ...TINT.Mint },
  { id: "surveys", short: "Surveys", name: "Surveys", lead: "survey", ...TINT.Lemon },
  { id: "designteam", short: "Design", name: "Design", lead: "design", ...TINT.Violet },
  { id: "production", short: "Factory", name: "Production", lead: "factory", ...TINT.Coral },
  { id: "commercialteam", short: "Money", name: "Commercial", lead: "commercial", ...TINT.Tangerine },
];

const leadOf = (dept) => {
  const d = DEPTS.find((x) => x.id === dept);
  return d ? d.lead || d.id : dept;
};

export const STATUS = { live: "Live", idle: "Idle", approval: "Waiting on a person", planned: "Planned" };

export const ORCH = {
  id: "orch", kind: "orch", dept: null, name: "Helios", status: "live",
  role: "Routes every signal to the right team",
  summary: "Reads every enquiry, email, WhatsApp, quotation revision, drawing export and station scan as it lands, matches it to a PD record and hands it to the team that owns it. It tracks each one to done. Anything that goes to a customer, changes a price or releases a home to the factory waits for a person.",
  triggers: ["Website or estimator enquiry", "Email to sales@ or info@", "WhatsApp from a customer", "A new quotation or drawing revision", "A station is scanned complete", "The 07:00 morning brief"],
  tools: ["Website and estimator", "Email", "WhatsApp Business", "Quotation system", "AutoCAD", "Revit"],
  outputs: "A routed task on the right PD record, with an owner and a due time.",
  gate: "Customer messages, variations, drawing approvals and factory release always wait for Richard or the person who owns them.",
  handoffs: [],
  shape: "wide-eyed", tint: TINT.Lime.tint,
};

/* What the orchestrator does, for its card. */
export const DUTIES = [
  ["Reads every enquiry, email and WhatsApp", "M4 6h16v12H4z M4 7l8 6 8-6"],
  ["Matches each one to its PD record and team", "M16 3h5v5 M4 20 21 3 M21 16v5h-5 M15 15l6 6 M4 4l5 5"],
  ["Holds anything customer-facing for a person's yes", "M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6z M9 12l2 2 4-4"],
];

const A = (id, dept, name, role, status, summary, triggers, tools, outputs, handoffs, gate, extra) => {
  const real = REAL[id];
  return {
    id, dept, kind: id === leadOf(dept) ? "head" : "sub", name, role, status, summary, triggers, tools, outputs,
    handoffs: handoffs || [], gate: gate || "",
    shape: (extra && extra.shape) || (real && real.shape) || "",
    tint: (extra && extra.tint) || (real && real.tint) || "",
    ...(extra || {}),
  };
};

export const AGENTS = [
  /* Sales */
  A("sales", "salesteam", "Sales Agent", roleOf("sales", "Finds neglected opportunities and puts high-intent buyers first"), "approval",
    "Scores every enquiry and PD record each morning at 06:30. About 100 enquiries a week come in. Three high-intent buyers have gone five days or more without contact: Brennan (intent 91, six days), Tierney and Gilsenan. Brennan's owner, Seán, is on leave, so it proposes Laura.",
    ["Every weekday at 06:30", "A new enquiry or estimator result", "A buyer goes five days without contact"], ["Website and estimator", "Email", "WhatsApp Business", "Excel and CSV imports"],
    "A ranked call list for the day, and a reassignment and follow-up for any buyer gone quiet.", ["sales.intake", "sales.followup"],
    "Reassigning a buyer and sending the follow-up both wait for a person."),
  A("sales.intake", "salesteam", "Enquiry Intake", "Gives every enquiry one PD number", "live",
    "Reads website, estimator, email and WhatsApp enquiries and matches them to an existing PD record by phone, email and Eircode. Last night it caught a second Brennan enquiry and held it for merging.",
    ["An enquiry lands from any channel"], ["Website and estimator", "Email", "WhatsApp Business"],
    "One PD record per buyer, with duplicates held for a person to merge.", ["sales", "sales.showroom"],
    "Merges wait for a person.", { ask: "Which enquiries look like duplicates?" }),
  A("sales.showroom", "salesteam", "Showroom Booker", "Books showroom visits and open days", "live",
    "Offers each qualified buyer three showroom slots in Dunshaughlin and sends Laura the PD notes before the visit. Two visits are booked today.",
    ["A buyer scores over 70", "A buyer asks to see a home"], ["Email", "WhatsApp Business", "Calendar"],
    "A booked showroom visit with the buyer's notes attached.", ["sales"], "",
    { ask: "Who is coming to the showroom this week?" }),
  A("sales.followup", "salesteam", "Follow-up Drafts", "Drafts follow-ups in Laura's tone", "approval",
    "Writes the follow-up for each quiet buyer from their PD record: model, budget, planning and what they last asked. The Brennan draft offers spring delivery slots and is waiting.",
    ["The Sales Agent flags a quiet buyer"], ["Email", "WhatsApp Business"],
    "A follow-up draft on the PD record, ready to send.", ["sales"],
    "Never quotes a price and never sends on its own.", { ask: "Which follow-ups are drafted and waiting?" }),

  /* Customer Success */
  A("success", "successteam", "Customer Success Agent", roleOf("success", "Answers customer questions and stops long silences"), "approval",
    "Watches every paid-up customer. Some go 8 to 10 weeks without hearing anything after the deposit. Noreen Fitzgerald has asked twice for photos and has had no update in nine days, so an update with two progress photos is drafted for Emma.",
    ["A customer message goes unanswered for a day", "A paid-up customer has no update in seven days", "A station is scanned complete"], ["WhatsApp Business", "Email", "Customer portal"],
    "A reply or portal update drafted for Emma, from facts on the record only.", ["success.portal", "success.photos"],
    "No delivery date is promised until production confirms it, and nothing goes out without Emma or Richard."),
  A("success.portal", "successteam", "Portal Updates", "Keeps each customer portal current", "approval",
    "Turns station completions into plain updates for the customer portal. \"Electrics and plumbing are in\" is queued for Noreen once Kevin scans her module complete.",
    ["A station is scanned complete", "A drawing or variation is signed"], ["Customer portal", "Pulse"],
    "A pending portal update for a person to approve.", ["success"],
    "Updates go live only after Emma or Richard approves them.", { ask: "Which portal updates are waiting for approval?" }),
  A("success.photos", "successteam", "Progress Photos", "Picks approved photos for updates", "live",
    "Files photos from each station against the unit and picks the two clearest for the customer, leaving out anything with people or other customers' homes in shot.",
    ["A station uploads photos"], ["Pulse", "WhatsApp Business"],
    "Two approved photos ready to attach to the next update.", ["success.portal"], "",
    { ask: "Which customers have new progress photos?" }),
  A("success.welcome", "successteam", "Welcome Packs", "Prepares the welcome pack after a deposit", "idle",
    "Fills the Canva welcome pack template with the customer's model, drawings and what happens next, the day their 50% deposit clears.",
    ["A deposit clears"], ["Canva", "Email"],
    "A welcome pack ready for Emma to send.", ["success"], "",
    { ask: "Who paid a deposit this week?" }),

  /* Surveys */
  A("survey", "surveys", "Survey Coordinator", roleOf("survey", "Processes completed surveys and chases responses"), "approval",
    "About ten site surveys a week. Seven completed surveys are waiting on customer responses, taking 7 to 10 days today against a target of two. Gilsenan's is the oldest drafted. When Ciarán submits the Lynch survey this morning it opens the office task, the crane check and the customer email.",
    ["Every weekday at 06:40", "A survey is submitted on the tablet", "A survey response is two days late"], ["Survey tablet", "WhatsApp Business", "Email"],
    "A survey summary, the missing information and a drafted chaser for each customer.", ["surveys.access", "surveys.chase", "design"],
    "Chasers go out once Emma or Richard approves the wording."),
  A("surveys.booking", "surveys", "Survey Booker", "Books Ciarán's surveys by area", "live",
    "Groups survey requests by town so Ciarán does fewer miles, and sends the customer a time and what to have ready.",
    ["A buyer asks for a survey", "A slot frees up"], ["Calendar", "WhatsApp Business", "Email"],
    "A booked survey with directions and the PD notes.", ["survey"], "",
    { ask: "Which surveys are booked this week?" }),
  A("surveys.access", "surveys", "Crane and Access Check", "Checks the site can take a crane and a lorry", "live",
    "Reads survey photos and notes for lane width, overhead lines and ground conditions, and books the Hennessy Crane Hire check where it is tight.",
    ["A survey is submitted"], ["Survey tablet", "Email"],
    "A crane and access task on the PD record.", ["production.install"], "",
    { ask: "Which sites need a crane check?" }),
  A("surveys.chase", "surveys", "Response Chaser", "Chases customers for survey answers", "approval",
    "Seven chasers are drafted, one per completed survey, each asking only for what is missing.",
    ["A survey response is two days late"], ["WhatsApp Business", "Email"],
    "A short chaser per customer, parked for approval.", ["survey"],
    "Never sends on its own.", { ask: "Which completed surveys are waiting on a customer response?" }),

  /* Design */
  A("design", "designteam", "Design Controller", roleOf("design", "Catches quotation and drawing mismatches before release"), "approval",
    "Compares each quotation revision with the latest AutoCAD and Revit revision. Two homes cannot enter manufacturing until revised drawings are approved: Byrne PF-2621 rev C and O'Sullivan PF-2630 rev B. Kavanagh PF-2614 is on hold because the quotation is at rev C and the drawing is still at rev B.",
    ["Every weekday at 06:45", "A new quotation revision", "A new drawing export"], ["Quotation system", "AutoCAD", "Revit"],
    "A release check per order: quotation and drawing revisions match, approvals signed.", ["design.revisions", "design.variations", "factory"],
    "It never edits CAD and never releases an order. Richard approves drawings."),
  A("design.revisions", "designteam", "Revision Matcher", "Lines up quotation and drawing revisions", "live",
    "Reads the quotation system's revisions and the title blocks on AutoCAD PDF exports and Revit sheet sets, and lists any order where the letters differ.",
    ["A quotation or drawing revision lands"], ["Quotation system", "AutoCAD", "Revit"],
    "A mismatch list with the PD record and who needs to act.", ["design"], "",
    { ask: "Which orders have a quotation and drawing mismatch?" }),
  A("design.variations", "designteam", "Variation Log", "Tracks every change a customer asks for", "approval",
    "Logs each variation against the order with its price from the quotation system. Kavanagh's second patio door and two external sockets, €2,000, need rev C drawings and the customer's signature.",
    ["A customer asks for a change", "A variation is priced"], ["WhatsApp Business", "Quotation system"],
    "A variation record with its quotation and drawing revisions.", ["design", "commercial"],
    "Variations are approved by Richard and signed by the customer.", { ask: "Which variations are not approved yet?" }),
  A("design.planning", "designteam", "Planning Conditions", "Keeps planning conditions on the drawings", "idle",
    "Reads planning grants and checks the drawings meet each condition, like the window relocation on O'Sullivan rev B.",
    ["A planning grant is uploaded"], ["Excel and CSV imports", "AutoCAD"],
    "A condition checklist on the PD record.", ["design"], "",
    { ask: "Which homes have open planning conditions?" }),

  /* Production */
  A("factory", "production", "Manufacturing Agent", roleOf("factory", "Spots blocked stations and threatened delivery dates"), "approval",
    "Checks this week's modules against each station's hours. Walls and roof is over capacity: four modules, room for three, so PF-2588 module B is held. Moving two finishing operatives on Thursday keeps the McCormack delivery date. PF-U-2609-A is at electrical and plumbing with Kevin today.",
    ["Every weekday at 06:55", "A station is scanned complete or blocked", "A delivery date moves"], ["Pulse", "Attendance system", "Steel cost tracking"],
    "A capacity plan for the week and the move that protects each delivery date.", ["production.stations", "production.install", "success"],
    "It never releases an order to the factory. Paddy moves people, Richard releases."),
  A("production.stations", "production", "Station Tracker", "Follows every module station by station", "live",
    "Logs each scan at the proposed stations, from steel framing to dispatch, and hands the next station its job card. The stations are proposed demo stages, not confirmed details of the Swedish line.",
    ["A station is scanned"], ["Pulse", "Attendance system"],
    "Station history per unit and a handover task for the next crew.", ["success.portal", "factory"], "",
    { ask: "Where is every module today?" }),
  A("production.install", "production", "Install Readiness", "Checks a site is ready before delivery", "approval",
    "Runs the readiness checks for each installation: foundation pad, crane, road access and payment. Doherty PF-2577 is due in three working days and is blocked on the pad sign-off from Mulligan Groundworks and the 30% delivery payment.",
    ["Ten working days before delivery", "A check changes"], ["Pulse", "Email", "Excel and CSV imports"],
    "Ready or blocked, with the named check that is open.", ["commercial.payments", "factory"],
    "Dermot confirms the site before the lorry leaves.", { ask: "What is blocking the Doherty installation?" }),
  A("production.line", "production", "Swedish Line Link", "Will read the new line's station signals", "planned",
    "Proposed. Connection depends on what the new line's control system exposes, to be confirmed with the supplier during installation.",
    ["A station complete signal from the line"], ["Swedish manufacturing line"],
    "Station progress straight from the line, without a scan.", ["production.stations"], "",
    { ask: "What do we need from the Swedish line supplier?" }),

  /* Commercial */
  A("commercial", "commercialteam", "Commercial Agent", roleOf("commercial", "Watches deposits, variations, material costs and margin"), "approval",
    "Reads the steel price list, deposits and stage payments every morning. Steel sections are up 6.2% on the last MFC price list, which touches nine orders not yet framed. Margin on PF-2588 falls from 24.1% to 21.9% with the cladding change, a €5,240 variance.",
    ["Every weekday at 07:00", "A new steel price list", "A deposit or stage payment is due"], ["Steel cost tracking", "Quotation system", "Excel and CSV imports"],
    "A margin and cash note on each order that moved.", ["commercial.payments", "commercial.steel"],
    "Prices come from the quotation system. It never changes one."),
  A("commercial.payments", "commercialteam", "Deposits and Stage Payments", "Tracks the 50% deposit and each stage", "live",
    "Matches bank imports to the 50% deposit and stage payments on each order, and flags any order that cannot move until a payment clears, like the Doherty 30% delivery payment.",
    ["A bank import", "A payment falls due"], ["Excel and CSV imports"],
    "Paid, due and overdue per order, for Gráinne.", ["commercial", "production.install"],
    "Gráinne confirms every match.", { ask: "Which deposits and stage payments are due this week?" }),
  A("commercial.steel", "commercialteam", "Steel Cost Watch", "Reads MFC's section prices", "live",
    "Reads each new section price list from steel cost tracking and lists the orders not yet framed that carry the old price.",
    ["A new section price list"], ["Steel cost tracking", "Email"],
    "The orders affected and the cost change each one carries.", ["commercial"], "",
    { ask: "Which orders are affected by the steel price rise?" }),
  A("commercial.margin", "commercialteam", "Margin Check", "Checks margin on every quotation revision", "idle",
    "Compares each quotation revision with current material costs and flags any order falling under the 20% floor.",
    ["A quotation revision", "A material cost change"], ["Quotation system", "Steel cost tracking"],
    "Margin per order, with the ones to look at first.", ["commercial"], "",
    { ask: "Which orders have the lowest margin?" }),
];

/* Faces: agents without a real Pulse face take their team's tint and a shape no one else in the team has. */
const SHAPES = FACE_SHAPES.map((s) => s[0]);
DEPTS.forEach((d, di) => {
  const team = AGENTS.filter((a) => a.dept === d.id);
  const used = new Set(team.map((a) => a.shape).filter(Boolean));
  let k = di * 5;
  team.forEach((a) => {
    if (!a.tint) a.tint = d.tint;
    if (a.shape) return;
    while (used.has(SHAPES[k % SHAPES.length])) k++;
    a.shape = SHAPES[k % SHAPES.length];
    used.add(a.shape);
    k++;
  });
});

/* What each agent handles, for the inspector. */
export const EX = {
  "orch": ["Routing every new signal", "Matching to PD records", "Holding drafts for approval"],
  "sales": ["Intent scoring", "Quiet high-intent buyers", "Reassigning while someone is on leave"],
  "sales.intake": ["One PD number per buyer", "Duplicate enquiries", "Estimator results"],
  "sales.showroom": ["Showroom slots", "Open days", "Notes before a visit"],
  "sales.followup": ["Follow-up drafts", "Spring delivery questions", "Laura's tone"],
  "success": ["Unanswered questions", "Long silences after a deposit", "Reply drafts"],
  "success.portal": ["Portal updates", "Station milestones", "Approval queue"],
  "success.photos": ["Station photos", "Choosing two for the customer", "Keeping people out of shot"],
  "success.welcome": ["Canva welcome packs", "What happens next", "Deposit day"],
  "survey": ["Completed surveys", "Missing information", "Response times"],
  "surveys.booking": ["Ciarán's diary", "Surveys by town", "What to have ready"],
  "surveys.access": ["Lane width and overhead lines", "Crane checks", "Ground conditions"],
  "surveys.chase": ["Survey chasers", "Only what is missing", "Two-day target"],
  "design": ["Quotation and drawing revisions", "Release checks", "Missing approvals"],
  "design.revisions": ["Quotation revisions", "AutoCAD title blocks", "Revit sheet sets"],
  "design.variations": ["Customer changes", "Variation prices", "Signatures"],
  "design.planning": ["Planning grants", "Conditions on drawings", "Window and height checks"],
  "factory": ["Station capacity", "Blocked modules", "Delivery dates"],
  "production.stations": ["Station scans", "Job cards", "Handover tasks"],
  "production.install": ["Foundation pads", "Crane and road access", "Delivery payments"],
  "production.line": ["Station signals (proposed)", "Line speed (proposed)", "Supplier questions"],
  "commercial": ["Steel prices", "Margin per order", "Unapproved variations"],
  "commercial.payments": ["50% deposits", "Stage payments", "Bank imports"],
  "commercial.steel": ["MFC section prices", "Unframed orders", "Cost change per order"],
  "commercial.margin": ["Margin per revision", "The 20% floor", "Material variance"],
};

/* What each agent is doing now. Live agents with more than one line cycle through them. */
export const ACT = {
  "orch": ["Matching an estimator result to PD-26-2871", "Routing a WhatsApp from Ratoath to Design", "Holding Noreen's update for Emma", "Filing station photos to PF-U-2609-A"],
  "sales": ["Brennan, Tierney and Gilsenan waiting on a person"],
  "sales.intake": ["Holding a duplicate Brennan enquiry", "Matching a WhatsApp to the enquiry inbox", "Opening a PD number for Hazel Duffy"],
  "sales.showroom": ["Sending Laura notes for the Tierney visit", "Offering Hazel Duffy a slot", "Checking Saturday's open day list"],
  "sales.followup": ["Brennan follow-up waiting for your yes"],
  "success": ["Noreen Fitzgerald's update waiting for Emma"],
  "success.portal": ["Electrics and plumbing update queued for Noreen"],
  "success.photos": ["Filing photos from electrical and plumbing", "Choosing two for Noreen", "Checking shots for people"],
  "success.welcome": ["Next pack when a deposit clears"],
  "survey": ["Seven survey chasers waiting for approval"],
  "surveys.booking": ["Ciarán is in Navan at 10:30", "Grouping next week's surveys by town", "Sending directions to a Kells customer"],
  "surveys.access": ["Reading lane photos from Athboy", "Booking a crane check for Navan", "Checking overhead lines"],
  "surveys.chase": ["Seven chasers parked for approval"],
  "design": ["Byrne rev C and O'Sullivan rev B waiting on Richard"],
  "design.revisions": ["Reading quotation revisions", "Comparing PF-2614 rev C with drawing rev B", "Reading a Revit sheet set"],
  "design.variations": ["Kavanagh €2,000 variation waiting on rev C"],
  "design.planning": ["Next check when a grant is uploaded"],
  "factory": ["Walls and roof move waiting on Paddy"],
  "production.stations": ["PF-U-2609-A at electrical and plumbing", "Logging a steel framing scan", "Writing the insulation handover"],
  "production.install": ["Doherty waiting on pad sign-off and payment"],
  "production.line": ["Proposed. Waiting on the supplier call"],
  "commercial": ["Steel rise noted on nine orders"],
  "commercial.payments": ["Matching last night's bank import", "Two deposits cleared", "Doherty 30% still due"],
  "commercial.steel": ["Reading the new MFC section prices", "Listing nine unframed orders", "Costing the change per order"],
  "commercial.margin": ["PF-2588 at 21.9%"],
};

/* Workflows the Run button plays: [agent id, what it does at that step], and the line it ends on. */
export const SCENARIOS = [
  { id: "variation", name: "Variation to release", done: "Done. PF-2614 is released with the patio door included. Units PF-U-2614-A and B join the factory queue.", steps: [
    ["orch", "Aoife Kavanagh asks on WhatsApp for a second patio door and two external sockets. Routed to Design."],
    ["design.variations", "Logs variation two on PF-2614. Laura prices it at €2,000 in the quotation system: rev C."],
    ["design", "Quotation is at rev C, drawing still at rev B. Holds release and asks Niall for rev C."],
    ["design.revisions", "Niall's rev C drawing lands. Quotation and drawing now match."],
    ["commercial", "Checks margin on rev C and that the deposit covers the new total."],
    ["design", "Richard approves the drawing and Aoife signs. Every release check passes, so Richard releases it."]]},
  { id: "survey", name: "Survey to quotation", done: "Done. The Lynch quotation request is with Laura and the customer email is waiting for Emma.", steps: [
    ["orch", "Ciarán submits the Lynch survey from the tablet in Navan."],
    ["survey", "Reads the form and photos. Level access noted, one measurement missing."],
    ["surveys.access", "Lane is tight for a lorry. Books a crane check with Hennessy Crane Hire."],
    ["sales", "Opens the quotation task for Laura with the Pod 52 survey findings."],
    ["surveys.chase", "Drafts the customer email asking for the missing measurement. Parked for Emma."]]},
  { id: "station", name: "Station complete to customer update", done: "Done. Noreen sees \"Electrics and plumbing are in\" in her portal.", steps: [
    ["production.stations", "Kevin scans PF-U-2609-A complete at electrical and plumbing."],
    ["factory", "Hands the module to insulation with its job card. Delivery date holds."],
    ["success.photos", "Picks the two clearest photos from the station."],
    ["success.portal", "Queues \"Electrics and plumbing are in\" for Noreen as pending."],
    ["success", "Emma approves it. The update and photos appear in Noreen's portal."]]},
  { id: "buyer", name: "Quiet buyer gets followed up", done: "Done. The Brennans have Laura's follow-up and a call booked.", steps: [
    ["sales", "06:30 scoring: Brennan, intent 91, six days without contact. Seán is on leave."],
    ["sales.intake", "Finds a second Brennan enquiry from the estimator and holds it for merging."],
    ["sales.followup", "Drafts a follow-up offering spring delivery slots."],
    ["orch", "Richard reassigns PD-26-2871 to Laura and approves the follow-up."],
    ["sales.showroom", "Books a call after 5pm, when Declan is free."]]},
  { id: "steel", name: "Steel price rise", done: "Done. Nine orders flagged. New quotations use the new list.", steps: [
    ["orch", "MFC's new section price list lands in steel cost tracking."],
    ["commercial.steel", "Sections are up 6.2% on average. Nine orders are not yet framed."],
    ["commercial.margin", "PF-2588 falls from 24.1% to 21.9% with the cladding change."],
    ["commercial", "Puts the nine orders and the margin each one loses in Richard's brief."]]},
];

/* Data layer: what each team keeps in the shared database, and which agents use each table. */
export const DATA = {
  salesteam: { name: "Sales data", tables: [["PD records", ["sales", "sales.intake", "orch"]], ["Enquiries", ["sales.intake", "sales"]], ["Showroom visits", ["sales.showroom"]], ["Follow-ups", ["sales.followup", "sales"]]] },
  successteam: { name: "Customer data", tables: [["Customer messages", ["success", "orch"]], ["Portal updates", ["success.portal", "success"]], ["Progress photos", ["success.photos", "production.stations"]], ["Welcome packs", ["success.welcome"]]] },
  surveys: { name: "Survey data", tables: [["Site surveys", ["survey", "surveys.booking"]], ["Survey photos", ["survey", "surveys.access"]], ["Crane and access checks", ["surveys.access", "production.install"]], ["Survey responses", ["surveys.chase", "survey"]]] },
  designteam: { name: "Design data", tables: [["Quotation revisions", ["design", "design.revisions", "commercial.margin"]], ["Drawing revisions", ["design", "design.revisions"]], ["Variations", ["design.variations", "commercial"]], ["Planning conditions", ["design.planning"]]] },
  production: { name: "Production data", tables: [["Units", ["factory", "production.stations"]], ["Station history", ["production.stations", "success.portal"]], ["Installations", ["production.install", "factory"]], ["Staff availability", ["factory"]]] },
  commercialteam: { name: "Commercial data", tables: [["Orders", ["commercial", "design"]], ["Payments", ["commercial.payments", "production.install"]], ["Material costs", ["commercial.steel", "commercial.margin"]], ["Margins", ["commercial.margin", "commercial"]]] },
};

/* The one database underneath. */
export const DB = {
  name: "The Pod Factory database",
  blurb: "One source of truth for every PD record, from first enquiry to handover in Dunshaughlin. Every agent reads and writes here, and anything that leaves the business waits for a person.",
  syncs: ["Website and estimator", "Email", "WhatsApp Business", "Quotation system", "AutoCAD", "Revit", "Steel cost tracking"],
};

/* The connectors: each tool that used to be a silo, what it holds, where that lands and who
   watches it. Re-skin them here. Every one is live: the demo shows the tools working.
   - id: the tool's key in the brand logo file under components/, which draws its real logo.
     Unnamed existing systems (the quotation system, steel cost tracking, attendance) have no
     vendor logo and show a plain tile. Demo connectors are simulated.
   - last: when it last synced. note: an optional line of reassurance under what it brings in.
   - holds: what sits in the tool, with a count each (sample figures, like the rest of the seed).
   - feeds: the DATA teams it lands in. by: the agent that looks after it (an agent id, or "orch"). */
export const CONNECTORS = [
  { id: "website", name: "Website and estimator", status: "live", last: "Last enquiry 55 minutes ago",
    brings: "Brings in contact forms and budget estimator results, with model, budget and planning status.",
    note: "The estimator is still being built. Pulse reads its results once it is live.",
    holds: [["PD numbers this year", "3,042"], ["Enquiries this week", "104"], ["Estimator results", "1,186"], ["Planning statuses", "2,410"]],
    feeds: ["salesteam"], by: "sales.intake", how: "Read by" },
  { id: "email", name: "Email", status: "live", last: "Last read just now",
    brings: "Brings in the shared sales inbox, customer replies and supplier price lists.",
    note: "Helios reads and files. Nothing is sent from this demo.",
    holds: [["Threads", "18,420"], ["Matched to PD records", "11,960"], ["Supplier emails", "1,240"], ["Attachments filed", "4,880"]],
    feeds: ["salesteam", "successteam"], by: "orch", how: "Read by" },
  { id: "whatsapp", name: "WhatsApp Business", status: "live", last: "Last message 12 minutes ago",
    brings: "Brings in customer chats, change requests and site photos.",
    note: "Demo connector. Messages are simulated.",
    holds: [["Conversations", "6,210"], ["Site photos filed", "3,904"], ["Change requests", "318"], ["Questions answered", "2,570"]],
    feeds: ["successteam", "surveys", "designteam"], by: "success", how: "Answered by" },
  { id: "excel", name: "Excel and CSV imports", status: "live", last: "Last import yesterday 17:30",
    brings: "Brings in the PD register, bank imports and planning grants kept in spreadsheets.",
    holds: [["Rows imported", "2,896"], ["PD register rows", "2,410"], ["Bank lines", "1,320"], ["Planning grants", "286"]],
    feeds: ["salesteam", "commercialteam"], by: "commercial.payments", how: "Matched by" },
  { id: "quotation", name: "Quotation system", status: "live", last: "Last revision 1 hour ago",
    brings: "Reads every quotation and revision. It stays as it is, a standard quotation in about ten minutes, and Pulse never edits prices.",
    holds: [["Quotations", "1,310"], ["Revisions", "2,064"], ["Quote lines", "21,480"], ["Variations priced", "412"]],
    feeds: ["designteam", "commercialteam"], by: "design.revisions", how: "Checked by" },
  { id: "autocad", name: "AutoCAD", status: "live", last: "Last export 2 days ago",
    brings: "Reads PDF exports and title-block revisions. It never changes CAD files.",
    holds: [["Drawing sets", "744"], ["Revisions", "1,918"], ["PDF exports", "2,302"], ["Title blocks read", "1,918"]],
    feeds: ["designteam"], by: "design", how: "Checked by" },
  { id: "revit", name: "Revit", status: "live", last: "Last sheet set 2 days ago",
    brings: "Reads exported sheet sets and room schedules, read-only.",
    holds: [["Models", "96"], ["Sheet sets", "288"], ["Room schedules", "96"], ["Revisions", "341"]],
    feeds: ["designteam"], by: "design.revisions", how: "Read by" },
  { id: "steelcost", name: "Steel design and cost tracking", status: "live", last: "Last price list today 06:10",
    brings: "Reads frame job costs and MFC's section price list. The existing system stays in place.",
    holds: [["Frame jobs", "288"], ["Section prices", "1,140"], ["Price lists", "38"], ["Job costs", "288"]],
    feeds: ["commercialteam", "production"], by: "commercial.steel", how: "Watched by" },
  { id: "canva", name: "Canva", status: "live", last: "Last template 3 days ago",
    brings: "Reads the welcome pack template and brand kit for customer packs and showroom invitations.",
    holds: [["Templates", "42"], ["Welcome packs made", "164"], ["Showroom invitations", "38"], ["Brand kits", "1"]],
    feeds: ["successteam"], by: "success.welcome", how: "Used by" },
  { id: "attendance", name: "Attendance system", status: "live", last: "Last clock-in 06:59",
    brings: "Receives clock-in times only. No face images or biometric data are collected, stored or shown.",
    holds: [["Staff", "34"], ["Clock-ins today", "31"], ["Clock-ins this year", "7,640"], ["Teams", "4"]],
    feeds: ["production"], by: "factory", how: "Read by" },
];

/* What each table holds and where it comes from: [rows, the connector that feeds it or ""].
   Keyed by the table names in DATA. Sample figures; a table with no connector is made in Pulse. */
export const TABLE_ROWS = {
  "PD records": ["3,042", "website"], "Enquiries": ["5,208", "website"], "Showroom visits": ["1,114", ""], "Follow-ups": ["2,630", "email"],
  "Customer messages": ["8,780", "whatsapp"], "Portal updates": ["1,946", ""], "Progress photos": ["6,420", ""], "Welcome packs": ["164", "canva"],
  "Site surveys": ["486", ""], "Survey photos": ["3,904", "whatsapp"], "Crane and access checks": ["212", ""], "Survey responses": ["479", "email"],
  "Quotation revisions": ["2,064", "quotation"], "Drawing revisions": ["2,259", "autocad"], "Variations": ["412", "quotation"], "Planning conditions": ["286", "excel"],
  "Units": ["318", ""], "Station history": ["2,544", ""], "Installations": ["142", ""], "Staff availability": ["7,640", "attendance"],
  "Orders": ["163", "quotation"], "Payments": ["1,320", "excel"], "Material costs": ["1,140", "steelcost"], "Margins": ["163", ""],
};
