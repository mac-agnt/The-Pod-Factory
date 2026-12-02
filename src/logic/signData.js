/* Signatures (Work › Signatures): seed data for the e-sign tab.
   Re-skin per client like data.js: people, documents and wording all live here.
   The Pod Factory, part of MFC Modular Group. Every name, price and figure is synthetic demo data,
   and every signature here is simulated.
   Times are minutes before the page loads, so the demo always reads as recent. */

const D = 1440, H = 60;

/* Who is signed in. Envelopes with this email show "Your turn to sign". */
export const SIGN_ME = { name: "Richard", email: "richard@thepodfactory.ie" };

/* One colour per signer, in the order they are added. Muted enough to read on dark and light. */
export const SIGN_COLORS = ["#5b8def", "#d98a3a", "#a07ad6", "#2fa39a"];

/* Shown in the audit trail next to each signer's IP. */
export const SIGN_WHERE = "Dunshaughlin, IE";

/* Closing clauses every seeded document shares. */
export const SIGN_COMMON_CLAUSES = [
  ["Notices", "Notices under this document are given in writing to the addresses above, or by email to the named contacts, and take effect on the next working day."],
  ["Entire agreement", "This document is the whole agreement between the parties on its subject. It replaces any earlier understanding, written or spoken."],
  ["Governing law", "This document is governed by the laws of Ireland. The parties submit to the jurisdiction of the Irish courts."]
];

/* Documents render as real pages. `sides` label the two signature columns; `org`/`addr` set the letterhead.
   With no `org`, the letterhead is The Pod Factory's own. */
export const SIGN_DOCS = {
  "variation": {
    title: "Variation Order 2, PF-2614", ref: "PF-2614-VO2",
    intro: "This variation is made between The Pod Factory, Unit 1, Ballymurphy, Dunshaughlin, Co. Meath, A85 XV12 (“The Pod Factory”) and Aoife and Mark Kavanagh of Ratoath, Co. Meath (“the Customer”). It varies order PF-2614 for a Pod 72 three bed home.",
    sides: ["For The Pod Factory", "The Customer"],
    clauses: [
      ["Change", "Add a 1.8 m sliding patio door to bedroom 1 and two weatherproof external sockets on the deck, as requested by the Customer."],
      ["Price", "€2,000 including VAT, taken from quotation revision C. The new contract total is €198,500."],
      ["Drawings", "The change is shown on drawing revision C, which replaces revision B. Manufacturing starts from revision C only."],
      ["Programme", "The order is released to the factory once this variation and drawing revision C are both signed. No delivery date is changed by this document."],
      ["Payment", "The variation is added to the final payment. The 50% deposit already paid is unchanged."]
    ]
  },
  "drawings": {
    title: "Drawing Approval, Revision C, PF-2621", ref: "PF-2621-DWG-C",
    intro: "This approval is made between The Pod Factory and Fergal and Orla Byrne of Slane, Co. Meath (“the Customer”) for order PF-2621, a 3-4 bed House.",
    sides: ["Approved for The Pod Factory", "The Customer"],
    clauses: [
      ["Drawings approved", "General arrangement, elevations and room layout at revision C, which add a utility room and a second bathroom."],
      ["Quotation", "Revision C of the quotation, €238,400 including VAT, matches these drawings line for line."],
      ["Manufacturing", "Once both parties sign, the order may be released to the factory. Any later change needs a new variation and a new drawing revision."],
      ["Planning", "The drawings remain within the approved planning permission. The Customer keeps the grant and any conditions on file."]
    ]
  },
  "quotation": {
    title: "Quotation Acceptance, PD-26-2855", ref: "PD-26-2855-QA",
    intro: "Quotation for Róisín Tierney of Mullingar, Co. Westmeath, for a Pod 72 three bed home by The Pod Factory. Signing below accepts the quotation.",
    sides: ["For The Pod Factory", "Accepted by the customer"],
    clauses: [
      ["Scope", "A Pod 72 three bed home in light gauge steel frame, built in the factory in Dunshaughlin, delivered and installed on the Customer's prepared foundation."],
      ["Price", "€181,200 including VAT, held for thirty days from the date of the quotation."],
      ["Not included", "Groundworks, foundation pad and the ESB connection are quoted separately unless listed in the quotation lines."],
      ["Payment", "50% deposit on acceptance, 30% before delivery and the balance on handover."]
    ]
  },
  "subcontract": {
    title: "Subcontract Agreement, Groundworks 2027", ref: "PF-SC-2027-004",
    intro: "This agreement is made between The Pod Factory, part of MFC Modular Group (“the Contractor”), and Mulligan Groundworks (“the Subcontractor”) for foundation pads and site preparation on Pod Factory installations.",
    sides: ["For The Pod Factory", "For Mulligan Groundworks"],
    clauses: [
      ["Works", "Foundation pads, service trenches and hardstanding for crane access, to the Contractor's drawings for each site."],
      ["Sign-off", "The Subcontractor signs off each pad in Pulse with level readings and photos no later than three working days before delivery."],
      ["Rates", "Priced per site from the agreed schedule of rates. Extra work needs a written instruction from Dermot Hughes before it starts."],
      ["Insurance", "The Subcontractor holds public liability cover of at least €6.5 million and provides the certificate each year."],
      ["Safety", "Every operative holds a current Safe Pass and follows the site safety plan for each installation."]
    ]
  },
  "handover": {
    title: "Handover Certificate, PF-2577", ref: "PF-2577-HO",
    intro: "This certificate records the handover of order PF-2577, a Pod 72 three bed home, from The Pod Factory to Tom and Mairéad Doherty of Athboy, Co. Meath (“the Customer”).",
    sides: ["For The Pod Factory", "The Customer"],
    clauses: [
      ["Handover", "The home has been delivered, craned into place, connected and inspected. Keys, manuals and certificates are handed to the Customer on signing."],
      ["Certificates", "Electrical certificate from Kevin Dunne (RECI), plumbing pressure test and the quality inspection signed by Darius Nowak are attached."],
      ["Snags", "Any snag found within thirty days is logged in the customer portal and fixed within ten working days."],
      ["Final payment", "The balance is due on handover, less any amount agreed for open snags."]
    ]
  },
  "crane": {
    title: "Crane Hire and Lift Plan Agreement", ref: "HCH-2027-019", org: "HENNESSY CRANE HIRE", addr: "Co. Meath",
    intro: "This agreement is made between Hennessy Crane Hire (“the Owner”) and The Pod Factory (“the Hirer”) for contract lifts of modular homes at the Hirer's installation sites.",
    sides: ["For Hennessy Crane Hire", "For The Pod Factory"],
    clauses: [
      ["Lifts", "Contract lifts with an appointed person, crane supervisor and slinger signaller for every delivery."],
      ["Lift plan", "A written lift plan for each site, based on the survey and access check, issued two working days before the lift."],
      ["Charges", "A day rate per crane including travel within 80 km of Dunshaughlin. Road closures and Garda notifications are arranged by the Owner."],
      ["Insurance", "Contract lift cover for the full value of each module while it is in the air."]
    ]
  },
  "steel": {
    title: "Steel Frame Supply Agreement 2027", ref: "MFC-SA-2027-002", org: "MFC METAL FRAME CONSTRUCTION", addr: "MFC Modular Group",
    intro: "This agreement is made between MFC (Metal Frame Construction), part of MFC Modular Group (“the Supplier”), and The Pod Factory (“the Customer”) for light gauge steel frames.",
    sides: ["For MFC", "For The Pod Factory"],
    clauses: [
      ["Products", "Light gauge steel frames and sections to the Customer's frame drawings, delivered to Unit 1, Ballymurphy, Dunshaughlin."],
      ["Pricing", "Section prices follow MFC's published price list. A new list applies to orders not yet framed from the first of the following month."],
      ["Lead times", "Frames are delivered within ten working days of an approved frame drawing."],
      ["Quality", "Frames are squared within 3 mm and every lifting point is certified."]
    ]
  }
};

/* What "From Canvas" offers. `doc` points at SIGN_DOCS. */
export const SIGN_CANVAS_PICKS = [
  { name: "Mulligan Groundworks subcontract 2027.pdf", where: "Subcontractors / Mulligan Groundworks", meta: "3 pages", doc: "subcontract" },
  { name: "Quotation acceptance template.pdf", where: "Templates", meta: "2 pages", doc: "quotation" },
  { name: "Handover certificate template.pdf", where: "Templates", meta: "2 pages", doc: "handover" },
  { name: "Hennessy Crane Hire lift agreement.pdf", where: "Subcontractors / Hennessy Crane Hire", meta: "2 pages", doc: "crane" }
];

/* Envelopes in the Sent list, newest work first. `party` is the signature column (0 left, 1 right). */
export const SIGN_ENVELOPES = [
  { id: "env-kavanagh", title: "Kavanagh variation 2, €2,000, rev C", doc: "variation", status: "waiting", sentAgo: 2 * H,
    message: "Hi Aoife and Mark, here is the variation for the second patio door and the two external sockets, at €2,000. Drawing rev C shows the change. Sign where marked and your home goes into production with it included. Richard",
    signers: [
      { name: "Richard", email: "richard@thepodfactory.ie", party: 0, me: true, state: "signed", signedAgo: 2 * H - 4 },
      { name: "Aoife Kavanagh", email: "akavanagh@outlook.ie", party: 1, state: "viewed", viewedAgo: H + 10 }
    ] },
  { id: "env-byrne", title: "Byrne drawings rev C, PF-2621", doc: "drawings", status: "waiting", sentAgo: D + 3 * H,
    message: "Fergal and Orla, your drawings at revision C with the utility room and second bathroom. They match quotation rev C. Once you sign and I approve them, your home can go into the factory. Richard",
    signers: [
      { name: "Fergal Byrne", email: "fbyrne@eircom.net", party: 1, state: "signed", viewedAgo: D + 2 * H, signedAgo: 20 * H },
      { name: "Richard", email: "richard@thepodfactory.ie", party: 0, me: true, state: "waiting" }
    ] },
  { id: "env-tierney", title: "Tierney quotation acceptance, PD-26-2855", doc: "quotation", status: "draft", editedAgo: 5 * H,
    message: "Hi Róisín, your quotation for the Pod 72 as discussed in the showroom. Laura has answered your questions on groundworks and the ESB connection. Richard",
    signers: [
      { name: "Róisín Tierney", email: "rtierney@yahoo.ie", party: 1, state: "waiting" },
      { name: "Laura Keane", email: "laura@thepodfactory.ie", party: 0, state: "waiting" }
    ] },
  { id: "env-handover", title: "Doherty handover certificate, PF-2577", doc: "handover", status: "draft", editedAgo: D + 2 * H, signers: [] },
  { id: "env-mulligan", title: "Mulligan Groundworks subcontract 2027", doc: "subcontract", status: "signed", sentAgo: 9 * D,
    message: "Here is the 2027 groundworks subcontract with the three-day pad sign-off as agreed. Dermot countersigns for us. Richard",
    signers: [
      { name: "Dermot Hughes", email: "dermot@thepodfactory.ie", party: 0, state: "signed", signedAgo: 9 * D - 30 },
      { name: "Mulligan Groundworks", email: "office@mulligangroundworks.ie", party: 1, state: "signed", viewedAgo: 8 * D + 6 * H, signedAgo: 8 * D }
    ] },
  { id: "env-hennessy", title: "Hennessy Crane Hire lift agreement", doc: "crane", status: "signed", sentAgo: 16 * D,
    message: "The 2027 crane hire and lift plan agreement as discussed. Richard",
    signers: [
      { name: "Hennessy Crane Hire", email: "bookings@hennessycranehire.ie", party: 0, state: "signed", viewedAgo: 15 * D + 4 * H, signedAgo: 13 * D + 2 * H },
      { name: "Richard", email: "richard@thepodfactory.ie", party: 1, me: true, state: "signed", signedAgo: 13 * D }
    ] },
  { id: "env-mfc", title: "MFC steel frame supply agreement 2027", doc: "steel", status: "signed", sentAgo: 30 * D,
    message: "The 2027 frame supply agreement with the price list clause. Gráinne has the schedule. Richard",
    signers: [
      { name: "MFC", email: "orders@mfc-demo.example", party: 0, state: "signed", viewedAgo: 30 * D - 40, signedAgo: 29 * D + H },
      { name: "Richard", email: "richard@thepodfactory.ie", party: 1, me: true, state: "signed", signedAgo: 29 * D }
    ] }
];
