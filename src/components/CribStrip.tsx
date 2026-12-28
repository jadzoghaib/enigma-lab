import { useRef, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { findClashes } from "../engine/crib";
import { useElementWidth } from "../hooks/useElementWidth";

const MIN_CELL = 22;
const MAX_CELL = 30;

const clamp = (n: number, max: number) => Math.max(0, Math.min(max, n));

interface Props {
  ciphertext: string;
  crib: string;
  offset: number;
  /** Positions you have looked at so far. */
  checked: ReadonlySet<number>;
  /** Positions where the Bombe found nothing. */
  empty: ReadonlySet<number>;
  onMove: (offset: number) => void;
  disabled: boolean;
}

/**
 * The ciphertext with the crib underneath it. It wraps onto as many rows as the
 * screen needs, so a long crib can be seen whole on a phone. The crib letter
 * you grab stays under your finger, including when you drag to another row.
 */
export function CribStrip({ ciphertext, crib, offset, checked, empty, onMove, disabled }: Props) {
  const [grid, width] = useElementWidth<HTMLDivElement>();
  const grabbed = useRef<number | null>(null);

  const cell = Math.max(MIN_CELL, Math.min(MAX_CELL, Math.floor(width / ciphertext.length)));
  const perRow = Math.max(1, Math.floor(width / cell));
  const rows = Math.ceil(ciphertext.length / perRow);
  const last = ciphertext.length - crib.length;
  const clashes = new Set(findClashes(ciphertext, crib, offset));
  const move = (to: number) => !disabled && onMove(clamp(to, last));

  const indexUnder = (e: PointerEvent) => {
    const box = grid.current!.getBoundingClientRect();
    const column = clamp(Math.floor((e.clientX - box.left) / cell), perRow - 1);
    const row = clamp(Math.floor((e.clientY - box.top) / (box.height / rows)), rows - 1);
    return row * perRow + column;
  };
  const grab = (e: PointerEvent) => {
    if (disabled || !(e.target as HTMLElement).closest(".held")) return;
    grabbed.current = indexUnder(e) - offset;
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const drag = (e: PointerEvent) => {
    if (grabbed.current !== null) move(indexUnder(e) - grabbed.current);
  };
  const release = () => {
    grabbed.current = null;
  };
  const nudge = (e: KeyboardEvent) => {
    const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!by) return;
    e.preventDefault();
    move(offset + by);
  };

  const stateOf = (position: number) => {
    if (!checked.has(position)) return "unchecked";
    if (findClashes(ciphertext, crib, position).length > 0) return "impossible";
    return empty.has(position) ? "empty" : "possible";
  };
  const described = { unchecked: "not checked", impossible: "impossible", empty: "tried, nothing found", possible: "possible" };

  return (
    <div className="crib-strip">
      <div
        ref={grid}
        className={`crib-grid ${clashes.size ? "impossible" : "possible"}`}
        style={{ "--cell": `${cell}px` } as CSSProperties}
        role="slider"
        tabIndex={0}
        aria-label="Crib position"
        aria-valuemin={1}
        aria-valuemax={last + 1}
        aria-valuenow={offset + 1}
        aria-valuetext={`Position ${offset + 1}, ${clashes.size ? "impossible" : "possible"}`}
        aria-disabled={disabled}
        onKeyDown={nudge}
        onPointerDown={grab}
        onPointerMove={drag}
        onPointerUp={release}
        onPointerCancel={release}
      >
        {Array.from({ length: rows }, (_, row) => {
          const indexes = Array.from({ length: perRow }, (_, column) => row * perRow + column).filter((i) => i < ciphertext.length);
          return (
            <div className="crib-row" key={row}>
              <div className="cells cipher">
                {indexes.map((i) => <span key={i} className={clashes.has(i - offset) ? "clash" : undefined}>{ciphertext[i]}</span>)}
              </div>
              <div className="cells crib">
                {indexes.map((i) => (
                  <span key={i} className={crib[i - offset] ? `held ${clashes.has(i - offset) ? "clash" : ""}` : undefined}>
                    {crib[i - offset]}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      <div className="alignments" role="group" aria-label="All positions">
        {Array.from({ length: last + 1 }, (_, i) => {
          const state = stateOf(i);
          return (
            <button key={i} className={state} aria-label={`Position ${i + 1}, ${described[state]}`} aria-pressed={i === offset} disabled={disabled} onClick={() => move(i)}>
              {state === "impossible" ? "×" : i + 1}
            </button>
          );
        })}
      </div>
    </div>
  );
}
