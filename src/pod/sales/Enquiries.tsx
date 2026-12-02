import { useEffect, useMemo, useState } from "react";
import { Btn, Chip, Empty, Seg, type Tone } from "../../components/ui";
import { Kv, Note, PdLink } from "../kit";
import { act, ago, CHANNEL_LABEL, fmtTime, sel, usePod } from "../store";
import type { Channel, Enquiry, Id } from "../types";
import { SELLERS, salesAct } from "./actions";
import { findDuplicate, useSales } from "./shared";

const CH: Channel[] = ["web", "email", "whatsapp", "phone", "estimator"];
const CH_TONE: Record<Channel, Tone> = { web: "neutral", email: "info", whatsapp: "ok", phone: "warn", estimator: "accent", showroom: "neutral" };
export const ChannelChip = ({ c }: { c: Channel }) => <Chip tone={CH_TONE[c]}>{CHANNEL_LABEL[c]}</Chip>;

export default function Enquiries({ focusId }: { focusId?: Id }) {
  const s = usePod();
  const { open } = useSales();
  const [ch, setCh] = useState<string>("all");
  const [pick, setPick] = useState<Id | undefined>(focusId);
  const [showDone, setShowDone] = useState(false);
  const [owner, setOwner] = useState<Id>("s-laura");
  const [made, setMade] = useState<{ id: Id; name: string } | null>(null);
  useEffect(() => { if (focusId) setPick(focusId); }, [focusId]);

  const all = useMemo(() => [...s.enquiries].sort((a, b) => b.at.localeCompare(a.at)), [s.enquiries]);
  const fresh = all.filter((e) => e.status === "new");
  const handled = all.filter((e) => e.status !== "new");
  const shown = fresh.filter((e) => ch === "all" || e.channel === ch);
  const current = all.find((e) => e.id === pick) ?? shown[0];

  const advance = (id: Id) => {
    const i = shown.findIndex((e) => e.id === id);
    const next = shown.filter((e) => e.id !== id)[Math.max(0, i)];
    setPick(next?.id);
  };
  const create = (e: Enquiry) => {
    const id = act.convertEnquiry(e.id, owner);
    setMade({ id, name: e.from });
    advance(e.id);
  };

  return (
    <div className="sl-inbox">
      <div className="sl-inbox-list">
        <div className="sl-inbox-tools">
          <Seg size="sm" label="Channel" value={ch} onPick={setCh}
            items={[{ id: "all", label: "All", count: fresh.length }, ...CH.map((c) => ({ id: c, label: CHANNEL_LABEL[c], count: fresh.filter((e) => e.channel === c).length }))]} />
        </div>
        {shown.length === 0 && <Empty title="Inbox clear" sub={ch === "all" ? "Every enquiry has a PD record or has been merged." : "Nothing new on this channel."} />}
        {shown.map((e) => {
          const dup = findDuplicate(s, e);
          return (
            <button key={e.id} type="button" className={"sl-enq" + (current?.id === e.id ? " is-on" : "")} onClick={() => setPick(e.id)}>
              <span className="sl-enq-top"><ChannelChip c={e.channel} /><b>{e.from}</b><em>{ago(e.at)}</em></span>
              <span className="sl-enq-text">{e.text}</span>
              <span className="sl-enq-meta">{[e.model, e.town].filter(Boolean).join(" · ")}{dup?.lead && <Chip tone="warn">Possible duplicate</Chip>}</span>
            </button>
          );
        })}
        {handled.length > 0 && (
          <div className="sl-handled">
            <button type="button" className="sl-fold" aria-expanded={showDone} onClick={() => setShowDone((v) => !v)}>
              <span>Handled today</span><em>{handled.length}</em><i aria-hidden="true">{showDone ? "−" : "+"}</i>
            </button>
            {showDone && handled.map((e) => (
              <button key={e.id} type="button" className={"sl-enq is-done" + (current?.id === e.id ? " is-on" : "")} onClick={() => setPick(e.id)}>
                <span className="sl-enq-top"><ChannelChip c={e.channel} /><b>{e.from}</b><em>{e.status === "spam" ? "Spam" : e.status === "duplicate" ? "Merged" : "Created"}{e.leadId ? " " + e.leadId : ""}</em></span>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="sl-inbox-detail">
        {made && (
          <Note tone="ok" action={<Btn size="sm" onClick={() => open({ kind: "lead", id: made.id })}>Open {made.id}</Btn>}>
            Created <b>{made.id}</b> for {made.name}. First call task set for today.
          </Note>
        )}
        {!current ? <Empty title="Pick an enquiry" sub="New enquiries from the website, email, WhatsApp, phone and the budget estimator land here." /> : (
          <EnquiryDetail e={current} owner={owner} setOwner={setOwner} onCreate={() => create(current)} onDone={() => advance(current.id)} />
        )}
      </div>
    </div>
  );
}

function EnquiryDetail({ e, owner, setOwner, onCreate, onDone }: { e: Enquiry; owner: Id; setOwner: (id: Id) => void; onCreate: () => void; onDone: () => void }) {
  const s = usePod();
  const { open } = useSales();
  const dup = e.status === "new" ? findDuplicate(s, e) : undefined;
  const linked = e.leadId ? sel.lead(s, e.leadId) : undefined;
  return (
    <div className="sl-enq-detail">
      <div className="sl-enq-head">
        <div>
          <h3>{e.from}</h3>
          <p>{e.contact}{e.town ? " · " + e.town : ""}</p>
        </div>
        <span className="sl-enq-when"><ChannelChip c={e.channel} /><em>{fmtTime(e.at)} · {ago(e.at)}</em></span>
      </div>
      <blockquote className="sl-quote">{e.text}</blockquote>
      <div className="sl-kv2">
        <Kv k="Interested in" v={e.model ?? "Not stated"} />
        <Kv k="Town" v={e.town ?? "Not stated"} />
        <Kv k="Contact" v={e.contact} />
        <Kv k="Came in by" v={CHANNEL_LABEL[e.channel]} />
      </div>

      {e.status !== "new" ? (
        <Note tone={e.status === "spam" ? "neutral" : "ok"} action={e.status === "spam" ? <Btn size="sm" onClick={() => salesAct.restoreEnquiry(e.id)}>Not spam</Btn> : linked ? <Btn size="sm" onClick={() => open({ kind: "lead", id: linked.id })}>Open {linked.id}</Btn> : undefined}>
          {e.status === "spam" ? "Marked as spam." : e.status === "duplicate" ? <>Merged into <PdLink id={e.leadId!} />. The message is on that record's notes.</> : <>PD record <PdLink id={e.leadId!} /> created.</>}
        </Note>
      ) : (
        <>
          {dup && (
            <Note tone={dup.lead ? "warn" : "neutral"} action={dup.lead ? <Btn size="sm" variant="primary" onClick={() => { act.linkDuplicate(e.id, dup.lead!.id); onDone(); }}>Merge into {dup.lead.id}</Btn> : undefined}>
              {dup.lead ? <>Possible duplicate of <PdLink id={dup.lead.id} /> ({sel.label(s, dup.lead.id)}, owner {sel.staffName(s, dup.lead.owner)}). {dup.why}.</> : <>{dup.why}. Create a new record or check with the customer.</>}
            </Note>
          )}
          <div className="sl-convert">
            <label className="sl-lab">Owner
              <select className="sl-select" value={owner} onChange={(ev) => setOwner(ev.target.value)}>
                {SELLERS.filter((id) => sel.staff(s, id)?.availability !== "leave").map((id) => <option key={id} value={id}>{sel.staffName(s, id)}</option>)}
              </select>
            </label>
            <Btn variant={dup?.lead ? "secondary" : "primary"} onClick={onCreate}>Create PD record</Btn>
            <Btn variant="ghost" onClick={() => { salesAct.markSpam(e.id); onDone(); }}>Mark as spam</Btn>
          </div>
          <p className="pod-dim">Creating the record sets intent from the channel{e.channel === "estimator" ? " and estimator result" : ""}, adds a first call task for today and logs it to activity.</p>
        </>
      )}
    </div>
  );
}
