import { useEffect, useRef } from "react";
import { toNum } from "../engine/alphabet";

/** Lets you type on your real keyboard while a mode is on screen. */
export function useLetterKeys(
  active: boolean,
  onLetter: (letter: number) => void,
  onBackspace?: () => void,
) {
  const handlers = useRef({ onLetter, onBackspace });
  useEffect(() => {
    handlers.current = { onLetter, onBackspace };
  });
  useEffect(() => {
    if (!active) return;
    const listen = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      if (e.target instanceof HTMLElement && e.target.closest("select, input")) return;
      if (/^[a-z]$/i.test(e.key)) handlers.current.onLetter(toNum(e.key.toUpperCase()));
      if (e.key === "Backspace") handlers.current.onBackspace?.();
    };
    window.addEventListener("keydown", listen);
    return () => window.removeEventListener("keydown", listen);
  }, [active]);
}
