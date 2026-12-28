import { expect, it } from "vitest";
import { keyCount, plugboardCount } from "../src/engine/keyspace";

it("matches the published plugboard counts", () => {
  expect(plugboardCount(0)).toBe(1n);
  expect(plugboardCount(1)).toBe(325n); // 26 × 25 / 2
  expect(plugboardCount(10)).toBe(150_738_274_937_250n);
});

it("gives the famous 159 million million million keys", () => {
  expect(keyCount(10)).toBe(158_962_555_217_826_360_000n);
});

it("peaks at eleven cables", () => {
  const counts = Array.from({ length: 14 }, (_, cables) => plugboardCount(cables));
  expect(counts.indexOf(counts.reduce((a, b) => (a > b ? a : b)))).toBe(11);
});
