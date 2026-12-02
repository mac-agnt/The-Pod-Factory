import { useEffect, useRef, useState } from "react";
import { Btn } from "../../components/ui";

/* A simulated e-signature: the customer draws with a finger, pen or mouse on a canvas.
   Nothing leaves the browser; the store only records the name and time. */
export function SignaturePad({ name, onSign, disabled }: { name: string; onSign: () => void; disabled?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const last = useRef<[number, number] | null>(null);
  const [ink, setInk] = useState(0);

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const fit = () => {
      const r = c.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      c.width = Math.round(r.width * dpr);
      c.height = Math.round(r.height * dpr);
      const g = c.getContext("2d");
      if (g) { g.setTransform(dpr, 0, 0, dpr, 0, 0); g.lineCap = "round"; g.lineJoin = "round"; g.lineWidth = 2.2; }
      setInk(0);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(c);
    return () => ro.disconnect();
  }, []);

  const pos = (e: React.PointerEvent<HTMLCanvasElement>): [number, number] => {
    const r = e.currentTarget.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  const down = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (disabled) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drawing.current = true;
    last.current = pos(e);
  };
  const move = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current || !last.current) return;
    const g = e.currentTarget.getContext("2d");
    if (!g) return;
    g.strokeStyle = getComputedStyle(e.currentTarget).color;
    const p = pos(e);
    g.beginPath();
    g.moveTo(last.current[0], last.current[1]);
    g.lineTo(p[0], p[1]);
    g.stroke();
    setInk((n) => n + Math.hypot(p[0] - last.current![0], p[1] - last.current![1]));
    last.current = p;
  };
  const up = () => { drawing.current = false; last.current = null; };
  const clear = () => {
    const c = ref.current;
    const g = c?.getContext("2d");
    if (c && g) g.clearRect(0, 0, c.width, c.height);
    setInk(0);
  };
  const ready = ink > 60;
  return (
    <div className={"ops-sig" + (disabled ? " is-off" : "")}>
      <canvas ref={ref} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} aria-label={"Signature pad for " + name} />
      <span className="ops-sig-line">{name}</span>
      {!ink && <span className="ops-sig-hint">{disabled ? "Opens once the home is installed" : "Sign here with a finger, pen or mouse"}</span>}
      <div className="ops-sig-actions">
        <Btn size="sm" variant="ghost" onClick={clear} disabled={!ink}>Clear</Btn>
        <Btn size="sm" variant="primary" onClick={onSign} disabled={disabled || !ready}>Sign handover</Btn>
      </div>
    </div>
  );
}
