import { useEffect, useRef } from "react";
import type { BombeProgress } from "../hooks/useBombe";

const CELL = 4;
const TILE = 26 * CELL;
const GAP = 14;
const PER_ROW = 7;
/** Room at the edges for the ring drawn around a survivor. */
const PAD = 12;
const WIDTH = PER_ROW * TILE + (PER_ROW - 1) * GAP + 2 * PAD;
const HEIGHT = 4 * TILE + 3 * GAP + 2 * PAD;

const place = (start: number) => {
  const left = Math.floor(start / 676);
  return {
    x: PAD + (left % PER_ROW) * (TILE + GAP) + (start % 26) * CELL,
    y: PAD + Math.floor(left / PER_ROW) * (TILE + GAP) + (Math.floor(start / 26) % 26) * CELL,
  };
};

/** One dot for each of the 17,576 start positions. Dots go out as they are ruled out. */
export function BombeGrid({ progress }: { progress: BombeProgress }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { tested, stops, offsets, current } = progress;

  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, WIDTH, HEIGHT);
    for (const [from, to, colour] of [[0, tested, "#2b2722"], [tested, 17576, "#8d7440"]] as const) {
      ctx.fillStyle = colour;
      for (let n = from; n < to; n++) {
        const { x, y } = place(n);
        ctx.fillRect(x, y, CELL - 1, CELL - 1);
      }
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
  }, [tested, stops, offsets, current, progress.status]);

  return (
    <figure className="bombe-grid">
      <canvas ref={canvas} width={WIDTH} height={HEIGHT} role="img" aria-label={`${tested} of 17,576 start positions tested`} />
      <figcaption>Each block is one left rotor letter, A to Z. Rows are the middle rotor and columns the right.</figcaption>
    </figure>
  );
}
