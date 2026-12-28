import { Fragment } from "react";
import { explainStage, STAGE_NAMES } from "../content/stages";
import { toLetter } from "../engine/alphabet";
import { STAGE_IDS, type MachineConfig, type Trace } from "../engine/machine";
import { LAMP_STAGE } from "../hooks/useStagePlayer";

interface Props {
  config: MachineConfig;
  trace: Trace | null;
  reached: number;
  selected: number;
  onSelect: (stage: number) => void;
}

const symbol = (i: number) => STAGE_IDS[i].replace("′", "");

export function EquationPanel({ config, trace, reached, selected, onSelect }: Props) {
  const explanation = trace && selected >= 0 ? explainStage(selected, trace, config) : null;
  const stageButton = (i: number, text: string) => (
    <button
      className={`stage ${i > 4 ? "back" : "in"}`}
      aria-pressed={selected === i}
      aria-label={STAGE_NAMES[i]}
      title={STAGE_NAMES[i]}
      disabled={!trace || i > reached}
      onClick={() => onSelect(i)}
    >
      {text}
    </button>
  );

  return (
    <section className="equation">
      <p className="formula">
        <b>E</b> ={" "}
        {STAGE_IDS.map((_, i) => 8 - i).map((i) => (
          <Fragment key={i}>
            {stageButton(i, symbol(i))}
            {i > 0 && " ∘ "}
          </Fragment>
        ))}
      </p>
      <p className="hint">
        Read it right to left, the way the current flows. S is the plugboard (Steckerbrett), U the reflector
        (Umkehrwalze), and R, M and L the right, middle and left rotors. <code>⁻¹</code> means going back through the same rotor.
      </p>

      <p className="chain">
        {trace ? (
          <>
            <b>{toLetter(trace.input)}</b>
            {trace.stages.slice(0, reached + 1).map((s, i) => (
              <Fragment key={i}>
                {" "}
                <span className="link">
                  →{stageButton(i, symbol(i))}
                  <b>{toLetter(s.output)}</b>
                </span>
              </Fragment>
            ))}
            {" "}
            {reached >= LAMP_STAGE && <span className="link">→{stageButton(LAMP_STAGE, "lamp")}</span>}
          </>
        ) : (
          <span className="hint">The letters appear here when you press a key.</span>
        )}
      </p>

      <div className="explain">
        {explanation ? (
          <>
            <h3>{explanation.title}</h3>
            <p>{explanation.sentence}</p>
            {explanation.arithmetic && <pre>{explanation.arithmetic.join("\n")}</pre>}
          </>
        ) : (
          <p className="hint">Each stage is explained as the current reaches it. Click any stage to go back to it.</p>
        )}
      </div>
    </section>
  );
}
