import type { MachineConfig, Plug, Triple } from "./machine";
import { ROTOR_NAMES, type RotorName } from "./wirings";

export type Rng = () => number;

export const randomInt = (n: number, rng: Rng = Math.random) => Math.floor(rng() * n);

export function shuffle<T>(items: readonly T[], rng: Rng = Math.random): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = randomInt(i + 1, rng);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const letters = Array.from({ length: 26 }, (_, i) => i);

export function randomConfig(
  { plugs, rings }: { plugs: number; rings: boolean },
  rng: Rng = Math.random,
): MachineConfig {
  const triple = () => [0, 0, 0].map(() => randomInt(26, rng)) as Triple<number>;
  const pool = shuffle(letters, rng);
  return {
    rotors: shuffle(ROTOR_NAMES, rng).slice(0, 3) as Triple<RotorName>,
    rings: rings ? triple() : [0, 0, 0],
    start: triple(),
    reflector: rng() < 0.5 ? "B" : "C",
    plugs: Array.from({ length: plugs }, (_, i): Plug => [pool[2 * i], pool[2 * i + 1]]),
  };
}
