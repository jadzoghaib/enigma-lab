import { it } from "vitest";
import { solvePuzzle } from "./solvePuzzles";

const seeds = Array.from({ length: 12 }, (_, i) => i + 1);

it.each(seeds)("breaks a message without a plugboard (seed %i)", { timeout: 30_000 }, (seed) => solvePuzzle(false, seed));
