import { useEffect, useState } from "react";

const LABELS = { idle: "Copy output", copied: "Copied", failed: "Copy failed" };

export function CopyButton({ text }: { text: string }) {
  const [state, setState] = useState<keyof typeof LABELS>("idle");
  useEffect(() => {
    if (state === "idle") return;
    const timer = setTimeout(() => setState("idle"), 1800);
    return () => clearTimeout(timer);
  }, [state]);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setState("copied");
    } catch {
      setState("failed");
    }
  };
  return (
    <button disabled={!text} onClick={copy} aria-live="polite">
      {LABELS[state]}
    </button>
  );
}
