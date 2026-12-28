import { describe, expect, it } from "vitest";
import { EXPERIMENTS, KEY_7_JULY_1941, MESSAGE_7_JULY_1941 } from "../src/content/experiments";
import { explainStep } from "../src/content/stages";
import { inGroups, toNums, toTypeable } from "../src/engine/alphabet";
import { encipher, formatPositions, typeLetters } from "../src/engine/machine";

const experiment = (title: string) => EXPERIMENTS.find((e) => e.title === title)!;
const result = (title: string) => encipher(experiment(title).config, experiment(title).text);

/** The published solution, with X for a space and Q for CH. */
const PLAINTEXT_7_JULY_1941 =
  "AUFKLXABTEILUNGXVONXKURTINOWAXKURTINOWAXNORDWESTLXSEBEZXSEBEZXUAFFLIEGERSTRASZERIQTUNGXDUBROWKIXDUBROWKIX" +
  "OPOTSCHKAXOPOTSCHKAXUMXEINSAQTDREINULLXUHRANGETRETENXANGRIFFXINFXRGTX";

describe("each experiment shows what its note says", () => {
  it("lights five different lamps for one key", () => {
    expect(result("One key, five lamps")).toBe("BDZGO");
  });

  it("deciphers with the same settings", () => {
    expect(result("Deciphering")).toBe("AAAAA");
  });

  it("double steps on the third press from ADU", () => {
    const { config } = experiment("The double step");
    const [first, second, third] = typeLetters(config, config.start, toNums("AAA")).map((t) => t.positions);
    expect([first, second, third].map(formatPositions)).toEqual(["ADV", "AEW", "BFX"]);
    expect(explainStep(config.start, first, false)).toContain("only the right");
    expect(explainStep(first, second, false)).toContain("pushed the middle");
    expect(explainStep(second, third, true)).toContain("double step");
  });

  it("never leaves a letter as itself", () => {
    const { text } = experiment("No letter stays itself");
    const output = result("No letter stays itself");
    expect(output).toHaveLength(26);
    Array.from(output).forEach((letter, i) => expect(letter).not.toBe(text[i]));
  });

  it("reads the real message from 7 July 1941 in full", () => {
    expect(encipher(KEY_7_JULY_1941, MESSAGE_7_JULY_1941)).toBe(PLAINTEXT_7_JULY_1941);
  });
});

describe("typing a message", () => {
  it("keeps only letters the machine has", () => {
    expect(toTypeable("Où est Zoë? 7 straße!")).toBe("OUESTZOESTRASSE");
  });
  it("prints groups of five", () => {
    expect(inGroups("ABCDEFGHIJK")).toBe("ABCDE FGHIJ K");
    expect(inGroups("")).toBe("");
  });
});
