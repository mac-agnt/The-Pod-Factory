import { useEffect, useState, type ReactNode } from "react";
import { Btn, Chip } from "../../components/ui";
import { Photo } from "../kit";
import { PortalBar } from "../PortalSwitch";
import { act, eur, fmtDate, sel, usePod } from "../store";
import type { CustomerUpdate, Id, Message, PodState, Variation } from "../types";
import "./customer-portal.css";

/* The homeowner's own view. It shows only what has been approved for them:
   published updates, their own documents, payments and conversation.
   Never costs, margins, internal notes, agent messages, held or pending
   updates, production problems or dates nobody has confirmed. */

const DEMO_CUSTOMERS: Id[] = ["PD-26-2609", "PD-26-2614", "PD-26-2577"];

interface Step { id: string; label: string; group: "order" | "factory" | "site" | "after"; test?: RegExp }
const STEPS: Step[] = [
  { id: "deposit", label: "Deposit", group: "order", test: /deposit/ },
  { id: "design", label: "Design signed", group: "order", test: /design signed|drawings are signed/ },
  { id: "frame", label: "Frame", group: "factory", test: /frame|steel/ },
  { id: "walls", label: "Walls and roof", group: "factory", test: /walls and roof/ },
  { id: "mep", label: "Electrics and plumbing", group: "factory", test: /electric/ },
  { id: "fitted", label: "Fitted out", group: "factory", test: /finishing|fitted out/ },
  { id: "inspected", label: "Inspected", group: "factory", test: /inspect/ },
  { id: "delivery", label: "Delivery", group: "site", test: /deliver|arrived/ },
  { id: "install", label: "Installation", group: "site", test: /installed|installation complete/ },
  { id: "handover", label: "Handover", group: "site", test: /handover|welcome home/ },
  { id: "aftercare", label: "Aftercare", group: "after", test: /aftercare/ },
];
const GROUPS: { id: Step["group"]; label: string }[] = [
  { id: "order", label: "Your order" },
  { id: "factory", label: "In production" },
  { id: "site", label: "At your site" },
  { id: "after", label: "After you move in" },
];
const IDX = (id: string) => STEPS.findIndex((x) => x.id === id);

function stepOf(u: CustomerUpdate): number {
  const t = ((u.milestone ?? "") + " " + u.title).toLowerCase();
  let best = -1;
  STEPS.forEach((st, i) => { if (st.test && st.test.test(t)) best = i; });
  return best;
}

const greet = (name: string) => {
  const parts = name.split(" ");
  return parts.length > 2 && name.includes("&") ? parts.slice(0, -1).join(" ").replace("&", "and") : parts[0];
};

function download(name: string, body: string) {
  const blob = new Blob([body], { type: "text/plain;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(a.href), 1500);
}

const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

/** Customer-friendly wording for a change request. Prices only once the office has approved them. */
function changeState(v: Variation): { label: string; tone: "neutral" | "ok" | "accent" | "warn"; price: boolean } {
  switch (v.status) {
    case "requested": return { label: "Received, being priced", tone: "neutral", price: false };
    case "quoted": return { label: "Priced, drawings being updated", tone: "neutral", price: false };
    case "drawing_updated": return { label: "Drawings being checked", tone: "neutral", price: false };
    case "approved": return { label: "Ready for your signature", tone: "accent", price: true };
    case "signed": return { label: "Signed and included", tone: "ok", price: true };
    default: return { label: "Not going ahead", tone: "neutral", price: false };
  }
}

export default function CustomerPortal() {
  const s = usePod();
  const leadId = sel.lead(s, s.portalLead) ? s.portalLead : "PD-26-2609";
  const options = DEMO_CUSTOMERS.includes(leadId) ? DEMO_CUSTOMERS : [leadId, ...DEMO_CUSTOMERS];
  return (
    <>
      <PortalBar title="My Pod Factory home">
        <label className="cp-pick">
          <span>Demo: view as customer</span>
          <select value={leadId} onChange={(e) => act.setPortal("customer", e.target.value)}>
            {options.map((id) => <option key={id} value={id}>{sel.label(s, id)} · {id}</option>)}
          </select>
        </label>
      </PortalBar>
      <Home key={leadId} s={s} leadId={leadId} />
    </>
  );
}

function Home({ s, leadId }: { s: PodState; leadId: Id }) {
  const l = sel.lead(s, leadId)!;
  const c = sel.customerOf(s, leadId)!;
  const o = sel.orderOf(s, leadId);
  const ins = sel.installOf(s, leadId);
  const published = s.updates.filter((u) => u.leadId === leadId && u.status === "published").sort((a, b) => b.at.localeCompare(a.at));
  const reached = published.reduce((m, u) => Math.max(m, stepOf(u)), -1);
  const latest = published[0];
  const photos = published.filter((u) => u.photo);
  const q = sel.latestQuote(s, leadId);
  const d = sel.latestDrawing(s, leadId);
  const needsSign = !!(o && q && d && d.quoteRev === q.rev && d.status === "approved" && o.approvals.internal?.rev === d.rev && o.approvals.customer?.rev !== q.rev);
  const signedQuote = sel.quotesOf(s, leadId).find((x) => x.rev === o?.approvals.customer?.rev) ?? sel.quotesOf(s, leadId).filter((x) => x.status === "accepted").pop();
  const signedTotal = signedQuote?.total ?? l.value;
  const changes = s.variations.filter((v) => v.leadId === leadId && v.status !== "rejected");
  const onSite = ["installation", "handover", "aftercare"].includes(l.stage);
  const handedOver = ins?.status === "handed_over" || ["handover", "aftercare"].includes(l.stage);
  const next = STEPS[reached + 1];
  const pct = Math.round(((reached + 1) / STEPS.length) * 100);
  const [lightbox, setLightbox] = useState<CustomerUpdate | null>(null);

  const headline = needsSign
    ? "Your updated drawings are ready for you to review and sign."
    : reached >= IDX("handover") ? "Welcome home. Everything for your new home is here."
    : reached >= IDX("delivery") ? "Your home is on site. Nearly there."
    : reached >= IDX("inspected") ? "Your home is built, inspected and getting ready for the road."
    : reached >= IDX("frame") ? "Your " + l.model.split(" · ")[0] + " is being built in our Dunshaughlin factory."
    : reached >= IDX("design") ? "Your drawings are signed. Your home is booked into production."
    : "Your order is confirmed. Next, we finalise your drawings together.";

  const nav: [string, string][] = [["cp-progress", "Progress"], ["cp-updates", "Updates"]];
  if (needsSign || changes.length) nav.push(["cp-drawings", "Drawings"]);
  nav.push(["cp-delivery", "Delivery"], ["cp-payments", "Payments"], ["cp-docs", "Documents"], ["cp-help", "Questions"]);
  if (onSite || handedOver) nav.push(["cp-aftercare", "Aftercare"]);

  return (
    <main className="cp">
      {/* ── hero ── */}
      <section className="cp-hero">
        <div className="cp-hero-text">
          <p className="cp-kicker">{l.model.replace(" · ", ", ")} in {c.town}, Co. {c.county}</p>
          <h1>Hi {greet(c.name)}</h1>
          <p className="cp-lede">{headline}</p>
          <div className="cp-meter" aria-label={"Step " + (reached + 1) + " of " + STEPS.length}>
            <div className="cp-meter-bar"><i style={{ width: pct + "%" }} /></div>
            <span><b>{reached >= 0 ? STEPS[reached].label : "Order confirmed"}</b>{next ? <> · next, {next.label.toLowerCase()}</> : null}</span>
          </div>
          <div className="cp-hero-actions">
            {needsSign
              ? <Btn variant="primary" onClick={() => go("cp-drawings")}>Review and sign</Btn>
              : latest ? <Btn variant="primary" onClick={() => go("cp-updates")}>See the latest update</Btn> : null}
            <Btn variant="ghost" onClick={() => go("cp-help")}>Ask a question</Btn>
          </div>
        </div>
        <div className="cp-hero-media">
          <Photo src={c.photo} alt={"Your " + l.model} className="cp-hero-img" />
        </div>
      </section>

      {/* ── order summary ── */}
      <section className="cp-summary" aria-label="Order summary">
        <div><span>Your home</span><b>{l.model.replace(" · ", ", ")}</b></div>
        <div><span>Size</span><b>{l.sqm} m², {l.beds} bedrooms</b></div>
        <div><span>Address</span><b>{c.town}, Co. {c.county}, {c.eircode}</b></div>
        <div><span>Order reference</span><b>{o?.id ?? "To follow"} · {l.id}</b></div>
        <div><span>Contract total</span><b>{eur(signedTotal)}</b></div>
      </section>

      <nav className="cp-nav" aria-label="Sections">
        {nav.map(([id, label]) => <button key={id} type="button" onClick={() => go(id)}>{label}</button>)}
      </nav>

      {/* ── timeline ── */}
      <Section id="cp-progress" title="Your home, step by step" sub="Each step is ticked once our team has checked it and shared it with you.">
        <ol className="cp-tl">
          {GROUPS.map((g) => {
            const steps = STEPS.map((st, i) => ({ st, i })).filter((x) => x.st.group === g.id);
            const gDone = steps.every((x) => x.i <= reached);
            const gNow = !gDone && steps.some((x) => x.i <= reached + 1);
            return (
              <li key={g.id} className={"cp-tl-group" + (gDone ? " is-done" : gNow ? " is-now" : "")}>
                <h3>{g.label}</h3>
                <ul>
                  {steps.map(({ st, i }) => {
                    const own = published.find((u) => stepOf(u) === i);
                    const state = i <= reached ? "done" : i === reached + 1 ? "next" : "todo";
                    return (
                      <li key={st.id} className={"is-" + state}>
                        <i aria-hidden="true">{state === "done" ? <svg viewBox="0 0 16 16" width="10" height="10"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg> : null}</i>
                        <span>{st.label}</span>
                        <em>{state === "done" ? (own ? fmtDate(own.at) : "Done") : state === "next" ? "Up next" : ""}</em>
                      </li>
                    );
                  })}
                </ul>
              </li>
            );
          })}
        </ol>
      </Section>

      {/* ── latest update and photos ── */}
      <Section id="cp-updates" title="Latest from the factory" sub={published.length ? published.length + (published.length === 1 ? " update" : " updates") + " shared with you" : undefined}>
        {latest ? (
          <article className="cp-latest">
            {latest.photo && <button type="button" className="cp-latest-img" onClick={() => setLightbox(latest)} aria-label={"Open photo: " + latest.title}><Photo src={latest.photo} alt={latest.title} /></button>}
            <div className="cp-latest-text">
              <small>{fmtDate(latest.at, true)} · from The Pod Factory team</small>
              <h3>{latest.title}</h3>
              <p>{latest.body}</p>
            </div>
          </article>
        ) : <p className="cp-empty">Your first update will appear here as soon as your home starts its journey.</p>}
        {published.length > 1 && (
          <ul className="cp-feed">
            {published.slice(1, 5).map((u) => (
              <li key={u.id}><b>{u.title}</b><span>{u.body}</span><em>{fmtDate(u.at)}</em></li>
            ))}
          </ul>
        )}
        {photos.length > 0 && (
          <div className="cp-gallery-wrap">
            <h3 className="cp-h3">Progress photos</h3>
            <div className="cp-gallery">
              {photos.map((u) => (
                <button key={u.id} type="button" onClick={() => setLightbox(u)}>
                  <Photo src={u.photo} alt={u.title} />
                  <span>{u.title}<em>{fmtDate(u.at)}</em></span>
                </button>
              ))}
            </div>
          </div>
        )}
      </Section>

      {/* ── drawings and changes ── */}
      {(needsSign || changes.length > 0) && (
        <Section id="cp-drawings" title="Your drawings and changes">
          {needsSign && q && d && <SignCard s={s} leadId={leadId} />}
          {!needsSign && q && o?.approvals.customer?.rev === q.rev && Date.now() - new Date(o.approvals.customer.at).getTime() < 86400000 * 2 && (
            <div className="cp-signed">
              <b>Signed. Thank you.</b>
              <span>Revision {q.rev} is now the specification for your home. We'll let you know here the moment it goes into production.</span>
            </div>
          )}
          {changes.length > 0 && (
            <div className="cp-changes">
              <h3 className="cp-h3">Changes you asked for</h3>
              <ul>
                {changes.map((v) => {
                  const st = changeState(v);
                  return (
                    <li key={v.id}>
                      <div><b>{v.title}</b><small>Asked {fmtDate(v.requested)}</small></div>
                      {st.price && v.amount > 0 && <span className="cp-amt">+{eur(v.amount)}</span>}
                      <Chip tone={st.tone}>{st.label}</Chip>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </Section>
      )}

      {/* ── delivery ── */}
      <Section id="cp-delivery" title="Getting ready for delivery">
        <Delivery s={s} leadId={leadId} reached={reached} />
      </Section>

      {/* ── payments ── */}
      {o && (
        <Section id="cp-payments" title="Payments" sub="Gráinne in accounts sends an invoice before each one.">
          <div className="cp-pay">
            {o.payments.map((p) => (
              <div key={p.label} className={"cp-pay-row is-" + p.status}>
                <span className="cp-pay-dot" aria-hidden="true" />
                <div><b>{p.label}</b><small>{p.status === "paid" ? "Paid" : p.status === "scheduled" ? "Invoiced nearer the time" : "Due " + fmtDate(p.due)}</small></div>
                <span className="cp-amt">{eur(p.amount)}</span>
                <Chip tone={p.status === "paid" ? "ok" : p.status === "scheduled" ? "neutral" : "accent"}>{p.status === "paid" ? "Paid" : p.status === "scheduled" ? "Scheduled" : "Due"}</Chip>
              </div>
            ))}
            <div className="cp-pay-total">
              <span>Paid so far <b>{eur(o.payments.filter((p) => p.status === "paid").reduce((t, p) => t + p.amount, 0))}</b></span>
              <span>Still to pay <b>{eur(o.payments.filter((p) => p.status !== "paid").reduce((t, p) => t + p.amount, 0))}</b></span>
            </div>
          </div>
        </Section>
      )}

      {/* ── documents ── */}
      <Section id="cp-docs" title="Your documents">
        <Documents s={s} leadId={leadId} handedOver={handedOver} />
      </Section>

      {/* ── questions ── */}
      <Section id="cp-help" title="Questions" sub="Emma Farrell looks after you. She replies within one working day.">
        <Questions s={s} leadId={leadId} />
      </Section>

      {/* ── aftercare ── */}
      {(onSite || handedOver) && (
        <Section id="cp-aftercare" title="Aftercare" sub={handedOver ? "Something not right? Tell us and we'll sort it." : "Once you have your keys, report anything here and we'll look after it."}>
          <Aftercare s={s} leadId={leadId} />
        </Section>
      )}

      <footer className="cp-foot">
        <p>The Pod Factory, Unit 1, Ballymurphy, Dunshaughlin, Co. Meath, A85 XV12 · 046 902 6911</p>
        <p>Demo portal with synthetic data. Nothing here is sent or signed for real.</p>
      </footer>

      {lightbox && (
        <div className="cp-lightbox" role="dialog" aria-label={lightbox.title} onClick={() => setLightbox(null)}>
          <figure onClick={(e) => e.stopPropagation()}>
            <Photo src={lightbox.photo} alt={lightbox.title} className="cp-lightbox-img" />
            <figcaption><b>{lightbox.title}</b><span>{fmtDate(lightbox.at, true)}</span></figcaption>
            <Btn size="sm" onClick={() => setLightbox(null)}>Close</Btn>
          </figure>
        </div>
      )}
    </main>
  );
}

function Section({ id, title, sub, children }: { id: string; title: string; sub?: string; children: ReactNode }) {
  return (
    <section id={id} className="cp-sec">
      <header><h2>{title}</h2>{sub && <p>{sub}</p>}</header>
      {children}
    </section>
  );
}

/* ── review and sign ───────────────────────────────────────────────────── */

function SignCard({ s, leadId }: { s: PodState; leadId: Id }) {
  const c = sel.customerOf(s, leadId)!;
  const q = sel.latestQuote(s, leadId)!;
  const d = sel.latestDrawing(s, leadId)!;
  const o = sel.orderOf(s, leadId);
  const prev = sel.quotesOf(s, leadId).find((x) => x.rev === o?.approvals.customer?.rev);
  const add = prev ? q.total - prev.total : 0;
  const [name, setName] = useState("");
  const [agree, setAgree] = useState(false);
  const ok = name.trim().length >= 3 && agree;
  return (
    <div className="cp-sign">
      <div className="cp-sign-head">
        <div>
          <small>Ready for you since {fmtDate(o?.approvals.internal?.at ?? d.date, true)}</small>
          <h3>Drawings and quotation, revision {q.rev}</h3>
          <p>{d.title}. Checked and approved by our design team. Please review the changes, then sign below.</p>
        </div>
        <Btn size="sm" onClick={() => download("PodFactory-" + leadId + "-rev-" + q.rev + "-summary.txt",
          "The Pod Factory\n" + c.name + "\n" + leadId + "\n\nDrawings rev " + d.rev + ": " + d.title + "\nChanges:\n" + d.changes.map((x) => " - " + x).join("\n") +
          "\n\nQuotation rev " + q.rev + "\nTotal " + eur(q.total) + "\n\nDemo document with synthetic data.\n")}>Download summary</Btn>
      </div>
      <ul className="cp-sign-changes">
        {d.changes.map((x) => <li key={x}>{x}</li>)}
      </ul>
      <div className="cp-sign-sum">
        {add !== 0 && <div><span>This change</span><b>{add > 0 ? "+" : "-"}{eur(Math.abs(add))}</b></div>}
        {prev && <div><span>Signed total, revision {prev.rev}</span><b>{eur(prev.total)}</b></div>}
        <div className="is-total"><span>New contract total</span><b>{eur(q.total)}</b></div>
      </div>
      <form className="cp-sign-form" onSubmit={(e) => { e.preventDefault(); if (ok) act.customerSign(leadId); }}>
        <label>
          <span>Type your full name to sign</span>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder={c.name.replace(" & ", " and ")} autoComplete="name" />
        </label>
        {name.trim().length >= 3 && <p className="cp-sig-preview" aria-hidden="true">{name}</p>}
        <label className="cp-agree">
          <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
          <span>I've reviewed drawings rev {d.rev} and quotation rev {q.rev} and I'm happy for them to become the production specification for my home.</span>
        </label>
        <Btn type="submit" variant="primary" disabled={!ok}>Sign revision {q.rev}</Btn>
        <small>Simulated e-signature for the demo.</small>
      </form>
    </div>
  );
}

/* ── delivery preparation ──────────────────────────────────────────────── */

function usePrep(leadId: Id) {
  const key = "pod.cp.prep." + leadId;
  const [v, setV] = useState<Record<string, boolean>>(() => {
    try { return JSON.parse(localStorage.getItem(key) || "{}") as Record<string, boolean>; } catch { return {}; }
  });
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* ignore */ } }, [key, v]);
  return [v, (id: string) => setV((x) => ({ ...x, [id]: !x[id] }))] as const;
}

function Delivery({ s, leadId, reached }: { s: PodState; leadId: Id; reached: number }) {
  const o = sel.orderOf(s, leadId);
  const ins = sel.installOf(s, leadId);
  const [mine, toggle] = usePrep(leadId);
  const confirmed = !!ins && reached >= IDX("inspected");
  const pay = o?.payments.find((p) => /delivery/i.test(p.label));
  const briefed = ins?.checks.find((c) => c.key === "customer")?.done ?? false;
  const items: { id: string; label: string; done: boolean; yours: boolean; note?: string }[] = [
    { id: "pay", label: "Delivery stage payment (30%)", done: pay?.status === "paid", yours: false, note: pay ? eur(pay.amount) : undefined },
    { id: "brief", label: "Delivery day briefing call with Emma", done: briefed, yours: false },
    { id: "access", label: "Clear the access route: cars, gates and low branches", done: !!mine.access, yours: true },
    { id: "neighbours", label: "Let your neighbours know about delivery day", done: !!mine.neighbours, yours: true },
    { id: "pets", label: "Plan for pets and children to be away from the lift", done: !!mine.pets, yours: true },
  ];
  const done = items.filter((x) => x.done).length;
  return (
    <div className="cp-deliv">
      <div className="cp-deliv-date">
        {confirmed && ins ? (
          <>
            <small>Your home arrives</small>
            <b>{new Date(ins.date + "T12:00:00").toLocaleDateString("en-IE", { weekday: "long", day: "numeric", month: "long" })}</b>
            <p>Dermot Hughes leads your installation crew. Emma will call you the week before to go through the day.</p>
          </>
        ) : (
          <>
            <small>Delivery date</small>
            <b>To be confirmed</b>
            <p>We confirm your delivery date once your home passes its final inspection, so the date we give you is one we can keep.</p>
          </>
        )}
      </div>
      <div className="cp-check">
        <div className="cp-check-head"><b>Before delivery day</b><span>{done} of {items.length} done</span></div>
        <ul>
          {items.map((x) => (
            <li key={x.id} className={x.done ? "is-done" : ""}>
              {x.yours ? (
                <label><input type="checkbox" checked={x.done} onChange={() => toggle(x.id)} /><span>{x.label}</span></label>
              ) : (
                <div><i aria-hidden="true">{x.done ? "✓" : ""}</i><span>{x.label}</span></div>
              )}
              <em>{x.done ? "Done" : x.yours ? "Your list" : x.note ?? "We'll arrange it"}</em>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ── documents ─────────────────────────────────────────────────────────── */

function Documents({ s, leadId, handedOver }: { s: PodState; leadId: Id; handedOver: boolean }) {
  const c = sel.customerOf(s, leadId)!;
  const o = sel.orderOf(s, leadId);
  const signedRev = o?.approvals.customer?.rev;
  const docs: { name: string; meta: string; body: string }[] = [];
  sel.quotesOf(s, leadId).filter((q) => q.status === "accepted" || (q.status === "superseded" && signedRev && q.rev <= signedRev && s.variations.some((v) => v.leadId === leadId && v.quoteRev === q.rev && v.status === "signed"))).forEach((q) => {
    docs.push({ name: "Signed quotation, revision " + q.rev, meta: "Signed " + fmtDate(q.rev === signedRev && o?.approvals.customer ? o.approvals.customer.at : q.date), body: "Quotation rev " + q.rev + "\n" + q.lines.map((x) => x.label + ": " + eur(x.amount)).join("\n") + "\nTotal " + eur(q.total) });
  });
  sel.drawingsOf(s, leadId).filter((d) => d.status !== "draft" && signedRev && d.rev === signedRev).forEach((d) => {
    docs.push({ name: "Drawings, revision " + d.rev, meta: d.title + (o?.approvals.customer ? " · signed " + fmtDate(o.approvals.customer.at) : ""), body: d.title + " rev " + d.rev + "\n" + d.changes.map((x) => " - " + x).join("\n") });
  });
  if (handedOver) {
    ["Handover pack", "Structural warranty", "Electrical certificate", "Building energy rating certificate", "Appliance manuals"].forEach((n) =>
      docs.push({ name: n, meta: "Added at handover", body: n + "\n" }));
  }
  if (!docs.length) return <p className="cp-empty">Your signed documents will appear here.</p>;
  return (
    <ul className="cp-docs">
      {docs.map((d) => (
        <li key={d.name}>
          <span className="cp-doc-ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"><path d="M7 3h8l4 4v14H7z M15 3v4h4" /></svg></span>
          <div><b>{d.name}</b><small>{d.meta}</small></div>
          <Btn size="sm" variant="ghost" onClick={() => download(d.name.replace(/[^A-Za-z0-9]+/g, "-") + "-" + leadId + ".txt", "The Pod Factory\n" + c.name + " · " + leadId + "\n\n" + d.body + "\n\nDemo document with synthetic data.\n")}>Download</Btn>
        </li>
      ))}
    </ul>
  );
}

/* ── questions ─────────────────────────────────────────────────────────── */

function Questions({ s, leadId }: { s: PodState; leadId: Id }) {
  const c = sel.customerOf(s, leadId)!;
  const msgs: Message[] = sel.threadsOf(s, leadId)
    .flatMap((t) => t.messages)
    .filter((m) => !m.internal && (m.from === "customer" || m.from === "staff"))
    .sort((a, b) => a.at.localeCompare(b.at));
  const [all, setAll] = useState(false);
  const [text, setText] = useState("");
  const [sent, setSent] = useState(false);
  const shown = all ? msgs : msgs.slice(-5);
  return (
    <div className="cp-qa">
      {msgs.length > shown.length && <button type="button" className="cp-more" onClick={() => setAll(true)}>Show {msgs.length - shown.length} earlier messages</button>}
      {shown.length ? (
        <ul className="cp-thread">
          {shown.map((m) => (
            <li key={m.id} className={m.from === "customer" ? "is-me" : ""}>
              <p>{m.text}</p>
              <small>{m.from === "customer" ? "You" : m.who} · {fmtDate(m.at, true)}</small>
            </li>
          ))}
        </ul>
      ) : <p className="cp-empty">No messages yet. Ask us anything about your home.</p>}
      <form className="cp-ask" onSubmit={(e) => { e.preventDefault(); const t = text.trim(); if (!t) return; act.customerAsk(leadId, t); setText(""); setSent(true); }}>
        <label htmlFor="cp-ask-box">Ask the team</label>
        <textarea id="cp-ask-box" rows={3} value={text} onChange={(e) => { setText(e.target.value); setSent(false); }} placeholder={"Hi Emma, " + (c.first ? "it's " + c.first + ". " : "") + "I was wondering..."} />
        <div>
          <span>{sent ? "Sent. Emma will come back to you by tomorrow lunchtime." : "Goes straight to Emma, with your order attached."}</span>
          <Btn type="submit" variant="primary" disabled={!text.trim()}>Send question</Btn>
        </div>
      </form>
    </div>
  );
}

/* ── aftercare ─────────────────────────────────────────────────────────── */

const AREAS = ["Doors and windows", "Plumbing", "Electrics", "Heating", "Finishes and joinery", "Something else"];

function Aftercare({ s, leadId }: { s: PodState; leadId: Id }) {
  const [area, setArea] = useState(AREAS[0]);
  const [text, setText] = useState("");
  const mine = s.tasks.filter((t) => t.leadId === leadId && t.title.startsWith("Aftercare: "));
  return (
    <div className="cp-after">
      <form className="cp-ask" onSubmit={(e) => { e.preventDefault(); const t = text.trim(); if (!t) return; act.aftercare(leadId, area + ": " + t); setText(""); }}>
        <label htmlFor="cp-after-area">What's it about?</label>
        <select id="cp-after-area" value={area} onChange={(e) => setArea(e.target.value)}>
          {AREAS.map((a) => <option key={a}>{a}</option>)}
        </select>
        <label htmlFor="cp-after-box">Tell us what's happening</label>
        <textarea id="cp-after-box" rows={3} value={text} onChange={(e) => setText(e.target.value)} placeholder="For example: the back door is catching at the bottom when it closes." />
        <div>
          <span>Emma books a visit within three working days.</span>
          <Btn type="submit" variant="primary" disabled={!text.trim()}>Send request</Btn>
        </div>
      </form>
      {mine.length > 0 && (
        <ul className="cp-docs">
          {mine.map((t) => (
            <li key={t.id}>
              <div><b>{t.title.replace(/^Aftercare: /, "")}</b><small>Raised from your portal</small></div>
              <Chip tone={t.status === "done" ? "ok" : "accent"}>{t.status === "done" ? "Resolved" : "We're on it"}</Chip>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
