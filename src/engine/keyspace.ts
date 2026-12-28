/** How many keys there were. BigInt, because these outgrow ordinary numbers. */
const factorial = (n: number): bigint => (n < 2 ? 1n : BigInt(n) * factorial(n - 1));

/** Three rotors out of five, where the order matters: 5 × 4 × 3. */
export const ROTOR_ORDERS = 60n;
export const START_POSITIONS = 26n ** 3n;

/** Ways to plug in n cables: 26! / ((26 - 2n)! · n! · 2ⁿ). */
export const plugboardCount = (cables: number): bigint =>
  factorial(26) / (factorial(26 - 2 * cables) * factorial(cables) * 2n ** BigInt(cables));

export const keyCount = (cables: number): bigint =>
  ROTOR_ORDERS * START_POSITIONS * plugboardCount(cables);
