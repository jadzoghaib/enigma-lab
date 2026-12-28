import { toNums } from "../engine/alphabet";
import { DEFAULT_CONFIG, type MachineConfig, type Plug, type Triple } from "../engine/machine";

export interface Experiment {
  title: string;
  config: MachineConfig;
  /** Typed for you. Empty when the point is to press the keys yourself. */
  text: string;
  notice: string;
}

const letters = (text: string) => toNums(text) as Triple<number>;

/**
 * The real key for 7 July 1941, as published by the Crypto Cellar project.
 * The start position BLA belongs to the message below, not to the day.
 */
export const KEY_7_JULY_1941: MachineConfig = {
  rotors: ["II", "IV", "V"],
  rings: letters("BUL"),
  start: letters("BLA"),
  reflector: "B",
  plugs: "AV BS CG DL FU HZ IN KM OW RX".split(" ").map((pair) => toNums(pair) as Plug),
};

/**
 * Part one of a message sent from the Russian front that day.
 * Broken and published by Geoff Sullivan and Frode Weierud.
 */
export const MESSAGE_7_JULY_1941 =
  "EDPUDNRGYSZRCXNUYTPOMRMBOFKTBZREZKMLXLVEFGUEYSIOZVEQMIKUBPMMYLKLTTDEISMDICAGYKUACTCDOMOHWXMUUIAUBSTS" +
  "LRNBZSZWNRFXWFYSSXJZVIJHIDISHPRKLKAYUPADTXQSPINQMATLPIFSVKDASCTACDPBOPVHJK";

export const EXPERIMENTS: Experiment[] = [
  {
    title: "One key, five lamps",
    config: DEFAULT_CONFIG,
    text: "AAAAA",
    notice:
      "A was pressed five times, and five different lamps lit: B, D, Z, G, O. The right rotor turned before each press, so the current took a new path every time.",
  },
  {
    title: "Deciphering",
    config: DEFAULT_CONFIG,
    text: "BDZGO",
    notice:
      "From the same start, BDZGO turns back into AAAAA. There is no decipher switch. S and U both undo themselves, so if you reverse the whole equation you get the same equation again. Wherever the machine turns A into B, it also turns B into A.",
  },
  {
    title: "The double step",
    config: { ...DEFAULT_CONFIG, start: letters("ADU") },
    text: "",
    notice:
      "The rotors are at ADU. Press A three times and watch the middle window: it stays on D, then goes to E, then straight on to F. A rotor normally waits for its right neighbour to go all the way round, but the middle one moves twice in a row. That is why the rotors repeat after 16,900 presses and not 17,576.",
  },
  {
    title: "No letter stays itself",
    config: { ...KEY_7_JULY_1941, start: letters("HPC") },
    text: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
    notice:
      "This is the whole alphabet, typed with mixed rotors, moved rings and ten cables. Compare the two rows of the tape: no letter ever has itself underneath, because the reflector always joins two different letters. In the Bletchley tab you can use that to break a message.",
  },
  {
    title: "A real message, 1941",
    config: KEY_7_JULY_1941,
    text: MESSAGE_7_JULY_1941,
    notice:
      "This was sent from the Russian front on 7 July 1941, and these are its real settings. It says: reconnaissance unit from Kurtinowa, north-west of Sebezh, on the flight corridor towards Dubrowki and Opochka, attack started at 18:30. X is a space, Q stands for CH, and place names are sent twice. UAF looks like the operator's slip for AUF.",
  },
];
