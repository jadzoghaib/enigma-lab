import { useState } from "react";
import { EquationPanel } from "../components/EquationPanel";
import { Keyboard } from "../components/Keyboard";
import { LookupTable } from "../components/LookupTable";
import { RotorWindows } from "../components/RotorWindows";
import { SignalPath } from "../components/SignalPath";
import { toLetter } from "../engine/alphabet";
import { traceLetter, type MachineConfig, type Trace } from "../engine/machine";
import { randomConfig, randomInt } from "../engine/random";
import { useLetterKeys } from "../hooks/useLetterKeys";
import { useStagePlayer } from "../hooks/useStagePlayer";

const LEVELS = [
  { name: "No plugboard", points: 1, plugs: 0, rings: false, idea: "Seven lookups: three rotors, the reflector, then the rotors in reverse." },
  { name: "Plugboard", points: 2, plugs: 6, rings: false, idea: "The plugboard swaps letters twice: once on the way in and once on the way out." },
  { name: "Rings moved", points: 3, plugs: 6, rings: true, idea: "A ring setting turns the wiring against the window letter, so what counts is position minus ring." },
];

interface Round {
  config: MachineConfig;
  trace: Trace;
}

function newRound(level: number): Round {
  const config = randomConfig(LEVELS[level]);
  return { config, trace: traceLetter(config, config.start, randomInt(26)) };
}

export function PredictMode({ active }: { active: boolean }) {
  const [level, setLevel] = useState(0);
  const [round, setRound] = useState(() => newRound(0));
  const [guess, setGuess] = useState<number | null>(null);
  const [hints, setHints] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const player = useStagePlayer();

  const { config, trace } = round;
  const correct = guess === trace.output;

  const makeGuess = (letter: number) => {
    if (guess !== null) return;
    setGuess(letter);
    if (letter !== trace.output) {
      setStreak(0);
    } else if (hints === 0) {
      setScore(score + LEVELS[level].points);
      setStreak(streak + 1);
    }
    player.play();
  };
  useLetterKeys(active, makeGuess);

  const deal = (nextLevel: number) => {
    setLevel(nextLevel);
    setRound(newRound(nextLevel));
    setGuess(null);
    setHints(0);
    player.reset();
  };

  return (
    <>
      <div className="intro">
        <h2>Nothing is random: every step is a lookup</h2>
        <p>
          Work out which lamp will light. A blind guess is right 1 time in 25. The tables below let you get it right
          every time.
        </p>
      </div>
      <div className="toolbar">
        <div className="segmented" role="group" aria-label="Difficulty">
          {LEVELS.map(({ name }, i) => (
            <button key={name} aria-pressed={level === i} onClick={() => deal(i)}>{name}</button>
          ))}
        </div>
        <dl className="score">
          <div><dt>Score</dt><dd>{score}</dd></div>
          <div><dt>Streak</dt><dd>{streak}</dd></div>
        </dl>
      </div>
      <p className="idea">{LEVELS[level].idea}</p>

      <div className="bench">
        <section className="machine">
          <RotorWindows config={config} positions={trace.positions} />
          <p className="step-note">The rotors have already stepped for this key press.</p>
          <ul className="facts">
            <li>Reflector <b>{config.reflector}</b></li>
            {config.rings.some(Boolean) && <li>Rings <b>{config.rings.map(toLetter).join(" ")}</b></li>}
            {config.plugs.length > 0 && <li>Cables <b>{config.plugs.map((p) => p.map(toLetter).join("")).join(" ")}</b></li>}
          </ul>
          <p className="question">Key <b>{toLetter(trace.input)}</b> is pressed. Which lamp lights?</p>
          <Keyboard label="Your guess" onPress={makeGuess} pressed={guess} disabled={guess !== null} />
          <div aria-live="polite">
            {guess !== null && (
              <div className={`verdict ${correct ? "right" : "wrong"}`}>
                <p>
                  {correct
                    ? `Correct, it is ${toLetter(trace.output)}.${hints > 0 ? " No points this time, because you used hints." : ""}`
                    : guess === trace.input
                      ? `It is ${toLetter(trace.output)}. ${toLetter(guess)} was impossible, because Enigma never turns a letter into itself.`
                      : `You said ${toLetter(guess)}. It is ${toLetter(trace.output)}.`}
                </p>
                <button className="primary" onClick={() => deal(level)}>Next letter</button>
              </div>
            )}
          </div>
        </section>
        <section className="circuit">
          {guess === null ? (
            <LookupTable config={config} trace={trace} hints={hints} onHint={() => setHints(hints + 1)} />
          ) : (
            <>
              <SignalPath config={config} positions={trace.positions} trace={trace} run={player.run} reached={player.reached} selected={player.selected} onSelect={player.select} />
              <EquationPanel config={config} trace={trace} reached={player.reached} selected={player.selected} onSelect={player.select} />
            </>
          )}
        </section>
      </div>
    </>
  );
}
