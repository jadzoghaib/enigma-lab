import { expect, it } from "vitest";
import { MESSAGES } from "../src/content/messages";
import { findClashes, possibleOffsets } from "../src/engine/crib";

it("marks the crib letters that would encipher to themselves", () => {
  expect(findClashes("ABCDE", "XBX", 0)).toEqual([1]);
  expect(findClashes("ABCDE", "XBX", 1)).toEqual([]);
  expect(possibleOffsets("ABCDE", "XBX")).toEqual([1, 2]);
});

it("every message contains its crib exactly once", () => {
  for (const { text, crib } of MESSAGES) {
    expect(text).toMatch(/^[A-Z]+$/);
    expect(text.split(crib)).toHaveLength(2);
  }
});
