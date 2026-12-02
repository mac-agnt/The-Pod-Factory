# The Pod Factory on Pulse: story bible

Every builder reads this before writing a line. Numbers, names and stories must match everywhere.

## The business (from the discovery call)
- The Pod Factory, Unit 1, Ballymurphy, Dunshaughlin, Co. Meath, A85 XV12. Part of MFC Modular Group; steel frames from sister company MFC (Metal Frame Construction). Light gauge steel frame. Phone 046 902 6911. Domain thepodfactory.ie.
- Builds bespoke modular homes. Lead with full residential homes (Pod 72 three bed, 3-4 bed House, Pod 52 two bed). NOT a garden room company.
- About 100 enquiries a week (store `totals.enquiriesWeek` = 104). About 3,000 PD reference numbers in 2026 (`totals.pdYear` = 3,042). Three month sales cycle. About 10 site surveys a week. Ambition 150 to 200 buildings a year.
- Six office staff, 25 to 30 factory and ground staff, plus subcontractors.
- 50% deposit. Post-survey responses take 7 to 10 days today. Customers can go 8 to 10 weeks with no update after paying the deposit.
- New Swedish manufacturing line being introduced. Stations in the demo are PROPOSED demo stages, not confirmed details of the line. Say so where stations are shown.
- Existing quotation system produces a standard quotation in about ten minutes: we do not replace it, Pulse reads its revisions. Website budget estimator is under development.
- Their problem is coordination at volume, not quoting. Pulse shows how they scale without a large admin team.

## People (store `staff`)
Office: Richard (Managing Director, the owner, no surname, greet as "Richard"), Laura Keane (Sales Manager), Seán Daly (Sales Executive, ON LEAVE this week), Emma Farrell (Customer Success), Ciarán Moran (Site Surveyor), Niall Brady (Design Lead, CAD), Gráinne Walsh (Accounts).
Factory: Paddy Reilly (Production Manager), Marek Kowalski (steel), Liam Byrne (floor), Jonas Petrauskas (walls and roof), Kevin Dunne (electrician, RECI), Eoin Carroll (plumber), Andrei Popescu (insulation), Shane Murray (finishing), Darius Nowak (quality), Gary Clarke (dispatch) plus 16 operatives.
Install: Dermot Hughes (installation lead), Ronan Tighe. Subcontractors: Mulligan Groundworks, Hennessy Crane Hire, Quinn Electrical (synthetic names).
Emails: first@thepodfactory.ie.

## Agents (store `AgentId`)
Six specialised agents plus Helios (Pulse's orchestrator, keep):
- Sales Agent (`sales`): neglected opportunities, follow-ups, prioritises high-intent buyers.
- Customer Success Agent (`success`): unanswered questions, drafts replies, prevents long silences, proposes portal updates.
- Survey Coordinator (`survey`): processes completed surveys, finds missing info, chases responses.
- Design Controller (`design`): quotation/drawing mismatches, missing approvals, unresolved variations.
- Manufacturing Agent (`factory`): blocked stations, capacity conflicts, threatened delivery dates.
- Commercial Agent (`commercial`): unpaid deposits, unapproved variations, material cost changes, margin.
Agents never send, sign, approve variations, edit CAD or release production by themselves. A person approves. All external sends are simulated.

## Story threads (hero records; ids are fixed)
1. **Neglected high-intent buyer**: Siobhán & Declan Brennan, Trim. PD-26-2871, Pod 72 three bed, €189,500, intent 91, last contact 6 days ago, owner Seán (on leave). Sales Agent rec `r-brennan` reassigns to Laura and sends the follow-up. A duplicate web enquiry from "Siobhan Brennan" sits in the inbox (`enq-1`, dupHint PD-26-2871).
   Two more neglected high-intent buyers: Róisín Tierney PD-26-2855 (€181,200, 7 days) and Pádraig Gilsenan PD-26-2862 (€229,800, 5 days). Briefing line: "Three high-intent buyers have not been contacted in five days."
2. **Survey to office workflow**: Gerard & Ciara Lynch, Navan, PD-26-2790, Pod 52, survey today 10:30 with Ciarán (`sv-lynch`). Submitting on the tablet (`act.submitSurvey`) creates an office task, a crane check task, a drafted customer email and a Survey Coordinator rec.
   Seven completed surveys are awaiting customer responses (`sel.awaitingSurveyResponse`). Gilsenan's is the oldest-drafted.
3+4. **€2,000 variation and release control**: Aoife & Mark Kavanagh, Ratoath, PD-26-2614, order PF-2614, Pod 72, €196,500, deposit paid. Asked on WhatsApp for a second patio door and two external sockets (variation `var-2614-2`, €2,000). Flow: `act.importQuoteRevision` (quote rev C +€2,000, drawing still rev B: mismatch, release blocked, Design Controller rec) then `act.uploadDrawing` (Niall uploads rev C) then `act.approveDrawing` (Richard, authorised) then `act.customerSign` (simulated e-signature, also from customer portal) then `act.release` (only when `releaseChecks` all pass). Release creates units PF-U-2614-A and -B.
   Two other homes cannot enter manufacturing until revised drawings are approved: Fergal & Orla Byrne, Slane, PF-2621 (rev C), and Deirdre O'Sullivan, Clonee, PF-2630 (rev B).
5+6. **Factory scan and customer update**: Noreen Fitzgerald, Kells, PD-26-2609, order PF-2609, Pod 52. Unit PF-U-2609-A is at Electrical and plumbing (station index 3) with Kevin Dunne. Scanning and completing the station (`act.completeStation`) logs history, creates a handover task for insulation and queues a customer update "Electrics and plumbing are in" as PENDING. Emma (or Richard) approves it (`act.publishUpdate` or the rec) and it appears in Noreen's customer portal. Noreen has asked twice for photos, no update for 9 days.
7. **Executive briefing**: "Seven completed surveys are awaiting customer responses. Three high-intent buyers have not been contacted in five days. Two buildings cannot enter manufacturing until revised drawings are approved." Plus: walls and roof over capacity this week (PF-2588 module B held, McCormack, Dunboyne), steel up 6.2% (Commercial), Doherty installation blocked.
8. **Installation blocked**: Tom & Mairéad Doherty, Athboy, PD-26-2577, PF-2577, Pod 72, delivery in 3 working days. Blocked: foundation pad sign-off (Mulligan Groundworks) and 30% delivery payment outstanding (`ins-2577`). Clearing both checks (`act.toggleCheck`) makes it Ready.

Others: Colm & Úna McCormack, Dunboyne, PD-26-2588 / PF-2588, 3-4 bed House €244,700, three modules, material variance €5,240.

## Copy rules
- Plain, direct, slightly Irish. No exclamation marks. No em dashes or en dashes in visible copy (use commas, colons, full stops). No "Welcome to", no "seamless", "elevate", "unleash".
- Euro formatting via `eur()`/`eurK()` from store (en-IE). Dates via `fmtDate`, `relDay`, `ago`.
- Every figure is synthetic demo data. Never state real prices as fact.
- Never write "Kilbride" or any old template names.

## Build rules
- Pages are built from `src/components/ui.tsx` primitives (PageHead, SectionHead, Card, Btn, Seg, Tabs, Chip, Avatar, Menu, Drawer, Empty, SearchField, Stat) and the shared pod kit `src/pod/kit.tsx` (PodPage, PdLink, Who, StageChip, IntentMeter, AgentBadge, StationTrack, Kv, Note, Photo, RecCard, Progress). Theme tokens only, no hard-coded colours except data-viz hues.
- Read and write ONLY through `src/pod/store.ts` (`usePod`, `sel`, `act`, `mutate`, `helpers`). If you need a new action, add it in your own area file using `mutate` and `helpers`; do not edit store.ts, types.ts or seed.ts (tell the lead instead).
- `PdLink` / `act.openRecord(id)` opens the PD record 360 drawer. `goPage(page, tab)` from `src/pod/nav.ts` moves to another workspace. Operations pages: Sales, Surveys, Inbox, Design, Factory, Install, Finance, Marketing, Resources, Integrations. Pulse pages: Home, Brief, Dashboard, Agents, Approvals, Records, Work, Activity, Settings.
- Each operations page component receives `{ tab, setTab }`. Tabs are shown in the rail and breadcrumb, so a page must NOT draw its own tab bar for them; it may show a `Seg` for its tabs inside `PageHead` children only if useful on narrow screens (optional). Use `PageHead` with title and one meta line from real counts, at most one solid/primary button.
- No dead buttons. Every button does something real in the store, opens a drawer, downloads a file, or navigates.
- Layout must work at 1440, 1024, 768 and 390 px wide. No horizontal page scroll (wide tables scroll inside their card).
- `npx tsc -b` must pass. No `any` where avoidable, no `@ts-ignore`.
