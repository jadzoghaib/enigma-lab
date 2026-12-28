import { useEffect, useRef, type PointerEvent } from "react";
import { findClashes } from "../engine/crib";

/** Must match --cell in modes.css. */
const CELL = 30;

interface Props {
  ciphertext: string;
  crib: string;
  offset: number;
  /** Alignments you have looked at so far. */
  checked: ReadonlySet<number>;
  onMove: (offset: number) => void;
  disabled: boolean;
}

export function CribStrip({ ciphertext, crib, offset, checked, onMove, disabled }: Props) {
  const scroller = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const grab = useRef<number | null>(null);
  const last = ciphertext.length - crib.length;
  const clashes = new Set(findClashes(ciphertext, crib, offset));
  const move = (to: number) => !disabled && onMove(Math.max(0, Math.min(last, to)));

  // Keep the crib in view when it is moved by buttons, keys or dots.
  useEffect(() => {
    const el = scroller.current;
    if (!el || grab.current !== null) return;
    const middle = (offset + crib.length / 2) * CELL;
    el.scrollTo({ left: middle - el.clientWidth / 2, behavior: "smooth" });
  }, [offset, crib.length]);

  const drag = (e: PointerEvent) => {
    if (grab.current === null) return;
    const box = scroller.current!.getBoundingClientRect();
    if (e.clientX > box.right - 30) scroller.current!.scrollLeft += 12;
    if (e.clientX < box.left + 30) scroller.current!.scrollLeft -= 12;
    move(Math.round((e.clientX - track.current!.getBoundingClientRect().left - grab.current) / CELL));
  };

  return (
    <div className="crib-strip">
      <div className="scroller" ref={scroller}>
        <div className="track" ref={track} style={{ width: ciphertext.length * CELL }}>
          <div className="cells cipher">
            {Array.from(ciphertext, (letter, i) => (
              <span key={i} className={clashes.has(i - offset) ? "clash" : ""}>{letter}</span>
            ))}
          </div>
          <div
            className={`cells crib ${clashes.size ? "impossible" : "possible"}`}
            style={{ transform: `translateX(${offset * CELL}px)` }}
            role="slider"
            tabIndex={0}
            aria-label="Crib position"
            aria-valuemin={1}
            aria-valuemax={last + 1}
            aria-valuenow={offset + 1}
            aria-valuetext={`Position ${offset + 1}, ${clashes.size ? "impossible" : "possible"}`}
            aria-disabled={disabled}
            onKeyDown={(e) => {
              const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
              if (!by) return;
              e.preventDefault();
              move(offset + by);
            }}
            onPointerDown={(e) => {
              if (disabled) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              grab.current = e.clientX - e.currentTarget.getBoundingClientRect().left;
            }}
            onPointerMove={drag}
            onPointerUp={() => (grab.current = null)}
            onPointerCancel={() => (grab.current = null)}
          >
            {Array.from(crib, (letter, i) => (
              <span key={i} className={clashes.has(i) ? "clash" : ""}>{letter}</span>
            ))}
          </div>
        </div>
      </div>
      <div className="alignments" role="group" aria-label="All alignments">
        {Array.from({ length: last + 1 }, (_, i) => {
          const state = !checked.has(i) ? "unchecked" : findClashes(ciphertext, crib, i).length ? "impossible" : "possible";
          return (
            <button
              key={i}
              className={state}
              aria-label={`Position ${i + 1}, ${state}`}
              aria-pressed={i === offset}
              disabled={disabled}
              onClick={() => move(i)}
            >
              {state === "impossible" ? "×" : i + 1}
            </button>
          );
        })}
      </div>
    </div>
  );
}
