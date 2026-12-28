import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { buildTables, isConsistent, makeJob, START_COUNT, type BombeTables, type Stop } from "../engine/bombe";
import type { Puzzle } from "../engine/puzzle";

/** Search time allowed per frame, leaving the rest of the frame for drawing. */
const BUDGET_MS = 10;
/** One alignment takes at least this many frames, or it would be over before you saw it. */
const MIN_FRAMES = 140;

export interface BombeProgress {
  status: "idle" | "running" | "done";
  offsets: number[];
  /** Index into `offsets` of the alignment being tested. */
  current: number;
  /** Start positions tested at the current alignment. */
  tested: number;
  stops: Stop[];
}

const IDLE: BombeProgress = { status: "idle", offsets: [], current: 0, tested: 0, stops: [] };

/** Runs the engine's search in small slices so the page stays responsive. */
export function useBombe(puzzle: Puzzle, crib: string) {
  const [progress, setProgress] = useState(IDLE);
  const frame = useRef(0);
  // Built on the first run, not on page load.
  const getTables = useMemo(() => {
    let tables: BombeTables | null = null;
    return () => (tables ??= buildTables(puzzle.config));
  }, [puzzle]);
  const jobFor = useCallback(
    (offset: number) => makeJob(getTables(), puzzle.ciphertext, crib, offset, puzzle.plugboard),
    [getTables, puzzle, crib],
  );

  const reset = useCallback(() => {
    cancelAnimationFrame(frame.current);
    setProgress(IDLE);
  }, []);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const run = useCallback(
    (offsets: number[]) => {
      cancelAnimationFrame(frame.current);
      const perFrame = Math.ceil(START_COUNT / (offsets.length > 1 ? 12 : MIN_FRAMES));
      const stops: Stop[] = [];
      let current = 0;
      let tested = 0;
      let job = jobFor(offsets[0]);
      const tick = () => {
        const deadline = performance.now() + BUDGET_MS;
        const end = Math.min(START_COUNT, tested + perFrame);
        while (tested < end && performance.now() < deadline) {
          if (isConsistent(job, tested)) stops.push({ offset: offsets[current], start: tested });
          tested++;
        }
        const finished = tested === START_COUNT && current === offsets.length - 1;
        setProgress({ status: finished ? "done" : "running", offsets, current, tested, stops: [...stops] });
        if (finished) return;
        if (tested === START_COUNT) {
          current++;
          tested = 0;
          job = jobFor(offsets[current]);
        }
        frame.current = requestAnimationFrame(tick);
      };
      tick();
    },
    [jobFor],
  );

  return { progress, run, reset, jobFor };
}
