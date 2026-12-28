import { useEffect, useRef } from "react";
import { inGroups } from "../engine/alphabet";

/** Four groups of five, which still fits on a small phone. */
const LINE = 20;

/** What went in, with what came out printed underneath it, letter for letter. */
export function Tape({ input, output }: { input: string; output: string }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    box.current?.scrollTo({ top: box.current.scrollHeight });
  }, [input.length]);

  const starts = Array.from({ length: Math.max(1, Math.ceil(input.length / LINE)) }, (_, i) => i * LINE);
  return (
    <div className="tape" ref={box} tabIndex={0} role="group" aria-label="Tape">
      {starts.map((at) => (
        <div className="tape-line" key={at}>
          <span>In</span>
          <code>{inGroups(input.slice(at, at + LINE)) || "…"}</code>
          <span>Out</span>
          <code>{inGroups(output.slice(at, at + LINE)) || "…"}</code>
        </div>
      ))}
    </div>
  );
}
