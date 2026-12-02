import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";
import "./toast.css";

/* A small confirmation toast for the Inbox and Design pages.
   toast("Sent to Aoife", "Simulated: nothing leaves this demo") */

interface T { id: number; text: string; sub?: string; action?: { label: string; run: () => void } }
let items: T[] = [];
let seq = 0;
const ls = new Set<() => void>();
const emit = () => ls.forEach((l) => l());

export function toast(text: string, sub?: string, action?: T["action"]) {
  const t: T = { id: ++seq, text, sub, action };
  items = [...items.slice(-2), t];
  emit();
  window.setTimeout(() => { items = items.filter((x) => x.id !== t.id); emit(); }, 5200);
}

export function Toasts(): ReactNode {
  const list = useSyncExternalStore((l) => { ls.add(l); return () => { ls.delete(l); }; }, () => items, () => items);
  const [host, setHost] = useState<Element | null>(null);
  useEffect(() => setHost(document.querySelector("[data-theme]") || document.body), []);
  if (!host || !list.length) return null;
  return createPortal(
    <div className="pt-toasts" aria-live="polite">
      {list.map((t) => (
        <div key={t.id} className="pt-toast">
          <span>
            <b>{t.text}</b>
            {t.sub && <small>{t.sub}</small>}
          </span>
          {t.action && <button type="button" onClick={() => { t.action!.run(); items = items.filter((x) => x.id !== t.id); emit(); }}>{t.action.label}</button>}
        </div>
      ))}
    </div>,
    host,
  );
}
