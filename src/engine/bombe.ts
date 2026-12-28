import { toNums, toText } from "./alphabet";
import { step, throughRotor, type MachineConfig, type Plug, type Triple } from "./machine";
import { REFLECTORS, ROTORS } from "./wirings";

/**
 * A software Bombe. It tests every rotor start position against a crib.
 *
 * Like the real one, it is told the rotor order and never has to try every
 * plugboard: it assumes one cable, follows the consequences through the crib,
 * and rejects the position when every assumption contradicts itself.
 */
export const START_COUNT = 26 * 26 * 26;

export const packStart = ([l, m, r]: Triple<number>) => l * 676 + m * 26 + r;
export const unpackStart = (n: number): Triple<number> => [
  Math.floor(n / 676),
  Math.floor(n / 26) % 26,
  n % 26,
];

/** The machine without its plugboard, precomputed for all 17,576 positions. */
export interface BombeTables {
  /** scrambler[position * 26 + letter] = R⁻¹M⁻¹L⁻¹ U L M R (letter) */
  scrambler: Uint8Array;
  /** next[position] = position after one key press */
  next: Uint16Array;
}

export function buildTables(config: MachineConfig): BombeTables {
  // table[position][letter] for one rotor, so the big loop only does lookups.
  const letters = Array.from({ length: 26 }, (_, i) => i);
  const table = (slot: 0 | 1 | 2, inverse: boolean) =>
    letters.map((pos) =>
      letters.map((x) => throughRotor(x, ROTORS[config.rotors[slot]], pos, config.rings[slot], inverse)),
    );
  const [L, M, R] = [table(0, false), table(1, false), table(2, false)];
  const [Li, Mi, Ri] = [table(0, true), table(1, true), table(2, true)];
  const U = REFLECTORS[config.reflector];

  const scrambler = new Uint8Array(START_COUNT * 26);
  const next = new Uint16Array(START_COUNT);
  for (let n = 0; n < START_COUNT; n++) {
    const [l, m, r] = unpackStart(n);
    next[n] = packStart(step([l, m, r], config.rotors));
    for (let x = 0; x < 26; x++) {
      scrambler[n * 26 + x] = Ri[r][Mi[m][Li[l][U[L[l][M[m][R[r][x]]]]]]];
    }
  }
  return { scrambler, next };
}

export interface BombeJob {
  tables: BombeTables;
  cipher: number[];
  crib: number[];
  offset: number;
  /** false: assume no cables, so the letters must simply match. */
  plugboard: boolean;
  /** Crib letters, most frequently linked first. The best place to start guessing. */
  menu: number[];
}

export function makeJob(
  tables: BombeTables,
  ciphertext: string,
  cribText: string,
  offset: number,
  plugboard: boolean,
): BombeJob {
  const cipher = toNums(ciphertext);
  const crib = toNums(cribText);
  const links = new Array<number>(26).fill(0);
  crib.forEach((p, i) => {
    links[p]++;
    links[cipher[offset + i]]++;
  });
  const menu = links
    .map((count, letter) => ({ count, letter }))
    .filter(({ count }) => count > 0)
    .sort((a, b) => b.count - a.count)
    .map(({ letter }) => letter);
  return { tables, cipher, crib, offset, plugboard, menu };
}

const UNKNOWN = -1;

/** Scrambler row (position * 26) in force at each crib letter. */
function rowsFor(job: BombeJob, start: number): number[] {
  let n = start;
  for (let i = 0; i < job.offset; i++) n = job.tables.next[n];
  return job.crib.map(() => (n = job.tables.next[n]) * 26);
}

/**
 * Assume a cable a-b and follow every consequence through the crib.
 * Returns false on a contradiction (one letter needing two partners).
 */
function assume(job: BombeJob, rows: number[], plugs: Int8Array, a: number, b: number): boolean {
  const { scrambler } = job.tables;
  const queue: Plug[] = [[a, b]];
  while (queue.length > 0) {
    const [x, y] = queue.pop()!;
    if (plugs[x] === y) continue;
    if (plugs[x] !== UNKNOWN || plugs[y] !== UNKNOWN) return false;
    plugs[x] = y;
    plugs[y] = x;
    for (let i = 0; i < rows.length; i++) {
      const p = job.crib[i];
      const c = job.cipher[job.offset + i];
      // Knowing one side of a crib pair fixes the other: S(c) = scrambler(S(p)).
      if (p === x || p === y) queue.push([c, scrambler[rows[i] + plugs[p]]]);
      if (c === x || c === y) queue.push([p, scrambler[rows[i] + plugs[c]]]);
    }
  }
  return true;
}

/** Find up to `limit` plugboards that make this start position fit the crib. */
export function findPlugboards(job: BombeJob, start: number, limit: number): Int8Array[] {
  const rows = rowsFor(job, start);
  if (!job.plugboard) {
    const fits = rows.every(
      (row, i) => job.tables.scrambler[row + job.crib[i]] === job.cipher[job.offset + i],
    );
    return fits ? [Int8Array.from({ length: 26 }, (_, i) => i)] : [];
  }
  const found: Int8Array[] = [];
  const search = (plugs: Int8Array) => {
    const letter = job.menu.find((x) => plugs[x] === UNKNOWN);
    if (letter === undefined) {
      found.push(plugs);
      return;
    }
    for (let guess = 0; guess < 26 && found.length < limit; guess++) {
      if (plugs[guess] !== UNKNOWN) continue;
      const attempt = plugs.slice();
      if (assume(job, rows, attempt, letter, guess)) search(attempt);
    }
  };
  search(new Int8Array(26).fill(UNKNOWN));
  return found;
}

/** The Bombe's question: could this start position have produced the crib? */
export const isConsistent = (job: BombeJob, start: number) =>
  findPlugboards(job, start, 1).length > 0;

export interface Stop {
  offset: number;
  start: number;
}

export interface Candidate {
  offset: number;
  /** Usually one. The double step can make two starts give the same message. */
  starts: number[];
  plugs: Plug[];
  text: string;
  score: number;
}

// Approximate letter frequencies (percent) of German with X as the word break.
const GERMAN = [
  5.5, 1.8, 2.6, 4.5, 15, 1.6, 2.7, 4.1, 6.9, 0.4, 1.4, 3.1, 2.3, 8.7, 2.6, 0.8, 0.1, 6.5, 6.1, 5.6,
  4.3, 0.8, 1.7, 9, 0.2, 1.1,
].map(Math.log);

function decrypt(job: BombeJob, start: number, plugs: Int8Array): number[] {
  // A letter the crib says nothing about is assumed to have no cable.
  const s = (x: number) => (plugs[x] === UNKNOWN ? x : plugs[x]);
  let n = start;
  return job.cipher.map((c) => {
    n = job.tables.next[n];
    return s(job.tables.scrambler[n * 26 + s(c)]);
  });
}

/** Decrypt the whole message at each stop, most German-looking text first. */
export function rankStops(stops: Stop[], jobFor: (offset: number) => BombeJob): Candidate[] {
  const byText = new Map<string, Candidate>();
  for (const { offset, start } of stops) {
    const job = jobFor(offset);
    let best: Candidate | null = null;
    for (const found of findPlugboards(job, start, 200)) {
      const letters = decrypt(job, start, found);
      const plugs: Plug[] = [];
      found.forEach((b, a) => b > a && plugs.push([a, b]));
      // Each extra cable is an extra assumption, so it costs a little.
      const score = letters.reduce((sum, x) => sum + GERMAN[x], 0) - plugs.length;
      if (!best || score > best.score) {
        best = { offset, starts: [start], plugs, text: toText(letters), score };
      }
    }
    if (!best) continue;
    const key = `${offset}:${best.text}`;
    const twin = byText.get(key);
    if (twin) twin.starts.push(start);
    else byText.set(key, best);
  }
  return [...byText.values()].sort((a, b) => b.score - a.score);
}
