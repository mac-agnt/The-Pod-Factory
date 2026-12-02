/* Seed data for Work › Canvas (pages, sheets, trackers, pipelines and files).
   Re-skin per client like data.js: names, folders, people and contents.
   The Pod Factory, Dunshaughlin. Every price and figure here is synthetic demo data. */

/* People who own or edit things. "me" is whoever is signed in. */
export const CANVAS_PEOPLE = {
  me:       {name:"Richard", short:"Me", initials:"R", tint:"var(--accent)"},
  laura:    {name:"Laura Keane", short:"Laura Keane", initials:"LK", tint:"#9fd6f0"},
  emma:     {name:"Emma Farrell", short:"Emma Farrell", initials:"EF", tint:"#a8e0c0"},
  niall:    {name:"Niall Brady", short:"Niall Brady", initials:"NB", tint:"#e2a08c"},
  paddy:    {name:"Paddy Reilly", short:"Paddy Reilly", initials:"PR", tint:"#e6c78a"},
  ciaran:   {name:"Ciarán Moran", short:"Ciarán Moran", initials:"CM", tint:"#c8b4f0"},
  grainne:  {name:"Gráinne Walsh", short:"Gráinne Walsh", initials:"GW", tint:"#f0c48a"},
  uploaded: {name:"Uploaded", short:"Uploaded", initials:"", tint:""},
  signed:   {name:"Signatures", short:"Signatures", initials:"", tint:""}
};

export const CANVAS_FOLDERS = [
  {id:"customers", name:"Customers", parent:null},
  {id:"kavanagh", name:"Kavanagh, Ratoath (PF-2614)", parent:"customers"},
  {id:"byrne", name:"Byrne, Slane (PF-2621)", parent:"customers"},
  {id:"doherty", name:"Doherty, Athboy (PF-2577)", parent:"customers"},
  {id:"os", name:"Company OS", parent:null},
  {id:"sales", name:"Sales and showroom", parent:"os"},
  {id:"surveys", name:"Surveys", parent:"os"},
  {id:"commercial", name:"Commercial", parent:"os"},
  {id:"factory", name:"Factory", parent:null},
  {id:"line", name:"Swedish line (proposed)", parent:"factory"},
  {id:"installs", name:"Installations", parent:"factory"},
  {id:"subs", name:"Subcontractors", parent:null},
  {id:"signed", name:"Signed documents", parent:null},
  {id:"templates", name:"Templates", parent:null}
];

/* kind: page | sheet | tracker | pipeline | pdf | image | file
   access: me (only me) | people (n people) | company | public (link) | records
   ago: minutes since the last activity. live: who has it open right now. */
export const CANVAS_DOCS = [
  {id:"d-line", title:"Swedish line commissioning plan (proposed)", kind:"page", folder:"line", owner:"paddy", access:"people", people:4, ago:45, shared:true, live:["paddy","niall"], starred:true},
  {id:"d-delivery", title:"Delivery tracker", kind:"tracker", folder:"installs", owner:"paddy", access:"company", ago:90, shared:true, live:["paddy"], starred:true},
  {id:"d-prices", title:"Supplier price tracker (steel, windows, cladding)", kind:"sheet", folder:"commercial", owner:"grainne", access:"people", people:3, ago:60 * 3, shared:true, starred:true},
  {id:"d-showroom", title:"2027 showroom calendar", kind:"tracker", folder:"sales", owner:"laura", access:"company", ago:60 * 20, shared:true},
  {id:"d-survey-check", title:"Survey checklist", kind:"page", folder:"surveys", owner:"ciaran", access:"company", ago:60 * 26, shared:true},
  {id:"d-pipeline", title:"Sales pipeline, high intent", kind:"pipeline", folder:"sales", owner:"laura", access:"company", ago:60 * 4, shared:true},
  {id:"d-kavanagh", title:"Kavanagh variation notes", kind:"page", folder:"kavanagh", owner:"me", access:"people", people:3, ago:60 * 2},
  {id:"d-capacity", title:"Station capacity this week", kind:"sheet", folder:"factory", owner:"paddy", access:"company", ago:60 * 5, shared:true},
  {id:"d-doherty", title:"Doherty install readiness", kind:"page", folder:"doherty", owner:"emma", access:"people", people:4, ago:60 * 6, shared:true},
  {id:"f-byrne-c", title:"Byrne drawings rev C.pdf", kind:"pdf", folder:"byrne", owner:"uploaded", access:"records", ago:60 * 24 * 2, size:"3.8 MB", pages:6,
   body:["General arrangement, elevations and room layout for PF-2621, a 3-4 bed House in Slane, at revision C.",
     "Revision C adds a utility room and a second bathroom, agreed at the showroom. It matches quotation revision C at €238,400.",
     "Exported from Revit by Niall Brady. Waiting on Richard's approval before the order can be released."]},
  {id:"f-kavanagh-b", title:"Kavanagh drawings rev B.pdf", kind:"pdf", folder:"kavanagh", owner:"uploaded", access:"records", ago:60 * 24 * 58, size:"3.1 MB", pages:5,
   body:["Pod 72 three bed for Aoife and Mark Kavanagh, Ratoath, at revision B with the kitchen upgrade.",
     "Superseded once revision C adds the second patio door and two external sockets. Manufacturing starts from revision C only."]},
  {id:"f-mfc-prices", title:"MFC section price list.pdf", kind:"pdf", folder:"commercial", owner:"uploaded", access:"records", ago:60 * 14, size:"410 KB", pages:3,
   body:["Section prices from MFC, applying to orders not yet framed from the first of next month.",
     "Average change across the sections The Pod Factory uses is +6.2%. Nine open orders are not yet framed."]},
  {id:"f-subs-insurance", title:"Subcontractor insurance certificates 2026.pdf", kind:"pdf", folder:"subs", owner:"uploaded", access:"records", ago:60 * 24 * 4, size:"1.6 MB", pages:6,
   body:["Public liability and employer's liability certificates for Mulligan Groundworks, Hennessy Crane Hire and Quinn Electrical.",
     "Quinn Electrical's certificate expired two days ago. Their renewed certificate is needed before the next ESB connection is booked."]},
  {id:"f-signed-mulligan", title:"Mulligan Groundworks subcontract 2027 (signed).pdf", kind:"pdf", folder:"signed", owner:"signed", access:"records", ago:60 * 24 * 8, size:"260 KB", pages:3,
   body:["Groundworks subcontract between The Pod Factory and Mulligan Groundworks for 2027. Signed by Dermot Hughes and Mulligan Groundworks.",
     "Pads are signed off in Pulse with level readings and photos at least three working days before delivery."]},
  {id:"f-signed-hennessy", title:"Hennessy Crane Hire lift agreement (signed).pdf", kind:"pdf", folder:"signed", owner:"signed", access:"records", ago:60 * 24 * 13, size:"198 KB", pages:2,
   body:["Crane hire and lift plan agreement for 2027. Signed by Hennessy Crane Hire and Richard."]},
  {id:"f-signed-mfc", title:"MFC steel frame supply agreement 2027 (signed).pdf", kind:"pdf", folder:"signed", owner:"signed", access:"records", ago:60 * 24 * 29, size:"240 KB", pages:3,
   body:["Frame supply agreement between MFC and The Pod Factory for 2027. Signed by MFC and Richard.",
     "Section prices follow MFC's published list, applied to orders not yet framed."]},
  {id:"d-tpl-survey", title:"Site survey form", kind:"page", folder:"templates", owner:"ciaran", access:"company", ago:60 * 24 * 41, shared:true},
  {id:"d-tpl-update", title:"Customer progress update", kind:"page", folder:"templates", owner:"emma", access:"company", ago:60 * 24 * 30, shared:true},
  {id:"d-tpl-costing", title:"Variation costing sheet", kind:"sheet", folder:"templates", owner:"me", access:"company", ago:60 * 24 * 48},
  {id:"b-showroom-26", title:"2026 showroom calendar", kind:"page", folder:"sales", owner:"laura", access:"company", ago:60 * 24 * 9, binned:true, shared:true}
];

/* Page contents. Each block: [type, text, checked]. Types: h1 h2 h3 p bullet number todo quote callout divider */
export const CANVAS_PAGES = {
  "d-line": [
    ["callout","Proposed. The stations below are demo stages for planning, not confirmed details of the Swedish line. Everything here is to be agreed with the supplier."],
    ["h2","Why the line"],
    ["p","The ambition is 150 to 200 buildings a year. Today's bays and crews cap us well below that. The line lets the same team build more modules a week without a large admin team behind it."],
    ["h2","Proposed stations"],
    ["number","Steel framing"],
    ["number","Floor assembly"],
    ["number","Walls and roof"],
    ["number","Electrical and plumbing"],
    ["number","Insulation"],
    ["number","Finishing"],
    ["number","Quality inspection"],
    ["number","Dispatch"],
    ["h2","Questions for the supplier call"],
    ["todo","What station complete signal can the control system send to Pulse", false],
    ["todo","Line speed per module type, Pod 52 against a 3-4 bed House", false],
    ["todo","Training plan for the walls and roof crew", false],
    ["todo","Floor space and power at Unit 1", true],
    ["h2","Commissioning"],
    ["todo","Run old bays and the line side by side for the first four weeks", false],
    ["todo","Paddy signs off each station before it takes a customer module", false],
    ["p","Owner: Paddy Reilly. Niall Brady checks drawings and job cards carry over to each station."]
  ],
  "d-survey-check": [
    ["p","Fill this in on the tablet on site. Photos attach to the PD record. The Survey Coordinator reads it the moment you submit."],
    ["h2","Site"],
    ["todo","Eircode and a pin on the map", false],
    ["todo","Lane width at the narrowest point, photo with a tape", false],
    ["todo","Overhead lines and trees within 10 m of the crane position", false],
    ["todo","Ground conditions and slope across the pad", false],
    ["h2","Services"],
    ["todo","ESB connection point and distance", false],
    ["todo","Water, foul and storm, with distances", false],
    ["h2","Customer"],
    ["todo","Model and layout confirmed, any changes noted", false],
    ["todo","Planning status and conditions", false],
    ["todo","Access needs, level access if asked", false],
    ["callout","Missing items are what make responses take 7 to 10 days. The target is two."]
  ],
  "d-kavanagh": [
    ["callout","PF-2614 is not released. Any change now needs a quotation revision and a matching drawing revision before release."],
    ["h2","What they asked for"],
    ["p","Aoife asked on WhatsApp for a second 1.8 m sliding patio door to bedroom 1 and two weatherproof sockets on the deck."],
    ["h2","Steps"],
    ["todo","Laura prices it in the quotation system, rev C, €2,000", true],
    ["todo","Niall updates the drawings to rev C", false],
    ["todo","Richard approves drawing rev C", false],
    ["todo","Aoife and Mark sign the variation", false],
    ["todo","Release to the factory once every check passes", false],
    ["p","No delivery date is promised in any message until production confirms it."]
  ],
  "d-doherty": [
    ["callout","Due on site in three working days. Two checks are open."],
    ["h2","Readiness"],
    ["todo","Crane booked with Hennessy Crane Hire", true],
    ["todo","Narrow lane, crane on road, Garda notified", true],
    ["todo","Foundation pad sign-off from Mulligan Groundworks", false],
    ["todo","30% delivery payment received", false],
    ["todo","Module B finished and through quality inspection", true],
    ["p","Dermot Hughes leads the install with Ronan Tighe."]
  ],
  "d-tpl-survey": [
    ["p","Fill this in on site. Photos go on the PD record."],
    ["h2","Site"],
    ["bullet","Address, Eircode and access notes"],
    ["bullet","Lane width and crane position"],
    ["h2","Services"],
    ["bullet","ESB, water and drainage"],
    ["h2","Recommendation"],
    ["p","Model, any changes, and anything the office needs before quoting."]
  ],
  "d-tpl-update": [
    ["p","Plain words. Facts from the record only. No delivery date until production confirms it."],
    ["h2","Where your home is"],
    ["p","The station it has finished and the one it is on now."],
    ["h2","Photos"],
    ["p","Two approved photos from this week."],
    ["h2","What happens next"],
    ["p","The next station, and who to contact with questions."]
  ],
  "b-showroom-26": [
    ["p","Showroom open on the first and third Saturday of each month, 10:00 to 16:00."]
  ],
  "t-meeting": [
    ["p","Date, time and who was there."],
    ["h2","Decisions"],
    ["bullet",""],
    ["h2","Actions"],
    ["todo","", false]
  ]
};

/* Sheets. rows: first row first; strings starting with = are formulas.
   fmt: per-column number format (eur | pct). bold: 1-based rows drawn bold. */
export const CANVAS_SHEETS = {
  "d-prices": [
    {name:"Steel", widths:{A:220}, fmt:{B:"eur", C:"eur", D:"pct"}, bold:[1, 7],
     rows:[
       ["Section","Last list","New list","Change"],
       ["C section 100 x 50","18.40","19.60","=C2/B2-1"],
       ["C section 150 x 50","24.10","25.50","=C3/B3-1"],
       ["Z purlin 150","21.80","23.20","=C4/B4-1"],
       ["Track 100","9.60","10.15","=C5/B5-1"],
       [],
       ["Average","","","=AVERAGE(D2:D5)"]
     ]},
    {name:"Windows", widths:{A:220}, fmt:{B:"eur", C:"eur", D:"pct"}, bold:[1],
     rows:[
       ["Item","Last quote","Current","Change"],
       ["Sliding patio door 1.8 m","1840","1890","=C2/B2-1"],
       ["Casement window 1.2 x 1.2","420","426","=C3/B3-1"],
       ["Front door, composite","1260","1260","=C4/B4-1"]
     ]},
    {name:"Cladding", widths:{A:220}, fmt:{B:"eur", C:"eur", D:"pct"}, bold:[1],
     rows:[
       ["Item","Last quote","Current","Change"],
       ["Timber cladding, per m²","68","71","=C2/B2-1"],
       ["Fibre cement board, per m²","54","54","=C3/B3-1"],
       ["Render system, per m²","49","52","=C4/B4-1"]
     ]}
  ],
  "d-capacity": [
    {name:"This week", widths:{A:200}, fmt:{}, bold:[1],
     rows:[
       ["Station","Modules due","Capacity","Over"],
       ["Steel framing","3","4","=MAX(0,B2-C2)"],
       ["Floor assembly","3","4","=MAX(0,B3-C3)"],
       ["Walls and roof","4","3","=MAX(0,B4-C4)"],
       ["Electrical and plumbing","3","3","=MAX(0,B5-C5)"],
       ["Insulation","2","4","=MAX(0,B6-C6)"],
       ["Finishing","3","3","=MAX(0,B7-C7)"]
     ]}
  ],
  "d-tpl-costing": [
    {name:"Variation", widths:{A:210}, fmt:{B:"eur", D:"eur"}, bold:[1, 7],
     rows:[
       ["Line","Unit cost","Qty","Total"],
       ["Materials","0","1","=B2*C2"],
       ["Factory labour, hours","0","0","=B3*C3"],
       ["Drawing revision","0","1","=B4*C4"],
       ["Site work","0","1","=B5*C5"],
       [],
       ["Variation total","","","=SUM(D2:D5)"]
     ]}
  ]
};

/* Trackers and pipelines. who: a key of CANVAS_PEOPLE. value: euro, pipelines only. */
export const CANVAS_BOARDS = {
  "d-delivery": {view:"table",
    columns:[{id:"todo", name:"In production"},{id:"doing", name:"Readiness checks"},{id:"done", name:"Ready to deliver"}],
    cards:[
      {id:"v1", title:"Doherty, Athboy, PF-2577: pad sign-off and 30% payment open", col:"doing", who:"emma", due:"3 working days", tag:"High"},
      {id:"v2", title:"Fitzgerald, Kells, PF-2609: module A at electrical and plumbing", col:"todo", who:"paddy", due:"16 working days", tag:"Medium"},
      {id:"v3", title:"McCormack, Dunboyne, PF-2588: module B held at walls and roof", col:"todo", who:"paddy", due:"Date at risk", tag:"High"},
      {id:"v4", title:"Kavanagh, Ratoath, PF-2614: waiting on variation and rev C", col:"todo", who:"niall", due:"Before May", tag:"Medium"},
      {id:"v5", title:"Crane booked for Athboy with Hennessy", col:"done", who:"emma", due:"Done", tag:"Low"}
    ]},
  "d-showroom": {view:"table",
    columns:[{id:"todo", name:"Planned"},{id:"doing", name:"Confirmed"},{id:"done", name:"Done"}],
    cards:[
      {id:"s1", title:"January open day, Pod 72 and Pod 52 on show", col:"doing", who:"laura", due:"Sat 9 Jan", tag:"High"},
      {id:"s2", title:"February open day, 3-4 bed House walk-through", col:"todo", who:"laura", due:"Sat 6 Feb", tag:"Medium"},
      {id:"s3", title:"Spring weekend with factory tours", col:"todo", who:"paddy", due:"March", tag:"High"},
      {id:"s4", title:"Canva invitations for the January list", col:"todo", who:"emma", due:"15 Dec", tag:"Medium"},
      {id:"s5", title:"Book the 2027 dates in the showroom diary", col:"done", who:"laura", due:"Done", tag:"Low"}
    ]},
  "d-pipeline": {view:"board",
    columns:[{id:"new", name:"Enquiry"},{id:"quoted", name:"Survey"},{id:"talks", name:"Quoted"},{id:"won", name:"Deposit paid"}],
    cards:[
      {id:"p1", title:"Hazel Duffy, Pod 72", col:"new", who:"laura", due:"Showroom offered", value:186000},
      {id:"p2", title:"Brennan, Trim, PD-26-2871", col:"new", who:"laura", due:"6 days quiet", value:189500},
      {id:"p3", title:"Gilsenan, Cavan, PD-26-2862", col:"quoted", who:"laura", due:"Findings to send", value:229800},
      {id:"p4", title:"Lynch, Navan, PD-26-2790", col:"quoted", who:"ciaran", due:"Survey today", value:146200},
      {id:"p5", title:"Tierney, Mullingar, PD-26-2855", col:"talks", who:"laura", due:"Questions open", value:181200},
      {id:"p6", title:"O'Sullivan, Clonee, PD-26-2630", col:"won", who:"niall", due:"Drawings rev B", value:183900}
    ]}
};

/* The template gallery. from: a seeded doc whose contents the template copies. */
export const CANVAS_TEMPLATES = [
  {id:"t-page", kind:"page", title:"Blank page", sub:"Write anything. Type / for blocks", blank:true},
  {id:"t-sheet", kind:"sheet", title:"Blank sheet", sub:"Formulas, totals, tabs", blank:true},
  {id:"t-tracker", kind:"tracker", title:"Blank tracker", sub:"Table and board views", blank:true},
  {id:"t-pipeline", kind:"pipeline", title:"Blank pipeline", sub:"Stages you drag cards through", blank:true},
  {id:"t-meeting", kind:"page", title:"Meeting notes", sub:"Who was there, decisions, actions", from:"t-meeting"},
  {id:"t-survey", kind:"page", title:"Site survey", sub:"Site, services, recommendation", from:"d-tpl-survey"},
  {id:"t-update", kind:"page", title:"Customer progress update", sub:"Where the home is, photos, what's next", from:"d-tpl-update"},
  {id:"t-costing", kind:"sheet", title:"Variation costing", sub:"Materials, labour and a total", from:"d-tpl-costing"},
  {id:"t-capacity", kind:"sheet", title:"Station capacity", sub:"Modules due against capacity", from:"d-capacity"},
  {id:"t-delivery", kind:"tracker", title:"Delivery tracker", sub:"Production, checks, ready", from:"d-delivery"},
  {id:"t-sales", kind:"pipeline", title:"Sales pipeline", sub:"Enquiry to deposit, with values", from:"d-pipeline"}
];
