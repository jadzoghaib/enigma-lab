import { useState } from "react";
import { CopyButton } from "../components/CopyButton";
import { EquationPanel } from "../components/EquationPanel";
import { Keyboard } from "../components/Keyboard";
import { Lampboard } from "../components/Lampboard";
import { MessageForm } from "../components/MessageForm";
import { RotorWindows } from "../components/RotorWindows";
import { SettingsPanel } from "../components/SettingsPanel";
import { SignalPath } from "../components/SignalPath";
import { Tape } from "../components/Tape";
import { EXPERIMENTS, type Experiment } from "../content/experiments";
import { explainStep } from "../content/stages";
import { inGroups, toNums, toText } from "../engine/alphabet";
import { DEFAULT_CONFIG, formatPositions, typeLetters, type MachineConfig, type Trace, type Triple } from "../engine/machine";
import { useLetterKeys } from "../hooks/useLetterKeys";
import { useStagePlayer } from "../hooks/useStagePlayer";

export function TraceMode({ active }: { active: boolean }) {
  const [config, setConfig] = useState<MachineConfig>(DEFAULT_CONFIG);
  const [history, setHistory] = useState<Trace[]>([]);
  const [experiment, setExperiment] = useState<Experiment | null>(null);
  const player = useStagePlayer();

  // The windows at the start, then after each key press.
  const windows = [config.start, ...history.map((t) => t.positions)];
  const positions = windows[windows.length - 1];
  const trace = history.at(-1) ?? null;

  const type = (letters: number[]) => {
    setHistory([...history, ...typeLetters(config, positions, letters)]);
    player.play();
  };
  const undo = () => {
    if (!trace) return;
    setHistory(history.slice(0, -1));
    if (history.length > 1) player.finish();
    else player.reset();
  };
  useLetterKeys(active, (letter) => type([letter]), undo);

  const configure = (next: MachineConfig) => {
    setConfig(next);
    setHistory([]);
    setExperiment(null);
    player.reset();
  };
  const runExperiment = (next: Experiment) => {
    setConfig(next.config);
    setHistory(typeLetters(next.config, next.config.start, toNums(next.text)));
    setExperiment(next);
    if (next.text) player.play();
    else player.reset();
  };
  const turn = (slot: number, position: number) => {
    const start = [...positions] as Triple<number>;
    start[slot] = position;
    configure({ ...config, start });
  };

  const stepNote = () => {
    if (!trace) return "Rotors are at their start positions.";
    const [earlier, before] = [windows.at(-3), windows.at(-2)!];
    const middleJustMoved = earlier !== undefined && earlier[1] !== before[1];
    return `${formatPositions(before)} → ${formatPositions(positions)}: ${explainStep(before, positions, middleJustMoved)}`;
  };

  // The newest letter stays hidden until its lamp lights.
  const output = toText(history.map((t) => t.output));
  const tapeOut = trace && !player.done ? `${output.slice(0, -1)}·` : output;

  return (
    <>
      <div className="intro">
        <h2>One key press, nine substitutions</h2>
        <p>
          Press a letter and follow the current. The right rotor turns on every press, before the current flows, so
          pressing the same key again takes a different path.
        </p>
      </div>

      <section className="experiments" aria-label="Experiments">
        <span>Experiments:</span>
        {EXPERIMENTS.map((e) => (
          <button key={e.title} aria-pressed={experiment === e} onClick={() => runExperiment(e)}>{e.title}</button>
        ))}
      </section>
      {experiment && <p className="notice" role="status">{experiment.notice}</p>}

      <div className="bench with-messages">
        <section className="machine">
          <RotorWindows config={config} positions={positions} onTurn={turn} />
          <p className="step-note" aria-live="polite">{stepNote()}</p>
          <Lampboard lit={trace && player.done ? trace.output : null} />
          <Keyboard label="Keyboard" onPress={(letter) => type([letter])} pressed={trace?.input} />
          <Tape input={toText(history.map((t) => t.input))} output={tapeOut} />
        </section>
        <section className="circuit">
          <SignalPath config={config} positions={positions} trace={trace} run={player.run} reached={player.reached} selected={player.selected} onSelect={player.select} />
          <p className="legend"><i className="in" /> Going in <i className="back" /> Coming back</p>
          <EquationPanel config={config} trace={trace} reached={player.reached} selected={player.selected} onSelect={player.select} />
        </section>
        <section className="messages">
          <MessageForm onType={type} />
          <div className="actions">
            <button disabled={!trace} onClick={undo}>Undo</button>
            <button disabled={!trace} onClick={player.play}>Replay</button>
            <CopyButton text={inGroups(output)} />
            <button disabled={!trace} onClick={() => configure(config)}>Return to start</button>
          </div>
          <p className="hint">
            Letters only, so type X for a space. To decipher, return to start and put the output back in. Anyone with
            the same settings can read what you send them.
          </p>
        </section>
      </div>
      <SettingsPanel config={config} onChange={configure} />
    </>
  );
}
