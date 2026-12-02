import { useMemo } from "react";
import { qrMatrix } from "../qr";

/** A scannable QR code: dark modules on a light tile with a four-module quiet zone,
    so it reads in the dark theme too. The tile stays light on purpose. */
export function QrCode({ value, size = 120, className, title }: { value: string; size?: number; className?: string; title?: string }) {
  const { d, n } = useMemo(() => {
    const m = qrMatrix(value);
    const q = 4;
    let path = "";
    m.forEach((row, y) => {
      let x = 0;
      while (x < row.length) {
        if (!row[x]) { x++; continue; }
        let w = 1;
        while (x + w < row.length && row[x + w]) w++;
        path += "M" + (x + q) + " " + (y + q) + "h" + w + "v1h-" + w + "z";
        x += w;
      }
    });
    return { d: path, n: m.length + q * 2 };
  }, [value]);
  return (
    <svg className={"fx-qr " + (className ?? "")} width={size} height={size} viewBox={"0 0 " + n + " " + n} role="img" aria-label={title ?? "QR code for " + value} shapeRendering="crispEdges">
      <rect width={n} height={n} fill="#fbfaf7" />
      <path d={d} fill="currentColor" />
    </svg>
  );
}
