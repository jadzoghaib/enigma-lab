import { motion } from "framer-motion";
import { Fragment } from "react";
import { ALPHABET, toLetter } from "../engine/alphabet";
import { STAGE_IDS, stageFunctions, type MachineConfig, type Trace, type Triple } from "../engine/machine";
import { useMediaQuery } from "../hooks/useMediaQuery";

const TOP = 44;
const GAP = 15.6;
const y = (letter: number) => TOP + letter * GAP;
const BOTTOM = y(25) + 14;

/**
 * `x` holds the five contact columns, from the keyboard side (right) to the
 * reflector (left). `stub` is the straight bit of wire beside each contact.
 */
interface Geometry {
  width: number;
  x: number[];
  stub: number;
  /** Beads sit this far to either side, so neighbouring letters never overlap. */
  shift: number;
  bead: number;
}
const WIDE: Geometry = { width: 744, x: [690, 566, 442, 318, 194], stub: 20, shift: 10, bead: 12 };
const NARROW: Geometry = { width: 400, x: [356, 288, 220, 152, 84], stub: 14, shift: 8, bead: 10.5 };

/** Which columns each stage joins. The reflector starts and ends at column 4. */
const COLUMNS: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 4], [4, 4], [4, 3], [3, 2], [2, 1], [1, 0],
];

function wirePath({ x, stub }: Geometry, stage: number, from: number, to: number) {
  const [a, b] = COLUMNS[stage];
  if (a === b) {
    // Longer jumps bulge further left, up to the edge of the reflector.
    const bend = x[4] - (x[4] - 24) * (0.3 + (Math.abs(from - to) / 25) * 0.95);
    return `M${x[4]} ${y(from)} C${bend} ${y(from)} ${bend} ${y(to)} ${x[4]} ${y(to)}`;
  }
  const inset = x[a] > x[b] ? -stub : stub;
  return `M${x[a]} ${y(from)} h${inset} L${x[b] - inset} ${y(to)} h${inset}`;
}

interface Props {
  config: MachineConfig;
  positions: Triple<number>;
  trace: Trace | null;
  /** From useStagePlayer: which playback this is, and how far it has got. */
  run: number;
  reached: number;
  selected: number;
  onSelect: (stage: number) => void;
}

/** The machine's real wiring at its current rotation, with the current drawn on top. */
export function SignalPath({ config, positions, trace, run, reached, selected, onSelect }: Props) {
  const narrow = useMediaQuery("(max-width: 600px)");
  const geometry = narrow ? NARROW : WIDE;
  const { width, x, shift, bead } = geometry;

  const fns = stageFunctions(config, positions);
  const letters = Array.from(ALPHABET, (_, i) => i);
  const [left, middle, right] = config.rotors;
  const parts = [
    { stage: 0, long: "Plugboard (S)", short: "S" },
    { stage: 1, long: `Right ${right} (R)`, short: `R: ${right}` },
    { stage: 2, long: `Middle ${middle} (M)`, short: `M: ${middle}` },
    { stage: 3, long: `Left ${left} (L)`, short: `L: ${left}` },
    { stage: 4, long: `Reflector ${config.reflector} (U)`, short: `U: ${config.reflector}` },
  ];
  const visible = trace ? trace.stages.slice(0, reached + 1) : [];
  const summary = trace
    ? `Signal path: ${toLetter(trace.input)} ${visible.map((s) => `to ${toLetter(s.output)}`).join(" ")}`
    : "Wiring diagram. Press a key to send current through it.";

  const drawBead = (key: number, column: number, letter: number, direction: "in" | "back") => (
    <g key={key} className={`bead ${direction}`} transform={`translate(${x[column] + (direction === "in" ? shift : -shift)} ${y(letter)})`}>
      <circle r={bead} />
      <text y={bead / 2}>{toLetter(letter)}</text>
    </g>
  );

  return (
    <svg className="signal" viewBox={`0 0 ${width} ${BOTTOM + 8}`} role="img" aria-label={summary}>
      {parts.map(({ stage, long, short }) => {
        const [a, b] = COLUMNS[stage];
        const from = a === b ? 6 : x[b] + 5;
        const to = x[a] - 5;
        const isSelected = selected === stage || selected === 8 - stage;
        return (
          <Fragment key={stage}>
            <rect className={`part ${isSelected ? "selected" : ""}`} x={from} y={26} width={to - from} height={BOTTOM - 26} rx={5} />
            <text className="part-label" x={(from + to) / 2} y={16}>{narrow ? short : long}</text>
            <g className="wires">
              {letters
                .filter((i) => stage !== 4 || fns.U(i) > i)
                .map((i) => <path key={i} d={wirePath(geometry, stage, i, fns[STAGE_IDS[stage]](i))} />)}
            </g>
          </Fragment>
        );
      })}

      {x.map((cx) => letters.map((i) => <circle key={`${cx}-${i}`} className="contact" cx={cx} cy={y(i)} r={1.8} />))}
      {letters.map((i) => <text key={i} className="end-letter" x={width - 12} y={y(i) + 4}>{toLetter(i)}</text>)}

      {visible.map((s, i) => {
        const d = wirePath(geometry, i, s.input, s.output);
        return (
          <g key={`${run}-${i}`} className={`live ${i > 4 ? "back" : "in"} ${selected === i ? "selected" : ""}`} onClick={() => onSelect(i)}>
            <path className="hit" d={d} />
            <motion.path
              className="current"
              d={d}
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.36, ease: "linear" }}
            />
          </g>
        );
      })}

      {trace && reached >= 0 && drawBead(-1, 0, trace.input, "in")}
      {visible.map((s, i) => drawBead(i, COLUMNS[i][1], s.output, i >= 4 ? "back" : "in"))}
    </svg>
  );
}
