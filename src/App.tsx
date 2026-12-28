import { useState } from "react";
import { runSelfTest, SELF_TEST } from "./engine/selfTest";
import { BletchleyMode } from "./modes/BletchleyMode";
import { PredictMode } from "./modes/PredictMode";
import { TraceMode } from "./modes/TraceMode";

const MODES = [
  { id: "trace", label: "Trace", View: TraceMode },
  { id: "predict", label: "Predict", View: PredictMode },
  { id: "bletchley", label: "Bletchley", View: BletchleyMode },
] as const;

const selfTestPassed = runSelfTest();

export function App() {
  const [mode, setMode] = useState<(typeof MODES)[number]["id"]>("trace");
  return (
    <>
      <header className="topbar">
        <h1>Enigma Lab</h1>
        <nav aria-label="Modes">
          {MODES.map(({ id, label }) => (
            <button key={id} aria-current={mode === id ? "page" : undefined} onClick={() => setMode(id)}>
              {label}
            </button>
          ))}
        </nav>
        <span
          className={`badge ${selfTestPassed ? "ok" : "bad"}`}
          title={`${SELF_TEST.input} must become ${SELF_TEST.expected}`}
        >
          Self-test {selfTestPassed ? "passed" : "FAILED"}
        </span>
      </header>
      {/* All modes stay mounted, so switching tabs never loses your work. */}
      {MODES.map(({ id, View }) => (
        <main key={id} hidden={mode !== id}>
          <View active={mode === id} />
        </main>
      ))}
      <footer>
        <a href="https://github.com/jadzoghaib/enigma-lab">Read the code on GitHub</a>
      </footer>
    </>
  );
}
