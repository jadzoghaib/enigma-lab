import { mod26, toLetter, toNums, toText } from "./alphabet";
import { REFLECTORS, ROTORS, type ReflectorName, type Rotor, type RotorName } from "./wirings";

/** Always ordered [left, middle, right], as you see them in the machine. */
export type Triple<T> = [T, T, T];
export type Plug = [number, number];

export interface MachineConfig {
  rotors: Triple<RotorName>;
  rings: Triple<number>;
  start: Triple<number>;
  reflector: ReflectorName;
  plugs: Plug[];
}

export const DEFAULT_CONFIG: MachineConfig = {
  rotors: ["I", "II", "III"],
  rings: [0, 0, 0],
  start: [0, 0, 0],
  reflector: "B",
  plugs: [],
};

/**
 * Move the rotors. This happens on every key press, before the current flows.
 *
 * The double step: when the middle rotor sits on its own notch it moves again
 * on the next key press, taking the left rotor with it.
 */
export function step([l, m, r]: Triple<number>, rotors: Triple<RotorName>): Triple<number> {
  const middleAtNotch = m === ROTORS[rotors[1]].notch;
  const rightAtNotch = r === ROTORS[rotors[2]].notch;
  return [
    middleAtNotch ? mod26(l + 1) : l,
    middleAtNotch || rightAtNotch ? mod26(m + 1) : m,
    mod26(r + 1),
  ];
}

/**
 * Pass one signal through one rotor.
 *   out = (wiring[(in + pos - ring) mod 26] - pos + ring) mod 26
 * `inverse` uses the same wires in the other direction for the return trip.
 */
export function throughRotor(
  input: number,
  rotor: Rotor,
  pos: number,
  ring: number,
  inverse = false,
): number {
  const wires = inverse ? rotor.inverse : rotor.forward;
  return mod26(wires[mod26(input + pos - ring)] - pos + ring);
}

/** The plugboard as a 26-entry lookup. Unplugged letters map to themselves. */
export function plugboardMap(plugs: Plug[]): number[] {
  const map = Array.from({ length: 26 }, (_, i) => i);
  for (const [a, b] of plugs) {
    map[a] = b;
    map[b] = a;
  }
  return map;
}

export type StageId = "S" | "R" | "M" | "L" | "U" | "L⁻¹" | "M⁻¹" | "R⁻¹" | "S′";

/** The nine substitutions, in the order the current meets them. */
export const STAGE_IDS: StageId[] = ["S", "R", "M", "L", "U", "L⁻¹", "M⁻¹", "R⁻¹", "S′"];

export interface Stage {
  id: StageId;
  input: number;
  output: number;
}

export interface Trace {
  input: number;
  output: number;
  stages: Stage[];
  /** Rotor positions while the current flowed, so after stepping. */
  positions: Triple<number>;
}

/** Substitution performed by each part of the machine at the given positions. */
export function stageFunctions(config: MachineConfig, positions: Triple<number>) {
  const plug = plugboardMap(config.plugs);
  const reflector = REFLECTORS[config.reflector];
  const rotor = (slot: 0 | 1 | 2, inverse: boolean) => (x: number) =>
    throughRotor(x, ROTORS[config.rotors[slot]], positions[slot], config.rings[slot], inverse);
  const swap = (x: number) => plug[x];
  return {
    S: swap,
    R: rotor(2, false),
    M: rotor(1, false),
    L: rotor(0, false),
    U: (x: number) => reflector[x],
    "L⁻¹": rotor(0, true),
    "M⁻¹": rotor(1, true),
    "R⁻¹": rotor(2, true),
    "S′": swap,
  } satisfies Record<StageId, (x: number) => number>;
}

/** Encipher one letter at fixed rotor positions, recording every stage. */
export function traceLetter(
  config: MachineConfig,
  positions: Triple<number>,
  input: number,
): Trace {
  const fns = stageFunctions(config, positions);
  let signal = input;
  const stages = STAGE_IDS.map((id): Stage => {
    const stage = { id, input: signal, output: fns[id](signal) };
    signal = stage.output;
    return stage;
  });
  return { input, output: signal, stages, positions };
}

/** Press one key: step first, then encipher. */
export function pressKey(config: MachineConfig, positions: Triple<number>, input: number): Trace {
  return traceLetter(config, step(positions, config.rotors), input);
}

/** Press a series of keys, starting from the given rotor positions. */
export function typeLetters(
  config: MachineConfig,
  positions: Triple<number>,
  letters: number[],
): Trace[] {
  return letters.map((letter) => {
    const trace = pressKey(config, positions, letter);
    positions = trace.positions;
    return trace;
  });
}

/** Encipher a whole message. Deciphering is the same operation. */
export const encipher = (config: MachineConfig, text: string): string =>
  toText(typeLetters(config, config.start, toNums(text)).map((trace) => trace.output));

export const formatPositions = (p: ArrayLike<number>) => Array.from(p, toLetter).join("");
