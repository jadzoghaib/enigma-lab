import { useEffect, useRef } from "react";
import { toNum } from "../engine/alphabet";

/** Lets you type on your real keyboard while a mode is on screen. */
export function useLetterKeys(active: boolean, onLetter: (letter: number) => void) {
  const handler = useRef(onLetter);
  useEffect(() => {
    handler.current = onLetter;
  });
  useEffect(() => {
    if (!active) return;
    const listen = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      if (e.target instanceof HTMLElement && e.target.closest("select, input")) return;
      if (/^[a-z]$/i.test(e.key)) handler.current(toNum(e.key.toUpperCase()));
    };
    window.addEventListener("keydown", listen);
    return () => window.removeEventListener("keydown", listen);
  }, [active]);
}
