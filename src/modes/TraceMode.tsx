import { useState } from "react";
import { EquationPanel } from "../components/EquationPanel";
import { Keyboard } from "../components/Keyboard";
import { Lampboard } from "../components/Lampboard";
import { RotorWindows } from "../components/RotorWindows";
import { SettingsPanel } from "../components/SettingsPanel";
import { SignalPath } from "../components/SignalPath";
import { toText } from "../engine/alphabet";
import { DEFAULT_CONFIG, formatPositions, pressKey, type MachineConfig, type Trace, type Triple } from "../engine/machine";
import { useLetterKeys } from "../hooks/useLetterKeys";
import { useStagePlayer } from "../hooks/useStagePlayer";

export function TraceMode({ active }: { active: boolean }) {
  const [config, setConfig] = useState<MachineConfig>(DEFAULT_CONFIG);
  const [history, setHistory] = useState<Trace[]>([]);
  const player = useStagePlayer();

  const trace = history.at(-1) ?? null;
  const positions = trace?.positions ?? config.start;

  const press = (letter: number) => {
    setHistory([...history, pressKey(config, positions, letter)]);
    player.play();
  };
  useLetterKeys(active, press);

  const configure = (next: MachineConfig) => {
    setConfig(next);
    setHistory([]);
    player.reset();
  };
  const turn = (slot: number, position: number) => {
    const start = [...positions] as Triple<number>;
    start[slot] = position;
    configure({ ...config, start });
  };

  const before = history.at(-2)?.positions ?? config.start;
  const moved = positions.filter((p, i) => p !== before[i]).length;
  // The newest letter stays hidden until its lamp lights.
  const outputs = toText(history.map((t) => t.output));
  const tapeOut = trace && !player.done ? `${outputs.slice(0, -1)}·` : outputs;

  return (
    <>
      <div className="intro">
        <h2>One key press, nine substitutions</h2>
        <p>
          Press a letter and follow the current. The right rotor turns on every press, before the current flows, so
          pressing the same key again takes a different path.
        </p>
      </div>
      <div className="bench">
        <section className="machine">
          <RotorWindows config={config} positions={positions} onTurn={turn} />
          <p className="step-note" aria-live="polite">
            {trace
              ? `${formatPositions(before)} → ${formatPositions(positions)}: ${
                  moved === 1 ? "only the right rotor moved." : moved === 2 ? "the right rotor carried the middle one with it." : "all three rotors moved."
                }`
              : "Rotors are at their start positions."}
          </p>
          <Lampboard lit={trace && player.done ? trace.output : null} />
          <Keyboard label="Keyboard" onPress={press} pressed={trace?.input} />
          <div className="tape">
            <div><span>In</span><code>{toText(history.map((t) => t.input)) || "…"}</code></div>
            <div><span>Out</span><code>{tapeOut || "…"}</code></div>
          </div>
          <div className="actions">
            <button disabled={!trace} onClick={player.play}>Replay last letter</button>
            <button disabled={!trace} onClick={() => configure(config)}>Return to start</button>
          </div>
          <p className="hint">
            To decipher, return to start and type the output back in. The original message comes out.
          </p>
        </section>
        <section className="circuit">
          <SignalPath config={config} positions={positions} trace={trace} run={player.run} reached={player.reached} selected={player.selected} onSelect={player.select} />
          <p className="legend"><i className="in" /> Going in <i className="back" /> Coming back</p>
          <EquationPanel config={config} trace={trace} reached={player.reached} selected={player.selected} onSelect={player.select} />
        </section>
      </div>
      <SettingsPanel config={config} onChange={configure} />
    </>
  );
}
