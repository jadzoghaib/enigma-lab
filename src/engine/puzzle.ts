import { MESSAGES, type Message } from "../content/messages";
import { encipher, type MachineConfig } from "./machine";
import { randomConfig, randomInt, type Rng } from "./random";

export interface Puzzle {
  message: Message;
  /** The secret key. The UI only reveals it once the message is read. */
  config: MachineConfig;
  ciphertext: string;
  plugboard: boolean;
}

export const PUZZLE_PLUGS = 5;

export function makePuzzle(plugboard: boolean, rng: Rng = Math.random): Puzzle {
  const message = MESSAGES[randomInt(MESSAGES.length, rng)];
  const config = randomConfig({ plugs: plugboard ? PUZZLE_PLUGS : 0, rings: false }, rng);
  return { message, config, ciphertext: encipher(config, message.text), plugboard };
}
