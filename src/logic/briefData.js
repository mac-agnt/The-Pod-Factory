/* Seed data for Home › Brief, the owner's morning brief. Re-skin per client like data.js.
   The shape is fixed (CLAUDE.md, "Brief"): change the words, never the sections.
   The Pod Factory, Dunshaughlin. Every name and figure is synthetic demo data (docs/POD_STORY.md).

   Text tokens keep the demo reading as this morning, whatever day it is opened:
     {today}   this weekday, e.g. "Tuesday"
     {in:N}    the weekday N days from today, e.g. {in:2} on a Tuesday is "Thursday"
     {owner}   the owner's first name (the Home greeting name)
   Sources are keys of BRIEF_SOURCES. Every line names one. */

/* Every tool the brief read this morning and when it last synced. A source may carry `failed`,
   the reason it did not come through; the demo has none, so the rail reads "Every tool came through".
   Demo connectors are simulated; "existing" systems stay in place and Pulse only reads them. */
export const BRIEF_SOURCES = {
  email:      {name:"Email (simulated)", abbr:"EM", tint:"#f07a9d", synced:"06:58"},
  whatsapp:   {name:"WhatsApp Business (simulated)", abbr:"WA", tint:"#5fe0a8", synced:"06:52"},
  website:    {name:"Website and estimator (simulated)", abbr:"WB", tint:"#9fb4ff", synced:"06:50"},
  quote:      {name:"Quotation system (existing)", abbr:"QS", tint:"#f0994b", synced:"06:58"},
  autocad:    {name:"AutoCAD (simulated)", abbr:"AC", tint:"#e2a08c", synced:"06:40"},
  revit:      {name:"Revit (simulated)", abbr:"RV", tint:"#6ad0f0", synced:"06:40"},
  steel:      {name:"Steel cost tracking (existing)", abbr:"ST", tint:"#c8b4f0", synced:"06:10"},
  attendance: {name:"Attendance system (clock-in only)", abbr:"AT", tint:"#e6c78a", synced:"06:59"},
  csv:        {name:"Excel and CSV imports (simulated)", abbr:"XL", tint:"#a8e0c0", synced:"06:30"},
  pulse:      {name:"Pulse", abbr:"PL", tint:"var(--accent)", synced:"07:00"}
};

export const BRIEF = {
  compiledAt: "07:00",
  readMins: 7,
  /* calm | watch | act: the chip beside the date */
  status: "act",
  headline: "Seven completed surveys are awaiting customer responses. Three high-intent buyers have not been contacted in five days. Two buildings cannot enter manufacturing until revised drawings are approved.",

  /* Needs you: at most three, the decisions only the owner can make.
     kind: decision | deadline | overdue | risk.
     Actions: done = mark handled with that label, ask = put the question to Helios on Home,
     open = an Approvals id whose work viewer opens.
     sync ties an item to the rest of Pulse: inbox = an ITEMS key, approval = an Approvals id.
     joined: one fact per tool about the same record. Make one item do this: it is the line that sells. */
  needs: [
    {id:"drawings", kind:"decision", title:"Approve revised drawings for Byrne PF-2621 and O'Sullivan PF-2630",
     joined:[["quote","Byrne quotation is at rev C (+€6,800, utility room and second bathroom). O'Sullivan is at rev B, no cost change"],
             ["autocad","Niall's O'Sullivan rev B moves the window for the planning condition, exported two days ago"],
             ["revit","Byrne rev C sheet set matches the quotation line for line"],
             ["pulse","Both orders are blocked from release until you approve. Neither home can take a factory slot"]],
     sources:["quote","autocad","revit","pulse"],
     primary:{label:"Approve both", done:"Approved"}, secondary:{label:"View drawings", open:"a1"},
     sync:{inbox:"drawings", approval:"a1"}},
    {id:"brennan", kind:"overdue", title:"Brennan, Trim: reassign to Laura and send the follow-up",
     why:"PD-26-2871, Pod 72, €189,500, intent 91. Six days without contact because Seán is on leave. They asked about spring delivery slots and have planning approved.",
     sources:["website","email","pulse"],
     primary:{label:"Reassign and send", done:"Reassigned to Laura"}, secondary:{label:"Ask", ask:"Which high-intent buyers have not been contacted this week?"},
     sync:{inbox:"brennan"}},
    {id:"doherty", kind:"risk", title:"Doherty, Athboy: installation blocked, due in three working days",
     why:"PF-2577 is due on site in three working days. Mulligan Groundworks have not signed off the foundation pad and the 30% delivery payment is still outstanding.",
     sources:["pulse","csv"],
     primary:{label:"Chase both", done:"Chased"}, secondary:{label:"Ask", ask:"What is blocking the Doherty installation?"},
     sync:{inbox:"doherty"}}
  ],

  /* Everything else that happened, one area each, always in this order:
     inbox | messages | money | customers | operations. Reword titles and summaries; keep the ids.
     summary: the gist in one or two sentences. numbers: optional, what moved off its normal
     (tone up = good, down = bad; spark = recent shape, oldest first, 0 to 1).
     items: what happened, explained. Each has who (a person, company or system), at (when),
     tag [label, tone], title, text (what happened), note (why it matters, or what Pulse did),
     source, and at most one action. person = a key in calendarData.js CAL_PEOPLE for the avatar,
     otherwise initials + tint, otherwise the source's own badge.
     tone: ok | warn | bad | accent | neutral */
  areas: [
    {id:"inbox", title:"Enquiries and email", tab:"Inbox", sources:["email","website"],
     summary:"21 new enquiries since 6pm from the website, email and WhatsApp. The Sales Agent scored them all; four are worth a call today and one is a duplicate.",
     footer:"17 others scored and filed: 9 Pod 45 price questions, 5 brochure requests and 3 supplier emails.",
     items:[
       {id:"e-dup", who:"Siobhan Brennan", org:"Website estimator", initials:"SB", tint:"#9fb4ff", at:"21:40", tag:["Duplicate","neutral"],
        title:"A second enquiry from the Brennans",
        text:"Siobhan filled in the budget estimator again and asked about spring delivery. It came in as a new enquiry.",
        note:"Same phone and Eircode as PD-26-2871, so the Sales Agent held it for merging instead of opening a new PD number. That is the Brennan follow-up at the top.",
        action:{label:"Merge", done:"Merged into PD-26-2871"}, source:"website"},
       {id:"e-hazel", who:"Hazel Duffy", org:"Website estimator", initials:"HD", tint:"#c8b4f0", at:"08:05", tag:["High intent","accent"],
        title:"Pod 72 with planning approved, budget €180k to €200k",
        text:"Used the estimator three times, picked the Pod 72 three bed and uploaded her planning grant.",
        note:"Scored 84. Laura has a showroom slot {in:1} morning; a reply offering it is drafted.",
        action:{label:"Send reply", done:"Reply sent"}, source:"website"},
       {id:"e-oisin", who:"Oisín Keogh", org:"Contact form", initials:"OK", tint:"#e6c78a", at:"21:40", tag:["Needs reply","warn"],
        title:"Can a 3-4 bed House go on a sloping site?",
        text:"Sloping site outside Enfield, wants to know if a survey can tell him before he pays for planning drawings.",
        note:"Ciarán has survey slots next week. The Sales Agent drafted a reply that books one and does not quote a price.",
        action:{label:"Send reply", done:"Reply sent"}, source:"email"},
       {id:"e-mfc", who:"MFC", org:"Steel supplier", initials:"MF", tint:"#e2a08c", at:"18:12", tag:["FYI","neutral"],
        title:"New section price list from 1st of the month",
        text:"MFC sent the updated steel section prices. The Commercial Agent read it into steel cost tracking overnight.",
        note:"That is the +6.2% under Money.", source:"email"}
     ]},

    {id:"messages", title:"Messages and customers waiting", tab:"Messages", sources:["whatsapp","email"],
     summary:"Three customers are waiting on you. One wants a €2,000 change before release, one has asked twice for photos, and one has heard nothing for nine days.",
     items:[
       {id:"c-kavanagh", who:"Aoife Kavanagh", org:"Ratoath, PF-2614", initials:"AK", tint:"#e2a08c", at:"Yesterday", tag:["Variation","accent"],
        title:"Second patio door and two external sockets",
        text:"Asked on WhatsApp to add a 1.8 m sliding door to bedroom 1 and two weatherproof sockets on the deck. Priced at €2,000 as variation two.",
        note:"PF-2614 is not released yet, so this needs quotation rev C and a matching drawing rev C before anything goes to the factory. The Design Controller has release on hold.",
        action:{label:"Open variation", done:"Opened"}, source:"whatsapp"},
       {id:"c-noreen", who:"Noreen Fitzgerald", org:"Kells, PF-2609", initials:"NF", tint:"#a8e0c0", at:"Yesterday", tag:["Asked twice","warn"],
        title:"When will she see photos of her home",
        text:"Second message this week asking for photos. Nine days since her last update, and her home is at electrical and plumbing today.",
        note:"The Customer Success Agent drafted an update with two approved progress photos. It waits for Emma's or your yes.",
        action:{label:"Approve update", done:"Update approved"}, source:"whatsapp"},
       {id:"c-silence", who:"Customer Success Agent", at:"06:50", tag:["9 days","warn"],
        title:"Four paid-up customers with no update in over seven days",
        text:"Fitzgerald is the longest at nine days. The other three are in the factory queue waiting on a slot.",
        note:"Portal updates are drafted for each one. Nothing goes out without a person approving it.", source:"pulse"},
       {id:"c-barry", who:"Barry Coffey", org:"WhatsApp", initials:"BC", tint:"#9fd6f0", at:"07:48", tag:["New chat","neutral"],
        title:"Asking about a Pod 22 for his mother",
        text:"Sent two photos of the back garden. Linked to the enquiry inbox as a new lead.", source:"whatsapp"}
     ]},

    {id:"money", title:"Money and margin", tab:"Money", sources:["steel","quote","csv"],
     summary:"Steel sections are up 6.2% on the last MFC price list, which touches nine orders not yet framed. Margin on PF-2588 drops from 24.1% to 21.9%.",
     numbers:[
       {label:"Steel section prices", value:"+6.2%", delta:"9 orders", tone:"down", note:"not yet framed", source:"steel",
        spark:[.3,.32,.34,.33,.38,.4,.44,.5,.78]},
       {label:"Deposits this month", value:"€1.21m", delta:"+3 homes", tone:"up", note:"50% on order", source:"csv",
        spark:[.4,.46,.42,.5,.56,.52,.62,.68,.8]}
     ],
     items:[
       {id:"m-steel", who:"Commercial Agent", at:"06:10", tag:["Cost change","bad"],
        title:"Steel up 6.2% across nine unframed orders",
        text:"The new MFC section prices landed overnight. The nine orders not yet at steel framing carry the old price in their quotations.",
        note:"New quotations should use the new list. The Commercial Agent listed the nine orders and the margin each one loses.",
        action:{label:"Show the nine", ask:"Which orders are affected by the steel price rise?"}, source:"steel"},
       {id:"m-2588", who:"McCormack, Dunboyne", org:"PF-2588", initials:"MC", tint:"#f0c48a", at:"06:15", tag:["Margin","warn"],
        title:"PF-2588 margin falls from 24.1% to 21.9%",
        text:"3-4 bed House, €244,700, three modules. The steel rise plus the cladding change add €5,240 of material variance.",
        note:"Still above the 20% floor. Worth a look before the next quotation for a three-module House.", source:"quote"},
       {id:"m-deposits", who:"Deposits", at:"Overnight", tag:["Paid","ok"],
        title:"Two 50% deposits cleared",
        text:"Both matched to their PD records and the orders moved to design. Gráinne confirmed them on the bank import.", source:"csv"},
       {id:"m-expected", who:"Expected this week", at:"This week", tag:["Due","neutral"],
        title:"€161,400 in stage payments due",
        text:"Three stage payments fall due this week, including the 30% delivery payment on Doherty PF-2577.",
        note:"The Doherty payment is one of the two things blocking that installation.", source:"csv"}
     ]},

    {id:"customers", title:"Sales and surveys", tab:"Customers", sources:["website","quote","pulse"],
     summary:"Seven completed surveys are waiting on customer responses, taking 7 to 10 days today against a target of 2. Three high-intent buyers have gone five days or more without contact.",
     numbers:[
       {label:"Surveys awaiting response", value:"7", delta:"7 to 10 days", tone:"down", note:"target is 2 days", source:"pulse",
        spark:[.3,.36,.4,.44,.5,.56,.6,.7,.84]},
       {label:"Enquiries this week", value:"104", delta:"+6", tone:"up", note:"on a normal week", source:"website",
        spark:[.5,.56,.52,.6,.58,.62,.66,.7,.76]}
     ],
     items:[
       {id:"s-surveys", who:"Survey Coordinator", at:"06:40", tag:["7 waiting","warn"],
        title:"Seven completed surveys with no customer response",
        text:"Each one has a drafted summary and next step. Gilsenan's is the oldest drafted.",
        note:"The Survey Coordinator can send all seven chasers once you or Emma approve the wording.",
        action:{label:"Review chasers", ask:"Which completed surveys are waiting on a customer response?"}, source:"pulse"},
       {id:"s-tierney", who:"Róisín Tierney", org:"Mullingar, PD-26-2855", initials:"RT", tint:"#c8b4f0", at:"Yesterday", tag:["Questions","accent"],
        title:"Questions on her quotation, €181,200",
        text:"Asked what the price includes for groundworks and the ESB connection. Seven days since anyone replied.",
        note:"She is one of the three high-intent buyers. Laura has her in the showroom today at 11:30; the answers are in her quotation lines.",
        action:{label:"Draft answers", done:"Answers drafted"}, source:"quote"},
       {id:"s-gilsenan", who:"Pádraig Gilsenan", org:"Cavan, PD-26-2862", initials:"PG", tint:"#e6c78a", at:"5 days ago", tag:["High intent","accent"],
        title:"€229,800 House, five days quiet",
        text:"Ciarán surveyed the site five days ago. The findings are drafted but nobody has sent them or called him since.",
        note:"Third of the three high-intent buyers. Laura has a call with him at 16:00 today to walk through the findings.", source:"pulse"},
       {id:"s-lynch", who:"Gerard and Ciara Lynch", org:"Navan, PD-26-2790", initials:"GL", tint:"#a8e0c0", at:"Today 10:30", tag:["Survey today","ok"],
        title:"Ciarán surveys the Lynch site this morning",
        text:"Pod 52 for Gerard's mother, level access matters. Submitting the survey on the tablet opens the office task, the crane check and the customer email draft.",
        source:"pulse"}
     ]},

    {id:"operations", title:"Factory and installs", tab:"Factory", sources:["pulse","attendance","autocad"],
     summary:"Walls and roof is over capacity this week, so PF-2588 module B is held. Electrical and plumbing is on PF-U-2609-A today. Doherty is due on site in three working days and is blocked.",
     numbers:[
       {label:"Walls and roof load", value:"4 of 3", delta:"1 over", tone:"down", note:"modules this week", source:"pulse",
        spark:[.5,.56,.6,.62,.7,.74,.8,.9,1]},
       {label:"Clocked in", value:"31 of 34", delta:"1 on leave", tone:"up", note:"attendance, clock-in only", source:"attendance",
        spark:[.8,.84,.82,.86,.9,.88,.86,.9,.92]}
     ],
     items:[
       {id:"o-capacity", who:"Manufacturing Agent", at:"06:55", tag:["Over capacity","bad"],
        title:"PF-2588 module B held at walls and roof",
        text:"Four modules need the station this week and Jonas's crew can take three. Module B of the McCormack House is held.",
        note:"Moving two finishing operatives across on {in:1} keeps the McCormack delivery date. Paddy has to say yes.",
        action:{label:"Ask Paddy", done:"Sent to Paddy"}, source:"pulse"},
       {id:"o-2609", who:"Kevin Dunne", org:"Electrical and plumbing", person:"kevin", at:"07:20", tag:["In progress","ok"],
        title:"PF-U-2609-A at electrical and plumbing",
        text:"Noreen Fitzgerald's module A started at 07:20 and is due off the station by 15:00.",
        note:"When Kevin scans it complete, the insulation handover and Noreen's update are queued for approval.", source:"pulse"},
       {id:"o-doherty", who:"Dermot Hughes", org:"Installation", person:"dermot", at:"3 working days", tag:["Blocked","warn"],
        title:"Doherty install waiting on two checks",
        text:"Crane booked with Hennessy, lane closure notified. Foundation pad sign-off from Mulligan Groundworks and the 30% payment are still open.",
        note:"That is the third thing at the top of this brief.", source:"pulse"},
       {id:"o-drawings", who:"Niall Brady", org:"Design", person:"niall", at:"Two days ago", tag:["Waiting on you","accent"],
        title:"Two drawing sets ready for approval",
        text:"Byrne rev C and O'Sullivan rev B are exported and match their quotations.", source:"autocad"},
       {id:"o-line", who:"Swedish line", org:"Proposed", initials:"SE", tint:"#9fd6f0", at:"{in:1} 10:00", tag:["Proposed","neutral"],
        title:"Supplier call on the new manufacturing line",
        text:"The station names in Pulse are proposed demo stages, not confirmed details of the line. The call is to agree what the line's control system can send.",
        note:"The commissioning plan is in Canvas for Paddy and Niall to add to.", source:"pulse"}
     ]}
  ],

  /* who = a person key in calendarData.js (CAL_PEOPLE). state: in | free | out | stretched */
  team: {
    summary: "31 of 34 clocked in. Seán is on leave all week.",
    people: [
      {who:"laura", state:"stretched", note:"Covering Seán's buyers and two showroom visits today."},
      {who:"ciaran", state:"in", note:"On site in Navan for the Lynch survey from 10:30."},
      {who:"niall", state:"free", note:"Two drawing sets waiting on you. Free after lunch for Kavanagh rev C."},
      {who:"paddy", state:"stretched", note:"Walls and roof one module over. Needs a yes on moving two operatives."},
      {who:"sean", state:"out", note:"On leave until Monday. His buyers are with Laura."}
    ]
  },

  /* Agents overnight: id = an agent in AGENT_DEFS (data.js), mins = work it saved */
  agents: [
    {id:"sales", did:"Scored 21 enquiries, held one duplicate for merging and flagged Brennan, Tierney and Gilsenan as quiet.", mins:55},
    {id:"survey", did:"Read four completed surveys and drafted chasers for the seven waiting on customers.", mins:40},
    {id:"design", did:"Checked 14 quotations against their drawings. Held release on Kavanagh PF-2614 until rev C matches.", mins:35},
    {id:"factory", did:"Found walls and roof one module over and worked out the move that keeps McCormack on time.", mins:25},
    {id:"commercial", did:"Read the new steel prices and recalculated margin on the nine orders not yet framed.", mins:30},
    {id:"success", did:"Drafted Noreen Fitzgerald's update with two progress photos, and three more for quiet customers.", mins:30}
  ],

  clear: ["every PD record synced", "the quotation system", "attendance", "the backup", "every connection"],

  /* The voice note. Written for the ear: numbers the way people say them.
     target = a needs id, an area id, or headline | coming | agents | clear.
     {coming} is spoken from the calendar. Lines for needs already handled are skipped. */
  voice: {
    lang: ["en-IE", "en-GB", "en-AU", "en-US"],
    rate: 1,
    script: [
      {target:"headline", text:"Morning {owner}. Here's your brief for {today}. Seven finished surveys are waiting on customers. Three keen buyers haven't heard from us in five days. And two homes can't go into the factory until you approve their drawings."},
      {target:"drawings", text:"First, the drawings. The Byrnes in Slane are at revision C and Deirdre O'Sullivan in Clonee is at revision B. Both match their quotations, and both orders are stuck until you sign them off."},
      {target:"brennan", text:"Second, the Brennans in Trim. A Pod 72 at about a hundred and ninety thousand, with planning approved. Nobody has called them in six days because Seán is on leave. Pass them to Laura and the follow-up goes today."},
      {target:"doherty", text:"Third, the Dohertys in Athboy. Their home is due on site in three working days, but the foundation pad isn't signed off and the thirty percent delivery payment hasn't come in."},
      {target:"inbox", text:"Your inbox. Twenty-one new enquiries came in overnight and four are worth a call. One is the Brennans again through the estimator, so that's held for merging. Hazel Duffy has planning for a Pod 72 and a reply is ready."},
      {target:"messages", text:"On messages. Aoife Kavanagh wants a second patio door and two outside sockets, two thousand euro, so that needs new drawings before release. Noreen Fitzgerald has asked twice for photos, and an update is ready for your yes."},
      {target:"money", text:"On money. Steel is up six point two percent on the last MFC price list. That touches nine orders not framed yet, and the McCormack margin drops from twenty-four to about twenty-two percent."},
      {target:"customers", text:"On sales. Seven surveys are waiting on customers, taking seven to ten days when the target is two. Róisín Tierney has questions on her quotation and she's in the showroom at half eleven."},
      {target:"operations", text:"In the factory. Walls and roof is one module over this week, so the McCormack module B is held. Kevin has Noreen's module on electrics and plumbing today."},
      {target:"coming", text:"{coming}"},
      {target:"agents", text:"Overnight the six agents put in about three and a half hours of work. Enquiries scored, survey chasers drafted, drawings checked, capacity planned, steel costs recalculated, and customer updates written."},
      {target:"clear", text:"Everything else checked out: the PD records, the quotation system, attendance, the backup and every connection. That's you, {owner}."}
    ]
  }
};
