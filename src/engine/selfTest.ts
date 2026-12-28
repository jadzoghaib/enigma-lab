import { DEFAULT_CONFIG, encipher } from "./machine";

/** Rotors I-II-III, rings AAA, start AAA, reflector B, no plugs. */
export const SELF_TEST = { input: "AAAAA", expected: "BDZGO" };

export const runSelfTest = () => encipher(DEFAULT_CONFIG, SELF_TEST.input) === SELF_TEST.expected;
