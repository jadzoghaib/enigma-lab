/**
 * Enigma never enciphers a letter to itself. So if any crib letter sits above
 * the same ciphertext letter, that alignment is impossible.
 * Returns the indexes inside the crib that clash.
 */
export function findClashes(ciphertext: string, crib: string, offset: number): number[] {
  return Array.from(crib).flatMap((letter, i) => (ciphertext[offset + i] === letter ? [i] : []));
}

/** Every alignment that has no clash. */
export function possibleOffsets(ciphertext: string, crib: string): number[] {
  const count = ciphertext.length - crib.length + 1;
  return Array.from({ length: count }, (_, i) => i).filter(
    (offset) => findClashes(ciphertext, crib, offset).length === 0,
  );
}
