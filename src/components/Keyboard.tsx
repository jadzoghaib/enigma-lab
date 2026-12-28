import { toNum } from "../engine/alphabet";

/** The German layout used on the real machine. */
export const LAYOUT = ["QWERTZUIO", "ASDFGHJK", "PYXCVBNML"].map((row) => Array.from(row));

interface Props {
  onPress: (letter: number) => void;
  pressed?: number | null;
  disabled?: boolean;
  label: string;
}

export function Keyboard({ onPress, pressed, disabled, label }: Props) {
  return (
    <div className="keys" role="group" aria-label={label}>
      {LAYOUT.map((row) => (
        <div className="key-row" key={row[0]}>
          {row.map((letter) => (
            <button
              key={letter}
              className={`key ${pressed === toNum(letter) ? "pressed" : ""}`}
              disabled={disabled}
              onClick={() => onPress(toNum(letter))}
            >
              {letter}
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}
