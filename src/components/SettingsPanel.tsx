import { useState } from "react";
import { ALPHABET, toLetter } from "../engine/alphabet";
import type { MachineConfig, Triple } from "../engine/machine";
import { REFLECTOR_NAMES, ROTOR_NAMES, type RotorName } from "../engine/wirings";

const SLOTS = ["Left", "Middle", "Right"] as const;
const MAX_CABLES = 10;

interface Props {
  config: MachineConfig;
  onChange: (config: MachineConfig) => void;
}

function replaceAt<T>(items: Triple<T>, index: number, value: T): Triple<T> {
  return items.map((item, i) => (i === index ? value : item)) as Triple<T>;
}

export function SettingsPanel({ config, onChange }: Props) {
  const [loose, setLoose] = useState<number | null>(null);

  const setRotor = (slot: number, name: RotorName) => {
    // Only one of each rotor exists, so choosing one already in use swaps them.
    const other = config.rotors.indexOf(name);
    let rotors = replaceAt(config.rotors, slot, name);
    if (other >= 0 && other !== slot) rotors = replaceAt(rotors, other, config.rotors[slot]);
    onChange({ ...config, rotors });
  };

  const partner = (letter: number) => config.plugs.find((p) => p.includes(letter));

  const clickSocket = (letter: number) => {
    const existing = partner(letter);
    if (existing) {
      onChange({ ...config, plugs: config.plugs.filter((p) => p !== existing) });
    } else if (loose === null) {
      setLoose(letter);
    } else {
      if (loose !== letter) onChange({ ...config, plugs: [...config.plugs, [loose, letter]] });
      setLoose(null);
    }
  };

  const letterSelect = (label: string, value: number, set: (n: number) => void) => (
    <label>
      <span>{label}</span>
      <select value={value} onChange={(e) => set(Number(e.target.value))}>
        {Array.from(ALPHABET, (letter, i) => <option key={letter} value={i}>{letter}</option>)}
      </select>
    </label>
  );

  return (
    <section className="settings">
      <h2>Settings</h2>
      <p className="hint">Both operators needed exactly the same settings. Changing one here clears the tape.</p>
      <div className="slots">
        {SLOTS.map((name, slot) => (
          <fieldset key={name}>
            <legend>{name}</legend>
            <label>
              <span>Rotor</span>
              <select value={config.rotors[slot]} onChange={(e) => setRotor(slot, e.target.value as RotorName)}>
                {ROTOR_NAMES.map((r) => <option key={r}>{r}</option>)}
              </select>
            </label>
            {letterSelect("Ring", config.rings[slot], (n) => onChange({ ...config, rings: replaceAt(config.rings, slot, n) }))}
            {letterSelect("Start", config.start[slot], (n) => onChange({ ...config, start: replaceAt(config.start, slot, n) }))}
          </fieldset>
        ))}
        <fieldset>
          <legend>Reflector</legend>
          {REFLECTOR_NAMES.map((name) => (
            <label key={name}>
              <span>{name}</span>
              <input type="radio" checked={config.reflector === name} onChange={() => onChange({ ...config, reflector: name })} />
            </label>
          ))}
        </fieldset>
      </div>

      <p className="hint">
        The ring turns the wiring inside a rotor against the letters in its window. The start is the letter showing
        before the first key press.
      </p>

      <h3>Plugboard</h3>
      <p className="hint" aria-live="polite">
        {loose !== null
          ? `${toLetter(loose)} is waiting. Pick the letter to swap it with.`
          : config.plugs.length >= MAX_CABLES
            ? "All ten cables are in use. Click a pair to unplug it."
            : "Click two letters to join them with a cable. Click a pair to unplug it."}
      </p>
      <div className="sockets">
        {Array.from(ALPHABET, (letter, i) => {
          const pair = partner(i);
          return (
            <button
              key={letter}
              className={`socket ${pair ? "plugged" : ""} ${loose === i ? "loose" : ""}`}
              disabled={!pair && config.plugs.length >= MAX_CABLES}
              onClick={() => clickSocket(i)}
            >
              {letter}
              <small>{pair ? toLetter(pair[0] === i ? pair[1] : pair[0]) : "·"}</small>
            </button>
          );
        })}
      </div>
    </section>
  );
}
