import { it } from "vitest";
import { solvePuzzle } from "./solvePuzzles";

// Split across two files because Vitest runs files in parallel and these are the slow ones.
const seeds = Array.from({ length: 6 }, (_, i) => i + 7);

it.each(seeds)("breaks a message with five unknown cables (seed %i)", { timeout: 30_000 }, (seed) => solvePuzzle(true, seed));
