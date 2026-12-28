import { describe, expect, it } from "vitest";
import { toNum, toNums } from "../src/engine/alphabet";
import { DEFAULT_CONFIG, encipher, formatPositions, step, traceLetter, type MachineConfig, type Plug, type Triple } from "../src/engine/machine";
import { randomConfig } from "../src/engine/random";
import { runSelfTest } from "../src/engine/selfTest";

const triple = (s: string) => toNums(s) as Triple<number>;
const plugs = (s: string) => s.split(" ").map((p) => toNums(p) as Plug);

describe("known answers", () => {
  it("AAAAA becomes BDZGO", () => {
    expect(encipher(DEFAULT_CONFIG, "AAAAA")).toBe("BDZGO");
    expect(runSelfTest()).toBe(true);
  });

  it("rings BBB turn AAAAA into EWTYX", () => {
    expect(encipher({ ...DEFAULT_CONFIG, rings: [1, 1, 1] }, "AAAAA")).toBe("EWTYX");
  });

  it("reads a real 1941 message (rings, ten cables, rotors II IV V)", () => {
    const config: MachineConfig = {
      rotors: ["II", "IV", "V"],
      rings: triple("BUL"),
      start: triple("BLA"),
      reflector: "B",
      plugs: plugs("AV BS CG DL FU HZ IN KM OW RX"),
    };
    const cipher = "EDPUDNRGYSZRCXNUYTPOMRMBOFKTBZREZKMLXLVEFGUEYSIOZVEQMIKUBPMMYLKLT";
    expect(encipher(config, cipher)).toMatch(/^AUFKLXABTEILUNGXVONXKURTINOWA/);
  });
});

describe("stepping", () => {
  const run = (from: string, presses: number) => {
    let p = triple(from);
    return Array.from({ length: presses }, () => formatPositions((p = step(p, ["I", "II", "III"]))));
  };
  it("double steps the middle rotor", () => {
    expect(run("ADU", 4)).toEqual(["ADV", "AEW", "BFX", "BFY"]);
  });
  it("repeats after 16,900 presses, not 17,576", () => {
    const seen = run("AAA", 16900);
    expect(new Set(seen).size).toBe(16900);
    expect(seen.at(-1)).toBe("AAA");
  });
});

describe("properties of every setting", () => {
  it("is its own inverse and never maps a letter to itself", () => {
    for (let t = 0; t < 200; t++) {
      const config = randomConfig({ plugs: t % 11, rings: true });
      for (let x = 0; x < 26; x++) {
        const out = traceLetter(config, config.start, x).output;
        expect(out).not.toBe(x);
        expect(traceLetter(config, config.start, out).output).toBe(x);
      }
    }
  });
  it("chains stages together", () => {
    const { stages, output } = traceLetter(DEFAULT_CONFIG, [0, 0, 1], toNum("A"));
    stages.slice(1).forEach((s, i) => expect(s.input).toBe(stages[i].output));
    expect(stages.at(-1)!.output).toBe(output);
  });
});
