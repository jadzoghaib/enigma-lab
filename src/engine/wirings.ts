import { toNum, toNums } from "./alphabet";

/** The historical wiring. These are facts about the machine, not settings. */
const ROTOR_DATA = {
  I: { wiring: "EKMFLGDQVZNTOWYHXUSPAIBRCJ", notch: "Q" },
  II: { wiring: "AJDKSIRUXBLHWTMCQGZNPYFVOE", notch: "E" },
  III: { wiring: "BDFHJLCPRTXVZNYEIWGAKMUSQO", notch: "V" },
  IV: { wiring: "ESOVPZJAYQUIRHXLNFTGKDCMWB", notch: "J" },
  V: { wiring: "VZBRGITYUPSDNHLXAWMJQOFECK", notch: "Z" },
} as const;

const REFLECTOR_DATA = {
  B: "YRUHQSLDPXNGOKMIEBFZCWVJAT",
  C: "FVPJIAOYEDRZXWGCTKUQSBNMHL",
} as const;

export type RotorName = keyof typeof ROTOR_DATA;
export type ReflectorName = keyof typeof REFLECTOR_DATA;

export interface Rotor {
  name: RotorName;
  /** Right-to-left wiring, used on the way in. */
  forward: number[];
  /** The same wires read left-to-right, used on the way back. */
  inverse: number[];
  /** Window letter from which this rotor's next step also moves its left neighbour. */
  notch: number;
}

function makeRotor(name: RotorName): Rotor {
  const forward = toNums(ROTOR_DATA[name].wiring);
  const inverse = new Array<number>(26);
  forward.forEach((out, input) => (inverse[out] = input));
  return { name, forward, inverse, notch: toNum(ROTOR_DATA[name].notch) };
}

export const ROTOR_NAMES = Object.keys(ROTOR_DATA) as RotorName[];
export const REFLECTOR_NAMES = Object.keys(REFLECTOR_DATA) as ReflectorName[];

export const ROTORS = Object.fromEntries(
  ROTOR_NAMES.map((name) => [name, makeRotor(name)]),
) as Record<RotorName, Rotor>;

export const REFLECTORS: Record<ReflectorName, number[]> = {
  B: toNums(REFLECTOR_DATA.B),
  C: toNums(REFLECTOR_DATA.C),
};
