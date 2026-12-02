import { Btn, Chip } from "../components/ui";
import { Photo, PdLink } from "./kit";
import { act, ago, sel, usePod } from "./store";

/* Customer portal updates raised by the factory, design and install workflows.
   Nothing reaches a customer until a person approves it here. */
export function UpdatesQueue({ limit = 4 }: { limit?: number }) {
  const s = usePod();
  const pending = sel.pendingUpdates(s);
  if (!pending.length) return null;
  return (
    <section className="pod-uq" aria-label="Portal updates awaiting approval">
      <div className="pod-uq-head">
        <b>Portal updates waiting for approval</b>
        <span>{pending.length} · customers only see an update once someone here approves it</span>
      </div>
      <div className="pod-uq-list">
        {pending.slice(0, limit).map((u) => (
          <article key={u.id} className="pod-uq-item">
            {u.photo ? <Photo src={u.photo} alt="" className="pod-uq-img" /> : <span className="pod-uq-img pod-uq-noimg" />}
            <div className="pod-uq-body">
              <small>{sel.label(s, u.leadId)} · <PdLink id={u.leadId} /> · {ago(u.at)}</small>
              <b>{u.title}</b>
              <p>{u.body}</p>
              <Chip>{u.source}</Chip>
            </div>
            <div className="pod-uq-act">
              <Btn size="sm" variant="primary" onClick={() => act.publishUpdate(u.id)}>Approve and publish</Btn>
              <Btn size="sm" variant="ghost" onClick={() => act.holdUpdate(u.id)}>Hold</Btn>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
