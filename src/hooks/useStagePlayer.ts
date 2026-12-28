import { useCallback, useEffect, useState } from "react";

/** Nine substitutions, then the lamp. */
export const LAMP_STAGE = 9;
const STAGE_MS = 420;

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Plays the signal path one stage at a time.
 * `run` counts playbacks, so a replay can restart its animations.
 * `reached` is the latest stage shown (-1 before the first).
 * `selected` is the stage being explained. It follows along until you click one.
 */
export function useStagePlayer() {
  const [reached, setReached] = useState(-1);
  const [run, setRun] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);

  useEffect(() => {
    if (reached < 0 || reached >= LAMP_STAGE) return;
    const timer = setTimeout(() => setReached(reached + 1), STAGE_MS);
    return () => clearTimeout(timer);
  }, [reached]);

  const play = useCallback(() => {
    setPicked(null);
    setRun((n) => n + 1);
    setReached(reducedMotion() ? LAMP_STAGE : 0);
  }, []);
  /** Jump to the end, with everything shown. */
  const finish = useCallback(() => {
    setPicked(null);
    setReached(LAMP_STAGE);
  }, []);
  const reset = useCallback(() => {
    setPicked(null);
    setReached(-1);
  }, []);

  return { run, reached, done: reached >= LAMP_STAGE, selected: picked ?? reached, select: setPicked, play, finish, reset };
}
