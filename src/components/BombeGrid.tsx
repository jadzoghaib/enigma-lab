import { useEffect, useRef, useState } from "react";
import { START_COUNT } from "../engine/bombe";
import type { BombeProgress } from "../hooks/useBombe";

const CELL = 4;
const TILE = 26 * CELL;
const PER_ROW = 7;
/** Space between blocks, and at the edges for the ring around a survivor. Whole cells, so the dots line up. */
const GAP = 3 * CELL;
const PAD = 3 * CELL;
const WIDTH = PER_ROW * TILE + (PER_ROW - 1) * GAP + 2 * PAD;
const HEIGHT = 4 * TILE + 3 * GAP + 2 * PAD;

const place = (start: number) => {
  const left = Math.floor(start / 676);
  return {
    x: PAD + (left % PER_ROW) * (TILE + GAP) + (start % 26) * CELL,
    y: PAD + Math.floor(left / PER_ROW) * (TILE + GAP) + (Math.floor(start / 26) % 26) * CELL,
  };
};

/** A fill that paints a whole run of dots at once. One by one, 17,576 dots a frame is too slow for a phone. */
function dots(colour: string): CanvasPattern {
  const dot = document.createElement("canvas");
  dot.width = dot.height = CELL;
  const ctx = dot.getContext("2d")!;
  ctx.fillStyle = colour;
  ctx.fillRect(0, 0, CELL - 1, CELL - 1);
  return ctx.createPattern(dot, "repeat")!;
}

/** One dot for each of the 17,576 start positions. Dots go out as they are ruled out. */
export function BombeGrid({ progress }: { progress: BombeProgress }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [fills] = useState(() => ({ ruledOut: dots("#2b2722"), waiting: dots("#8d7440") }));
  const { tested, stops, offsets, current } = progress;

  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, WIDTH, HEIGHT);
    for (let row = 0; row < START_COUNT; row += 26) {
      const { x, y } = place(row);
      const done = Math.max(0, Math.min(26, tested - row)) * CELL;
      ctx.fillStyle = fills.ruledOut;
      ctx.fillRect(x, y, done, CELL);
      ctx.fillStyle = fills.waiting;
      ctx.fillRect(x + done, y, TILE - done, CELL);
    }
    for (const { offset, start } of stops) {
      if (offset !== offsets[current] && progress.status !== "done") continue;
      const { x, y } = place(start);
      ctx.fillStyle = "#ffd978";
      ctx.fillRect(x - 1, y - 1, CELL + 1, CELL + 1);
      if (stops.length > 60) continue;
      ctx.strokeStyle = "#ffd978";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x + 1.5, y + 1.5, 10, 0, 2 * Math.PI);
      ctx.stroke();
    }
  }, [fills, tested, stops, offsets, current, progress.status]);

  return (
    <figure className="bombe-grid">
      <canvas ref={canvas} width={WIDTH} height={HEIGHT} role="img" aria-label={`${tested} of 17,576 start positions tested`} />
      <figcaption>Each block is one left rotor letter, A to Z. Rows are the middle rotor and columns the right.</figcaption>
    </figure>
  );
}
