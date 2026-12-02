/** Returns the QR code module matrix for text (true = dark). Stub: replaced by the real encoder. */
export function qrMatrix(text: string): boolean[][] {
  const n = 21;
  return Array.from({ length: n }, (_, y) => Array.from({ length: n }, (_, x) => ((x * 7 + y * 13 + text.length) % 3) === 0));
}
