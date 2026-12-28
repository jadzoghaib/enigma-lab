import { expect } from "vitest";
import { buildTables, isConsistent, makeJob, packStart, rankStops, START_COUNT, type Stop } from "../src/engine/bombe";
import { possibleOffsets } from "../src/engine/crib";
import { makePuzzle } from "../src/engine/puzzle";

/** Small seeded generator (mulberry32), so a failure can be reproduced. */
export const seeded = (a: number) => () => {
  a = (a + 0x6d2b79f5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/** Breaks one puzzle end to end and checks that the true key ranks first. */
export function solvePuzzle(plugboard: boolean, seed: number) {
  const { ciphertext, config, message } = makePuzzle(plugboard, seeded(seed));
  const offset = message.text.indexOf(message.crib);
  expect(possibleOffsets(ciphertext, message.crib)).toContain(offset);

  const job = makeJob(buildTables(config), ciphertext, message.crib, offset, plugboard);
  const stops: Stop[] = [];
  for (let start = 0; start < START_COUNT; start++) {
    if (isConsistent(job, start)) stops.push({ offset, start });
  }
  expect(rankStops(stops, () => job)[0].starts).toContain(packStart(config.start));
}
