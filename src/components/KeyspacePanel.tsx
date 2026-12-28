import { useState } from "react";
import { keyCount, plugboardCount, ROTOR_ORDERS, START_POSITIONS } from "../engine/keyspace";

const KEYS_PER_SECOND = 1_000_000;
const UNITS = [["year", 31_557_600], ["day", 86_400], ["hour", 3_600], ["minute", 60], ["second", 1]] as const;
const rounded = new Intl.NumberFormat("en", { notation: "compact", compactDisplay: "long", maximumSignificantDigits: 2 });

function duration(seconds: number): string {
  const [unit, size] = UNITS.find(([, length]) => seconds >= length) ?? UNITS[UNITS.length - 1];
  const amount = rounded.format(seconds / size);
  return `${amount} ${unit}${amount === "1" ? "" : "s"}`;
}

/** Why guessing every key was hopeless, and what the Bombe does instead. */
export function KeyspacePanel() {
  const [cables, setCables] = useState(10);
  const keys = keyCount(cables);
  const number = (n: bigint) => n.toLocaleString("en");
  return (
    <section className="stepbox">
      <h3>Why not just try every key?</h3>
      <dl className="sum">
        <dt>Rotor orders, 3 out of 5</dt>
        <dd>{number(ROTOR_ORDERS)}</dd>
        <dt>Start positions</dt>
        <dd>× {number(START_POSITIONS)}</dd>
        <dt>Ways to plug in {cables} {cables === 1 ? "cable" : "cables"}</dt>
        <dd>× {number(plugboardCount(cables))}</dd>
        <dt className="total">Keys to try</dt>
        <dd className="total">{number(keys)}</dd>
      </dl>
      <label className="slider">
        <span>Cables: <b>{cables}</b></span>
        <input type="range" min={0} max={13} value={cables} onChange={(e) => setCables(Number(e.target.value))} />
        <small>
          {cables > 11
            ? "Fewer than with eleven, which gives the most."
            : cables === 11
              ? "Eleven gives the most. German army keys normally used ten."
              : cables === 10
                ? "German army keys normally used ten."
                : "Move this to see how much each cable adds."}
        </small>
      </label>
      <p>
        At a million keys a second, trying them all would take about <b>{duration(Number(keys) / KEYS_PER_SECOND)}</b>.
        With no cables it would take about a second, so nearly all the work is in the plugboard. The Bombe never tries
        plugboards one by one. It goes through the rotor positions and lets contradictions in the crib rule out the
        cables.
      </p>
      <p className="hint">Ring settings are left out of this count.</p>
    </section>
  );
}
