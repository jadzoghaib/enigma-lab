import { mod26, toLetter } from "../engine/alphabet";
import type { MachineConfig, Trace, Triple } from "../engine/machine";
import { ROTORS } from "../engine/wirings";

export interface Explanation {
  title: string;
  sentence: string;
  /** The formula with this key press's numbers in it. Rotor stages only. */
  arithmetic?: string[];
}

export const STAGE_NAMES = [
  "Plugboard",
  "Right rotor",
  "Middle rotor",
  "Left rotor",
  "Reflector",
  "Left rotor, returning",
  "Middle rotor, returning",
  "Right rotor, returning",
  "Plugboard, returning",
  "Lamp",
];

/** Which rotor slot (0 left, 1 middle, 2 right) each stage passes through. */
const SLOT_OF_STAGE: Record<number, 0 | 1 | 2> = { 1: 2, 2: 1, 3: 0, 5: 0, 6: 1, 7: 2 };

/** What the rotors did on a key press, and why. */
export function explainStep(
  before: Triple<number>,
  after: Triple<number>,
  middleJustMoved: boolean,
): string {
  const [leftMoved, middleMoved] = after.map((position, i) => position !== before[i]);
  if (leftMoved && middleJustMoved) {
    return "double step! The middle rotor moved twice in a row and took the left one with it.";
  }
  if (leftMoved) return "the middle rotor was on its notch, so it moved and took the left one with it.";
  if (middleMoved) return "the right rotor was on its notch, so it pushed the middle one along.";
  return "only the right rotor moved.";
}

export function explainStage(index: number, trace: Trace, config: MachineConfig): Explanation {
  const title = STAGE_NAMES[index];
  if (index === 9) {
    return {
      title,
      sentence: `Lamp ${toLetter(trace.output)} lights up. It can never be ${toLetter(trace.input)}, the key you pressed.`,
    };
  }
  const { input, output } = trace.stages[index];
  const from = toLetter(input);
  const to = toLetter(output);

  if (index === 0 || index === 8) {
    return {
      title,
      sentence:
        input === output
          ? `${from} has no cable, so it passes straight through.`
          : `A cable joins ${from} and ${to}, so ${from} becomes ${to}.`,
    };
  }
  if (index === 4) {
    return {
      title,
      sentence: `The reflector joins letters in pairs, so ${from} becomes ${to} and the current turns back through the rotors by a different route.`,
    };
  }

  const slot = SLOT_OF_STAGE[index];
  const returning = index > 4;
  const rotor = ROTORS[config.rotors[slot]];
  const pos = trace.positions[slot];
  const ring = config.rings[slot];
  const contact = mod26(input + pos - ring);
  const wired = (returning ? rotor.inverse : rotor.forward)[contact];
  return {
    title,
    sentence: returning
      ? `The current goes back through rotor ${rotor.name} along its wires in reverse, turning ${from} into ${to}.`
      : `Rotor ${rotor.name} shows ${toLetter(pos)} in its window, and at that rotation its wires turn ${from} into ${to}.`,
    arithmetic: [
      `enter:  ${from}=${input}, + position ${pos}, − ring ${ring} → contact ${contact}`,
      `wire:   contact ${contact} → contact ${wired}${returning ? " (read backwards)" : ""}`,
      `leave:  ${wired} − position ${pos} + ring ${ring} → ${output}=${to}`,
    ],
  };
}
