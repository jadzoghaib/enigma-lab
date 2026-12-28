import { AnimatePresence, motion } from "framer-motion";
import { mod26, toLetter } from "../engine/alphabet";
import type { MachineConfig, Triple } from "../engine/machine";

const SLOTS = ["Left", "Middle", "Right"] as const;

interface Props {
  config: MachineConfig;
  positions: Triple<number>;
  /** Leave out to make the wheels read-only. */
  onTurn?: (slot: number, position: number) => void;
}

export function RotorWindows({ config, positions, onTurn }: Props) {
  return (
    <div className="rotors">
      {SLOTS.map((slotName, slot) => {
        const pos = positions[slot];
        const turn = (by: number) => onTurn?.(slot, mod26(pos + by));
        return (
          <div className="rotor" key={slotName}>
            {onTurn && <button aria-label={`Turn ${slotName.toLowerCase()} rotor back`} onClick={() => turn(-1)}>▲</button>}
            <div className="window" aria-label={`${slotName} rotor shows ${toLetter(pos)}`}>
              <AnimatePresence initial={false} mode="popLayout">
                <motion.span
                  key={pos}
                  initial={{ y: 34, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -34, opacity: 0 }}
                  transition={{ duration: 0.18 }}
                >
                  {toLetter(pos)}
                </motion.span>
              </AnimatePresence>
            </div>
            {onTurn && <button aria-label={`Turn ${slotName.toLowerCase()} rotor forward`} onClick={() => turn(1)}>▼</button>}
            <small>
              {slotName} · {config.rotors[slot]}
            </small>
          </div>
        );
      })}
    </div>
  );
}
