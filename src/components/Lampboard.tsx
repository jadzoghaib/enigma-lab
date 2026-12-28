import { toLetter, toNum } from "../engine/alphabet";
import { LAYOUT } from "./Keyboard";

export function Lampboard({ lit }: { lit: number | null }) {
  return (
    <div className="lamps" role="img" aria-label={lit === null ? "No lamp lit" : `Lamp ${toLetter(lit)} is lit`}>
      {LAYOUT.map((row) => (
        <div className="key-row" key={row[0]}>
          {row.map((letter) => (
            <span key={letter} className={`lamp ${lit === toNum(letter) ? "lit" : ""}`}>
              {letter}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}
