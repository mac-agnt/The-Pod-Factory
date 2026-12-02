import { useEffect, useMemo, useRef, useState } from "react";
import { Btn, Chip, Drawer } from "../../components/ui";
import { usePod } from "../store";
import { STATIONS } from "../seed";
import { factoryCustomer, onLine, stationName } from "./model";
import type { Id } from "../types";

/* Minimal typing for the browser's Shape Detection API (Chrome, Edge, Android). */
interface DetectedCode { rawValue: string }
interface QrDetector { detect(src: CanvasImageSource): Promise<DetectedCode[]> }
type QrDetectorCtor = new (opts: { formats: string[] }) => QrDetector;
const detectorCtor = (): QrDetectorCtor | null => {
  const w = window as unknown as { BarcodeDetector?: QrDetectorCtor };
  return typeof window !== "undefined" && w.BarcodeDetector && typeof navigator.mediaDevices?.getUserMedia === "function" ? w.BarcodeDetector : null;
};

const norm = (t: string) => t.toUpperCase().replace(/\s+/g, "");

/** Scan a unit's QR, or type its code. A recognised code opens the job card. */
export function Scanner({ open, onClose, onFound, preferStation }: { open: boolean; onClose: () => void; onFound: (unitId: Id) => void; preferStation?: number }) {
  const s = usePod();
  const [q, setQ] = useState("");
  const [err, setErr] = useState("");
  const [cam, setCam] = useState<"off" | "starting" | "on" | "denied">("off");
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const canUseCamera = useMemo(() => (open ? !!detectorCtor() : false), [open]);

  const units = onLine(s);
  const list = useMemo(() => {
    const n = norm(q);
    const hits = units.filter((u) => !n || norm(u.id).includes(n) || norm(u.id.replace("PF-U-", "")).includes(n));
    return hits.sort((a, b) => Number(b.station === preferStation) - Number(a.station === preferStation)).slice(0, 6);
  }, [q, units, preferStation]);

  const stop = () => {
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
    setCam("off");
  };
  const close = () => { stop(); setQ(""); setErr(""); onClose(); };
  const found = (id: Id) => { stop(); setQ(""); setErr(""); onFound(id); };

  const tryCode = (raw: string) => {
    const n = norm(raw);
    const u = s.units.find((x) => n === norm(x.id) || n.includes(norm(x.id)));
    if (u) found(u.id);
    else setErr("No unit matches " + raw.trim() + ". Check the label or pick from the list.");
  };

  const startCamera = async () => {
    const Ctor = detectorCtor();
    if (!Ctor) return;
    setCam("starting");
    try {
      const media = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
      stream.current = media;
      setCam("on");
      const v = video.current;
      if (v) { v.srcObject = media; await v.play().catch(() => undefined); }
    } catch {
      setCam("denied");
    }
  };

  useEffect(() => {
    if (cam !== "on") return;
    const Ctor = detectorCtor();
    if (!Ctor) return;
    const det = new Ctor({ formats: ["qr_code"] });
    let live = true;
    let t = 0;
    const tick = async () => {
      const v = video.current;
      if (!live || !v) return;
      if (v.readyState >= 2) {
        try {
          const codes = await det.detect(v);
          const hit = codes.map((c) => c.rawValue).find((raw) => s.units.some((u) => norm(raw).includes(norm(u.id))));
          if (hit && live) { tryCode(hit); return; }
        } catch { /* frame not ready */ }
      }
      t = window.setTimeout(tick, 280);
    };
    tick();
    return () => { live = false; window.clearTimeout(t); };
  }, [cam]);

  useEffect(() => () => stream.current?.getTracks().forEach((t) => t.stop()), []);

  return (
    <Drawer open={open} onClose={close} width={460} title="Scan unit" sub="Point the camera at the QR on the unit's job card, or type its code.">
      {canUseCamera && (
        <div className="fx-cam">
          {cam === "on" || cam === "starting" ? (
            <>
              <video ref={video} muted playsInline className="fx-cam-video" />
              <span className="fx-cam-frame" aria-hidden="true" />
              <Btn onClick={stop}>Stop camera</Btn>
            </>
          ) : (
            <Btn variant="primary" className="fx-big" onClick={startCamera}>Use camera</Btn>
          )}
          {cam === "denied" && <p className="fx-err">Camera access was refused. Type the code instead.</p>}
        </div>
      )}
      <form className="fx-scan-form" onSubmit={(e) => { e.preventDefault(); if (q.trim()) tryCode(q); }}>
        <label htmlFor="fx-scan-code">Unit code</label>
        <div className="fx-scan-row">
          <input id="fx-scan-code" className="fx-input" value={q} autoFocus autoComplete="off" spellCheck={false} placeholder="PF-U-2609-A"
            onChange={(e) => { setQ(e.target.value); setErr(""); }} />
          <Btn type="submit" variant="primary" className="fx-big" disabled={!q.trim()}>Open</Btn>
        </div>
        {err && <p className="fx-err">{err}</p>}
      </form>
      <div className="fx-suggest" role="list" aria-label="Units on the line">
        {list.map((u) => (
          <button key={u.id} type="button" role="listitem" className="fx-suggest-row" onClick={() => found(u.id)}>
            <b>{u.id}</b>
            <span>{factoryCustomer(s, u.leadId)} · {u.label}</span>
            <Chip tone={u.station === preferStation ? "accent" : "neutral"}>{u.station < STATIONS.length ? STATIONS[u.station].short : stationName(u)}</Chip>
          </button>
        ))}
        {!list.length && <p className="pod-dim">No units on the line match that code.</p>}
      </div>
    </Drawer>
  );
}
