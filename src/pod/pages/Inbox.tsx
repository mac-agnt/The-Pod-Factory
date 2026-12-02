import { useEffect, useMemo, useState } from "react";
import { Btn, Chip, Empty, PageHead, SearchField, Seg } from "../../components/ui";
import { UpdatesQueue } from "../UpdatesQueue";
import { Kv, PodPage, StageChip, Who } from "../kit";
import { goPage } from "../nav";
import { act, eur, relDay, sel, usePod } from "../store";
import type { Thread } from "../types";
import { Conversation } from "../inbox/Conversation";
import { Toasts } from "../inbox/Toast";
import { BUCKET_LABEL, countdown, lastCustomer, matches, sortThreads, useNow, type Bucket } from "../inbox/util";
import "../inbox/inbox.css";

/* Customer inbox: every email and WhatsApp conversation in one place, each one
   tied to its PD record, with the agent's suggested reply waiting for a person. */

export default function Inbox(_: { tab: string; setTab: (t: string) => void }) {
  const s = usePod();
  const now = useNow();
  const [bucket, setBucket] = useState<Bucket>("open");
  const [who, setWho] = useState("all");
  const [q, setQ] = useState("");
  const [selId, setSelId] = useState<string | undefined>(undefined);
  const [reading, setReading] = useState(false);

  // Jump straight to a conversation when another screen asks for it.
  const fid = s.focus?.page === "Inbox" ? s.focus.id : undefined;
  useEffect(() => {
    if (fid && s.threads.some((t) => t.id === fid)) {
      setSelId(fid); setBucket("all"); setWho("all"); setQ(""); setReading(true);
    }
  }, [fid, s.focus?.n]); // eslint-disable-line react-hooks/exhaustive-deps

  const counts = useMemo(() => {
    const c: Record<Bucket, number> = { open: 0, waiting: 0, escalated: 0, answered: 0, all: s.threads.length };
    s.threads.forEach((t) => { c[t.status] += 1; });
    return c;
  }, [s.threads]);

  const people = useMemo(() => {
    const ids = Array.from(new Set(s.threads.map((t) => t.assignee).filter((x): x is string => !!x)));
    return ids.map((id) => ({ id, label: sel.staffName(s, id).split(" ")[0], count: s.threads.filter((t) => t.assignee === id && t.status !== "answered").length }));
  }, [s]);

  const list = useMemo(() => {
    const f = s.threads.filter((t) =>
      (bucket === "all" || t.status === bucket) &&
      (who === "all" || (who === "none" ? !t.assignee : t.assignee === who)) &&
      matches(s, t, q));
    return sortThreads(f, now);
  }, [s, bucket, who, q, now]);

  const current: Thread | undefined = s.threads.find((t) => t.id === selId) ?? list[0];
  const overdue = s.threads.filter((t) => countdown(t, now)?.late).length;
  const drafts = s.threads.filter((t) => t.draft && t.status !== "answered").length;

  return (
    <PodPage>
      <PageHead title="Customer inbox"
        sub={counts.open + " need a reply · " + overdue + " overdue · " + drafts + " replies drafted and waiting for approval · email and WhatsApp in one place"} />
      <UpdatesQueue />
      <div className={"ib" + (reading ? " is-reading" : "")}>
        <aside className="ib-list">
          <div className="ib-filters">
            <SearchField value={q} onChange={setQ} placeholder="Customer, PD reference or PF order" />
            <Seg size="sm" label="Status" value={bucket} onPick={(v) => setBucket(v as Bucket)}
              items={(["open", "waiting", "escalated", "answered", "all"] as Bucket[]).map((b) => ({ id: b, label: BUCKET_LABEL[b], count: counts[b] }))} />
            <Seg size="sm" label="Assignee" value={who} onPick={setWho}
              items={[{ id: "all", label: "Everyone" }, ...people, { id: "none", label: "Unassigned", count: s.threads.filter((t) => !t.assignee).length }]} />
          </div>
          <div className="ib-rows">
            {list.length === 0 && <Empty title="Nothing here" sub={q ? "No conversation matches " + q + "." : "No conversations in " + BUCKET_LABEL[bucket].toLowerCase() + "."} />}
            {list.map((t) => {
              const c = sel.customerOf(s, t.leadId);
              const o = sel.orderOf(s, t.leadId);
              const m = lastCustomer(t);
              const cd = countdown(t, now);
              const on = current?.id === t.id;
              return (
                <button key={t.id} type="button" className={"ib-row" + (on ? " is-on" : "")} onClick={() => { setSelId(t.id); setReading(true); }}>
                  <span className="ib-row-top">
                    <b>{c?.name ?? t.leadId}</b>
                    {cd ? <em className={cd.late ? "is-late" : cd.soon ? "is-soon" : ""}>{cd.text}</em> : <em>{BUCKET_LABEL[t.status]}</em>}
                  </span>
                  <span className="ib-row-ref">
                    <i className={"ib-ch is-" + t.channel}>{t.channel === "whatsapp" ? "WhatsApp" : "Email"}</i>
                    <code>{t.leadId}</code>
                    {o && <code>{o.id}</code>}
                    {t.status === "escalated" && <Chip tone="bad">Escalated</Chip>}
                    {t.draft && t.status !== "answered" && <Chip tone="accent">Draft ready</Chip>}
                  </span>
                  <span className="ib-row-snip">{m ? (m.from === "customer" ? "" : m.who.split(" ")[0] + ": ") + m.text : t.subject}</span>
                </button>
              );
            })}
          </div>
        </aside>

        {current ? (
          <>
            <Conversation t={current} onBack={() => setReading(false)} />
            <ContextPane t={current} />
          </>
        ) : (
          <section className="ib-conv"><Empty title="No conversation selected" sub="Pick one from the list." /></section>
        )}
      </div>
      <Toasts />
    </PodPage>
  );
}

function ContextPane({ t }: { t: Thread }) {
  const s = usePod();
  const l = sel.lead(s, t.leadId);
  if (!l) return null;
  const o = sel.orderOf(s, l.id);
  const qt = sel.latestQuote(s, l.id);
  const d = sel.latestDrawing(s, l.id);
  const tasks = s.tasks.filter((x) => x.leadId === l.id && x.status === "open");
  const others = sel.threadsOf(s, l.id).filter((x) => x.id !== t.id);
  const matched = qt && d && d.quoteRev === qt.rev;
  return (
    <aside className="ib-ctx">
      <div className="ib-ctx-card">
        <Who leadId={l.id} />
        <div className="ib-ctx-stage"><StageChip stage={l.stage} /><span>{l.model}</span></div>
        <Kv k="Owner" v={sel.staffName(s, l.owner)} />
        <Kv k="Value" v={eur(o?.contract ?? l.value)} />
        {o ? (
          <>
            <Kv k="Order" v={o.id + (o.released ? " · released" : " · not released")} />
            <Kv k="Deposit" v={o.depositPaid >= o.depositDue ? "Paid" : eur(o.depositPaid) + " of " + eur(o.depositDue)} />
          </>
        ) : <Kv k="Order" v="None yet" />}
        <Kv k="Last contact" v={relDay(l.lastContact)} />
        <Btn size="sm" variant="secondary" onClick={() => act.openRecord(l.id)}>Open record</Btn>
      </div>

      {qt && (
        <div className="ib-ctx-card">
          <h4>Quotation and drawing</h4>
          <Kv k="Quotation" v={"Rev " + qt.rev + " · " + eur(qt.total)} />
          <Kv k="Drawing" v={d ? "Rev " + d.rev + " · " + d.status : "None"} />
          <div className="ib-ctx-match">
            <Chip tone={matched ? "ok" : "bad"}>{matched ? "Revisions match" : "Mismatch"}</Chip>
            {o && !o.released && <button type="button" className="pod-rd-link" onClick={() => { act.focus("Design", o.id, "control"); goPage("Design", "control"); }}>Release control</button>}
          </div>
        </div>
      )}

      <div className="ib-ctx-card">
        <h4>Open tasks <span>{tasks.length}</span></h4>
        {tasks.length === 0 && <p className="pod-dim">Nothing open.</p>}
        {tasks.slice(0, 4).map((k) => (
          <div key={k.id} className="ib-ctx-task">
            <span>{k.title}</span>
            <em>{sel.staffName(s, k.owner).split(" ")[0]} · {relDay(k.due)}</em>
          </div>
        ))}
      </div>

      {others.length > 0 && (
        <div className="ib-ctx-card">
          <h4>Other conversations</h4>
          {others.map((x) => (
            <button key={x.id} type="button" className="pod-rd-thread" onClick={() => act.focus("Inbox", x.id)}>
              <Chip tone={x.channel === "whatsapp" ? "ok" : "info"}>{x.channel === "whatsapp" ? "WhatsApp" : "Email"}</Chip>
              <span>{x.subject}</span>
              <em>{BUCKET_LABEL[x.status]}</em>
            </button>
          ))}
        </div>
      )}
    </aside>
  );
}
