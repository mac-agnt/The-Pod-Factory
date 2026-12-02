/* Demo data and pure helpers for the Pulse prototype (The Pod Factory, Dunshaughlin, Co. Meath).
   Every figure here is synthetic demo data. Names and story threads follow docs/POD_STORY.md. */

const INK="var(--ink)", BODY="var(--body)", DIM="var(--dim)", FAINT="var(--faint)";
const LIME="var(--accent)", GREEN="var(--ok)", AMBER="var(--warn)", RED="var(--bad)", NEUTRAL="var(--neutral)";
const MONO="var(--mono)";

const ICONS = {
  navHome:"M12 3.2 3.6 9.1v10a1.5 1.5 0 0 0 1.5 1.5h13.8a1.5 1.5 0 0 0 1.5-1.5v-10L12 3.2Z M8.9 13.1h2l1-2.6 1.5 5 1.1-2.4h1.6",
  navAgents:"M12 2.4v2.3 M12 2.4a.9.9 0 1 0 0-.02 M8.2 6.5h7.6A2.2 2.2 0 0 1 18 8.7v5.1a2.2 2.2 0 0 1-2.2 2.2H8.2A2.2 2.2 0 0 1 6 13.8V8.7a2.2 2.2 0 0 1 2.2-2.2Z M9.9 10.6v1.4 M14.1 10.6v1.4 M6 10h-1.9 M18 10h1.9 M9.2 18.6h5.6 M9.2 21.2h5.6",
  navDash:"M4 5.6h7.2v5.1H4V5.6Z M13.6 5.6H20v8.6h-6.4V5.6Z M4 13.1h7.2v5.3H4v-5.3Z M13.6 16.6H20v1.8h-6.4v-1.8Z",
  navWork:"M9.4 4.4h5.2a1.4 1.4 0 0 1 1.4 1.4v1.1h2.4A1.6 1.6 0 0 1 20 8.5v9.1a1.6 1.6 0 0 1-1.6 1.6H5.6A1.6 1.6 0 0 1 4 17.6V8.5a1.6 1.6 0 0 1 1.6-1.6H8V5.8a1.4 1.4 0 0 1 1.4-1.4Z M8 6.9h8 M9.6 13.3l1.8 1.8 3.4-3.6",
  navRecords:"M12 3.6c3.9 0 7 1.1 7 2.5S15.9 8.6 12 8.6 5 7.5 5 6.1 8.1 3.6 12 3.6Z M5 6.1v5.7c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5V6.1 M5 11.8v5.7c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5v-5.7",
  navActivity:"M4.6 4.6h14.8A1.6 1.6 0 0 1 21 6.2v11.6a1.6 1.6 0 0 1-1.6 1.6H4.6A1.6 1.6 0 0 1 3 17.8V6.2a1.6 1.6 0 0 1 1.6-1.6Z M6 12.4h2.2l1.5-4.1 2.3 8 1.9-5.4 1.2 1.5H18",
  navAdmin:"M12 2.9 5 5.6v5.9c0 4 2.8 7.1 7 8.6 4.2-1.5 7-4.6 7-8.6V5.6L12 2.9Z M12 8.6a2 2 0 1 1 0 4 2 2 0 0 1 0-4Z M8.8 16.3a3.6 3.6 0 0 1 6.4 0",
  helios:"M21 11.5a8.4 8.4 0 0 1-9 8.4 9.9 9.9 0 0 1-4-.8L3 21l1.9-4.9A8.3 8.3 0 0 1 4 11.5 8.4 8.4 0 0 1 12 3a8.4 8.4 0 0 1 9 8.5Z M8 12h1.6l1.2-2.6 1.6 5 1.4-2.4H16",
  inbox:"M3 13h4l1.5 3h7l1.5-3h4 M3 13l2.4-7A2 2 0 0 1 7.3 4.6h9.4a2 2 0 0 1 1.9 1.4L21 13v4.4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V13Z",
  work:"M6 4.6h12a1.6 1.6 0 0 1 1.6 1.6v12.2A1.6 1.6 0 0 1 18 20H6a1.6 1.6 0 0 1-1.6-1.6V6.2A1.6 1.6 0 0 1 6 4.6Z M8.4 10.4l1.9 1.9 3.9-3.9 M8.4 15.6h7.2",
  approvals:"M12 3.6 19.5 6v6.1c0 4-3.1 6.9-7.5 8.3-4.4-1.4-7.5-4.3-7.5-8.3V6L12 3.6Z M9.2 12.2l2 2 3.6-3.7",
  insights:"M4.5 19.5V13 M9.7 19.5V7.5 M14.9 19.5v-8 M20 19.5V5",
  people:"M12 12.5a3.6 3.6 0 1 0 0-7.2 3.6 3.6 0 0 0 0 7.2Z M5 20.2c.9-3.1 3.6-4.9 7-4.9s6.1 1.8 7 4.9",
  orgs:"M4.5 20V6.4A1.4 1.4 0 0 1 5.9 5h6.2a1.4 1.4 0 0 1 1.4 1.4V20 M13.5 10.5h4.6A1.4 1.4 0 0 1 19.5 12v8 M3 20h18 M7.5 8.5h2.5 M7.5 12h2.5 M7.5 15.5h2.5",
  teams:"M9 12a3.2 3.2 0 1 0 0-6.4A3.2 3.2 0 0 0 9 12Z M16.5 12.5a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2Z M2.6 19.6c.8-2.8 3.2-4.4 6.4-4.4s5.6 1.6 6.4 4.4 M17 15.4c2.2.4 3.7 1.8 4.3 4.2",
  locations:"M12 21s6.5-5.6 6.5-11a6.5 6.5 0 1 0-13 0C5.5 15.4 12 21 12 21Z M12 12.8a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2Z",
  visits:"M8 4v3 M16 4v3 M4.5 9.5h15 M6.4 6h11.2A1.9 1.9 0 0 1 19.5 8v10a1.9 1.9 0 0 1-1.9 1.9H6.4A1.9 1.9 0 0 1 4.5 18V8A1.9 1.9 0 0 1 6.4 6Z M9 13.5l1.6 1.6 3.4-3.4",
  autos:"M18.5 8.5A5 5 0 0 0 8.9 7.3 3.8 3.8 0 0 0 6 14.6 M8 17.5l3.2 3.2 M11.2 20.7l3.2-3.2 M11.2 20.7V9.6",
  health:"M3 12.5h3.4l2-5 3 10 2.2-5H21",
  modules:"M6.6 4.4h10.8a2.2 2.2 0 0 1 2.2 2.2v10.8a2.2 2.2 0 0 1-2.2 2.2H6.6a2.2 2.2 0 0 1-2.2-2.2V6.6a2.2 2.2 0 0 1 2.2-2.2Z M4.4 9.6h15.2 M9.6 19.6V9.6",
  agents:"M8.5 3.6h7A2.4 2.4 0 0 1 17.9 6v5.6a2.4 2.4 0 0 1-2.4 2.4h-7A2.4 2.4 0 0 1 6.1 11.6V6a2.4 2.4 0 0 1 2.4-2.4Z M9.6 8.2h.01 M14.4 8.2h.01 M12 14v2.6 M7.6 20.4h8.8 M12 16.6c-2.4 0-4.4 1.7-4.4 3.8h8.8c0-2.1-2-3.8-4.4-3.8Z",
  dash:"M4.4 4.4h6v6h-6v-6Z M13.6 4.4h6v3.6h-6V4.4Z M13.6 11.6h6v8h-6v-8Z M4.4 14h6v5.6h-6V14Z",
  files:"M5 7.2a1.8 1.8 0 0 1 1.8-1.8h3l1.8 2.2h5.6A1.8 1.8 0 0 1 19 9.4v7.4a1.8 1.8 0 0 1-1.8 1.8H6.8A1.8 1.8 0 0 1 5 16.8V7.2Z",
  pulseLine:"M2.5 12.5h3.6l2.1-6.4 3.2 12.2 2.6-8.4 1.8 2.6h5.7",
  records:"M6.4 3.6h7.4l4.2 4.2v12.6H6.4V3.6Z M13.4 3.8v4.2h4.2 M9 12.4h6 M9 16h4",
  tree:"M4.5 6h5 M4.5 12h5 M4.5 18h5 M12.5 6h7 M12.5 12h7 M12.5 18h7",
  graph:"M7 7.4a2.4 2.4 0 1 0 0-4.8 2.4 2.4 0 0 0 0 4.8Z M17.6 10.4a2.4 2.4 0 1 0 0-4.8 2.4 2.4 0 0 0 0 4.8Z M9.4 21.4a2.4 2.4 0 1 0 0-4.8 2.4 2.4 0 0 0 0 4.8Z M8.6 6.4l7.6 2.6 M15.8 11.4l-5.6 5.2",
  bell:"M6 8.5a6 6 0 0 1 12 0c0 6.5 2.6 8.5 2.6 8.5H3.4S6 15 6 8.5Z M10.3 20.5a1.94 1.94 0 0 0 3.4 0",
  brief:"M3.5 17.5h17 M7 17.5a5 5 0 0 1 10 0 M12 5v2.6 M5.4 9.9l1.8 1.3 M18.6 9.9l-1.8 1.3 M9 20.5h6"
};

/* Ontology stays first and is never removed (PulseLogic enforces this too). */
const REC_SECTIONS = [
  {id:"ontology", label:"Ontology", blurb:"How every record connects: from the first enquiry and PD record to the module on the line and the handover pack."},
  {id:"files", label:"Files", blurb:"Quotations, drawings, surveys and certificates, indexed where Helios can read them."},
  {id:"contacts", label:"Contacts", blurb:"Every person the business deals with: staff, homeowners, subcontractors and suppliers."},
  {id:"data", label:"Data", blurb:"The tools that used to be silos, the one database they feed, and each team's tables."}
];

const CONTACTS = [
  ["Laura Keane","Sales Manager","laura@thepodfactory.ie","The Pod Factory","staff","var(--accent)"],
  ["Emma Farrell","Customer Success","emma@thepodfactory.ie","The Pod Factory","staff","#9fd6f0"],
  ["Niall Brady","Design Lead, CAD","niall@thepodfactory.ie","The Pod Factory","staff","#e6c78a"],
  ["Paddy Reilly","Production Manager","paddy@thepodfactory.ie","The Pod Factory","staff","#c8b4f0"],
  ["Ciarán Moran","Site Surveyor","ciaran@thepodfactory.ie","The Pod Factory","staff","#a8e0c0"],
  ["Gráinne Walsh","Accounts","grainne@thepodfactory.ie","The Pod Factory","staff","#f0c48a"],
  ["Seán Daly","Sales Executive (on leave)","sean@thepodfactory.ie","The Pod Factory","staff","#e2a08c"],
  ["Kevin Dunne","Electrician, RECI","kevin@thepodfactory.ie","The Pod Factory","staff","#9fd6f0"],
  ["Dermot Hughes","Installation lead","dermot@thepodfactory.ie","The Pod Factory","staff","#e6c78a"],
  ["Siobhán Brennan","Homeowner, Trim · PD-26-2871","siobhan.brennan@customer.example","Brennan, Trim","watch","#e2a08c"],
  ["Róisín Tierney","Homeowner · PD-26-2855","roisin.tierney@customer.example","Tierney","watch","#e6c78a"],
  ["Pádraig Gilsenan","Homeowner · PD-26-2862","padraig.gilsenan@customer.example","Gilsenan","watch","#c8b4f0"],
  ["Aoife Kavanagh","Homeowner, Ratoath · PF-2614","aoife.kavanagh@customer.example","Kavanagh, Ratoath","customer","#9fd6f0"],
  ["Noreen Fitzgerald","Homeowner, Kells · PF-2609","noreen.fitzgerald@customer.example","Fitzgerald, Kells","customer","#a8e0c0"],
  ["Gerard Lynch","Homeowner, Navan · PD-26-2790","gerard.lynch@customer.example","Lynch, Navan","customer","#f0c48a"],
  ["Tom Doherty","Homeowner, Athboy · PF-2577","tom.doherty@customer.example","Doherty, Athboy","customer","#e2a08c"],
  ["Colm McCormack","Homeowner, Dunboyne · PF-2588","colm.mccormack@customer.example","McCormack, Dunboyne","customer","#c8b4f0"],
  ["Deirdre O'Sullivan","Homeowner, Clonee · PF-2630","deirdre.osullivan@customer.example","O'Sullivan, Clonee","customer","#9fd6f0"],
  ["Fergal Byrne","Homeowner, Slane · PF-2621","fergal.byrne@customer.example","Byrne, Slane","customer","#e6c78a"],
  ["Declan Mulligan","Groundworks","declan@mulligan-demo.example","Mulligan Groundworks","subcontractor","#a8e0c0"],
  ["Shay Hennessy","Crane hire","shay@hennessy-demo.example","Hennessy Crane Hire","subcontractor","#f0c48a"],
  ["Ger Quinn","Electrical contractor","ger@quinn-demo.example","Quinn Electrical","subcontractor","#c8b4f0"],
  ["Orla Hanratty","Frame orders","orla@mfc-demo.example","MFC (Metal Frame Construction)","supplier","#9fd6f0"]
];

const FILE_TREE = [
  {type:"folder", id:"f-cust", name:"Customers", depth:0},
  {type:"file", id:"fl-1", name:"Brennan, Trim: enquiry and estimator result.pdf", depth:1, parent:"f-cust", indexed:true,
   path:"Customers / Brennan, Trim", title:"Brennan, Trim: enquiry and estimator result",
   facts:[["TYPE","PDF · 3 pages"],["ADDED","This month"],["INDEXED","All 3 pages"],["OWNER","Seán Daly (on leave)"]],
   body:["Siobhán and Declan Brennan priced a Pod 72 three bed on the website budget estimator and came to the showroom the following Saturday. Planning is approved on their site outside Trim.",
     "The working quotation is €189,500. Intent scores 91, the highest open buyer this month, and nobody has been in touch for six days because Seán is on leave.",
     "A second web enquiry from \"Siobhan Brennan\" arrived this week. It is the same household and should be merged into PD-26-2871."],
   links:[["Siobhán Brennan","person"],["PD-26-2871","order"],["Laura Keane","person"]]},
  {type:"folder", id:"f-pd", name:"PD records", depth:0},
  {type:"file", id:"fl-2", name:"PD register 2026.xlsx", depth:1, parent:"f-pd", indexed:false,
   path:"PD records / Register", title:"PD register 2026",
   facts:[["TYPE","XLSX · 1 sheet"],["ROWS","3,042"],["INDEXED","Not indexed"],["OWNER","Laura Keane"]],
   body:["The spreadsheet every PD reference number used to live in before Pulse. 3,042 PD numbers have been issued in 2026 so far.",
     "Pulse imported it through Excel and CSV import. Two rows share an Eircode with existing records and are waiting for a person to choose merge or keep separate."],
   links:[["Sales","area"],["CSV import","workflow"]]},
  {type:"folder", id:"f-quote", name:"Quotations", depth:0},
  {type:"file", id:"fl-3", name:"PF-2614 quotation rev C.pdf", depth:1, parent:"f-quote", indexed:true,
   path:"Quotations / Kavanagh, Ratoath", title:"PF-2614 quotation rev C",
   facts:[["TYPE","PDF · 4 pages"],["VALUE","€198,500"],["CHANGE","+€2,000 on rev B"],["SOURCE","Existing quotation system"]],
   body:["Revision C adds a second patio door and two external sockets, the change Aoife Kavanagh asked for on WhatsApp. The variation is €2,000.",
     "The quotation moved to rev C but the drawing is still rev B, so the Design Controller is holding release until Niall uploads a matching drawing."],
   links:[["Aoife Kavanagh","person"],["PF-2614","order"],["Variation var-2614-2","workflow"]]},
  {type:"folder", id:"f-draw", name:"Drawings (AutoCAD and Revit)", depth:0},
  {type:"file", id:"fl-4", name:"PF-2621 3-4 bed House GA rev C.pdf", depth:1, parent:"f-draw", indexed:true,
   path:"Drawings / Byrne, Slane", title:"PF-2621 3-4 bed House GA rev C",
   facts:[["TYPE","PDF · 6 sheets"],["SOURCE","Revit export"],["STATUS","Awaiting your approval"],["OWNER","Niall Brady"]],
   body:["Rev C moves the utility room to the rear and adds a second bathroom, matching quotation rev C for €238,400.",
     "The Byrnes' home cannot enter manufacturing until this revision is approved."],
   links:[["Fergal Byrne","person"],["PF-2621","order"],["Niall Brady","person"]]},
  {type:"file", id:"fl-5", name:"PF-2630 Pod 72 GA plan rev B.pdf", depth:1, parent:"f-draw", indexed:true,
   path:"Drawings / O'Sullivan, Clonee", title:"PF-2630 Pod 72 GA plan rev B",
   facts:[["TYPE","PDF · 4 sheets"],["SOURCE","AutoCAD export"],["STATUS","Awaiting your approval"],["OWNER","Niall Brady"]],
   body:["Rev B moves one window to meet planning condition 4. There is no cost change.",
     "Deirdre O'Sullivan's home is the second build held at release until a revised drawing is approved."],
   links:[["Deirdre O'Sullivan","person"],["PF-2630","order"]]},
  {type:"folder", id:"f-surv", name:"Surveys", depth:0},
  {type:"file", id:"fl-6", name:"Survey checklist, Pod 52.pdf", depth:1, parent:"f-surv", indexed:true,
   path:"Surveys / Templates", title:"Survey checklist, Pod 52",
   facts:[["TYPE","PDF · 2 pages"],["USED","10 surveys a week"],["INDEXED","Both pages"],["OWNER","Ciarán Moran"]],
   body:["The checklist Ciarán fills in on the tablet: access, crane position, ground conditions, services, septic and percolation, and photos of each.",
     "Seven completed surveys are waiting on a customer response today. A response takes 7 to 10 days on average; the target is two."],
   links:[["Ciarán Moran","person"],["Lynch, Navan","org"]]},
  {type:"folder", id:"f-var", name:"Variation orders", depth:0},
  {type:"folder", id:"f-job", name:"Factory job cards", depth:0},
  {type:"file", id:"fl-7", name:"PF-U-2609-A job card.pdf", depth:1, parent:"f-job", indexed:true,
   path:"Factory job cards / Fitzgerald, Kells", title:"PF-U-2609-A job card",
   facts:[["TYPE","PDF · 2 pages"],["STATION","Electrical and plumbing"],["LEAD","Kevin Dunne"],["UNIT","Module A of 2"]],
   body:["Steel frame, floor, walls and roof are signed off. Kevin Dunne started electrical and plumbing this morning.",
     "When the station is completed, a customer update for Noreen Fitzgerald is queued for Emma to approve."],
   links:[["Noreen Fitzgerald","person"],["PF-2609","order"]]},
  {type:"folder", id:"f-hand", name:"Handover packs", depth:0},
  {type:"folder", id:"f-supp", name:"Supplier price lists", depth:0},
  {type:"file", id:"fl-8", name:"MFC section price list, current.xlsx", depth:1, parent:"f-supp", indexed:false,
   path:"Supplier price lists / MFC", title:"MFC section price list",
   facts:[["TYPE","XLSX · 3 sheets"],["CHANGE","+6.2% average"],["INDEXED","Not indexed"],["OWNER","Gráinne Walsh"]],
   body:["Steel sections from MFC are up 6.2% on average. The Commercial Agent recalculated margin on every open order using these prices.",
     "PF-2588 for the McCormacks carries a €5,240 material variance as a result."],
   links:[["MFC (Metal Frame Construction)","org"],["PF-2588","order"]]},
  {type:"folder", id:"f-cert", name:"Certificates (NSAI, UKAS for MFC frames)", depth:0},
  {type:"file", id:"fl-9", name:"NSAI agrément, light gauge steel frame.pdf", depth:1, parent:"f-cert", indexed:true,
   path:"Certificates / NSAI", title:"NSAI agrément, light gauge steel frame",
   facts:[["TYPE","PDF · 18 pages"],["SCOPE","LGS frame system"],["INDEXED","All 18 pages"],["OWNER","Paddy Reilly"]],
   body:["The certificate the frame system is built and inspected against. Helios quotes from it when a homeowner or engineer asks about the structure.",
     "MFC's frame production carries its own UKAS accredited certification, filed alongside."],
   links:[["MFC (Metal Frame Construction)","org"],["Quality inspection","area"]]}
];

const ONTO_NODES = [
  ["Customer","entity",500,300,1,"A homeowner or household. One customer can hold more than one PD record."],
  ["PD record","entity",330,210,1,"The spine of every build: one PD reference number from first enquiry to handover."],
  ["Enquiry","entity",160,120,0,"Web form, estimator, email, WhatsApp or phone. Duplicates are merged into the PD record."],
  ["Showroom visit","entity",330,95,0,"A booked visit to the Dunshaughlin showroom."],
  ["Site survey","entity",160,300,0,"Ciarán's tablet survey, with photos, crane access and services."],
  ["Quotation","ledger",500,95,0,"Read from the existing quotation system, one revision at a time. Pulse never edits prices."],
  ["Drawing","ledger",670,95,0,"AutoCAD or Revit exports. A drawing revision must match the quotation revision before release."],
  ["Variation","ledger",840,180,0,"A change after deposit, with its own price and approval."],
  ["Order","ledger",670,210,1,"A PF number, created when the deposit is paid. Release puts it on the line."],
  ["Module","module",840,320,0,"One unit on the line, PF-U numbers, scanned at every station."],
  ["Station","module",860,450,0,"A proposed demo stage on the new line. Not confirmed details of the Swedish line."],
  ["Installation","entity",670,430,0,"Delivery, crane lift and handover on site."],
  ["Payment","ledger",500,470,0,"50% deposit, 30% on delivery, the balance at handover."],
  ["Staff","entity",330,430,0,"Office, factory and install team."],
  ["Subcontractor","entity",160,450,0,"Groundworks, crane hire and electrical contractors."],
  ["Supplier","entity",160,210,0,"MFC for steel frames, and material suppliers."],
  ["raised","predicate",245,165,0,"Enquiry → PD record."],
  ["revises","predicate",585,95,0,"Drawing → Quotation."],
  ["builds","predicate",755,265,0,"Order → Module."],
  ["passes","predicate",850,385,0,"Module → Station."],
  ["pays","predicate",500,385,0,"Customer → Payment."]
];

const ONTO_EDGES = [
  [500,300,330,210],[330,210,160,120],[330,210,330,95],[330,210,160,300],
  [330,210,500,95],[500,95,670,95],[670,95,840,180],[330,210,670,210],
  [670,210,840,320],[840,320,860,450],[670,210,670,430],[500,300,500,470],
  [670,430,160,450],[330,430,860,450],[160,210,840,320],[840,180,670,210],
  [330,430,160,300],[670,430,500,470]
];

const REC_TEMPLATES = [
  ["Field sheet","Records","Labelled fields in a grid: the default for a customer, subcontractor or supplier.",
   "M5 5.5h14v13H5v-13Z M5 10h14 M12 10v8.5","grid"],
  ["Contact card","Records","A portrait, key fields and every linked record in one compact panel.",
   "M12 11.5a3.4 3.4 0 1 0 0-6.8 3.4 3.4 0 0 0 0 6.8Z M5.5 19c.8-3 3.3-4.7 6.5-4.7s5.7 1.7 6.5 4.7","card"],
  ["Directory","Records","A sortable table of many records at once, built for lists.",
   "M4.5 6.5h15 M4.5 12h15 M4.5 17.5h15 M4.5 6.5h.01 M4.5 12h.01 M4.5 17.5h.01","rows"],
  ["Timeline","Case work","Ordered events with who did what and when. Good for a build from enquiry to handover.",
   "M12 3.5v17 M12 7.5h6 M12 13h-6 M12 18h6","timeline"],
  ["Kanban board","Case work","Cards in columns by stage. For anything that moves through stages, like snagging.",
   "M5 5h4.5v14H5V5Z M9.75 5h4.5v9h-4.5V5Z M14.5 5H19v6h-4.5V5Z","kanban"],
  ["Checklist","Case work","Ticked steps in order, with an owner and a due date on each. Good for site readiness.",
   "M5 6.5h2l1.4 1.4L11 5.5 M5 12.5h2l1.4 1.4 2.6-2.4 M5 18.5h2l1.4 1.4 2.6-2.4 M15 6.5h4 M15 12.5h4 M15 18.5h4","checklist"],
  ["Ledger","Finance","Rows and running totals. For deposits, stage payments and variations.",
   "M4 6h16 M4 12h16 M4 18h16 M9 3.5v17","ledger"],
  ["Invoice","Finance","Line items, totals and a status, built to be sent, not just stored.",
   "M7 3.5h10v17H7v-17Z M9.5 8h5 M9.5 11.5h5 M9.5 15h3","invoice"],
  ["Document","Notes","Long-form text with linked records pulled out down the side.",
   "M7 3.5h7l5 5v12H7v-17Z M14 3.7v5h5 M10 13h6 M10 16.5h4","document"],
  ["Gallery","Notes","A wall of photos with a caption on each, for a site survey or a module on the line.",
   "M4.5 6h6v6h-6V6Z M13.5 6h6v6h-6V6Z M4.5 14h6v4h-6v-4Z M13.5 14h6v4h-6v-4Z","gallery"],
  ["Map & locations","Ops","A pinboard of sites, with the record's fields beside each pin.",
   "M12 21s6.5-5.6 6.5-11a6.5 6.5 0 1 0-13 0C5.5 15.4 12 21 12 21Z M12 12.8a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2Z","map"],
  ["Schedule","Ops","A calendar of bookings against this record, with recurring rules.",
   "M8 4v3 M16 4v3 M4.5 9.5h15 M6.4 6h11.2A1.9 1.9 0 0 1 19.5 8v10a1.9 1.9 0 0 1-1.9 1.9H6.4A1.9 1.9 0 0 1 4.5 18V8A1.9 1.9 0 0 1 6.4 6Z","schedule"]
];
const REC_TEMPLATE_CATS = ["All","Records","Case work","Finance","Notes","Ops"];

/* ---- admin hub ---- */
/* ---- admin hub: 13 settings areas in five groups ---- */
const PEOPLE = [
  ["Laura Keane","Sales Manager","laura@thepodfactory.ie","Office","active","Manager","2 min ago"],
  ["Emma Farrell","Customer Success","emma@thepodfactory.ie","Office","active","Standard","6 min ago"],
  ["Niall Brady","Design Lead","niall@thepodfactory.ie","Office","active","Standard","24 min ago"],
  ["Paddy Reilly","Production Manager","paddy@thepodfactory.ie","Factory","active","Manager","11 min ago"],
  ["Gráinne Walsh","Accounts","grainne@thepodfactory.ie","Office","active","Admin","38 min ago"],
  ["Seán Daly","Sales Executive","sean@thepodfactory.ie","Office","inactive","Standard","On leave"],
  ["Declan Mulligan","Groundworks · Mulligan Groundworks","declan@mulligan-demo.example","External","external","External","2 days ago"]
];
const ROLE_LEVELS = ["Admin","Manager","Standard","External"];
const PERM_KEYS = [["view","View records"],["edit","Edit records"],["approve","Approve drawings and variations"]];
const GRANT_DEFS = [
  ["view","View records","Read anything in scope"],
  ["edit","Edit records","Create and change records"],
  ["approve","Approve decisions","Drawings, variations, updates"],
  ["release","Release to production","Put an order on the line"],
  ["export","Export data","Download and share out"],
  ["agents","Manage agents","Create and grant agents"],
  ["settings","Change settings","Modules, roles, integrations"],
  ["audit","Read the audit log","Every action, everyone"]
];
const ROLE_SCOPES = ["All records","Their team","Assigned only"];
const DEFAULT_PERMS = {Admin:{view:true,edit:true,approve:true}, Manager:{view:true,edit:true,approve:true},
  Standard:{view:true,edit:true,approve:false}, External:{view:true,edit:false,approve:false}};
/* Every connection here is a demo connector: simulated, an existing system Pulse reads,
   or proposed. None is presented as a verified live connection. Mirrors src/pod/seed.ts. */
const INTEGRATIONS = [
  {name:"Email (shared sales inbox)", blurb:"Threads attach to the PD record they mention. Drafts wait for a yes; nothing is sent from this demo.", tint:"#ea4335", status:"simulated", statusKind:"warn",
   glyph:"M4 7.2 12 13 20 7.2 M4 7.2v10.6h16V7.2 M4 7.2 8.5 4h7L20 7.2",
   lastSync:"Demo data", usage:"About 100 enquiries a week", auth:"Demo connector", scopes:["Read"]},
  {name:"WhatsApp Business", blurb:"Customer chats and site photos land on the record. Messages in this demo are simulated.", tint:"#25d366", status:"simulated", statusKind:"warn",
   glyph:"M4 19.5 5.3 15A7.7 7.7 0 1 1 8.6 18.2L4 19.5Z M8.6 10.3c0 3 2.4 5.4 5.4 5.4",
   lastSync:"Demo data", usage:"Customer and site chats", auth:"Demo connector", scopes:["Read"]},
  {name:"Website budget estimator", blurb:"Estimator results create an enquiry with the model and budget attached. The estimator is still being built.", tint:"var(--accent)", status:"simulated", statusKind:"warn",
   glyph:"M4.5 4.5h15v15h-15z M8 8.5h8 M8 12h3 M13 12h3 M8 15.5h3 M13 15.5h3",
   lastSync:"Demo data", usage:"Results read when live", auth:"Demo connector", scopes:["Read"]},
  {name:"Existing quotation system", blurb:"Stays as it is. Pulse reads each quotation revision and never edits prices.", tint:"#8fa6ff", status:"existing system", statusKind:"ok",
   glyph:"M7 3.5h10v17H7v-17Z M9.5 8h5 M9.5 11.5h5 M9.5 15h3",
   lastSync:"Read-only", usage:"Revisions read, not edited", auth:"Existing system", scopes:["Read"]},
  {name:"AutoCAD and Revit", blurb:"PDF exports and title-block revisions are read so drawings can be matched to quotations. CAD files are never changed.", tint:"#e2705c", status:"simulated", statusKind:"warn",
   glyph:"M4 20h4L19 9a2.4 2.4 0 0 0-3.4-3.4L4.6 16.6V20Z M14 7l3 3",
   lastSync:"Demo data", usage:"Exports read", auth:"Demo connector", scopes:["Read"]},
  {name:"Steel design and cost tracking", blurb:"The system used with MFC. Pulse reads job costs and section prices.", tint:"#9fd6f0", status:"existing system", statusKind:"ok",
   glyph:"M4 20V9l8-5 8 5v11 M8 20v-6h8v6",
   lastSync:"Read-only", usage:"Prices and job costs", auth:"Existing system", scopes:["Read"]},
  {name:"Excel and CSV imports", blurb:"The PD register and older spreadsheets, imported and matched on PD number and Eircode.", tint:"#21a366", status:"simulated", statusKind:"warn",
   glyph:"M5 4.5h14v15H5z M5 9.5h14 M5 14.5h14 M10 4.5v15",
   lastSync:"Demo data", usage:"PD register imported", auth:"File import", scopes:["Read"]},
  {name:"Canva", blurb:"Welcome packs and showroom invitations.", tint:"#00c4cc", status:"simulated", statusKind:"warn",
   glyph:"M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16Z M15 9.5a3.5 3.5 0 1 0 0 5",
   lastSync:"Demo data", usage:"Templates", auth:"Demo connector", scopes:["Read"]},
  {name:"Attendance system", blurb:"Stays in place. Pulse receives clock-in times only; no biometric data is collected, stored or shown.", tint:"#f0c04b", status:"existing system", statusKind:"ok",
   glyph:"M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16Z M12 8v4l3 2",
   lastSync:"Read-only", usage:"Clock-in times", auth:"Existing system", scopes:["Read"]},
  {name:"Swedish manufacturing line", blurb:"Proposed. Depends on what the line's control system exposes, to be confirmed with the supplier during installation.", tint:DIM, status:"proposed", statusKind:"off",
   glyph:"M3.5 20V10l5 3V10l5 3V10l5 3V5h2v15H3.5Z",
   lastSync:"Not connected", usage:"Not connected", auth:"To be confirmed", scopes:[]}
];


/* Background catalogue. Each entry is pure CSS so a tile is the real thing at
   thumbnail size, not a picture of it. */
const BG_DEFS = [
  {id:"bloom", name:"Bloom", cat:"Signature",
   css:"background:radial-gradient(60% 48% at 50% 34%, var(--accent-faint), transparent 72%), radial-gradient(44% 38% at 16% 84%, rgba(255,255,255,.05), transparent 70%)",
   thumb:"background:radial-gradient(62% 58% at 46% 34%, var(--accent-soft), transparent 74%), radial-gradient(50% 46% at 82% 84%, rgba(255,255,255,.08), transparent 72%), var(--surface-2)"},
  {id:"mist", name:"Mist", cat:"Signature",
   css:"background:radial-gradient(52% 44% at 24% 22%, rgba(255,255,255,.07), transparent 70%), radial-gradient(56% 46% at 80% 76%, rgba(255,255,255,.05), transparent 72%)",
   thumb:"background:radial-gradient(58% 52% at 24% 22%, rgba(255,255,255,.16), transparent 72%), radial-gradient(60% 54% at 82% 78%, rgba(255,255,255,.10), transparent 74%), var(--surface-2)"},
  {id:"grid", name:"Grid", cat:"Signature",
   css:"background-image:linear-gradient(var(--border) 1px, transparent 1px),linear-gradient(90deg, var(--border) 1px, transparent 1px);background-size:56px 56px;mask-image:radial-gradient(62% 56% at 50% 46%, #000, transparent 78%);-webkit-mask-image:radial-gradient(62% 56% at 50% 46%, #000, transparent 78%)",
   thumb:"background-color:var(--surface-2);background-image:linear-gradient(var(--border-strong) 1px, transparent 1px),linear-gradient(90deg, var(--border-strong) 1px, transparent 1px);background-size:14px 14px"},
  {id:"none", name:"None", cat:"Signature", css:"", thumb:"background:var(--surface-2)"},

  {id:"aurora", name:"Aurora", cat:"Gradient",
   css:"background:radial-gradient(70% 52% at 18% 8%, var(--bloom-a), transparent 66%), radial-gradient(64% 48% at 84% 22%, var(--bloom-b), transparent 68%), radial-gradient(70% 60% at 50% 104%, var(--bloom-c), transparent 70%);filter:blur(24px)",
   thumb:"background:radial-gradient(72% 60% at 16% 6%, var(--bloom-a), transparent 68%), radial-gradient(66% 54% at 86% 24%, var(--bloom-b), transparent 70%), radial-gradient(74% 66% at 50% 108%, var(--bloom-c), transparent 72%), var(--surface-2)"},
  {id:"horizon", name:"Horizon", cat:"Gradient",
   css:"background:linear-gradient(180deg, transparent 0%, var(--accent-faint) 58%, transparent 100%), radial-gradient(90% 40% at 50% 72%, var(--accent-soft), transparent 70%)",
   thumb:"background:linear-gradient(180deg, var(--surface-2) 0%, var(--accent-faint) 58%, var(--surface-2) 100%), radial-gradient(90% 44% at 50% 74%, var(--accent-soft), transparent 70%)"},
  {id:"dusk", name:"Dusk", cat:"Gradient",
   css:"background:linear-gradient(200deg, var(--bloom-c) -10%, transparent 46%), linear-gradient(20deg, var(--bloom-b) -10%, transparent 52%);opacity:.5",
   thumb:"background:linear-gradient(200deg, var(--bloom-c) -12%, transparent 48%), linear-gradient(20deg, var(--bloom-b) -12%, transparent 54%), var(--surface-2)"},
  {id:"ember", name:"Ember", cat:"Gradient",
   css:"background:radial-gradient(60% 70% at 84% 96%, var(--bloom-a), transparent 64%), radial-gradient(50% 60% at 10% 96%, var(--bloom-c), transparent 66%)",
   thumb:"background:radial-gradient(64% 76% at 84% 100%, var(--bloom-a), transparent 66%), radial-gradient(54% 66% at 8% 100%, var(--bloom-c), transparent 68%), var(--surface-2)"},

  {id:"mesh", name:"Mesh", cat:"Abstract",
   css:"background-image:radial-gradient(var(--border-strong) 1px, transparent 1px);background-size:22px 22px;mask-image:radial-gradient(70% 62% at 50% 46%, #000, transparent 76%);-webkit-mask-image:radial-gradient(70% 62% at 50% 46%, #000, transparent 76%)",
   thumb:"background-color:var(--surface-2);background-image:radial-gradient(var(--border-strong) 1px, transparent 1px);background-size:8px 8px"},
  {id:"contour", name:"Contour", cat:"Abstract",
   css:"background:repeating-radial-gradient(circle at 30% 110%, transparent 0 22px, var(--border) 22px 23px);mask-image:radial-gradient(80% 70% at 40% 80%, #000, transparent 78%);-webkit-mask-image:radial-gradient(80% 70% at 40% 80%, #000, transparent 78%)",
   thumb:"background:repeating-radial-gradient(circle at 26% 116%, var(--surface-2) 0 9px, var(--border-strong) 9px 10px)"},
  {id:"weave", name:"Weave", cat:"Abstract",
   css:"background:repeating-linear-gradient(48deg, transparent 0 16px, var(--border) 16px 17px), repeating-linear-gradient(-48deg, transparent 0 16px, var(--border) 16px 17px);opacity:.7",
   thumb:"background-color:var(--surface-2);background-image:repeating-linear-gradient(48deg, transparent 0 7px, var(--border-strong) 7px 8px), repeating-linear-gradient(-48deg, transparent 0 7px, var(--border-strong) 7px 8px)"},
  {id:"halo", name:"Halo", cat:"Abstract",
   css:"background:repeating-radial-gradient(circle at 50% 50%, transparent 0 46px, var(--accent-line) 46px 47px);mask-image:radial-gradient(60% 60% at 50% 50%, #000, transparent 72%);-webkit-mask-image:radial-gradient(60% 60% at 50% 50%, #000, transparent 72%)",
   thumb:"background:repeating-radial-gradient(circle at 50% 50%, var(--surface-2) 0 11px, var(--accent-line) 11px 12px)"},
  {id:"drift", name:"Drift", cat:"Abstract",
   css:"background:conic-gradient(from 210deg at 32% 38%, var(--bloom-b), transparent 38%), conic-gradient(from 20deg at 76% 70%, var(--bloom-a), transparent 34%);filter:blur(30px);opacity:.6",
   thumb:"background:conic-gradient(from 210deg at 32% 38%, var(--bloom-b), transparent 38%), conic-gradient(from 20deg at 76% 70%, var(--bloom-a), transparent 34%), var(--surface-2)"},
  {id:"scan", name:"Scanlines", cat:"Abstract",
   css:"background:repeating-linear-gradient(0deg, var(--border) 0 1px, transparent 1px 7px);mask-image:linear-gradient(180deg, #000, transparent 88%);-webkit-mask-image:linear-gradient(180deg, #000, transparent 88%)",
   thumb:"background-color:var(--surface-2);background-image:repeating-linear-gradient(0deg, var(--border-strong) 0 1px, transparent 1px 5px)"}
];

const THEMES = [
  {id:"dark", label:"Dark", group:"Dark", bg:"#0b0c0b", surface:"#1a1c19", ink:"#f2f3ef", accent:"#c8f04b"},
  {id:"indigo", label:"Indigo", group:"Dark", bg:"#0a0b13", surface:"#1a1b26", ink:"#f0f1fa", accent:"#8b93ff"},
  {id:"slate", label:"Slate", group:"Dark", bg:"#100e0c", surface:"#211c17", ink:"#f4f0ea", accent:"#e8a14a"},
  {id:"plum", label:"Plum", group:"Dark", bg:"#100a10", surface:"#20151f", ink:"#f6eef4", accent:"#f077b0"},
  {id:"ember", label:"Ember", group:"Dark", bg:"#0b0b0b", surface:"#1c1714", ink:"#f7f3ef", accent:"#f4561a"},
  {id:"harbour", label:"Harbour", group:"Dark", bg:"#0b0e10", surface:"#13171a", ink:"#f3f5f4", accent:"#5ee79a"},
  {id:"cargo", label:"Cargo", group:"Dark", bg:"#0a0a0a", surface:"#1a1c1a", ink:"#f2f5f2", accent:"#4ade80"},
  {id:"ocean", label:"Ocean", group:"Dark", bg:"#080e12", surface:"#141f25", ink:"#eaf4f8", accent:"#4fd4d0"},
  {id:"graphite", label:"Graphite", group:"Dark", bg:"#111112", surface:"#212124", ink:"#f4f4f5", accent:"#f4f4f5"},
  {id:"light", label:"The Pod Factory", group:"Light", bg:"#e3e3e1", surface:"#ffffff", ink:"#111214", accent:"#212934"},
  {id:"warm", label:"Warm paper", group:"Light", bg:"#faf5ec", surface:"#fffdf9", ink:"#2a2016", accent:"#c9683f"},
  {id:"mist", label:"Mist", group:"Light", bg:"#eef1f4", surface:"#ffffff", ink:"#141e20", accent:"#0e9f6e"},
  {id:"sand", label:"Sand", group:"Light", bg:"#f6f1e6", surface:"#fffdf7", ink:"#221d12", accent:"#7d5fd6"}
];

const ADMIN_ICONS = {
  people:"M12 12.5a3.6 3.6 0 1 0 0-7.2 3.6 3.6 0 0 0 0 7.2Z M5 20.2c.9-3.1 3.6-4.9 7-4.9s6.1 1.8 7 4.9",
  teams:"M9 12a3.2 3.2 0 1 0 0-6.4A3.2 3.2 0 0 0 9 12Z M16.5 12.5a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2Z M2.6 19.6c.8-2.8 3.2-4.4 6.4-4.4s5.6 1.6 6.4 4.4 M17 15.4c2.2.4 3.7 1.8 4.3 4.2",
  structure:"M4.5 20V6.4A1.4 1.4 0 0 1 5.9 5h6.2a1.4 1.4 0 0 1 1.4 1.4V20 M13.5 10.5h4.6A1.4 1.4 0 0 1 19.5 12v8 M3 20h18 M7.5 8.5h2.5 M7.5 12h2.5",
  shield:"M12 3.6 19.5 6v6.1c0 4-3.1 6.9-7.5 8.3-4.4-1.4-7.5-4.3-7.5-8.3V6L12 3.6Z M9.2 12.2l2 2 3.6-3.7",
  agent:"M2 12h4l2.5-6 3.5 12 3-8 2 2h5",
  flow:"M18.5 8.5A5 5 0 0 0 8.9 7.3 3.8 3.8 0 0 0 6 14.6 M8 17.5l3.2 3.2 M11.2 20.7l3.2-3.2 M11.2 20.7V9.6",
  plug:"M9 3.5v5 M15 3.5v5 M6.5 8.5h11v3a5.5 5.5 0 0 1-11 0v-3Z M12 17v3.5",
  modules:"M6.6 4.4h10.8a2.2 2.2 0 0 1 2.2 2.2v10.8a2.2 2.2 0 0 1-2.2 2.2H6.6a2.2 2.2 0 0 1-2.2-2.2V6.6a2.2 2.2 0 0 1 2.2-2.2Z M4.4 9.6h15.2 M9.6 19.6V9.6",
  health:"M3 12.5h3.4l2-5 3 10 2.2-5H21",
  lock:"M6.5 10.5h11a1.5 1.5 0 0 1 1.5 1.5v7a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 19v-7a1.5 1.5 0 0 1 1.5-1.5Z M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3",
  audit:"M8 3.5h8l3.5 3.5v13a1.5 1.5 0 0 1-1.5 1.5H6a1.5 1.5 0 0 1-1.5-1.5V5A1.5 1.5 0 0 1 6 3.5h2Z M9 12h6 M9 16h4",
  brand:"M12 3.5 14.6 9l6.4.6-4.8 4.2 1.4 6.2-5.6-3.3-5.6 3.3 1.4-6.2L3 9.6 9.4 9 12 3.5Z",
  bell:"M6 8.5a6 6 0 0 1 12 0c0 6.5 2.6 8.5 2.6 8.5H3.4S6 15 6 8.5Z M10.3 20.5a1.94 1.94 0 0 0 3.4 0",
  data:"M4.5 7.5c0-1.7 3.4-3 7.5-3s7.5 1.3 7.5 3-3.4 3-7.5 3-7.5-1.3-7.5-3Z M4.5 7.5v9c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3v-9 M4.5 12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3"
};

const ADMIN_CARDS = [
  {id:"people", group:"ORGANISATION", title:"People & access", icon:"people", tint:"#6ad0f0",
   blurb:"Invite, suspend and offboard the people who use Pulse.",
   tags:["34 people","5 teams","2 sites"], badge:"2 waiting", badgeKind:"warn",
   footer:"Last login checked 4 minutes ago", action:"Review 2 invites",
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Add, invite or remove employees","",""],["Create teams and departments","5 teams"],["Assign managers","3 reporting lines"],
     ["Set locations","Office · Factory · Showroom"],["Suspend accounts","0 suspended"],["View last login","34 people tracked"]]},
  {id:"teams", group:"ORGANISATION", title:"Roles & permissions", icon:"shield", tint:"var(--accent)",
   blurb:"Permission templates, and exactly what each person can reach.",
   tags:["4 roles","64 permissions","3 scopes"],
   heroLabel:"THE QUESTION THIS ANSWERS", heroAction:"Show me what someone can access",
   heroText:"Pick a person and see every PD record, action and export they can reach, resolved through their grants, not guessed from the menus.",
   footer:"Preview Pulse as another user", action:"Open preview",
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Create permission templates","4 in use"],["View, edit, export and delete access","per permission"],
     ["Restrict by team, site or record owner","3 scopes"],["Set approval limits","€2,000 variation threshold"],["Preview Pulse as another user",""]]},
  {id:"structure", group:"ORGANISATION", title:"Company structure", icon:"structure", tint:"#f0c04b",
   blurb:"Who reports to whom, where they work and when.",
   tags:["2 sites","Europe/Dublin","EUR"],
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Company details","The Pod Factory, Dunshaughlin"],["Departments","5"],["Teams","5"],["Locations","2"],
     ["Reporting lines","3"],["Working hours","07:30 to 17:00, Mon to Fri"],["Holidays","Irish public holidays"],
     ["Default currency and timezone","EUR · Europe/Dublin"]]},

  {id:"agents", group:"CONTROL", title:"Agents & AI controls", icon:"agent", tint:"var(--accent)",
   blurb:"What agents may read, what they may do, and where they must stop.",
   tags:["7 agents","412 actions today","Sends always simulated"],
   heroLabel:"GLOBAL CONTROL", heroAction:"Pause every agent",
   heroText:"One switch stops every agent immediately. Anything mid-run finishes its current step and then holds.",
   footer:"Agents never send, sign, approve or release on their own", action:"Review limits",
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Create approved agent roles","7 approved"],["Control which data agents can read","by permission"],
     ["Control which actions agents can take","read · draft · propose"],["Set approval requirements","every send, sign-off and release", true],
     ["Set spending and usage limits","€40/month cap"],["Manage agent memory and retention","90 days"]]},
  {id:"wf", group:"CONTROL", title:"Workflow controls", icon:"flow", tint:"#9d8cf5",
   blurb:"The guardrails for anything that runs on its own.",
   tags:["Managers only","3 approval rules","Retry twice"],
   footer:"Recurring runs live in Work, on the Calendar", action:"Open Work",
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Who can create workflows","Managers only"],["Maximum autonomy","proposes, never sends", true],
     ["Approval rules","3 configured"],["Failure handling","retry twice, then notify"],
     ["Usage limits","500 runs/day"],["Global pause","all workflows", true],["Default notification settings","inbox only"]]},
  {id:"notif", group:"CONTROL", title:"Notifications", icon:"bell", tint:"#f0994b",
   blurb:"Which events reach people, on which channel, and when not to.",
   tags:["Inbox","WhatsApp","Quiet 19:00 to 07:00"],
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Which events trigger notifications","16 of 22 events"],["Email","", true],["WhatsApp","", true],
     ["Mobile push","", false],["In-app","", true],["Escalation rules","after 4 hours unread"],
     ["Quiet hours","19:00 to 07:00"],["Daily and weekly summaries","07:00 daily"]]},

  {id:"integrations", group:"SYSTEMS", title:"Integrations", icon:"plug", tint:"#6ad0f0",
   blurb:"Email, WhatsApp, the quotation system, CAD exports and the line, and which way data flows.",
   tags:["3 existing","6 simulated","1 proposed"],
   footer:"Demo connectors: nothing here is a verified live connection", action:"Open integrations",
   listLabel:"CONNECTIONS",
   rows:[["Email (shared sales inbox)","simulated"],["WhatsApp Business","simulated"],["Website budget estimator","simulated, in development"],
     ["Existing quotation system","existing, read only"],["AutoCAD and Revit","simulated, read only"],["Steel design and cost tracking","existing, read only"],
     ["Excel and CSV imports","simulated"],["Canva","simulated"],["Attendance system","existing, clock-ins only"],["Swedish manufacturing line","proposed"]]},
  {id:"modules", group:"SYSTEMS", title:"Modules & configuration", icon:"modules", tint:"#f0c04b",
   blurb:"Turn modules on, and make Pulse speak the business's own words.",
   tags:["10 workspaces","2 renamed terms"],
   heroLabel:"TERMINOLOGY", heroAction:"Edit terminology",
   heroText:"Lead reads as PD record, and Job reads as Order, everywhere in the interface, including what Helios says back to you.",
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Enable or disable modules","10 installed"],["Rename business terminology","2 overridden"],
     ["Create custom fields","14 fields"],["Configure statuses","8 sets"],["Edit record types","16 types"],
     ["Set required information","per record type"],["Manage form layouts","5 layouts"]]},
  {id:"health", group:"SYSTEMS", title:"Data health", icon:"health", tint:"#e2705c",
   blurb:"What Pulse found in the data, and the fix for each.",
   tags:["6 issue types","118 records affected"], badge:"2 fixes ready", badgeKind:"warn",
   footer:"Last scanned 12 minutes ago", action:"Fix 2 automatically",
   listLabel:"ISSUES FOUND",
   trend:[204,188,171,160,146,131,118],
   bySeverity:[["High","38",RED],["Medium","51",AMBER],["Low","29",DIM]],
   issues:[["Duplicate enquiries","31","high","Merge on matching name, phone and Eircode","Fix automatically"],
     ["PD records with no owner","7","high","Seán's records while he is on leave","Assign"],
     ["Missing Eircode","22","medium","Enquiries with no site address yet","Review"],
     ["Quotation and drawing revisions differ","3","medium","PF-2614, PF-2621 and PF-2630","Review"],
     ["Rows sharing an Eircode","2","low","From the PD register import","Review"],
     ["Records needing review","53","low","Flagged by an agent as inconsistent","Fix automatically"]],
   rows:[]},

  {id:"security", group:"GOVERNANCE", title:"Security", icon:"lock", tint:"#8fa6ff",
   blurb:"Sign-in, sessions, devices and the keys that reach the API.",
   tags:["SSO on","2FA enforced","2 API keys"], badge:"1 advisory", badgeKind:"warn",
   footer:"1 security recommendation open", action:"Review",
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Single sign-on","Microsoft 365", true],["Two-factor authentication","enforced", true],
     ["Login policies","30-day session"],["Active sessions","38"],["Approved devices","31"],
     ["IP restrictions","off", false],["Security alerts","on", true],["API keys","2 active"],
     ["Data retention rules","7 years"]]},
  {id:"audit", group:"GOVERNANCE", title:"Audit log", icon:"audit", tint:"#9d8cf5",
   blurb:"A locked history of who changed what. Searchable, exportable, never editable.",
   tags:["Append-only","7-year retention"],
   footer:"Nobody can edit or delete entries", action:"Export",
   listLabel:"WHAT IS RECORDED",
   rows:[["Permission changes","12 this month"],["Drawing approvals","41"],["Releases to production","18"],
     ["Integration changes","4"],["Agent actions","3,180"],["Deleted records","2"],["Admin changes","19"]]},
  {id:"datamgmt", group:"GOVERNANCE", title:"Data management", icon:"data", tint:"#5fe0a8",
   blurb:"Import, export, restore and, carefully, delete.",
   tags:["Backup 02:00","30-day restore"],
   footer:"Last backup completed 02:00 today", action:"Run backup",
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Import data","CSV, Excel, PD register"],["Export data","full or per module"],["Backup status","healthy · 02:00 daily"],
     ["Restore previous versions","30 days available"],["Merge records","31 candidates"],
     ["Data retention","7 years"],["Delete company data","requires two admins"]]},

  {id:"brand", group:"EXPERIENCE", title:"Branding", icon:"brand", tint:"var(--accent)",
   blurb:"Logo, accent colour, templates and how agents appear.",
   tags:["Harbour accent","3 templates"],
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Company logo","pod-factory-mark.svg"],["Pulse accent colour","#5ee79a"],
     ["Email templates","4"],["Document templates","3"],["Agent appearance","12 faces · 6 shells"],
     ["Customer-facing portal branding","on", true]]},
  {id:"appearance", group:"EXPERIENCE", title:"Appearance & themes", icon:"brand", tint:"#6ad0f0",
   blurb:"Pick a light or dark theme for how Pulse looks to you.",
   tags:["13 themes","9 dark","4 light"],
   listLabel:"THEMES", rows:[]}
];

/* How each Settings row is changed, keyed by the row's label in ADMIN_CARDS.
   A list = pick one from a menu (include the row's current value). "text" = type it in.
   A row with no entry here is shown as a fact and can't be edited. Re-skin with the rows. */
const ADMIN_CHOICES = {
  "Set approval limits": ["€1,000 variation threshold", "€2,000 variation threshold", "€5,000 variation threshold", "Every variation"],
  "Company details": "text",
  "Working hours": "text",
  "Holidays": ["Irish public holidays", "Factory shutdown weeks added", "No holidays set"],
  "Default currency and timezone": ["EUR · Europe/Dublin", "GBP · Europe/London"],
  "Set spending and usage limits": ["€20/month cap", "€40/month cap", "€100/month cap", "No cap"],
  "Manage agent memory and retention": ["30 days", "90 days", "1 year", "Until deleted"],
  "Who can create workflows": ["Admins only", "Managers only", "Everyone"],
  "Failure handling": ["retry once, then notify", "retry twice, then notify", "notify at once"],
  "Usage limits": ["100 runs/day", "500 runs/day", "2,000 runs/day"],
  "Default notification settings": ["inbox only", "inbox and email", "inbox and WhatsApp"],
  "Escalation rules": ["after 1 hour unread", "after 4 hours unread", "after 1 day unread", "never"],
  "Quiet hours": ["18:00 to 08:00", "19:00 to 07:00", "22:00 to 06:00", "off"],
  "Daily and weekly summaries": ["07:00 daily", "08:00 daily", "Mondays 08:00", "off"],
  "Login policies": ["8-hour session", "7-day session", "30-day session", "90-day session"],
  "Data retention rules": ["1 year", "3 years", "7 years", "10 years"],
  "Data retention": ["1 year", "3 years", "7 years", "10 years"],
  "Export data": ["full or per module", "full only", "admins only"],
  "Pulse accent colour": "text"
};

const ADMIN_GROUPS = [
  ["ORGANISATION", "repeat(3,1fr)"],
  ["CONTROL", "repeat(3,1fr)"],
  ["SYSTEMS", "repeat(3,1fr)"],
  ["GOVERNANCE", "repeat(3,1fr)"],
  ["EXPERIENCE", "repeat(3,1fr)"]
];

/* ---- activity feeds ---- */
const SRC_TINT = {Email:"#f07a9d", Pulse:"var(--accent)", Quotation:"#8fa6ff", WhatsApp:"#5fe0a8",
  CAD:"#e2705c", Estimator:"#f0c04b", Factory:"#9fd6f0", Agent:"var(--accent)"};
const SRC_ABBR = {Email:"EM", Pulse:"PL", Quotation:"QT", WhatsApp:"WA", CAD:"CD", Estimator:"ES", Factory:"FY", Agent:"AI"};

const DATA_EVENTS = [
  ["Quotation revision imported","Quotation system imported rev C for PF-2614: +€2,000 for a second patio door and two external sockets.","Quotation system","Kavanagh, Ratoath","Quotation","completed"],
  ["Survey submitted","Ciarán submitted the survey for the Lynches, with 18 photos and the crane position marked.","Ciarán Moran","Lynch, Navan","Pulse","completed"],
  ["Station completed","Kevin Dunne completed M&E on PF-U-2609-A. Insulation is next.","Kevin Dunne","Fitzgerald, Kells","Factory","completed"],
  ["WhatsApp message received","Aoife Kavanagh asked about a patio door and two external sockets.","Aoife Kavanagh","Kavanagh, Ratoath","WhatsApp","completed"],
  ["Estimator result","Hazel Duffy priced a 3-4 bed House on the website budget estimator.","Budget estimator","Duffy","Estimator","completed"],
  ["Enquiry received","New enquiry from Yvonne Halpin about a Pod 72 in Enfield.","Sales inbox","Halpin, Enfield","Email","completed"],
  ["Drawing exported","PD-26-2630 rev B PDF picked up from AutoCAD: one window moved for planning condition 4.","Niall Brady","O'Sullivan, Clonee","CAD","completed"],
  ["Duplicate enquiry matched","A web enquiry from Siobhan Brennan matched PD-26-2871 and is waiting to be merged.","Sales inbox","Brennan, Trim","Email","completed"],
  ["Price list read","New MFC section price list: steel up 6.2% on average.","Steel cost tracking","MFC (Metal Frame Construction)","Pulse","completed"]
];

const PEOPLE_EVENTS = [
  ["Gráinne recorded a deposit","50% deposit logged against PD-26-2801.","Gráinne Walsh","PD-26-2801","Pulse","completed"],
  ["Shane finished a module","Finishing signed off on PF-U-2577-B, ready for quality inspection.","Shane Murray","Doherty, Athboy","Factory","completed"],
  ["Laura booked a showroom visit","Róisín Tierney is coming in today at 11:30.","Laura Keane","Tierney","Pulse","completed"],
  ["Niall uploaded a drawing","PF-2621 rev C sheet set, ready for your approval.","Niall Brady","Byrne, Slane","CAD","awaiting"],
  ["Emma replied to a customer","Two progress photos sent to the McCormacks with the cladding colour question.","Emma Farrell","McCormack, Dunboyne","Email","completed"],
  ["Paddy moved a crew","Two finishing operatives proposed for walls and roof this week.","Paddy Reilly","PF-2588","Factory","awaiting"],
  ["Dermot booked the crane","Hennessy Crane Hire pencilled in for the Doherty delivery.","Dermot Hughes","Doherty, Athboy","Pulse","completed"],
  ["Ciarán uploaded survey photos","Septic and percolation area photographed for the Gilsenans.","Ciarán Moran","Gilsenan","WhatsApp","completed"]
];

const AI_EVENTS = [
  ["Sales Agent scored 214 open PD records","Three high-intent buyers have not been contacted in five days. Brennan is top at intent 91.","Sales Agent","Brennan, Trim","Agent","working"],
  ["Design Controller held a release","PF-2614: quotation rev C is €2,000 ahead of drawing rev B. Release blocked until they match.","Design Controller","Kavanagh, Ratoath","Agent","awaiting"],
  ["Manufacturing Agent flagged capacity","Walls and roof is over capacity this week. PF-2588 module B is held.","Manufacturing Agent","McCormack, Dunboyne","Agent","working"],
  ["Commercial Agent recalculated margin","Steel is up 6.2%. PF-2588 carries a €5,240 material variance.","Commercial Agent","PF-2588","Agent","working"],
  ["Survey Coordinator chased responses","Seven completed surveys are waiting on a customer response. Drafts ready for Emma.","Survey Coordinator","7 customers","Agent","awaiting"],
  ["Customer Success Agent drafted an update","Noreen Fitzgerald has had no update in 9 days. Portal update drafted for approval.","Customer Success Agent","Fitzgerald, Kells","Agent","awaiting"],
  ["Helios posted the morning brief","Three things need Richard today. The rest is covered.","Helios","Richard","Agent","completed"],
  ["Sales Agent proposed a reassignment","Brennan from Seán (on leave) to Laura, with a follow-up drafted.","Sales Agent","Brennan, Trim","Agent","awaiting"]
];

const STREAM_DEFS = [
  {id:"data", title:"New data", sub:"Information entering Pulse", pool:DATA_EVENTS, every:3200,
   tint:"#6ad0f0", icon:"M4.5 7.5c0-1.7 3.4-3 7.5-3s7.5 1.3 7.5 3-3.4 3-7.5 3-7.5-1.3-7.5-3Z M4.5 7.5v9c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3v-9 M4.5 12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3"},
  {id:"people", title:"Team activity", sub:"Decisions people made", pool:PEOPLE_EVENTS, every:6400,
   tint:"#f0c04b", icon:"M12 12.5a3.6 3.6 0 1 0 0-7.2 3.6 3.6 0 0 0 0 7.2Z M5 20.2c.9-3.1 3.6-4.9 7-4.9s6.1 1.8 7 4.9"},
  {id:"ai", title:"AI activity", sub:"Agents at work", pool:AI_EVENTS, every:4600,
   tint:"var(--accent)", icon:"M2 12h4l2.5-6 3.5 12 3-8 2 2h5"}
];

/* The side rail. Order is locked (PulseLogic puts it back): Home, Briefing, then the Dashboards
   group (Overview, one dashboard per ASPECT_DEFS area, then any added with Add dashboard), then
   the Workspace group (Agents, Approvals, Records, Work, Activity). Re-skin the labels, icons and
   the two group titles here. Records and Work nest their own tabs from REC_SECTIONS and WORK_SECTIONS. */
const NAV = [
  {label:"Home", icon:"helios", page:"Home"},
  {label:"Briefing", icon:"brief", page:"Brief"},
  {section:"Dashboards"},
  {label:"Overview", icon:"navDash", page:"Dashboard"},
  {section:"Workspace"},
  {label:"Agents", icon:"navAgents", page:"Agents"},
  {label:"Approvals", icon:"approvals", page:"Approvals"},
  {label:"Records", icon:"navRecords", page:"Records"},
  {label:"Work", icon:"navWork", page:"Work"},
  {label:"Activity", icon:"pulseLine", page:"Activity", live:true}
];


/* The signed-in owner: the rail card and the top bar read this. While they are
   Away, delegate takes their approvals. */
const OWNER = {name:"Richard", initials:"R", role:"Managing Director", org:"The Pod Factory", delegate:"Laura Keane"};

/* The top-bar island and its Today card.
   needs: what only the owner can do, most important first. key = an ITEMS key, so acting
   here clears the inbox item (and the Approvals entry when approval is set). subject names
   the record in short, for the line that confirms what was done.
   raised = minutes ago. due = {in: minutes from now} or {day: days from today, at: "HH:MM"};
   with no deadline give stat instead, the one number that matters.
   act: done = handled with that label, ask = a question for Helios, open = a page.
   busy shows while a done action runs. critical items still reach the owner in Focus or Away.
   updates: for your information. They never badge the island.
   arrival: one live update the island shows once, delay seconds after the app opens. */
/* `by` on a need is the AGENT_DEFS id of the agent that raised it: its face shows on the item. */
const NOTIFY = {
  needs: [
    {key:"drawings", by:"design", subject:"Byrne and O'Sullivan drawings", title:"Approve revised drawings for PF-2621 and PF-2630", meta:"Byrne rev C and O'Sullivan rev B. Neither home can enter manufacturing until you approve",
     tone:"accent", raised:42, due:{day:0, at:"13:15"}, dueLabel:"Drawing slot",
     act:{label:"Approve both", done:"Approved"}, approval:"a1", open:{page:"Design", extra:{opsTab:{Design:"control"}}, label:"Open release control"}},
    {key:"doherty", by:"factory", subject:"Doherty install", title:"Doherty installation is blocked", meta:"PF-2577, Athboy. Pad sign-off and the 30% delivery payment are outstanding",
     tone:"warn", critical:true, raised:96, due:{day:3, at:"07:00"}, dueLabel:"Delivery",
     act:{label:"Show me", ask:"What is blocking the Doherty installation?"}, open:{page:"Install", extra:{opsTab:{Install:"readiness"}}, label:"Open site readiness"}},
    {key:"brennan", by:"sales", subject:"Brennan, Trim", title:"Reassign Brennan to Laura and follow up", meta:"PD-26-2871, intent 91, €189,500. Six days without contact",
     tone:"warn", raised:64, stat:{n:"6", u:"days quiet"},
     act:{label:"Approve", done:"Reassigned to Laura"}, approval:"a2", open:{page:"Sales", extra:{opsTab:{Sales:"board"}}, label:"Open pipeline"}},
    {key:"noreen", by:"success", subject:"Noreen's update", title:"Approve Noreen Fitzgerald's portal update", meta:"PF-2609, Kells. No update in 9 days and she has asked twice for photos",
     tone:"warn", raised:31, stat:{n:"9", u:"days quiet"},
     act:{label:"Approve", done:"Update published"}, approval:"a3", open:{page:"Inbox", label:"Open customer inbox"}},
    {key:"steel", by:"commercial", subject:"Steel pricing", title:"Review steel pricing on open orders", meta:"MFC sections up 6.2%. €5,240 variance on PF-2588",
     tone:"warn", raised:150, stat:{n:"6.2%", u:"steel"},
     act:{label:"Review", ask:"Which orders are affected by the steel price rise?"}, approval:"a4", open:{page:"Finance", extra:{opsTab:{Finance:"margin"}}, label:"Open costs and margin"}},
    {key:"deposit", by:"commercial", subject:"Unpaid deposit", title:"Deposit unpaid on PD-26-2924", meta:"Quotation accepted 12 days ago. Build slot is held until it lands",
     tone:"warn", raised:220, stat:{n:"12", u:"days"},
     act:{label:"Show me", ask:"Which deposits and stage payments are due this week?"}, open:{page:"Finance", extra:{opsTab:{Finance:"cash"}}, label:"Open cash and deposits"}}
  ],
  updates: [
    {id:"u-survey", who:"Ciarán Moran", person:"ciaran", text:"is on site with the Lynches in Navan at 10:30", ago:48,
     open:{page:"Surveys", extra:{opsTab:{Surveys:"surveys"}}}},
    {id:"u-helios", who:"Helios", text:"found walls and roof one module over capacity this week", ago:124,
     ask:"How is the factory line this week?"},
    {id:"u-brief", who:"Helios", text:"posted your morning brief. Three things need you.", at:"07:00",
     open:{page:"Brief"}}
  ],
  arrival: {id:"u-kevin", who:"Kevin Dunne", person:"kevin", text:"M&E on PF-U-2609-A is nearly done. Noreen's update is queued once I scan it.",
    delay:40, open:{page:"Factory", extra:{opsTab:{Factory:"line"}}}}
};

/* Top-bar presence: who is working today. who = a CAL_PEOPLE key (calendarData.js),
   seen = minutes since they were last active in Pulse, where = where they are today.
   Each person's next commitment comes from the calendar seed. */
const TEAM_TODAY = [
  {who:"laura", role:"Sales Manager", where:"Showroom, Dunshaughlin", seen:2},
  {who:"emma", role:"Customer Success", where:"Office, Unit 1", seen:6},
  {who:"niall", role:"Design Lead", where:"Office, Unit 1", seen:24},
  {who:"ciaran", role:"Site Surveyor", where:"Navan, on survey", seen:48},
  {who:"paddy", role:"Production Manager", where:"Factory floor", seen:11},
  {who:"kevin", role:"Electrician", where:"M&E station", seen:63},
  {who:"dermot", role:"Installation lead", where:"Athboy, site visit", seen:140}
];

/* Real places for the maps, as [lat, lng]. Re-skin per client.
   places: where each location sits (the names in LOCATIONS and the Operations legend).
   sites: this week's jobs per location, [name, lat, lng, van]; van = a load is on its way there now. */
const GEO = {
  places: {
    "Dunshaughlin factory": [53.5126, -6.5386],
    "Trim": [53.5550, -6.7917],
    "Navan": [53.6528, -6.6814],
    "Ratoath": [53.5069, -6.4650],
    "Kells": [53.7262, -6.8792],
    "Athboy": [53.6236, -6.9161],
    "Dunboyne": [53.4192, -6.4767],
    "Slane": [53.7090, -6.5440],
    "Clonee": [53.4111, -6.4433]
  },
  sites: {
    "Dunshaughlin factory": [
      ["Doherty, Athboy", 53.6236, -6.9161, true],
      ["Lynch, Navan (survey)", 53.6528, -6.6814],
      ["Brennan, Trim", 53.5550, -6.7917],
      ["Kavanagh, Ratoath", 53.5069, -6.4650],
      ["Fitzgerald, Kells", 53.7262, -6.8792],
      ["McCormack, Dunboyne", 53.4192, -6.4767],
      ["Byrne, Slane", 53.7090, -6.5440],
      ["O'Sullivan, Clonee", 53.4111, -6.4433]
    ]
  }
};

/* Inbox items follow the real InboxItem shape: what happened, why it matters, what I can do. */
const ITEMS = {
  drawings:{kind:"Approval", importance:"high", icon:ICONS.approvals, age:"42m",
    title:"Revised drawings for the Byrnes (PF-2621) and Deirdre O'Sullivan (PF-2630)",
    why:"Two buildings cannot enter manufacturing until revised drawings are approved.",
    detail:"Byrne rev C moves the utility room to the rear and adds a second bathroom, matching quotation rev C (€238,400). O'Sullivan rev B moves one window for planning condition 4, no cost change (€183,900). Approving writes the decision as you and lets the Design Controller clear release.",
    actionLabel:"Approve both", secondaryLabel:"Request changes", group:"Approvals",
    fields:[{k:"Orders",v:"PF-2621, PF-2630"},{k:"Drawings",v:"Rev C (Revit), rev B (AutoCAD)"},{k:"Quotations",v:"Match, line for line"},{k:"Drawn by",v:"Niall Brady"}],
    history:[{when:"2 days ago",text:"Niall Brady exported both revisions"},{when:"Today 07:05",text:"Design Controller matched them to their quotations"}]},
  brennan:{kind:"Task", importance:"high", icon:ICONS.people, age:"1h",
    title:"Brennan, Trim: six days without contact",
    why:"Intent 91, the highest open buyer. Seán owns the record and is on leave this week.",
    detail:"PD-26-2871, Pod 72 three bed, €189,500, planning approved. The Sales Agent drafted a follow-up from Laura and proposes reassigning the record to her. A duplicate web enquiry from Siobhan Brennan is waiting to be merged.",
    actionLabel:"Reassign and send", secondaryLabel:"Open PD record", group:"Work",
    fields:[{k:"PD record",v:"PD-26-2871"},{k:"Intent",v:"91"},{k:"Value",v:"€189,500"},{k:"Owner",v:"Seán Daly (on leave)"}],
    history:[{when:"6 days ago",text:"Showroom visit with Seán"},{when:"Today 06:30",text:"Sales Agent flagged it and drafted the follow-up"}]},
  noreen:{kind:"Approval", importance:"high", icon:ICONS.approvals, age:"31m",
    title:"Portal update for Noreen Fitzgerald, PF-2609",
    why:"No update in 9 days, and she has asked twice for photos.",
    detail:"\"Electrics and plumbing are in\", with two approved progress photos of PF-U-2609-A. The Customer Success Agent left out any delivery date until production confirms it.",
    actionLabel:"Approve and publish", secondaryLabel:"Edit", group:"Approvals",
    fields:[{k:"Order",v:"PF-2609"},{k:"Unit",v:"PF-U-2609-A"},{k:"Station",v:"Electrical and plumbing"},{k:"Last update",v:"9 days ago"}],
    history:[{when:"Yesterday",text:"Noreen asked by email when she will see her home"},{when:"Today 06:50",text:"Customer Success Agent drafted the update"}]},
  doherty:{kind:"Alert", importance:"high", icon:ICONS.health, age:"2h",
    title:"Doherty installation blocked, PF-2577",
    why:"Delivery is in three working days and two site checks are not cleared.",
    detail:"Mulligan Groundworks have not signed off the foundation pad, and the 30% delivery payment is outstanding. Clear both and the install shows Ready. Hennessy Crane Hire is pencilled in.",
    actionLabel:"Chase both", secondaryLabel:"Open readiness", group:"Work",
    fields:[{k:"Order",v:"PF-2577"},{k:"Site",v:"Athboy"},{k:"Crew",v:"Dermot Hughes, Ronan Tighe"},{k:"Blocked by",v:"Pad sign-off, 30% payment"}],
    history:[{when:"Yesterday 16:00",text:"Dermot asked Mulligan for the pad sign-off"},{when:"Today 06:55",text:"Manufacturing Agent flagged the date at risk"}]},
  steel:{kind:"Alert", importance:"normal", icon:ICONS.insights, age:"2h",
    title:"Steel up 6.2% on the new MFC price list",
    why:"Nine orders are not yet framed. PF-2588 carries a €5,240 material variance.",
    detail:"The Commercial Agent recalculated margin on every open order. New quotations should be reviewed against the new section prices before they go out.",
    actionLabel:"Review orders", secondaryLabel:"Open costs", group:"Automations",
    fields:[{k:"Supplier",v:"MFC"},{k:"Change",v:"+6.2% average"},{k:"Orders affected",v:"9"},{k:"Largest variance",v:"€5,240, PF-2588"}],
    history:[{when:"Today 06:10",text:"New section price list read"},{when:"Today 07:00",text:"Margin recalculated on open orders"}]},
  deposit:{kind:"Task", importance:"normal", icon:ICONS.work, age:"Thu",
    title:"Deposit unpaid on PD-26-2924",
    why:"Quotation accepted 12 days ago. The 50% deposit has not landed.",
    detail:"The order is not created until the deposit is paid. Gráinne has the bank details on file; the Commercial Agent drafted a reminder for her to send.",
    actionLabel:"Send reminder", secondaryLabel:"Assign", group:"Work",
    fields:[{k:"PD record",v:"PD-26-2924"},{k:"Deposit",v:"50%"},{k:"Accepted",v:"12 days ago"},{k:"Owner",v:"Gráinne Walsh"}],
    history:[{when:"12 days ago",text:"Quotation accepted"},{when:"Today 07:00",text:"Commercial Agent drafted the reminder"}]}
};
const ORDER = ["drawings","doherty","brennan","noreen","steel","deposit"];

const ANSWERS = {
  buyers:{tool:"sales_pipeline_find", effect:"read",
    text:"Three high-intent buyers have not been contacted in five days. Brennan is the one to act on first: intent 91, €189,500, and Seán owns the record while he is on leave. I'd reassign all three to Laura today.",
    cols:["Buyer","Value","Intent","Quiet"],
    rows:[["Brennan, Trim · PD-26-2871","€189,500","91","6 days"],["Róisín Tierney · PD-26-2855","€181,200","88","7 days"],["Pádraig Gilsenan · PD-26-2862","€229,800","86","5 days"]],
    actions:[["Reassign Brennan and send the follow-up",1],["Which enquiries look like duplicates?",0]]},
  release:{tool:"design_release_check", effect:"read",
    text:"Three orders are held at release. Two cannot enter manufacturing until you approve revised drawings: the Byrnes (rev C) and Deirdre O'Sullivan (rev B). The third, Kavanagh PF-2614, has quotation rev C €2,000 ahead of drawing rev B, so Niall needs to upload rev C first.",
    cols:["Order","Quotation","Drawing","Waiting on"],
    rows:[["PF-2621 Byrne, Slane","Rev C","Rev C","Your approval"],["PF-2630 O'Sullivan, Clonee","Rev B","Rev B","Your approval"],["PF-2614 Kavanagh, Ratoath","Rev C","Rev B","Drawing rev C"]],
    actions:[["Approve both drawings",1],["Which variations are not approved yet?",0]]},
  approve:{tool:"design_drawing_approve", effect:"write", confirm:true,
    confirmSummary:"Approve PF-2621 drawing rev C (Byrne, Slane) and PF-2630 drawing rev B (O'Sullivan, Clonee) as Richard. Both orders then become eligible for release once their other checks pass.",
    text:"Ready. Approving is a write, so it waits for your yes. Nothing goes to the factory until release is pressed separately.",
    actions:[["Confirm approval",1],["Open the drawings",0]]},
  line:{tool:"factory_capacity", effect:"read",
    text:"Walls and roof is over capacity this week. Jonas's crew is on two modules, so PF-2588 module B for the McCormacks is held. Moving two finishing operatives across for three days keeps Dunboyne on time. The stations shown are proposed demo stages, not confirmed details of the Swedish line.",
    cols:["This week","Line"],
    rows:[["Modules completed","9 of 11"],["Walls and roof load","118%"],["Delivery dates at risk","1 of 6"],["On-time this month","92%"]],
    actions:[["Where is every module today?",0],["Move two finishing operatives",1]]},
  modules:{tool:"factory_units_find", effect:"read",
    text:"Eleven modules are on the line. PF-U-2609-A is at electrical and plumbing with Kevin Dunne, PF-2588 module B is held at walls and roof, and both Doherty modules are finished and waiting for site.",
    cols:["Unit","Station","Lead","Status"],
    rows:[["PF-U-2609-A Fitzgerald","Electrical and plumbing","Kevin Dunne","In progress"],["PF-U-2588-B McCormack","Walls and roof","Jonas Petrauskas","Held"],["PF-U-2577-A Doherty","Dispatch","Gary Clarke","Dispatched"],["PF-U-2577-B Doherty","Quality inspection","Darius Nowak","Ready"]],
    actions:[["How is the factory line this week?",0]]},
  surveys:{tool:"surveys_find", effect:"read",
    text:"Seven completed surveys are waiting on a customer response. Today a response takes 7 to 10 days; the target is two. Gilsenan's is the oldest drafted, and the Survey Coordinator has a chaser ready for each one for Emma to approve.",
    cols:["Surveys","This week"],
    rows:[["Awaiting a response","7 of 10"],["Average days to respond","8.4"],["Booked today","1"],["Missing information","2"]],
    actions:[["Chase the seven survey responses",1],["Which surveys are booked this week?",0]]},
  booked:{tool:"surveys_find", effect:"read",
    text:"Ten surveys are booked this week, one of them today: the Lynches in Navan at 10:30 with Ciarán. When he submits it on the tablet, Pulse creates the office task, a crane check and a draft email for Emma.",
    cols:["Survey","Where","When","Surveyor"],
    rows:[["Lynch · PD-26-2790","Navan","Today 10:30","Ciarán Moran"],["Gilsenan · PD-26-2862","Site visit","Thursday","Ciarán Moran"],["Duffy · PD-26-2876","Enfield","Friday","Ciarán Moran"]],
    actions:[["Which sites need a crane check?",0]]},
  doherty:{tool:"install_readiness", effect:"read",
    text:"The Doherty install in Athboy is three working days out and two checks are open. Mulligan Groundworks have not signed off the foundation pad, and the 30% delivery payment of €57,690 is outstanding. Clear both and it shows Ready.",
    cols:["Check","Status","Owner","Due"],
    rows:[["Foundation pad sign-off","Open","Mulligan Groundworks","Before delivery"],["30% delivery payment","Outstanding","Gráinne Walsh","Before delivery"],["Crane booked","Pencilled","Hennessy Crane Hire","Delivery day"],["Modules ready","2 of 2","Gary Clarke","Done"]],
    actions:[["Chase the pad sign-off and payment",1],["Which sites need a crane check?",0]]},
  steel:{tool:"commercial_margin", effect:"read",
    text:"MFC's section prices are up 6.2% on average. Nine orders are not yet framed and every one loses margin; PF-2588 for the McCormacks is the largest at €5,240. Quotations going out this week should be checked against the new list.",
    cols:["Order","Value","Variance","Margin now"],
    rows:[["PF-2588 McCormack, Dunboyne","€244,700","€5,240","19.8%"],["PF-2621 Byrne, Slane","€238,400","€4,980","20.4%"],["PF-2614 Kavanagh, Ratoath","€198,500","€3,760","21.1%"]],
    actions:[["Which orders have the lowest margin?",0],["Which deposits and stage payments are due this week?",0]]},
  money:{tool:"commercial_payments", effect:"read",
    text:"Two payments matter this week. The Doherty 30% delivery payment is outstanding three days before delivery, and the deposit on PD-26-2924 is twelve days late. Four deposits landed in the last seven days.",
    cols:["Payment","Amount","Due","Status"],
    rows:[["Doherty 30% delivery · PF-2577","€57,690","Before delivery","Outstanding"],["Deposit · PD-26-2924","€69,350","12 days ago","Unpaid"],["Deposit · PD-26-2801","€90,400","Paid Monday","Received"]],
    actions:[["Chase the pad sign-off and payment",1]]},
  variations:{tool:"design_variations", effect:"read",
    text:"One variation is waiting. Aoife Kavanagh asked on WhatsApp for a second patio door and two external sockets: €2,000, now on quotation rev C. It needs a matching drawing, your approval and her e-signature before PF-2614 can be released.",
    cols:["Variation","Amount","Quotation","Drawing"],
    rows:[["var-2614-2 Kavanagh patio door","€2,000","Rev C","Rev B"],["var-2621-1 Byrne utility and bathroom","€6,800","Rev C","Rev C"],["var-2630-1 O'Sullivan window","€0","Rev B","Rev B"]],
    actions:[["Which orders have a quotation and drawing mismatch?",0]]},
  updates:{tool:"success_updates", effect:"read",
    text:"Noreen Fitzgerald is the one to approve now. No update in 9 days, she has asked twice for photos, and the draft says electrics and plumbing are in, with two approved photos. Three other quiet customers have drafts too.",
    cols:["Customer","Order","Quiet","Draft"],
    rows:[["Noreen Fitzgerald, Kells","PF-2609","9 days","Electrics and plumbing are in"],["McCormack, Dunboyne","PF-2588","5 days","Cladding colour question"],["Byrne, Slane","PF-2621","3 days","Drawings with Richard"]],
    actions:[["Approve Noreen's update",1]]},
  chase:{tool:"sales_followup_draft", effect:"write", confirm:true,
    confirmSummary:"Reassign PD-26-2871 (Brennan, Trim) from Seán Daly to Laura Keane and send Laura's follow-up email to Siobhán and Declan Brennan offering a call this week. Sending is simulated in this demo.",
    text:"Drafted from Laura, in her tone. Sending is a write, so it waits for your yes, and in this demo the send is simulated.",
    actions:[["Confirm and send",1],["Edit draft",0]]},
  confirmed:{tool:"audit_log", effect:"write",
    text:"Done, and written to the audit log as you. Anything external in this demo is simulated, so no customer received a real message.",
    actions:[["What needs my decision?",0]]},
  showroom:{tool:"showroom_calendar", effect:"read",
    text:"Two showroom visits today: Róisín Tierney at 11:30 with Laura, and Pádraig Gilsenan at 16:00 with you and Laura. Both are high-intent buyers who went quiet, so these are the visits to win.",
    cols:["Visitor","When","With","Intent"],
    rows:[["Róisín Tierney","Today 11:30","Laura Keane","88"],["Pádraig Gilsenan","Today 16:00","Richard, Laura","86"],["Open day","Saturday 10:00","Laura Keane","Walk-ins"]],
    actions:[["Which high-intent buyers have gone quiet?",0]]},
  duplicates:{tool:"sales_dedupe", effect:"read",
    text:"One duplicate to merge this morning: a web enquiry from Siobhan Brennan matches PD-26-2871 on phone number and Eircode. 31 older duplicates are queued in Data health.",
    actions:[["Merge it into PD-26-2871",1]]},
  line_supplier:{tool:"docs_search", effect:"read",
    text:"For tomorrow's call with the Swedish line supplier: confirm the station sequence, what signal each station sends when a module completes, and line speed. Until then the stations in Pulse are proposed demo stages, not confirmed details of the line.",
    actions:[["How is the factory line this week?",0]]},
  today:{tool:"core_search", effect:"read",
    text:"Three things need you today: approve the Byrne and O'Sullivan drawings, decide on the Brennan reassignment, and help clear the Doherty install. Everything else is covered by the agents.",
    cols:["Today","Count"],
    rows:[["Decisions waiting","7"],["Surveys awaiting a response","7 of 10"],["Modules on the line","11"],["Enquiries this week","104"]],
    actions:[["What's blocking manufacturing release?",0],["Which high-intent buyers have gone quiet?",0]]},
  fallback:{tool:"core_search", effect:"read",
    text:"I can answer that from the PD records, orders and units you have access to. Everything I reach goes through a registered tool with a declared permission, and anything that sends, signs, approves or releases waits for a person.",
    actions:[["What needs my decision?",0]]}
};


// Turns a plain-English filter name into a full dashboard area: the "primitive
// vibe-coding" bit: no real backend, just a seeded generator so the same phrase
// always produces the same numbers, with direction and vocabulary nudged by
// keywords in the text (expansion/growth trends up, risk/issue trends down, a
// region/cost/people/ops/customer word picks which metrics show).
function synthesizeCustomArea(name){
  const trimmed = (name || "").trim();
  if (!trimmed) return null;
  let seed = 0;
  for (let i = 0; i < trimmed.length; i++) seed = (seed * 31 + trimmed.charCodeAt(i)) >>> 0;
  const rnd = (n) => (((seed >>> (n % 24)) ^ (seed << ((n * 7) % 13))) >>> 0) % 997 / 997;
  const low = trimmed.toLowerCase();
  const has = (...words) => words.some(w => low.indexOf(w) > -1);
  const growth = has("expansion","growth","launch","scale","pilot","new site","open","opening","grow");
  const risk = has("risk","issue","delay","problem","complaint","fault","incident","churn","decline");
  const dir = risk ? -1 : (growth ? 1 : (rnd(2) > 0.45 ? 1 : -1));

  let vocab = "generic";
  if (has("scotland","ireland","wales","england","region","dublin","belfast","meath","navan","galway","london","glasgow","edinburgh"))
    vocab = "region";
  else if (has("cost","spend","budget","saving","margin")) vocab = "cost";
  else if (has("staff","hiring","team","recruit","headcount")) vocab = "people";
  else if (has("supplier","stock","inventory","warehouse","fleet")) vocab = "ops";
  else if (has("customer","client","retention","account")) vocab = "customer";

  const V = {
    region:   {labels:["New enquiries","Orders won","Revenue","Site coverage"], unit:"EUR · 30 DAYS"},
    cost:     {labels:["Spend","Cost per module","Savings found","Budget used"], unit:"EUR · 30 DAYS"},
    people:   {labels:["Headcount","Open roles","Time to hire","Retention"], unit:"PEOPLE"},
    ops:      {labels:["Material cover","Lead time","Shortages","Orders raised"], unit:"DAYS"},
    customer: {labels:["Active customers","Referral rate","Lost","Satisfaction"], unit:"CUSTOMERS"},
    generic:  {labels:["Volume","Rate","Cost","Coverage"], unit:"ACTIVITY · 30 DAYS"}
  }[vocab];

  const months = ["Dec","Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov"];
  let v0 = 40 + Math.floor(rnd(1) * 220);
  const chart = months.map((m, i) => {
    v0 = Math.max(8, Math.round(v0 * (1 + dir * (0.03 + rnd(i + 3) * 0.07))));
    return [m, v0, String(v0)];
  });
  const metrics = V.labels.map((label, i) => {
    const val = 20 + Math.floor(rnd(i + 5) * 400);
    const pct = 2 + Math.round(rnd(i + 9) * 18);
    const up = dir > 0 ? rnd(i + 12) > 0.25 : rnd(i + 12) > 0.7;
    const bars = [0,1,2,3,4,5,6,7,8].map(k => 0.3 + rnd(i * 3 + k) * 0.7);
    return [label, i === 1 ? pct + "%" : String(val), (up ? "+" : "\u2212") + pct + (i === 1 ? "pt" : "%"), up ? "up" : "down", "vs last month", bars];
  });
  const capName = trimmed.replace(/\b\w/g, c => c.toUpperCase());
  const split = [
    [capName + ", direct", String(Math.round(v0 * 0.5)), "48%", 1],
    ["Existing pipeline", String(Math.round(v0 * 0.3)), "31%", 0],
    ["Everything else", String(Math.round(v0 * 0.2)), "21%", 0]
  ];
  const table = [1,2,3].map(w => [capName + ", week " + w, String(20 + Math.floor(rnd(20 + w) * 200)),
    (dir > 0 ? "+" : "\u2212") + (3 + Math.floor(rnd(23 + w) * 14)) + "%", "Auto-tagged from records mentioning \u201c" + low + "\u201d"]);
  table.push(["Everything else", String(20 + Math.floor(rnd(30) * 200)), "0%", "Baseline"]);
  return {
    id: trimmed, label: capName, color: "var(--accent)", owner: "CUSTOM DASHBOARD",
    description: "Built from \u201c" + trimmed + "\u201d in plain words, out of the records Pulse already reads. Rename it to tighten it up.",
    kind: "columns", chartTitle: capName + " over time", chartUnit: V.unit,
    chart, splitTitle: "Where \u201c" + low + "\u201d shows up", split,
    tableCols: ["Item","Value","Change","Note"], table,
    metrics, legend: [capName, "Pipeline", "Other"]
  };
}

function pickAnswer(q){
  const s = q.toLowerCase();
  if (/^(confirm|merge it|move two|approve noreen|chase the pad|chase the seven)/.test(s)) return ANSWERS.confirmed;
  if (/approve both|approve (the )?drawing/.test(s)) return ANSWERS.approve;
  if (/follow-ups are drafted/.test(s)) return ANSWERS.surveys;
  if (/duplicate/.test(s)) return ANSWERS.duplicates;
  if (/reassign|follow-up|follow up|chase|send|draft/.test(s)) return ANSWERS.chase;
  if (/swedish|line supplier/.test(s)) return ANSWERS.line_supplier;
  if (/doherty|athboy|install|crane|pad\b/.test(s)) return ANSWERS.doherty;
  if (/steel|margin|price rise|cost/.test(s)) return ANSWERS.steel;
  if (/deposit|payment|paid|cash/.test(s)) return ANSWERS.money;
  if (/variation|patio/.test(s)) return ANSWERS.variations;
  if (/mismatch|release|blocking manufacturing|enter manufacturing|drawing|planning/.test(s)) return ANSWERS.release;
  if (/buyer|intent|gone quiet|brennan|tierney|gilsenan|neglect|contacted/.test(s)) return ANSWERS.buyers;
  if (/module|where is every|\bunit/.test(s)) return ANSWERS.modules;
  if (/factory|line|capacity|station|production|walls/.test(s)) return ANSWERS.line;
  if (/survey/.test(s)) return /booked|this week/.test(s) ? ANSWERS.booked : ANSWERS.surveys;
  if (/showroom|coming in|visit/.test(s)) return ANSWERS.showroom;
  if (/portal|update|noreen|photo|quiet/.test(s)) return ANSWERS.updates;
  if (/today|changed|decision|need|know about/.test(s)) return ANSWERS.today;
  return ANSWERS.fallback;
}

/* Customers on record, for search and the palette: [name, kind, outstanding, age, status]. */
const ORGS = [
  ["Doherty, Athboy","Customer","€57,690","3 days","watch"],
  ["McCormack, Dunboyne","Customer","€48,940","9 days","active"],
  ["Kavanagh, Ratoath","Customer","€0","0 days","active"],
  ["MFC (Metal Frame Construction)","Supplier","€0","0 days","active"],
  ["Mulligan Groundworks","Subcontractor","€0","0 days","active"],
  ["Hennessy Crane Hire","Subcontractor","€0","0 days","active"]
];
const TEAMS = [
  ["Sales","3 members","Laura Keane","sales:pd:update"],
  ["Design","2 members","Niall Brady","design:drawing:upload"],
  ["Factory","26 members","Paddy Reilly","factory:station:complete"],
  ["Install","2 members","Dermot Hughes","install:check:update"],
  ["Accounts","1 member","Gráinne Walsh","commercial:payment:record"]
];
const LOCATIONS = [
  ["Office and showroom","Unit 1, Ballymurphy, Dunshaughlin","8 staff","active"],
  ["Dunshaughlin factory","Ballymurphy, Dunshaughlin, Co. Meath","26 staff","active"]
];

/* Every agent is the same character (components/AgentFace.tsx). Tints follow the
   teams on the org chart (orgData.js): Sales Sky, Customers Mint, Surveys Lemon,
   Design Violet, Factory Coral, Commercial Tangerine. */
const AGENT_DEFS = [
  {id:"release", name:"Release control", shape:"rim-capsule", tint:"#10282a", state:"working", group:true,
   members:["design","commercial","factory"], role:"Design Controller, Commercial Agent and Manufacturing Agent checking every order before it reaches the line",
   when:"07:12", preview:"design controller: three orders held, two waiting on you.",
   thread:[
     {kind:"stamp", text:"Today 07:05"},
     {kind:"routine", text:"Ran routine", routine:"Release check"},
     {kind:"agent", from:"design", text:"three orders are held at release. PF-2621 and PF-2630 have matching quotations and drawings and only need Richard's approval. PF-2614 does not match: quotation rev C is €2,000 ahead of drawing rev B."},
     {kind:"agent", from:"commercial", text:"deposits are paid on all three. the Kavanagh variation is €2,000 and needs her e-signature once the drawing is approved."},
     {kind:"agent", from:"factory", text:"walls and roof is full this week, so whichever is released first goes into next week's slot. nothing is lost by approving today."},
     {kind:"user", text:"i'll do the byrne and o'sullivan drawings at lunch"},
     {kind:"agent", from:"design", text:"both are in Approvals, together, as one decision. i'll ask Niall for Kavanagh rev C in the meantime."}
   ]},
  {id:"sales", name:"Sales Agent", shape:"executive-capsule", tint:"#1b2430", state:"waiting", role:"Finds neglected opportunities, drafts follow-ups and puts high-intent buyers first",
   when:"06:34", preview:"brennan has gone six days without contact.",
   thread:[
     {kind:"stamp", text:"Today 06:30"},
     {kind:"routine", text:"Ran routine", routine:"Score new enquiries"},
     {kind:"agent", text:"scored 214 open PD records overnight:", lines:[
       {k:"Quiet", v:"3 high-intent buyers not contacted in 5 days"},
       {k:"Top", v:"Brennan, Trim · intent 91 · €189,500 · 6 days"},
       {k:"Duplicate", v:"Siobhan Brennan web enquiry matches PD-26-2871"}]},
     {kind:"agent", text:"Seán owns all three and he's on leave this week. i'd reassign them to Laura and send her follow-up to the Brennans today. it's drafted; nothing goes out without a yes."},
     {kind:"user", text:"what did the brennans ask about"},
     {kind:"agent", text:"spring delivery slots and whether the Pod 72 can take a stove. planning is approved, so they're ready to move once they hear back."}
   ]},
  {id:"success", name:"Customer Success Agent", shape:"low-dome", tint:"#16241f", state:"waiting", role:"Answers open questions, drafts replies and stops long silences after the deposit",
   when:"06:52", preview:"noreen fitzgerald: nine days without an update.",
   thread:[
     {kind:"stamp", text:"Today 06:50"},
     {kind:"routine", text:"Ran routine", routine:"Customer silence check"},
     {kind:"agent", text:"Noreen Fitzgerald in Kells has had no update in 9 days and has asked twice for photos. her module PF-U-2609-A is at electrical and plumbing with Kevin today."},
     {kind:"agent", text:"i drafted a portal update, \"Electrics and plumbing are in\", with two approved progress photos. no delivery date until production confirms it. it's waiting for Emma or you."},
     {kind:"user", text:"anyone else gone quiet"},
     {kind:"agent", text:"three more have drafts: the McCormacks about cladding colour, the Byrnes while their drawings are with you, and the Dohertys about delivery day."}
   ]},
  {id:"survey", name:"Survey Coordinator", shape:"crown-pebble", tint:"#191c1f", state:"working", role:"Processes completed surveys, finds missing information and chases customer responses",
   when:"06:44", preview:"seven completed surveys are waiting on customers.",
   thread:[
     {kind:"stamp", text:"Today 06:40"},
     {kind:"routine", text:"Ran routine", routine:"Process completed surveys"},
     {kind:"agent", text:"seven completed surveys are awaiting customer responses. on average a response takes 8.4 days; the target is two. Gilsenan's is the oldest drafted."},
     {kind:"agent", text:"two surveys are missing information: a percolation result and a crane position. i've asked Ciarán to add both."},
     {kind:"user", text:"what about the lynches today"},
     {kind:"agent", text:"Ciarán is there at 10:30. when he submits on the tablet i'll create the office task, a crane check and a draft email for Emma."}
   ]},
  {id:"design", name:"Design Controller", shape:"shield", tint:"#241b2e", state:"waiting", role:"Catches quotation and drawing mismatches, missing approvals and unresolved variations",
   when:"07:05", preview:"PF-2614: quotation rev C, drawing still rev B.",
   thread:[
     {kind:"stamp", text:"Today 07:05"},
     {kind:"routine", text:"Ran routine", routine:"Check quotations against drawings"},
     {kind:"agent", text:"checked 14 quotations against their latest drawings:", lines:[
       {k:"Mismatch", v:"PF-2614 Kavanagh · quote rev C +€2,000 · drawing rev B"},
       {k:"Approve", v:"PF-2621 Byrne rev C · PF-2630 O'Sullivan rev B"},
       {k:"Clear", v:"11 orders match"}]},
     {kind:"agent", text:"the €2,000 is the second patio door and two external sockets Aoife asked for on WhatsApp. release stays blocked until Niall uploads rev C and you approve it."},
     {kind:"user", text:"tell niall"},
     {kind:"agent", text:"done, it's on his list for today. i never change CAD files myself; i only read the exports."}
   ]},
  {id:"factory", name:"Manufacturing Agent", shape:"control-cube", tint:"#2b1b1e", state:"thinking", role:"Watches blocked stations, capacity conflicts and delivery dates at risk",
   when:"06:58", preview:"walls and roof is over capacity this week.",
   thread:[
     {kind:"stamp", text:"Today 06:55"},
     {kind:"routine", text:"Ran routine", routine:"Station capacity check"},
     {kind:"agent", text:"walls and roof is over capacity this week. Jonas's crew is on two modules, so PF-2588 module B for the McCormacks in Dunboyne is held."},
     {kind:"agent", text:"moving two finishing operatives across for three days clears it and keeps Dunboyne's delivery date. Paddy has the proposal. these stations are proposed demo stages, not confirmed details of the Swedish line."},
     {kind:"user", text:"and the doherty install"},
     {kind:"agent", text:"both modules are finished. the install is blocked on site: Mulligan's pad sign-off and the 30% delivery payment."}
   ]},
  {id:"commercial", name:"Commercial Agent", shape:"offset-pebble", tint:"#2a2118", state:"working", role:"Unpaid deposits, unapproved variations, material cost changes and margin",
   when:"07:02", preview:"steel up 6.2%. €5,240 variance on PF-2588.",
   thread:[
     {kind:"stamp", text:"Today 06:10"},
     {kind:"routine", text:"Ran routine", routine:"Deposits, variations and steel prices"},
     {kind:"agent", text:"MFC's new section price list is up 6.2% on average. nine orders aren't framed yet, so i recalculated margin on each."},
     {kind:"agent", text:"PF-2588 for the McCormacks takes the biggest hit: a €5,240 material variance. quotations going out this week should use the new prices."},
     {kind:"user", text:"anything unpaid"},
     {kind:"agent", text:"the Doherty 30% delivery payment, three days before delivery, and the deposit on PD-26-2924, twelve days after acceptance. reminders are drafted for Gráinne."}
   ]}
];

/* Keys stay as the template's; labels are The Pod Factory's. */
const KPI_DEFS = {
  revenue:{label:"Order book", value:"€14.2m", delta:"+6.8%", dir:"up", hint:"signed, not handed over", hero:true},
  cash:{label:"Cash received", value:"€1,860,000", delta:"−4.1%", dir:"down", hint:"November"},
  overdue:{label:"Payments outstanding", value:"€150,440", delta:"+€57,690", dir:"down", hint:"deposits and stages"},
  margin:{label:"Gross margin", value:"21.6%", delta:"−1.4pt", dir:"down", hint:"after steel +6.2%"},
  jobs:{label:"Modules completed", value:"19", delta:"−2", dir:"down", hint:"November"},
  nps:{label:"Enquiries", value:"104", delta:"+9", dir:"up", hint:"this week"},
  pipeline:{label:"Open pipeline", value:"€31.6m", delta:"+11%", dir:"up", hint:"quoted, not won"},
  utilisation:{label:"Station utilisation", value:"87%", delta:"+4pt", dir:"up", hint:"proposed stations"}
};

const ASPECT_DEFS = [
  {id:"sales", label:"Sales", color:"var(--accent)", owner:"LAURA KEANE", description:"Enquiries, showroom visits and contracts signed.",
   kind:"columns", chartTitle:"Contract value by month", chartUnit:"EUR",
   chart:[["Dec",1290,"€0k"],["Jan",1120,"€0k"],["Feb",1380,"€0k"],["Mar",1520,"€0k"],["Apr",1610,"€0k"],["May",1740,"€0k"],["Jun",1690,"€0k"],["Jul",1580,"€0k"],["Aug",1640,"€0k"],["Sep",1820,"€0k"],["Oct",1910,"€0k"],["Nov",1850,"€0k"]],
   splitTitle:"Where it came from",
   split:[["Showroom visits","€812k","44%",1],["Google search","€574k","31%",0],["Referral","€296k","16%",0],["Budget estimator","€168k","9%",0]],
   tableCols:["Contract","Value","Change","Owner"],
   table:[["McCormack, Dunboyne","€244,700","+4.2%","Emma Farrell"],["Byrne, Slane","€238,400","+2.9%","Laura Keane"],["Kavanagh, Ratoath","€198,500","+1.0%","Laura Keane"],["O'Sullivan, Clonee","€183,900","+0.6%","Laura Keane"]],
   metrics:[["Enquiries","104","+9","up","this week",[.5,.56,.52,.6,.58,.66,.7,.74,.82]],
     ["Qualified","41","+3","up","this week",[.4,.46,.44,.5,.52,.58,.6,.66,.7]],
     ["Showroom visits","23","+4","up","this week",[.3,.36,.4,.38,.46,.5,.56,.6,.68]],
     ["Conversion","2.1%","+0.2pt","up","enquiry to order",[.5,.5,.52,.54,.52,.56,.58,.6,.62]]]},
  {id:"surveys", label:"Surveys", color:"#e6c78a", owner:"CIARÁN MORAN", description:"Site surveys done, and how long customers take to respond afterwards.",
   kind:"dots", target:2, targetLabel:"Target: a customer response within 2 days", chartTitle:"Days from survey to customer response", chartUnit:"DAYS",
   chart:[["Dec",10,"10"],["Jan",11,"11"],["Feb",9,"9"],["Mar",10,"10"],["Apr",9,"9"],["May",8,"8"],["Jun",9,"9"],["Jul",8,"8"],["Aug",9,"9"],["Sep",8,"8"],["Oct",8,"8"],["Nov",8,"8"]],
   splitTitle:"Why responses wait",
   split:[["Waiting on the quotation","3","43%",1],["Missing information","2","29%",0],["Customer considering","2","28%",0]],
   tableCols:["Survey","Days waiting","Complete first time","Value"],
   table:[["Gilsenan · PD-26-2862","9","Yes","€229,800"],["Tierney · PD-26-2855","8","Yes","€181,200"],["Halpin · PD-26-2829","7","No","€176,400"],["Sheridan · PD-26-2834","6","Yes","€188,900"]],
   metrics:[["Awaiting a response","7","+2","down","completed surveys",[.3,.36,.34,.4,.44,.5,.54,.6,.7]],
     ["Complete first time","82%","+4pt","up","of surveys",[.5,.54,.56,.6,.6,.66,.7,.74,.8]],
     ["Days to respond","8.4","+0.3","down","target 2",[.6,.62,.58,.6,.64,.62,.66,.64,.68]],
     ["Surveys this week","10","+1","up","booked",[.5,.5,.6,.55,.6,.6,.65,.7,.7]]]},
  {id:"production", label:"Production", color:"#9fd6f0", owner:"PADDY REILLY", description:"Modules through the line, station load and on-time dispatch. Stations are proposed demo stages, not confirmed details of the Swedish line.",
   kind:"columns", chartTitle:"Modules completed by month", chartUnit:"MODULES",
   chart:[["Dec",14,"14"],["Jan",12,"12"],["Feb",15,"15"],["Mar",17,"17"],["Apr",18,"18"],["May",19,"19"],["Jun",18,"18"],["Jul",16,"16"],["Aug",18,"18"],["Sep",20,"20"],["Oct",21,"21"],["Nov",19,"19"]],
   splitTitle:"Modules by station this week",
   split:[["Walls and roof","4","36%",1],["Electrical and plumbing","3","27%",0],["Finishing","2","18%",0],["Other stations","2","19%",0]],
   tableCols:["Station","Modules","On time","Lead"],
   table:[["Steel framing","20","96%","Marek Kowalski"],["Walls and roof","17","84%","Jonas Petrauskas"],["Electrical and plumbing","19","94%","Kevin Dunne"],["Finishing","18","91%","Shane Murray"]],
   metrics:[["Modules completed","19","−2","down","November",[.6,.66,.7,.72,.78,.8,.84,.8,.76]],
     ["Station utilisation","87%","+4pt","up","proposed stations",[.6,.64,.66,.7,.72,.76,.8,.84,.87]],
     ["On-time to dispatch","92%","−3pt","down","this month",[.9,.92,.94,.95,.96,.95,.94,.93,.92]],
     ["Walls and roof load","118%","+18pt","down","this week",[.7,.74,.8,.84,.9,.96,1,1,1]]]},
  {id:"install", label:"Delivery and install", color:"#dcded6", owner:"DERMOT HUGHES", description:"Deliveries, crane lifts, site readiness and handovers across Meath.",
   kind:"stacked", legend:["Dunshaughlin factory"], stacked:[["Dec",[6]],["Jan",[5]],["Feb",[7]],["Mar",[8]],["Apr",[8]],["May",[9]],["Jun",[9]],["Jul",[8]],["Aug",[9]],["Sep",[10]],["Oct",[10]],["Nov",[9]]], chartTitle:"Homes installed by month", chartUnit:"HOMES",
   chart:[["Dec",6,"6"],["Jan",5,"5"],["Feb",7,"7"],["Mar",8,"8"],["Apr",8,"8"],["May",9,"9"],["Jun",9,"9"],["Jul",8,"8"],["Aug",9,"9"],["Sep",10,"10"],["Oct",10,"10"],["Nov",9,"9"]],
   splitTitle:"By crew",
   split:[["Dermot Hughes","5","56%",1],["Ronan Tighe","4","44%",0]],
   tableCols:["Crew","Site days","On time","Base"],
   table:[["Dermot Hughes","5","94%","Dunshaughlin factory"],["Ronan Tighe","4","90%","Dunshaughlin factory"],["Mulligan Groundworks","6","88%","Dunshaughlin factory"],["Hennessy Crane Hire","5","100%","Dunshaughlin factory"]],
   metrics:[["Homes installed","9","−1","down","November",[.5,.5,.6,.66,.66,.74,.74,.8,.74]],
     ["On-time installs","92%","+2pt","up","this quarter",[.8,.82,.84,.86,.88,.88,.9,.9,.92]],
     ["Sites ready","4 of 5","+1","up","next two weeks",[.4,.5,.5,.6,.6,.7,.7,.8,.8]],
     ["Snags open","6","−3","up","before handover",[.8,.76,.7,.66,.6,.56,.5,.46,.4]]]},
  {id:"commercial", label:"Commercial", color:"#7fd8a4", owner:"GRÁINNE WALSH", description:"Order book, cash received, deposits and margin after material costs.",
   kind:"area", chartTitle:"Cash received by month", chartUnit:"EUR",
   chart:[["Dec",1410,"€0k"],["Jan",1280,"€0k"],["Feb",1520,"€0k"],["Mar",1640,"€0k"],["Apr",1590,"€0k"],["May",1720,"€0k"],["Jun",1810,"€0k"],["Jul",1660,"€0k"],["Aug",1750,"€0k"],["Sep",1880,"€0k"],["Oct",1940,"€0k"],["Nov",1860,"€0k"]],
   splitTitle:"Cash by payment stage",
   split:[["Deposits (50%)","€940k","51%",1],["Delivery (30%)","€560k","30%",0],["Handover (20%)","€360k","19%",0]],
   tableCols:["Payment","Outstanding","Change","Days"],
   table:[["PD-26-2924 deposit","€69,350","+€69,350","12 days"],["Doherty, Athboy 30%","€57,690","+€57,690","3 days"],["McCormack, Dunboyne stage","€48,940","+€48,940","9 days"],["Kavanagh variation","€2,000","+€2,000","2 days"]],
   metrics:[["Cash received","€1,860,000","−4.1%","down","November",[.5,.56,.5,.62,.58,.68,.66,.74,.7]],
     ["Order book","€14.2m","+6.8%","up","signed, not handed over",[.5,.54,.58,.6,.64,.68,.7,.74,.78]],
     ["Gross margin","21.6%","−1.4pt","down","after steel +6.2%",[.7,.72,.7,.7,.68,.68,.66,.64,.6]],
     ["Average contract","€185,400","+2.1%","up","signed this year",[.5,.52,.54,.55,.56,.58,.6,.62,.64]]]},
  {id:"marketing", label:"Marketing", color:"#e2705c", owner:"LAURA KEANE", description:"Where enquiries come from, what each qualified opportunity costs, and which sources become homes.",
   kind:"funnel", funnel:[["Enquiries","412","this month",412],["Qualified","168","41% of enquiries",168],["Showroom visit","92","55% of qualified",92],["Deposit","9","10% of visits",9]], chartTitle:"Enquiry to deposit", chartUnit:"CONVERSION",
   chart:[["Dec",330,"330"],["Jan",372,"372"],["Feb",356,"356"],["Mar",384,"384"],["Apr",398,"398"],["May",402,"402"],["Jun",376,"376"],["Jul",368,"368"],["Aug",391,"391"],["Sep",404,"404"],["Oct",426,"426"],["Nov",412,"412"]],
   splitTitle:"Where they came from",
   split:[["Search","148","36%",1],["Social","132","32%",0],["Showroom events","74","18%",0],["Referral","58","14%",0]],
   tableCols:["Channel","Enquiries","Change","Cost each"],
   table:[["Search","148","+8.1%","€47.18"],["Social","132","+14.6%","€46.45"],["Showroom events","74","+3.2%","€30.81"],["Referral","58","+5.0%","€0.00"]],
   metrics:[["Enquiries","412","+38","up","November",[.4,.46,.44,.5,.52,.56,.6,.66,.72]],
     ["Qualified opportunities","168","+12","up","November",[.4,.44,.46,.5,.54,.56,.6,.64,.68]],
     ["Cost per qualified","€41.20","−€3.80","up","blended",[.8,.76,.72,.68,.64,.6,.56,.52,.5]],
     ["Source to sale","2.2%","+0.3pt","up","enquiry to deposit",[.5,.52,.54,.56,.56,.58,.6,.62,.64]]]}
];

/* Metrics: what each area's day-by-day activity grid counts, and about how many a
   day, keyed by ASPECT_DEFS id. A new area without an entry counts "records". */
const ASPECT_ACTIVITY = {
  sales:{grid:"Enquiries", unit:"enquiries", week:"Enquiries by weekday", rate:15},
  surveys:{grid:"Surveys completed", unit:"surveys", week:"Surveys by weekday", rate:2},
  production:{grid:"Station completions", unit:"completions", week:"Completions by weekday", rate:6},
  install:{grid:"Site days", unit:"site days", week:"Site days by weekday", rate:1.6},
  commercial:{grid:"Payments received", unit:"payments", week:"Payments by weekday", rate:2.4},
  marketing:{grid:"Qualified opportunities", unit:"opportunities", week:"Opportunities by weekday", rate:5.5}
};

/* Add dashboard: one-tap ideas, named the way the owner talks. Each becomes a live dashboard
   built by synthesizeCustomArea. Re-skin per client. */
const DASHBOARD_IDEAS = ["Pod 72 orders", "Showroom open days", "Swedish line commissioning", "Planning conditions", "Groundworks subcontractors"];

const FILTER_GROUPS = [
  {title:"AREA", items:["Sales","Surveys","Production","Delivery and install","Commercial","Marketing"]},
  {title:"SPINE", items:["PD record","Customer","Order","Module","Station"]},
  {title:"TIME", items:["This week","This month","This quarter","Year to date"]}
];

const OPS_DEFS = [
  {id:"o1", name:"Score new enquiries", kind:"routine", owner:"Sales Agent", ownerKind:"agent", initials:"SA",
   trigger:"Weekdays, 06:30", triggerKind:"schedule", next:"Tomorrow 06:30", last:"214 records scored", status:"healthy", rate:99, on:true,
   what:"Scores every enquiry and PD record from the website, email and WhatsApp, and flags high-intent buyers nobody has called in five days.",
   why:"About 100 enquiries a week arrive; the best ones were going quiet behind the rest.",
   saved:"14 hours a month",
   steps:[["Trigger","Every weekday at 06:30"],["Find","New enquiries and open PD records"],["Check","Match duplicates on phone and Eircode"],["Draft","Write follow-ups for quiet high-intent buyers"],["Approval","Sales manager approves each send","gate"],["Send","Email the customer (simulated)","external"]],
   runs:[["Today 06:30","1m 48s","ok","214 scored, 3 flagged","€0.06"],["Yesterday 06:30","1m 41s","ok","209 scored, 2 flagged","€0.06"],["Mon 06:30","1m 52s","ok","221 scored","€0.06"]]},
  {id:"o2", name:"Process completed surveys", kind:"routine", owner:"Survey Coordinator", ownerKind:"agent", initials:"SC",
   trigger:"Weekdays, 06:40", triggerKind:"schedule", next:"Tomorrow 06:40", last:"4 surveys read", status:"healthy", rate:98, on:true,
   what:"Reads yesterday's survey forms and photos, lists anything missing and drafts the customer follow-up.",
   why:"Customers waited 7 to 10 days for a response after their survey.",
   saved:"12 hours a month",
   steps:[["Trigger","Every weekday at 06:40"],["Find","Surveys submitted since yesterday"],["Check","Missing photos, percolation and crane position"],["Draft","Customer follow-up and office task"],["Approval","Emma reviews the email","gate"]],
   runs:[["Today 06:40","52s","ok","4 surveys, 2 missing info","€0.03"],["Yesterday 06:40","47s","ok","3 surveys","€0.02"]]},
  {id:"o3", name:"Check quotations against drawings", kind:"automation", owner:"Design Controller", ownerKind:"agent", initials:"DC",
   trigger:"New quotation or drawing revision", triggerKind:"event", next:"Event-based", last:"14 checked, 1 held", status:"approval", rate:100, on:true,
   what:"Compares each quotation revision with the latest AutoCAD or Revit revision and holds release where they differ.",
   why:"A drawing a revision behind the quotation is how a €2,000 change gets built wrong.",
   saved:"9 hours a month",
   steps:[["Trigger","A quotation or drawing revision arrives"],["Find","The matching order and its latest revisions"],["Check","Quotation and drawing revisions agree"],["Approval","Richard approves the drawing","gate"],["Update","Clear or hold release"]],
   runs:[["Today 07:05","38s","ok","14 checked, PF-2614 held","€0.03"],["Yesterday 07:05","34s","ok","12 checked","€0.02"]]},
  {id:"o4", name:"Station capacity check", kind:"routine", owner:"Manufacturing Agent", ownerKind:"agent", initials:"MA",
   trigger:"Weekdays, 06:55", triggerKind:"schedule", next:"Tomorrow 06:55", last:"Walls and roof over", status:"healthy", rate:100, on:true,
   what:"Checks this week's modules against each station's hours and flags anything that threatens a delivery date.",
   why:"A full station used to surface on the day a delivery slipped.",
   saved:"6 hours a month",
   steps:[["Trigger","Every weekday at 06:55"],["Find","Modules planned per station this week"],["Check","Hours against capacity"],["Draft","A crew move that protects the date"],["Approval","Paddy confirms the move","gate"]],
   runs:[["Today 06:55","21s","ok","1 station over, PF-2588 B held","€0.02"],["Yesterday 06:55","19s","ok","All stations within capacity","€0.01"]]},
  {id:"o5", name:"Deposits, variations and steel prices", kind:"routine", owner:"Commercial Agent", ownerKind:"agent", initials:"CA",
   trigger:"Weekdays, 07:00", triggerKind:"schedule", next:"Tomorrow 07:00", last:"Margin recalculated", status:"healthy", rate:97, on:true,
   what:"Checks unpaid deposits and stage payments, unapproved variations and the steel price list, and recalculates margin where costs moved.",
   why:"Steel moves faster than quotations get revised.",
   saved:"10 hours a month",
   steps:[["Trigger","Every weekday at 07:00"],["Find","Payments due and new supplier prices"],["Check","Margin on every order not yet framed"],["Draft","Payment reminders for Gráinne"],["Approval","Gráinne sends","gate"]],
   runs:[["Today 07:00","1m 06s","ok","9 orders recalculated","€0.04"],["Yesterday 07:00","58s","ok","2 deposits matched","€0.03"]]},
  {id:"o6", name:"Customer silence check", kind:"routine", owner:"Customer Success Agent", ownerKind:"agent", initials:"CS",
   trigger:"Mon, Wed, Fri 09:00", triggerKind:"schedule", next:"Fri 09:00", last:"4 updates drafted", status:"approval", rate:99, on:true,
   what:"Finds paid-up customers with no update in seven days and drafts a portal update with approved photos.",
   why:"Customers could go 8 to 10 weeks with no update after paying the deposit.",
   saved:"8 hours a month",
   steps:[["Trigger","Monday, Wednesday and Friday at 09:00"],["Find","Customers with no update in 7 days"],["Draft","A portal update with approved photos"],["Approval","Emma or Richard approves","gate"],["Send","Publish to the customer portal (simulated)","external"]],
   runs:[["Today 06:50","33s","ok","4 drafted, Noreen first","€0.02"],["Mon 09:00","29s","ok","3 drafted","€0.02"]]},
  {id:"o7", name:"Morning brief", kind:"report", owner:"Helios", ownerKind:"agent", initials:"HE",
   trigger:"Weekdays, 07:00", triggerKind:"schedule", next:"Tomorrow 07:00", last:"Delivered 07:02", status:"healthy", rate:100, on:true,
   what:"Reads every agent's overnight work and posts the three things that need Richard.",
   why:"The day used to start by opening the inbox, WhatsApp, the quotation system and the PD register.",
   saved:"9 hours a month",
   steps:[["Trigger","Every weekday at 07:00"],["Find","Overnight work from every agent"],["Check","Drop anything already handled"],["Draft","Write the brief"],["Send","Post to Briefing"]],
   runs:[["Today 07:00","24s","ok","1 brief, 3 needs","€0.02"],["Yesterday 07:00","22s","ok","1 brief","€0.02"]]},
  {id:"o8", name:"Install readiness check", kind:"task", owner:"Operations", ownerKind:"person", initials:"DH",
   trigger:"5 working days before delivery", triggerKind:"event", next:"Event-based", last:"Doherty: 2 open", status:"approval", rate:96, on:true,
   what:"Checks the pad sign-off, delivery payment, crane booking and access for every install in the next week.",
   why:"A crane on site with an unsigned pad costs a day and a lift.",
   saved:"5 hours a month",
   steps:[["Trigger","Five working days before delivery"],["Check","Pad sign-off, payment, crane and access"],["Send","Chase the subcontractor (simulated)","external"],["Approval","Dermot confirms Ready","gate"]],
   runs:[["Today 07:10","9s","ok","Doherty: 2 checks open","€0.01"],["Mon 07:10","8s","ok","1 site ready","€0.01"]]}
];

const OPS_FILTERS = [
  ["all","All"], ["routine","Agent routines"], ["automation","Automations"],
  ["report","Scheduled reports"], ["task","Recurring tasks"], ["approval","Needs approval"]
];

const WORK_SECTIONS = [
  {id:"tasks", label:"Tasks", blurb:"Everything assigned to you or your team, in one permission-filtered list.",
   views:["All tasks","Due tasks","Review","Done"], filters:["Due date","Any status","Anyone","Any due date"]},
  {id:"canvas", label:"Canvas", blurb:"Pages, sheets, trackers and files in one place, filed by customer and team.",
   views:[], filters:[]},
  {id:"signatures", label:"Signatures", blurb:"Send a contract or variation, place the fields, and watch it come back signed.",
   views:[], filters:[]},
  {id:"schedules", label:"Calendar", blurb:"Surveys, showroom visits, agent routines and time blocked for tasks, beside the list of what is next.",
   views:[], filters:[]}
];

const WORK_TASKS = [
  {id:"w1", title:"Approve Byrne drawings rev C (PF-2621)", status:"Review", priority:"High", who:"R",
   due:"Due today", late:false, client:"Byrne, Slane", day:"Today", mins:"20 mins", view:"Review"},
  {id:"w2", title:"Approve O'Sullivan drawings rev B (PF-2630)", status:"Review", priority:"High", who:"R",
   due:"Due today", late:false, client:"O'Sullivan, Clonee", day:"Today", mins:"15 mins", view:"Review"},
  {id:"w3", title:"Reassign Brennan to Laura and send the follow-up", status:"In progress", priority:"High", who:"LK",
   due:"1d overdue", late:true, client:"Brennan, Trim", day:"Today", mins:"10 mins", view:"Due tasks"},
  {id:"w4", title:"Clear Doherty pad sign-off and 30% payment", status:"In progress", priority:"High", who:"DH",
   due:"Due tomorrow", late:false, client:"Doherty, Athboy", day:"Tomorrow", mins:"30 mins", view:"Due tasks"},
  {id:"w5", title:"Upload Kavanagh drawing rev C (PF-2614)", status:"Not started", priority:"High", who:"NB",
   due:"Due today", late:false, client:"Kavanagh, Ratoath", day:"Today", mins:"1 hour", view:"Due tasks"},
  {id:"w6", title:"Chase the seven outstanding survey responses", status:"Not started", priority:"Medium", who:"EF",
   due:"Due tomorrow", late:false, client:"7 customers", day:"Tomorrow", mins:"45 mins", view:"All tasks"},
  {id:"w7", title:"Sign off last week's progress photos", status:"Done", priority:"Medium", who:"EF",
   due:"Done Monday", late:false, client:"Fitzgerald, Kells", day:"Mon", mins:"20 mins", view:"Done", done:true}
];

const WORKFLOWS = [
  {name:"Score new enquiries", state:"live", trigger:"schedule · weekdays 06:30",
   actions:[["sales.score","read"],["email.draft","write"]], lastRun:"Today 06:30",
   result:"ok", resultKind:"ok", runSummary:"14 ok",
   runs:["ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok"]},
  {name:"Check quotations against drawings", state:"live", trigger:"event · quotation or drawing revision",
   actions:[["design.compare","read"],["release.hold","write"]], lastRun:"Today 07:05",
   result:"ok", resultKind:"ok", runSummary:"14 ok",
   runs:["ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok"]},
  {name:"Customer silence check", state:"live", trigger:"schedule · Mon, Wed, Fri 09:00",
   actions:[["portal.update.draft","write"],["notify.inbox","write"]], lastRun:"Today 06:50",
   result:"ok", resultKind:"ok", runSummary:"12 ok",
   runs:["idle","ok","idle","ok","idle","ok","ok","idle","ok","idle","ok","idle","ok","ok"]},
  {name:"Station capacity check", state:"live", trigger:"schedule · weekdays 06:55",
   actions:[["factory.capacity","read"]], lastRun:"Today 06:55",
   result:"ok", resultKind:"ok", runSummary:"14 ok",
   runs:["ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok"]}
];

const SCHEDULES = [
  {id:"s1", name:"Score new enquiries", cadence:"Every weekday · 06:30", next:"Tomorrow 06:30", owner:"Sales Agent", on:true, day:1},
  {id:"s2", name:"Process completed surveys", cadence:"Every weekday · 06:40", next:"Tomorrow 06:40", owner:"Survey Coordinator", on:true, day:1},
  {id:"s3", name:"Check quotations against drawings", cadence:"Every weekday · 06:45", next:"Tomorrow 06:45", owner:"Design Controller", on:true, day:1},
  {id:"s4", name:"Station capacity check", cadence:"Every weekday · 06:55", next:"Tomorrow 06:55", owner:"Manufacturing Agent", on:true, day:1},
  {id:"s5", name:"Deposits, variations and steel prices", cadence:"Every weekday · 07:00", next:"Tomorrow 07:00", owner:"Commercial Agent", on:true, day:1},
  {id:"s6", name:"Customer silence check", cadence:"Mon, Wed, Fri · 09:00", next:"Fri 09:00", owner:"Customer Success Agent", on:true, day:4},
  {id:"s7", name:"Release check", cadence:"Every weekday · 07:05", next:"Tomorrow 07:05", owner:"Release control", on:true, day:1}
];

const WIDGET_DEFS = [["brief","Morning brief"],["inbox","Agents"],["work","My work"],["activity","Activity"],["kpi","Today's numbers"],["visits","Site surveys"]];
const WORK_WIDGETS = [
  {id:"queue", label:"My queue", value:"7", hint:"assigned to you", icon:"work", queue:"mine"},
  {id:"late", label:"Running late", value:"2", hint:"past their due date", icon:"health", queue:"overdue"},
  {id:"unassigned", label:"Unassigned", value:"1", hint:"nobody owns it yet", icon:"teams", queue:"unassigned"},
  {id:"week", label:"Next 7 days", value:"5", hint:"due this week", icon:"visits", queue:"upcoming"}
];
const PERSONALITIES = ["Straight-talking","Warm","Formal","Dry"];
const ANSWER_STYLES = ["Short answers","Show the working","Ask before acting"];
/* Every context source and every registered tool the agent could be granted:
   the builder shows the whole catalogue, grouped, rather than a sample. */
const CONTEXT_DEFS = [
  ["PD records","records","Every enquiry from first contact to handover"],
  ["Customers","records","Homeowners, contacts and sites"],
  ["Files","records","Quotations, drawings, surveys and certificates"],
  ["Tasks","work","Queues, owners, due dates"],
  ["Site surveys","work","Bookings, photos, missing information"],
  ["Approvals","work","What is waiting on a decision"],
  ["Quotations","money","Revisions read from the quotation system"],
  ["Payments","money","Deposits and stage payments"],
  ["Material costs","money","Steel and supplier price lists"],
  ["Modules","factory","Units on the line and their stations"],
  ["Installations","factory","Site readiness and handover"],
  ["Activity log","system","Every event, agent and human"]
];
const CONTEXT_SOURCES = CONTEXT_DEFS.map(c => c[0]);
const SKILL_DEFS = [
  ["Search records","read"],["Summarise activity","read"],["Read quotations","read"],
  ["Read drawings","read"],["Check permissions","read"],
  ["Draft email","write"],["Create task","write"],["Update record","write"],
  ["Book a survey","write"],["Raise approval","write"],
  ["Send email (simulated)","external"],["Send WhatsApp (simulated)","external"],["Publish portal update (simulated)","external"]
];
/* The two questions the agent asks back once it knows the job. */
const TRAIN_PHASES = [
  ["Reading the whole ontology", "3,042 PD records"],
  ["Learning how this business words things", "lead → PD record"],
  ["Researching modular home building", "12 sources"],
  ["Writing its own system prompt", "1,240 tokens"]
];
const BRIEF_QUESTIONS = [
  {title:"What should it cover?", sub:"Pick as many as you like. We can refine it later.",
   options:[["Calendar","Surveys, showroom visits and meetings"],["Email","Unread and actionable enquiries"],
            ["Records","PD records that moved since yesterday"],["Money","Deposits, stage payments and margin"],
            ["Something else","Tell me in the next message"]]},
  {title:"When should it land?", sub:"One is enough to start.",
   options:[["Every morning 07:00","Before the floor walk"],["Weekdays 08:00","Monday to Friday only"],
            ["Only when something changes","Event-driven, no noise"],["On demand","When you ask for it"]]}
];

/* The words under a name, keyed to the same state the face lights with. */
const STATE_LABELS = {working:"working", thinking:"thinking", waiting:"waiting on you",
  complete:"up to date", attention:"needs you", idle:"idle"};

/* Every agent is a ball with two eyes (components/AgentFace.tsx); this picks its eyes.
   The ids are the ones agents already store, from when they named an outline. */
const FACE_SHAPES = [
  ["crown-pebble","Steady eyes"],["executive-capsule","Round eyes"],["shield","Keen eyes"],
  ["glass-visor","Visor"],["control-cube","Square eyes"],["low-dome","Smiling eyes"],
  ["offset-pebble","Soft eyes"],["rim-capsule","Narrow eyes"],["wide-eyed","Wide eyes"],
  ["precision-brow","Lidded eyes"],["tall-unit","Small eyes"],["soft-asymmetric","One eye"]
];
/* Agent colours. Each pair is [deep, name, shell]: the shell is the bright body
   every theme shows, the deep tone draws the eyes. The first value is the id an
   agent stores. The badge on the shoulder keeps the state, cut out from the body. */
const FACE_TINTS = [
  ["#191c1f","Lemon","#ffd35c"],["#1b2430","Sky","#5eaefc"],["#241b2e","Violet","#a98bff"],
  ["#2a2118","Tangerine","#ff9f5a"],["#16241f","Mint","#4fdaa0"],["#2b1b1e","Coral","#ff7b8f"],
  ["#10282a","Teal","#38cfd0"],["#1f2a10","Lime","#b5e655"]
];

/* ---- ontology graph: generation, Dijkstra traversal, canvas render ---- */
const CLUSTERS = [
  ["Customers",     "#c8f04b", 0.00, 0.62, 46],
  ["PD records",    "#6ad0f0", 0.90, 0.70, 52],
  ["Drawings",      "#b06cf0", 1.75, 0.66, 58],
  ["Quotations",    "#f0c04b", 2.55, 0.72, 44],
  ["Payments",      "#f0567f", 3.35, 0.60, 38],
  ["Site surveys",  "#5fe0a8", 4.15, 0.70, 40],
  ["Modules",       "#f0803a", 4.95, 0.64, 30],
  ["Installations", "#5f7cf0", 5.65, 0.72, 34]
];


function mulberry(seed){
  return function(){
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

/* Hub-and-spoke clusters around a dense phyllotaxis core, in unit space
   (-1..1 on both axes) so the layout is resolution independent. */
const _hexCache = {};
function hexRGB(hex){
  if (_hexCache[hex]) return _hexCache[hex];
  const h = hex.replace("#", "");
  const v = [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  _hexCache[hex] = v;
  return v;
}


function buildGraph(){
  const rnd = mulberry(20260902);
  const nodes = [], edges = [], adj = [];
  const add = (x, y, z, r, cluster, kind) => {
    nodes.push({x, y, z, r, cluster, kind}); adj.push([]); return nodes.length - 1;
  };
  const link = (a, b) => {
    const dx = nodes[a].x - nodes[b].x, dy = nodes[a].y - nodes[b].y, dz = nodes[a].z - nodes[b].z;
    const w = Math.sqrt(dx * dx + dy * dy + dz * dz) + 0.004;
    const id = edges.length;
    edges.push({a, b, w});
    adj[a].push([b, w, id]); adj[b].push([a, w, id]);
  };

  // the core is a filled sphere on a Fibonacci lattice, not a disc
  const CORE = 880, coreIds = [];
  for (let i = 0; i < CORE; i++){
    const t = (i + 0.5) / CORE;
    const phi = Math.acos(1 - 2 * t);
    const theta = i * 2.39996;
    const shell = 0.16 + 0.28 * Math.pow(rnd(), 0.5);
    const grade = rnd();
    coreIds.push(add(
      Math.sin(phi) * Math.cos(theta) * shell * 1.04,
      Math.cos(phi) * shell * 0.96,
      Math.sin(phi) * Math.sin(theta) * shell,
      grade < 0.06 ? 3.4 + rnd() * 1.4 : grade < 0.3 ? 2.1 + rnd() * 0.7 : 1.0 + rnd() * 0.8, 0, "core"));
  }
  // lattice neighbours plus a mesh of chords, so the sphere reads as a volume
  for (let i = 1; i < coreIds.length; i++){
    link(coreIds[i], coreIds[i - 1]);
    if (i >= 13) link(coreIds[i], coreIds[i - 13]);
    if (i >= 21 && i % 2 === 0) link(coreIds[i], coreIds[i - 21]);
    if (i >= 34 && i % 3 === 0) link(coreIds[i], coreIds[i - 34]);
    if (i >= 55 && i % 4 === 0) link(coreIds[i], coreIds[i - 55]);
    if (i >= 89 && i % 5 === 0) link(coreIds[i], coreIds[i - 89]);
    if (i % 6 === 0) link(coreIds[i], coreIds[Math.floor(rnd() * coreIds.length)]);
  }

  // a mid shell between the nucleus and the lobes: the layer that makes it
  // read as a network rather than a ball with satellites
  const MID = 560, midIds = [];
  for (let i = 0; i < MID; i++){
    const t = (i + 0.5) / MID;
    const phi = Math.acos(1 - 2 * t), theta = i * 2.39996 + 0.7;
    const d = 0.52 + 0.16 * Math.pow(rnd(), 0.6);
    const g2 = rnd();
    midIds.push(add(
      Math.sin(phi) * Math.cos(theta) * d * 1.02,
      Math.cos(phi) * d * 0.96,
      Math.sin(phi) * Math.sin(theta) * d,
      g2 < 0.05 ? 2.6 + rnd() * 1.0 : g2 < 0.3 ? 1.6 + rnd() * 0.6 : 0.8 + rnd() * 0.7, 0, "core"));
  }
  for (let i = 0; i < midIds.length; i++){
    if (i >= 1) link(midIds[i], midIds[i - 1]);
    if (i >= 17) link(midIds[i], midIds[i - 17]);
    if (i >= 29 && i % 2 === 0) link(midIds[i], midIds[i - 29]);
    // radial spokes tying the shell to the nucleus
    if (i % 2 === 0) link(midIds[i], coreIds[Math.floor(rnd() * coreIds.length)]);
    if (i % 9 === 0) link(midIds[i], coreIds[Math.floor(rnd() * coreIds.length)]);
  }

  // clusters ride a sphere: each hub gets its own latitude as well as longitude
  const hubs = [], clusterLeaves = [];
  const onSphere = (lon, lat, d0) => { const d = d0 * 1.22;
    return [Math.cos(lat) * Math.cos(lon) * d * 1.02, Math.sin(lat) * d * 0.96, Math.cos(lat) * Math.sin(lon) * d]; };
  CLUSTERS.forEach((c, ci) => {
    const [, , ang, dist, leaves] = c;
    const lat = (ci % 2 ? 1 : -1) * (0.26 + rnd() * 0.5);
    const wob = 1.06 + rnd() * 0.16;
    const hp = onSphere(ang, lat, dist * wob);
    const hub = add(hp[0], hp[1], hp[2], 5.4, ci, "hub");
    hubs.push(hub);
    const mine = [];
    clusterLeaves.push(mine);
    for (let k = 0; k < 3; k++) link(hub, coreIds[Math.floor(rnd() * coreIds.length)]);
    for (let k = 0; k < 5; k++) link(hub, midIds[Math.floor(rnd() * midIds.length)]);

    const subs = 5 + Math.floor(rnd() * 4);
    const subIds = [];
    for (let s = 0; s < subs; s++){
      const sa = ang + (rnd() - 0.5) * 0.52, sl = lat + (rnd() - 0.5) * 0.3;
      const sd = dist + 0.08 + rnd() * 0.18;
      const sp = onSphere(sa, sl, sd);
      const sub = add(sp[0], sp[1], sp[2], 3.2, ci, "sub");
      subIds.push(sub);
      link(sub, hub);
      if (s > 0 && rnd() < 0.7) link(sub, subIds[s - 1]);
      const fan = Math.floor((leaves * 7.4) / subs);
      const spread = 0.17 + rnd() * 0.2;
      let prev = -1;
      for (let l = 0; l < fan; l++){
        const la = sa + (rnd() - 0.5) * spread * 2 + (rnd() - 0.5) * 0.06;
        const ll = sl + (rnd() - 0.5) * spread * 1.1;
        const ld = sd + 0.03 + Math.pow(rnd(), 0.8) * 0.17;
        const lp = onSphere(la, ll, ld);
        const lg = rnd();
        const leaf = add(lp[0], lp[1], lp[2],
          lg < 0.08 ? 2.8 + rnd() * 1.2 : lg < 0.34 ? 1.8 + rnd() * 0.6 : 1.0 + rnd() * 0.7, ci, "leaf");
        link(leaf, sub);
        mine.push(leaf);
        if (rnd() < 0.14) link(leaf, hub);
        if (prev >= 0 && rnd() < 0.34) link(leaf, prev);
        if (rnd() < 0.16) link(leaf, midIds[Math.floor(rnd() * midIds.length)]);
        prev = leaf;
      }
    }
  });
  // far satellites hanging off the outer leaves
  CLUSTERS.forEach((c, ci) => {
    const [, , ang, dist] = c;
    for (let s = 0; s < 7; s++){
      const sa = ang + (rnd() - 0.5) * 1.5, sl = (rnd() - 0.5) * 1.3;
      const sd = dist + 0.42 + rnd() * 0.22;
      const ap = onSphere(sa, sl, sd);
      const anchor = add(ap[0], ap[1], ap[2], 2.4, ci, "sub");
      link(anchor, hubs[ci]);
      const n = 14 + Math.floor(rnd() * 18);
      for (let l = 0; l < n; l++){
        const la = sa + (rnd() - 0.5) * 0.9, ll = sl + (rnd() - 0.5) * 0.7;
        const ld = sd + 0.02 + Math.pow(rnd(), 0.8) * 0.18;
        const p = onSphere(la, ll, ld);
        const leaf = add(p[0], p[1], p[2], 0.8 + rnd() * 0.9, ci, "leaf");
        link(leaf, anchor);
        clusterLeaves[ci].push(leaf);
      }
    }
  });

  // two hub rings and long chords across the sphere
  hubs.forEach((h, i) => {
    link(h, hubs[(i + 1) % hubs.length]);
    link(h, hubs[(i + 2) % hubs.length]);
    if (i % 3 === 0) link(h, hubs[(i + 4) % hubs.length]);
  });
  // neighbouring clusters share records, so their leaves cross-link
  for (let ci = 0; ci < clusterLeaves.length; ci++){
    const a = clusterLeaves[ci], b = clusterLeaves[(ci + 1) % clusterLeaves.length];
    const n = 26 + Math.floor(rnd() * 16);
    for (let k = 0; k < n; k++){
      link(a[Math.floor(rnd() * a.length)], b[Math.floor(rnd() * b.length)]);
    }
    // and a good number reach right across to the far side
    for (let k = 0; k < 12; k++){
      const far = clusterLeaves[(ci + 3) % clusterLeaves.length];
      link(a[Math.floor(rnd() * a.length)], far[Math.floor(rnd() * far.length)]);
    }
    for (let k = 0; k < 8; k++){
      const far = clusterLeaves[(ci + 4) % clusterLeaves.length];
      link(a[Math.floor(rnd() * a.length)], far[Math.floor(rnd() * far.length)]);
    }
  }

  let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9, minZ = 1e9, maxZ = -1e9;
  for (const n of nodes){
    if (n.x < minX) minX = n.x; if (n.x > maxX) maxX = n.x;
    if (n.y < minY) minY = n.y; if (n.y > maxY) maxY = n.y;
    if (n.z < minZ) minZ = n.z; if (n.z > maxZ) maxZ = n.z;
  }
  const bounds = {minX, maxX, minY, maxY, cx:(minX + maxX) / 2, cy:(minY + maxY) / 2,
    cz:(minZ + maxZ) / 2, w:maxX - minX, h:maxY - minY, d:maxZ - minZ,
    radius: Math.max(maxX - minX, maxY - minY, maxZ - minZ) / 2,
    reach: nodes.reduce((m, n) => Math.max(m, Math.sqrt(n.x * n.x + n.y * n.y + n.z * n.z)), 0)};
  return {nodes, edges, adj, hubs, coreIds, bounds};
}

export {
  INK,
  BODY,
  DIM,
  FAINT,
  LIME,
  GREEN,
  AMBER,
  RED,
  NEUTRAL,
  MONO,
  ICONS,
  REC_SECTIONS,
  CONTACTS,
  FILE_TREE,
  ONTO_NODES,
  ONTO_EDGES,
  REC_TEMPLATES,
  REC_TEMPLATE_CATS,
  PEOPLE,
  ROLE_LEVELS,
  PERM_KEYS,
  GRANT_DEFS,
  ROLE_SCOPES,
  DEFAULT_PERMS,
  INTEGRATIONS,
  BG_DEFS,
  THEMES,
  ADMIN_ICONS,
  ADMIN_CARDS,
  ADMIN_GROUPS,
  ADMIN_CHOICES,
  SRC_TINT,
  SRC_ABBR,
  DATA_EVENTS,
  PEOPLE_EVENTS,
  AI_EVENTS,
  STREAM_DEFS,
  NAV,
  OWNER,
  NOTIFY,
  TEAM_TODAY,
  GEO,
  ITEMS,
  ORDER,
  ANSWERS,
  synthesizeCustomArea,
  pickAnswer,
  ORGS,
  TEAMS,
  LOCATIONS,
  AGENT_DEFS,
  KPI_DEFS,
  ASPECT_DEFS,
  ASPECT_ACTIVITY,
  FILTER_GROUPS,
  DASHBOARD_IDEAS,
  OPS_DEFS,
  OPS_FILTERS,
  WORK_SECTIONS,
  WORK_TASKS,
  WORKFLOWS,
  SCHEDULES,
  WIDGET_DEFS,
  WORK_WIDGETS,
  PERSONALITIES,
  ANSWER_STYLES,
  CONTEXT_DEFS,
  CONTEXT_SOURCES,
  SKILL_DEFS,
  TRAIN_PHASES,
  BRIEF_QUESTIONS,
  STATE_LABELS,
  FACE_SHAPES,
  FACE_TINTS,
  CLUSTERS,
  mulberry,
  _hexCache,
  hexRGB,
  buildGraph
};
