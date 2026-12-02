import { useState } from "react";
import { Btn, Card, Empty, IconBtn, Menu, SectionHead } from "../../components/ui";
import { AgentBadge, IntentMeter, PdLink, Progress } from "../kit";
import { act, eurK, relDay, sel, usePod } from "../store";
import { LOST_REASONS, NURTURE_SEQS, salesAct } from "./actions";
import { Dots } from "./Pipeline";
import { leadMenu, useSales } from "./shared";

const REACT_REASONS = ["Budget below range", "Timeline too long", "Finance not approved"];
const LOST_PAGE = 25;

export default function Nurture() {
  const s = usePod();
  const { open } = useSales();
  const [reason, setReason] = useState("all");
  const [lostLimit, setLostLimit] = useState(LOST_PAGE);
  const nurture = s.leads.filter((l) => l.stage === "nurture");
  const lost = s.leads.filter((l) => l.stage === "lost");
  const candidates = lost.filter((l) => REACT_REASONS.includes(l.lostReason ?? "") && l.intent > 25).sort((a, b) => b.intent - a.intent);
  const counts = LOST_REASONS.map((r) => ({ r, n: lost.filter((l) => l.lostReason === r).length })).concat(
    lost.some((l) => !LOST_REASONS.includes(l.lostReason ?? "")) ? [{ r: "Other", n: lost.filter((l) => !LOST_REASONS.includes(l.lostReason ?? "")).length }] : [],
  ).filter((x) => x.n > 0).sort((a, b) => b.n - a.n);
  const max = Math.max(1, ...counts.map((c) => c.n));
  const lostShown = lost.filter((l) => reason === "all" || (reason === "Other" ? !LOST_REASONS.includes(l.lostReason ?? "") : l.lostReason === reason)).sort((a, b) => b.intent - a.intent);
  const seqs = NURTURE_SEQS.concat(Array.from(new Set(nurture.map((l) => l.nurture?.sequence ?? "Other"))).filter((x) => !NURTURE_SEQS.includes(x)));

  return (
    <>
      {candidates.length > 0 && (
        <Card className="sl-react">
          <div className="sl-react-head">
            <AgentBadge agent="sales" size={30} state="waiting" />
            <div>
              <small>Sales Agent · reactivation candidates</small>
              <b>{candidates.length} lost {candidates.length === 1 ? "buyer was" : "buyers were"} lost on budget or timing and still {candidates.length === 1 ? "shows" : "show"} interest</b>
              <p>Intent above 25 after the loss: they have opened emails or come back to the website. Reactivating moves them to Qualified with a call tomorrow.</p>
            </div>
            <Btn variant="primary" onClick={() => salesAct.reactivateMany(candidates.map((l) => l.id))}>Reactivate {candidates.length}</Btn>
          </div>
          <div className="sl-react-list">
            {candidates.map((l) => (
              <div key={l.id} className="sl-react-row">
                <span><b>{sel.label(s, l.id)}</b><small><PdLink id={l.id} /> · {l.lostReason}</small></span>
                <IntentMeter value={l.intent} />
                <Btn size="sm" onClick={() => act.reactivate(l.id)}>Reactivate</Btn>
              </div>
            ))}
          </div>
        </Card>
      )}

      <SectionHead title="Nurture sequences" meta={nurture.length + " buyers not ready yet, six messages each"} />
      {nurture.length === 0 ? <Card><Empty title="Nobody in nurture" sub="Move a buyer here from their record when they are not ready to go ahead." /></Card> : (
        <div className="sl-seqs">
          {seqs.map((seq) => {
            const group = nurture.filter((l) => (l.nurture?.sequence ?? "Other") === seq).sort((a, b) => (a.nurture?.nextSend ?? "").localeCompare(b.nurture?.nextSend ?? ""));
            if (!group.length) return null;
            return (
              <Card key={seq} pad={false} title={seq} meta={group.length + " buyers · next send " + relDay(group[0].nurture?.nextSend ?? s.today)}>
                <div className="sl-seq-list">
                  {group.map((l) => (
                    <div key={l.id} className="sl-seq-row">
                      <button type="button" className="sl-seq-who" onClick={() => open({ kind: "lead", id: l.id })}>
                        <b>{sel.label(s, l.id)}</b><small>{l.id} · {sel.customerOf(s, l.id)?.town} · {l.model}</small>
                      </button>
                      <span className="sl-seq-step"><Progress value={((l.nurture?.step ?? 0) / (l.nurture?.of ?? 6)) * 100} /><em>{l.nurture?.step} of {l.nurture?.of}</em></span>
                      <em className="sl-seq-next">{l.nurture ? relDay(l.nurture.nextSend) : ""}</em>
                      <span onClick={(e) => e.stopPropagation()}>
                        <Menu label={"Actions for " + l.id} align="end" items={leadMenu(s, l, open)} trigger={(o, t) => <IconBtn label="Actions" className="sl-dots" onClick={t}><Dots open={o} /></IconBtn>} />
                      </span>
                    </div>
                  ))}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <SectionHead title="Lost" meta={lost.length + " records · " + eurK(lost.reduce((t, l) => t + l.value, 0)) + " indicative value"} />
      {lost.length === 0 ? <Card><Empty title="Nothing lost" sub="Records marked as lost show here with their reason." /></Card> : (
        <div className="sl-lost">
          <Card title="Why we lose them" meta="Pick a reason to filter the list">
            <div className="sl-bars">
              <button type="button" className={"sl-bar" + (reason === "all" ? " is-on" : "")} onClick={() => setReason("all")}><span>All reasons</span><i /><em>{lost.length}</em></button>
              {counts.map((c) => (
                <button key={c.r} type="button" className={"sl-bar" + (reason === c.r ? " is-on" : "")} onClick={() => setReason(c.r)}>
                  <span>{c.r}</span><i><b style={{ width: (c.n / max) * 100 + "%" }} /></i><em>{c.n}</em>
                </button>
              ))}
            </div>
          </Card>
          <Card pad={false} title={reason === "all" ? "Lost records" : reason} meta={lostShown.length + " records, highest intent first"}>
            <div className="sl-seq-list">
              {lostShown.slice(0, lostLimit).map((l) => (
                <div key={l.id} className="sl-seq-row is-lost">
                  <button type="button" className="sl-seq-who" onClick={() => open({ kind: "lead", id: l.id })}>
                    <b>{sel.label(s, l.id)}</b><small>{l.id} · {l.lostReason}</small>
                  </button>
                  <IntentMeter value={l.intent} />
                  <Btn size="sm" onClick={() => act.reactivate(l.id)}>Reactivate</Btn>
                </div>
              ))}
            </div>
            {lostShown.length > lostLimit && <div className="sl-table-foot"><span>Showing {lostLimit} of {lostShown.length}</span><Btn size="sm" onClick={() => setLostLimit((n) => n + LOST_PAGE)}>Show more</Btn></div>}
          </Card>
        </div>
      )}
    </>
  );
}
