import { ALPHABET, toLetter } from "../engine/alphabet";
import { stageFunctions, type MachineConfig, type Trace } from "../engine/machine";

/** Each part as a two-row table at the current rotation, for working out an answer by hand. */
export function LookupTable({ config, trace }: { config: MachineConfig; trace: Trace }) {
  const fns = stageFunctions(config, trace.positions);
  const slot = (i: number) => {
    const ring = config.rings[i];
    const base = `Rotor ${config.rotors[i]} at ${toLetter(trace.positions[i])}`;
    return ring ? `${base}, ring ${toLetter(ring)}` : base;
  };
  const tables = [
    ...(config.plugs.length ? [{ name: "S", title: "Plugboard", fn: fns.S }] : []),
    { name: "R", title: slot(2), fn: fns.R },
    { name: "M", title: slot(1), fn: fns.M },
    { name: "L", title: slot(0), fn: fns.L },
    { name: "U", title: `Reflector ${config.reflector}`, fn: fns.U },
  ];
  return (
    <div className="lookup">
      <h3>Work it out</h3>
      <ol>
        <li>Start with <b>{toLetter(trace.input)}</b> and go down the tables. Find your letter in the <b>top</b> row and take the one below it.</li>
        <li>After the reflector, come back up. Now find your letter in the <b>bottom</b> row and take the one above it.</li>
      </ol>
      {tables.map(({ name, title, fn }) => (
        <figure key={name}>
          <figcaption><b>{name}</b> {title}</figcaption>
          <div className="pairs">
            {Array.from(ALPHABET, (letter, i) => (
              <span key={letter}><i>{letter}</i><b>{toLetter(fn(i))}</b></span>
            ))}
          </div>
        </figure>
      ))}
    </div>
  );
}
