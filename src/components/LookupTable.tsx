import { explainStage } from "../content/stages";
import { ALPHABET, toLetter } from "../engine/alphabet";
import { STAGE_IDS, stageFunctions, type MachineConfig, type Trace } from "../engine/machine";

interface Props {
  config: MachineConfig;
  trace: Trace;
  /** How many steps of the answer have been given away. */
  hints: number;
  onHint: () => void;
}

/** Each part as a two-row table at the current rotation, for working out an answer by hand. */
export function LookupTable({ config, trace, hints, onHint }: Props) {
  const fns = stageFunctions(config, trace.positions);
  const hasCables = config.plugs.length > 0;
  const rotorTitle = (slot: number) => {
    const ring = config.rings[slot];
    const base = `Rotor ${config.rotors[slot]} at ${toLetter(trace.positions[slot])}`;
    return ring ? `${base}, ring ${toLetter(ring)}` : base;
  };
  const tables = [
    { stage: 0, title: "Plugboard" },
    { stage: 1, title: rotorTitle(2) },
    { stage: 2, title: rotorTitle(1) },
    { stage: 3, title: rotorTitle(0) },
    { stage: 4, title: `Reflector ${config.reflector}` },
  ].filter(({ stage }) => hasCables || stage > 0);

  // With no cables the plugboard changes nothing, so its two stages are skipped.
  const steps = STAGE_IDS.map((_, stage) => stage).filter((stage) => hasCables || (stage > 0 && stage < 8));
  const shown = steps.slice(0, hints);
  const latest = shown.at(-1);

  return (
    <div className="lookup">
      <h3>Work it out</h3>
      <ol>
        <li>Start with <b>{toLetter(trace.input)}</b> and go down the tables. Find your letter in the <b>top</b> row and take the one below it.</li>
        <li>After the reflector, come back up. Now find your letter in the <b>bottom</b> row and take the one above it.</li>
      </ol>
      <div className="hinting">
        <button disabled={hints >= steps.length} onClick={onHint}>
          {hints === 0 ? "Show me the first step" : "Show me the next step"}
        </button>
        <p className="hint" aria-live="polite">
          {latest === undefined ? (
            "Stuck? A round with hints scores no points."
          ) : (
            <>
              <code>{STAGE_IDS[latest].replace("′", "")}</code> {explainStage(latest, trace, config).sentence}
              {hints === steps.length && " That was the last step, so that is your lamp."}
            </>
          )}
        </p>
      </div>
      {tables.map(({ stage, title }) => {
        const fn = fns[STAGE_IDS[stage]];
        const back = 8 - stage;
        // Coming back you read a column from bottom to top, so it is found by its output.
        const inColumn = shown.includes(stage) ? trace.stages[stage].input : null;
        const backColumn = back !== stage && shown.includes(back) ? trace.stages[back].output : null;
        return (
          <figure key={stage}>
            <figcaption><b>{STAGE_IDS[stage]}</b> {title}</figcaption>
            <div className="pairs">
              {Array.from(ALPHABET, (letter, i) => (
                <span key={letter} className={i === inColumn ? "in" : i === backColumn ? "back" : undefined}>
                  <i>{letter}</i>
                  <b>{toLetter(fn(i))}</b>
                </span>
              ))}
            </div>
          </figure>
        );
      })}
    </div>
  );
}
