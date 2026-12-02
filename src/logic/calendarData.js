/* Seed data for Work › Calendar. Re-skin per client like data.js.
   Days are relative, so the demo always opens on a full week:
   - series: repeat on ISO weekdays (1 = Monday ... 7 = Sunday)
   - events: day = days from this week's Monday (negative = earlier weeks)
   - tasks: due = days from today
   The Pod Factory's story needs some things "today" and "in three working days" whatever day the
   demo opens, so TODAY and WD() below turn those into Monday-based offsets. */

const now = new Date();
/** Today as days from this week's Monday (Monday = 0). */
const TODAY = (now.getDay() + 6) % 7;
/** n working days from today, as days from this week's Monday (weekends skipped). */
const WD = (n) => {
  let d = TODAY, left = n;
  while (left > 0) {
    d++;
    const iso = ((d % 7) + 7) % 7;
    if (iso < 5) left--;
  }
  return d;
};

export const CAL_PEOPLE = {
  me:      {name:"Richard", initials:"R", tint:"var(--accent)"},
  laura:   {name:"Laura Keane", initials:"LK", tint:"#9fd6f0"},
  sean:    {name:"Seán Daly", initials:"SD", tint:"#c8b4f0"},
  emma:    {name:"Emma Farrell", initials:"EF", tint:"#a8e0c0"},
  ciaran:  {name:"Ciarán Moran", initials:"CM", tint:"#e6c78a"},
  niall:   {name:"Niall Brady", initials:"NB", tint:"#e2a08c"},
  grainne: {name:"Gráinne Walsh", initials:"GW", tint:"#f0c48a"},
  paddy:   {name:"Paddy Reilly", initials:"PR", tint:"#9fd6f0"},
  jonas:   {name:"Jonas Petrauskas", initials:"JP", tint:"#c8b4f0"},
  kevin:   {name:"Kevin Dunne", initials:"KD", tint:"#a8e0c0"},
  dermot:  {name:"Dermot Hughes", initials:"DH", tint:"#e6c78a"},
  mulligan:{name:"Mulligan Groundworks", initials:"MG", tint:"#f0c48a"},
  line:    {name:"Line supplier (Sweden)", initials:"LS", tint:"#e2a08c"}
};

/* kind: meeting | call | routine (an agent runs it) | focus (time blocked for work) */
export const CAL_SERIES = [
  {id:"s-score", title:"Score new enquiries", kind:"routine", days:[1,2,3,4,5], start:"06:30", end:"06:40",
   agent:"Sales Agent", note:"Scores every enquiry and PD record from the website, email and WhatsApp overnight, and flags high-intent buyers nobody has called in five days."},
  {id:"s-surveys", title:"Process completed surveys", kind:"routine", days:[1,2,3,4,5], start:"06:40", end:"06:50",
   agent:"Survey Coordinator", note:"Reads yesterday's survey forms and photos, lists anything missing and drafts the customer follow-up for Emma to approve."},
  {id:"s-design", title:"Check quotations against drawings", kind:"routine", days:[1,2,3,4,5], start:"06:45", end:"06:55",
   agent:"Design Controller", note:"Compares each quotation revision with the latest AutoCAD and Revit revision, and holds release where they differ."},
  {id:"s-capacity", title:"Station capacity check", kind:"routine", days:[1,2,3,4,5], start:"06:55", end:"07:00",
   agent:"Manufacturing Agent", note:"Checks this week's modules against each station's hours and flags anything that threatens a delivery date."},
  {id:"s-brief", title:"Morning brief", kind:"routine", days:[1,2,3,4,5], start:"07:00", end:"07:15",
   agent:"Helios", note:"Reads every agent's overnight work and posts the three things that need Richard to Briefing."},
  {id:"s-commercial", title:"Deposits, variations and steel prices", kind:"routine", days:[1,2,3,4,5], start:"07:00", end:"07:10",
   agent:"Commercial Agent", note:"Checks unpaid deposits and stage payments, unapproved variations and the steel price list, and recalculates margin where costs moved."},
  {id:"s-silence", title:"Customer silence check", kind:"routine", days:[1,3,5], start:"09:15", end:"09:30",
   agent:"Customer Success Agent", note:"Finds paid-up customers with no update in seven days and drafts a portal update for Emma to approve."},
  {id:"s-standup", title:"Office stand-up", kind:"meeting", days:[1,2,3,4,5], start:"08:30", end:"08:45",
   who:["me","laura","emma","niall","grainne"], place:"Office, Unit 1"},
  {id:"s-floor", title:"Factory floor walk", kind:"meeting", days:[1,2,3,4,5], start:"07:30", end:"08:00",
   who:["paddy"], place:"Factory floor"},
  {id:"s-production", title:"Weekly production meeting", kind:"meeting", days:[1], start:"09:00", end:"10:00",
   who:["me","paddy","niall","jonas","kevin"], place:"Factory office"},
  {id:"s-showroom-sat", title:"Showroom open day", kind:"meeting", days:[6], start:"10:00", end:"16:00",
   who:["laura"], place:"Showroom, Dunshaughlin"}
];

export const CAL_EVENTS = [
  {day:TODAY - 7, title:"Byrne showroom layout review", kind:"meeting", start:"11:00", end:"12:00", who:["me","laura","niall"], place:"Showroom, Dunshaughlin"},
  {day:TODAY - 2, title:"Steel price call with MFC", kind:"call", start:"14:00", end:"14:30", who:["me","grainne"], meet:true},
  {day:TODAY - 1, title:"O'Sullivan planning condition, window move", kind:"call", start:"15:00", end:"15:30", who:["niall"], meet:true},
  {day:TODAY, title:"Site survey: Lynch, Navan (PD-26-2790)", kind:"meeting", start:"10:30", end:"12:00", who:["ciaran"], place:"Navan, Co. Meath"},
  {day:TODAY, title:"Showroom visit: Tierney", kind:"meeting", start:"11:30", end:"12:30", who:["laura"], place:"Showroom, Dunshaughlin"},
  {day:TODAY, title:"Drawing approvals: Byrne rev C, O'Sullivan rev B", kind:"focus", start:"12:30", end:"13:15", who:["me","niall"], place:"Office, Unit 1"},
  {day:TODAY, title:"Walls and roof capacity, PF-2588", kind:"meeting", start:"14:00", end:"14:30", who:["me","paddy","jonas"], place:"Factory office"},
  {day:TODAY, title:"Call Gilsenan with survey findings", kind:"call", start:"16:00", end:"16:30", who:["me","laura"], meet:true},
  {day:TODAY + 1, title:"Swedish line supplier call (proposed stations)", kind:"call", start:"10:00", end:"11:00", who:["me","paddy","line"], meet:true},
  {day:TODAY + 1, title:"Kavanagh variation, rev C sign-off", kind:"call", start:"15:00", end:"15:30", who:["me","laura","niall"], meet:true},
  {day:TODAY + 2, title:"Foundation pad sign-off, Doherty", kind:"meeting", start:"09:30", end:"10:30", who:["dermot","mulligan"], place:"Athboy, Co. Meath"},
  {day:TODAY + 2, title:"Month-end with Gráinne", kind:"call", start:"15:30", end:"16:30", who:["me","grainne"], meet:true},
  {day:WD(3), title:"Delivery and install: Doherty, Athboy (PF-2577)", kind:"meeting", start:"07:00", end:"16:00", who:["dermot"], place:"Athboy, Co. Meath"},
  {day:TODAY + 6, title:"2027 showroom calendar review", kind:"meeting", start:"10:00", end:"11:00", who:["me","laura","emma"], place:"Office, Unit 1"},
  {day:TODAY + 8, title:"Swedish line commissioning plan", kind:"meeting", start:"09:00", end:"11:00", who:["me","paddy","niall"], place:"Factory office"},
  {day:TODAY + 9, title:"Quarterly review with MFC Modular Group", kind:"meeting", start:"14:00", end:"15:30", who:["me","grainne"], place:"MFC office"}
];

/* All-day checklists on the given weekdays. The first one is already ticked on past days. */
export const CAL_CHECKLISTS = [
  {title:"Yard and crane safety walk", days:[1,3,5]},
  {title:"Showroom open and tidy", days:[1,3,5]},
  {title:"Deposits and stage payments review", days:[1,3,5]}
];

/* Up next. leverage: 1 to 5, how much finishing it moves the business. mins: how long it takes. */
export const CAL_TASKS = [
  {title:"Approve Byrne drawings rev C (PF-2621)", due:0, leverage:5, priority:"High", mins:20},
  {title:"Approve O'Sullivan drawings rev B (PF-2630)", due:0, leverage:5, priority:"High", mins:15},
  {title:"Reassign Brennan to Laura and send the follow-up", due:0, leverage:5, priority:"High", mins:10},
  {title:"Clear Doherty pad sign-off and 30% payment", due:1, leverage:5, priority:"High", mins:30},
  {title:"Price the Kavanagh patio door variation", due:0, leverage:4, priority:"High", mins:20},
  {title:"Approve Noreen Fitzgerald's progress update", due:0, leverage:4, priority:"High", mins:5},
  {title:"Reply to Tierney's quotation questions", due:0, leverage:4, priority:"Medium", mins:20},
  {title:"Chase the seven outstanding survey responses", due:1, leverage:4, priority:"Medium", mins:45},
  {title:"Move two finishing operatives to walls and roof", due:1, leverage:4, priority:"Medium", mins:15},
  {title:"Review new quotations against the steel price rise", due:2, leverage:3, priority:"Medium", mins:60},
  {title:"Sign off last week's progress photos", due:-2, leverage:3, priority:"Medium", mins:20},
  {title:"Agree questions for the Swedish line supplier", due:1, leverage:3, priority:"Medium", mins:45},
  {title:"Confirm 2027 showroom open days", due:5, leverage:2, priority:"Low", mins:30},
  {title:"Update the survey checklist for Pod 45", due:8, leverage:2, priority:"Low", mins:30}
];
