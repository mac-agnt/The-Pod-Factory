/** An illustrative GA plan with a title block, standing in for the approved PDF export. */
export function DrawingPreview({ unitId, label, model, rev, approved }: { unitId: string; label: string; model: string; rev: string; approved: boolean }) {
  const wide = /72|House/.test(model);
  const W = wide ? 300 : 250;
  return (
    <svg className="fx-dwg" viewBox="0 0 400 260" role="img" aria-label={"Illustrative plan, " + unitId + " rev " + rev}>
      <rect x="1" y="1" width="398" height="258" rx="6" className="fx-dwg-sheet" />
      <g transform="translate(24 26)">
        <rect x="0" y="0" width={W} height="150" className="fx-dwg-wall" />
        <line x1={W * 0.42} y1="0" x2={W * 0.42} y2="150" className="fx-dwg-int" />
        <line x1={W * 0.42} y1="78" x2={W} y2="78" className="fx-dwg-int" />
        <line x1={W * 0.72} y1="78" x2={W * 0.72} y2="150" className="fx-dwg-int" />
        <path d={"M" + (W * 0.42) + " 30 a22 22 0 0 1 22 22"} className="fx-dwg-door" />
        <rect x="30" y="-3" width="60" height="6" className="fx-dwg-win" />
        <rect x={W - 80} y="-3" width="50" height="6" className="fx-dwg-win" />
        <rect x="-3" y="60" width="6" height="40" className="fx-dwg-win" />
        <rect x={W * 0.2} y="147" width="44" height="6" className="fx-dwg-win" />
        <text x={W * 0.21} y="80" className="fx-dwg-t">Living</text>
        <text x={W * 0.57} y="44" className="fx-dwg-t">Bed 1</text>
        <text x={W * 0.57} y="118" className="fx-dwg-t">Kitchen</text>
        <text x={W * 0.86} y="118" className="fx-dwg-t">Bath</text>
        <line x1="0" y1="168" x2={W} y2="168" className="fx-dwg-dim" />
        <text x={W / 2} y="182" className="fx-dwg-t is-dim">{wide ? "12,400" : "10,700"}</text>
      </g>
      <g transform="translate(262 176)">
        <rect x="0" y="0" width="124" height="72" className="fx-dwg-block" />
        <text x="8" y="16" className="fx-dwg-t is-b">The Pod Factory</text>
        <text x="8" y="31" className="fx-dwg-t is-s">{unitId} · {label}</text>
        <text x="8" y="45" className="fx-dwg-t is-s">{model}</text>
        <text x="8" y="62" className={"fx-dwg-t is-b" + (approved ? " is-ok" : " is-bad")}>Rev {rev} · {approved ? "Approved" : "Not approved"}</text>
      </g>
    </svg>
  );
}
