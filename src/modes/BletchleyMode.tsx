import { useEffect, useMemo, useState } from "react";
import { BombeGrid } from "../components/BombeGrid";
import { CribStrip } from "../components/CribStrip";
import { KeyspacePanel } from "../components/KeyspacePanel";
import { toLetter } from "../engine/alphabet";
import { packStart, rankStops, START_COUNT, unpackStart, type Candidate } from "../engine/bombe";
import { findClashes, possibleOffsets } from "../engine/crib";
import { formatPositions } from "../engine/machine";
import { makePuzzle, PUZZLE_PLUGS } from "../engine/puzzle";
import { useBombe } from "../hooks/useBombe";

/**
 * How short the crib may go, and lengths worth trying. Without a plugboard even
 * three letters nearly settle it. With one, false stops explode below twelve.
 */
const CRIB_LIMITS = {
  plain: { min: 2, hint: "Try 3 letters, then 2, to see false candidates appear." },
  plugboard: { min: 8, hint: "Try 11 letters, then 9, to see why the codebreakers wanted long cribs." },
};
/** Beyond this, printing candidates would teach nothing except that the crib is too short. */
const MAX_RANKED = 400;
const SHOWN = 6;

const count = (n: number, noun: string) => `${n.toLocaleString("en")} ${noun}${n === 1 ? "" : "s"}`;

export function BletchleyMode(_: { active: boolean }) {
  const [puzzle, setPuzzle] = useState(() => makePuzzle(false));
  const [cribLength, setCribLength] = useState(puzzle.message.crib.length);
  const [offset, setOffset] = useState(0);
  const [checked, setChecked] = useState<ReadonlySet<number>>(new Set([0]));
  const [empty, setEmpty] = useState<ReadonlySet<number>>(new Set());
  const [verdict, setVerdict] = useState<{ candidate: Candidate; right: boolean } | null>(null);

  const { ciphertext, message, config, plugboard } = puzzle;
  const crib = message.crib.slice(0, cribLength);
  const { progress, run, reset, jobFor } = useBombe(puzzle, crib);
  const cribLimits = plugboard ? CRIB_LIMITS.plugboard : CRIB_LIMITS.plain;
  const running = progress.status === "running";

  const alignments = ciphertext.length - crib.length + 1;
  const possible = useMemo(() => possibleOffsets(ciphertext, crib), [ciphertext, crib]);
  const untried = possible.filter((position) => !empty.has(position));
  const clashes = findClashes(ciphertext, crib, offset);
  const clashLetters = [...new Set(clashes.map((i) => crib[i]))];
  const allChecked = checked.size === alignments;

  const candidates = useMemo(
    () => (progress.status === "done" && progress.stops.length <= MAX_RANKED ? rankStops(progress.stops, jobFor) : []),
    [progress, jobFor],
  );

  // Remember where the Bombe found nothing, so those positions stay crossed off.
  useEffect(() => {
    if (progress.status !== "done") return;
    const hits = new Set(progress.stops.map((stop) => stop.offset));
    setEmpty((before) => new Set([...before, ...progress.offsets.filter((position) => !hits.has(position))]));
  }, [progress]);

  const clearSearch = () => {
    reset();
    setVerdict(null);
  };
  const move = (to: number) => {
    if (to === offset) return;
    // Dragging quickly can jump over cells, so count every one passed.
    const passed = Array.from({ length: Math.abs(to - offset) + 1 }, (_, i) => Math.min(to, offset) + i);
    setChecked(new Set([...checked, ...passed]));
    setOffset(to);
    clearSearch();
  };
  const deal = (withPlugboard: boolean) => {
    const next = makePuzzle(withPlugboard);
    setPuzzle(next);
    resizeCrib(next.message.crib.length);
  };
  const resizeCrib = (length: number) => {
    setCribLength(length);
    setOffset(0);
    setChecked(new Set([0]));
    setEmpty(new Set());
    clearSearch();
  };
  const start = (offsets: number[]) => {
    setVerdict(null);
    run(offsets);
  };
  const judge = (candidate: Candidate) => {
    setOffset(candidate.offset); // show the crib where this candidate puts it
    setVerdict({ candidate, right: candidate.starts.includes(packStart(config.start)) });
  };

  return (
    <>
      <div className="intro">
        <h2>Enigma never turns a letter into itself</h2>
        <p>
          You have intercepted a message and you suspect it contains a certain phrase. A suspected phrase is called a
          crib. Use that weakness to find where it fits, then let the Bombe look for the key.
        </p>
      </div>
      <div className="toolbar">
        <div className="segmented" role="group" aria-label="Puzzle type">
          <button aria-pressed={!plugboard} disabled={running} onClick={() => deal(false)}>No plugboard</button>
          <button aria-pressed={plugboard} disabled={running} onClick={() => deal(true)}>With plugboard</button>
        </div>
        <button disabled={running} onClick={() => deal(plugboard)}>New intercept</button>
      </div>

      <section className="stepbox">
        <h3><span>1</span> Slide the crib along the message</h3>
        <p>
          The crib is <code>{crib}</code>
          {crib === message.crib && <> (“{message.cribEnglish}”; X marks a space)</>}. Drag it under the ciphertext. If a
          letter lines up with itself, that position is impossible.
        </p>
        <CribStrip ciphertext={ciphertext} crib={crib} offset={offset} checked={checked} empty={empty} onMove={move} disabled={running} />
        <p className={`finding ${clashes.length || empty.has(offset) ? "bad" : "good"}`} aria-live="polite">
          {clashes.length
            ? `Position ${offset + 1} is impossible: ${clashLetters.join(" and ")} would have to encipher to ${clashLetters.length > 1 ? "themselves" : "itself"}.`
            : empty.has(offset)
              ? `Position ${offset + 1} is ruled out: the Bombe found no start position that fits here.`
              : `Position ${offset + 1} is possible: no letter lines up with itself.`}
        </p>
        {empty.size > 0 && <p className="hint">Crossed-out numbers are positions the Bombe has already ruled out.</p>}
        <div className="actions">
          <button disabled={running || allChecked} onClick={() => setChecked(new Set(Array.from({ length: alignments }, (_, i) => i)))}>
            Check every position
          </button>
          {allChecked && <span>{possible.length} of {alignments} positions survive.</span>}
        </div>
        <label className="slider">
          <span>Crib letters used: <b>{cribLength}</b></span>
          <input type="range" min={cribLimits.min} max={message.crib.length} value={cribLength} disabled={running} onChange={(e) => resizeCrib(Number(e.target.value))} />
          <small>{cribLimits.hint}</small>
        </label>
      </section>

      <section className="stepbox">
        <h3><span>2</span> Run the Bombe</h3>
        <p>
          There are 26 × 26 × 26 = 17,576 ways to set three rotors. For each one, the Bombe asks: could this position
          turn the crib into the ciphertext above it?{" "}
          {plugboard
            ? `This message also used ${PUZZLE_PLUGS} plugboard cables, and you do not know which. The Bombe assumes one cable and follows what it implies, letter by letter. If every assumption ends in a contradiction, the rotor position is out.`
            : "With no plugboard, that is a direct comparison."}
        </p>
        <div className="actions">
          <button className="primary" disabled={running || clashes.length > 0 || empty.has(offset)} onClick={() => start([offset])}>
            Run Bombe at position {offset + 1}
          </button>
          <button disabled={running || !allChecked || untried.length === 0} onClick={() => start(untried)}>
            Run at every surviving position
          </button>
          {running && <button onClick={clearSearch}>Stop</button>}
          {!allChecked && !running && <span className="hint">To run them all, first check every position in step 1.</span>}
        </div>
        {progress.status !== "idle" && (
          <>
            <dl className="counters">
              {progress.status === "done" && progress.offsets.length > 1 ? (
                <div><dt>Crib positions tried</dt><dd>{progress.offsets.length}</dd></div>
              ) : (
                <div><dt>Crib position</dt><dd>{progress.offsets[progress.current] + 1}</dd></div>
              )}
              <div><dt>Rotors now</dt><dd>{formatPositions(unpackStart(Math.min(progress.tested, START_COUNT - 1)))}</dd></div>
              <div><dt>Tested</dt><dd>{(progress.current * START_COUNT + progress.tested).toLocaleString("en")}</dd></div>
              <div><dt>Still possible</dt><dd className="hot">{progress.stops.length.toLocaleString("en")}</dd></div>
            </dl>
            <BombeGrid progress={progress} />
          </>
        )}
      </section>

      {progress.status === "done" && (
        <section className="stepbox" aria-live="polite">
          <h3><span>3</span> Read what is left</h3>
          {progress.stops.length === 0 ? (
            <p>
              No start position fits, so the crib was not here. That is progress: this alignment is ruled out. Try
              another one.
            </p>
          ) : progress.stops.length > MAX_RANKED ? (
            <p>
              {count(progress.stops.length, "candidate")} fit, which is too many to check. A {crib.length}-letter crib
              is easy to match by chance. Use more letters.
            </p>
          ) : (
            <>
              <p>
                {count(progress.stops.length, "candidate")} left out of{" "}
                {(progress.offsets.length * START_COUNT).toLocaleString("en")} tested.{" "}
                {candidates.length === 1
                  ? `Below is the whole message deciphered with ${progress.stops.length === 1 ? "it" : "them, and they all give the same result"}. If it reads as German, click it.`
                  : "Each one is used below to decipher the whole message, with the most German-looking first. Click the one that reads as German."}
                {plugboard && " A few letters can be wrong where the crib says nothing about their cables."}
              </p>
              <ul className="candidates">
                {candidates.slice(0, SHOWN).map((c) => (
                  <li key={`${c.offset}-${c.starts[0]}`}>
                    <button aria-pressed={verdict?.candidate === c} onClick={() => judge(c)}>
                      <b>{c.starts.map((s) => formatPositions(unpackStart(s))).join(" or ")}</b>
                      <code>
                        {c.text.slice(0, c.offset)}
                        <mark>{c.text.slice(c.offset, c.offset + crib.length)}</mark>
                        {c.text.slice(c.offset + crib.length)}
                      </code>
                    </button>
                  </li>
                ))}
              </ul>
              {candidates.length > SHOWN && <p className="hint">And {count(candidates.length - SHOWN, "less likely decrypt")}.</p>}
              {candidates.some((c) => c.starts.length > 1) && (
                <p className="hint">Two starts give the same message when the middle rotor’s double step brings them to the same place.</p>
              )}
            </>
          )}
          {verdict &&
            (verdict.right ? (
              <div className="verdict right">
                <p>You broke it. “{message.english}”</p>
                <p>
                  The crib was at position {verdict.candidate.offset + 1}. Key: rotors {config.rotors.join(" ")}, start {formatPositions(config.start)}, reflector {config.reflector}
                  {plugboard && `, cables ${config.plugs.map((p) => p.map(toLetter).join("")).join(" ")}`}.
                </p>
              </div>
            ) : (
              <div className="verdict wrong"><p>That one is a false stop: it fits the crib by chance, but it is not the key.</p></div>
            ))}
        </section>
      )}

      <KeyspacePanel />

      <details className="stepbox">
        <summary>What is simplified here</summary>
        <p>
          You are told the rotor order and reflector, and the rings are all at A. Bletchley Park had to try up to 60
          rotor orders and work out the ring settings afterwards. This Bombe also checks
          one position at a time and follows the same logic in software. The real one did it with electric current and
          spinning drums. The messages are invented.
        </p>
      </details>
    </>
  );
}
