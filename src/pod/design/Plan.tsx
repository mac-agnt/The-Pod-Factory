import type { Drawing, PodState } from "../types";
import { sel } from "../store";

/* An illustrative general arrangement (GA) plan, drawn in SVG from the model and
   the change list on each drawing revision. It is not the CAD file: Pulse never
   opens or edits drawings. Changes added in the shown revision are highlighted. */

type Kind = "pod72" | "pod52" | "house";
type Feat = "island" | "larder" | "patio2" | "sockets" | "utility" | "bath2" | "window";

const RULES: [RegExp, Feat[]][] = [
  [/island/i, ["island"]],
  [/larder/i, ["larder"]],
  [/patio/i, ["patio2"]],
  [/socket/i, ["sockets"]],
  [/utility/i, ["utility"]],
  [/second bathroom|bathroom/i, ["bath2"]],
  [/window/i, ["window"]],
];
const featsOf = (changes: string[]) => {
  const out = new Set<Feat>();
  changes.forEach((c) => RULES.forEach(([re, fs]) => { if (re.test(c)) fs.forEach((f) => out.add(f)); }));
  return out;
};

export function planKind(model: string): Kind {
  if (/house/i.test(model)) return "house";
  if (/52|45|22|extension/i.test(model)) return "pod52";
  return "pod72";
}

/** Features present at a revision (all changes up to it) and those new in it. */
export function planState(s: PodState, d: Drawing) {
  const upTo = sel.drawingsOf(s, d.leadId).filter((x) => x.rev <= d.rev);
  const all = featsOf(upTo.flatMap((x) => x.changes));
  const fresh = d.rev === "A" ? new Set<Feat>() : featsOf(d.changes);
  return { all, fresh };
}

export function Plan({ s, d, small }: { s: PodState; d: Drawing; small?: boolean }) {
  const l = sel.lead(s, d.leadId);
  const kind = planKind(l?.model ?? "");
  const { all, fresh } = planState(s, d);
  const has = (f: Feat) => all.has(f);
  const hi = (f: Feat) => (fresh.has(f) ? " is-new" : "");
  return (
    <svg className={"pl" + (small ? " is-small" : "")} viewBox="0 0 420 250" role="img" aria-label={"Illustrative plan, " + (l?.model ?? "") + ", rev " + d.rev}>
      {kind === "pod72" && (
        <g>
          <rect className="pl-deck" x="210" y="180" width="190" height="44" />
          {!small && <text className="pl-txt is-faint" x="216" y="219">Deck</text>}
          <rect className="pl-room" x="20" y="20" width="380" height="160" />
          <path className="pl-int" d="M210 20V180 M270 20V180 M210 95H400 M335 20V95" />
          <rect className="pl-wall" x="20" y="20" width="380" height="160" />
          {/* existing patio door, living room */}
          <path className="pl-gap" d="M90 180H150" />
          <path className="pl-door" d="M90 178H125 M115 182H150" />
          {/* windows */}
          <path className="pl-win" d="M290 20h30 M350 20h30 M40 20h50" />
          <path className={"pl-win" + hi("window")} d={has("window") ? "M20 60v40" : "M20 120v40"} />
          {has("island") && <rect className={"pl-fix" + hi("island")} x="70" y="70" width="70" height="20" rx="2" />}
          {has("larder") && <rect className={"pl-fix" + hi("larder")} x="150" y="22" width="52" height="16" rx="2" />}
          <rect className="pl-fix" x="22" y="22" width="14" height="44" rx="2" />
          {has("patio2") && (
            <g className={"pl-feat" + hi("patio2")}>
              <path className="pl-gap" d="M308 180H366" />
              <path className="pl-door" d="M308 178H342 M332 182H366" />
              {!small && <text className="pl-tag" x="337" y="199" textAnchor="middle">1.8 m patio door</text>}
            </g>
          )}
          {has("sockets") && (
            <g className={"pl-feat" + hi("sockets")}>
              {[[290, 196], [384, 196]].map(([x, y]) => (
                <g key={x}>
                  <circle className="pl-sock" cx={x} cy={y} r="7" />
                  <text className="pl-sock-t" x={x} y={y + 3} textAnchor="middle">S</text>
                </g>
              ))}
              {!small && <text className="pl-tag" x="337" y="216" textAnchor="middle">2 external sockets</text>}
            </g>
          )}
          {!small && (
            <g>
              <text className="pl-txt" x="30" y="132">Living, kitchen, dining</text>
              <text className="pl-txt" x="216" y="60">Bath</text>
              <text className="pl-txt" x="216" y="140">Hall</text>
              <text className="pl-txt" x="276" y="60">Bed 2</text>
              <text className="pl-txt" x="341" y="60">Bed 3</text>
              <text className="pl-txt" x="290" y="140">Bed 1</text>
            </g>
          )}
        </g>
      )}
      {kind === "pod52" && (
        <g>
          <rect className="pl-room" x="40" y="30" width="320" height="150" />
          <path className="pl-int" d="M200 30V180 M250 30V180 M250 100H360 M200 100H250" />
          <rect className="pl-wall" x="40" y="30" width="320" height="150" />
          <path className="pl-gap" d="M100 180H150" />
          <path className="pl-door" d="M100 178H130 M120 182H150" />
          <path className="pl-win" d="M270 30h40 M60 30h60 M290 180h40" />
          <rect className="pl-fix" x="42" y="32" width="14" height="44" rx="2" />
          {!small && (
            <g>
              <text className="pl-txt" x="52" y="130">Living, kitchen</text>
              <text className="pl-txt" x="206" y="70">Bath</text>
              <text className="pl-txt" x="206" y="150">Hall</text>
              <text className="pl-txt" x="262" y="70">Bed 2</text>
              <text className="pl-txt" x="262" y="150">Bed 1</text>
            </g>
          )}
        </g>
      )}
      {kind === "house" && (
        <g>
          <rect className="pl-room" x="20" y="20" width="380" height="190" />
          <path className="pl-int" d="M200 20V210 M260 20V210 M20 120H200 M260 85H400 M260 150H400 M200 80H260" />
          {has("bath2") && <path className={"pl-int" + hi("bath2")} d="M200 145H260" />}
          {has("utility") && <rect className={"pl-zone" + hi("utility")} x="201" y="160" width="58" height="49" />}
          <rect className="pl-wall" x="20" y="20" width="380" height="190" />
          <path className="pl-gap" d="M70 210H130" />
          <path className="pl-door" d="M70 208H105 M95 212H130" />
          <path className="pl-win" d="M40 20h60 M290 20h40 M290 210h40 M400 100v30" />
          {!small && (
            <g>
              <text className="pl-txt" x="30" y="70">Living</text>
              <text className="pl-txt" x="30" y="170">Kitchen, dining</text>
              <text className="pl-txt" x="206" y="52">Bath 1</text>
              {has("bath2") ? <text className={"pl-txt" + (fresh.has("bath2") ? " is-new" : "")} x="206" y="116">Bath 2</text> : <text className="pl-txt" x="206" y="116">Hall</text>}
              {has("utility") ? <text className={"pl-txt" + (fresh.has("utility") ? " is-new" : "")} x="206" y="190">Utility</text> : <text className="pl-txt" x="206" y="190">Store</text>}
              <text className="pl-txt" x="270" y="56">Bed 2</text>
              <text className="pl-txt" x="270" y="122">Bed 3</text>
              <text className="pl-txt" x="270" y="186">Bed 1</text>
            </g>
          )}
        </g>
      )}
      {!small && (
        <g className="pl-dims">
          <path d={kind === "house" ? "M20 236H400" : kind === "pod52" ? "M40 236H360" : "M20 236H400"} />
          <text x={kind === "pod52" ? 200 : 210} y="246" textAnchor="middle">{kind === "house" ? "13.6 m" : kind === "pod52" ? "10.2 m" : "12.8 m"}</text>
        </g>
      )}
    </svg>
  );
}
