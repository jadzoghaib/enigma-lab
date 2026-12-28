/** Letters are numbers 0-25 everywhere in the engine. A=0, B=1, ... Z=25. */
export const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

export const toNum = (letter: string) => letter.charCodeAt(0) - 65;
export const toLetter = (n: number) => ALPHABET[n];
export const toNums = (text: string) => Array.from(text, toNum);
export const toText = (nums: ArrayLike<number>) => Array.from(nums, toLetter).join("");

/** Keep only what the machine can type. Accents are dropped, so É becomes E. */
export const toTypeable = (text: string) =>
  text.normalize("NFD").toUpperCase().replace(/[^A-Z]/g, "");

/** Messages were written and sent in groups of five letters. */
export const inGroups = (text: string) => text.match(/.{1,5}/g)?.join(" ") ?? "";

/** Modulo that never returns a negative number, unlike JavaScript's %. */
export const mod26 = (n: number) => ((n % 26) + 26) % 26;
