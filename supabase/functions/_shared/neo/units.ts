/**
 * Convert a raw NEP-17 integer amount string to a human decimal string.
 * Amounts arrive as arbitrary-precision integers; BigInt keeps exactness,
 * trailing zeros in the fraction are trimmed.
 */
export function formatUnits(raw: string, decimals: number): string {
  const negative = raw.startsWith('-');
  const digits = negative ? raw.slice(1) : raw;
  if (!/^\d+$/.test(digits)) throw new Error(`formatUnits: not an integer string: ${raw}`);
  const value = BigInt(digits);
  const base = 10n ** BigInt(decimals);
  const whole = value / base;
  const frac = value % base;
  let out = whole.toString();
  if (frac > 0n) {
    const fracStr = frac.toString().padStart(decimals, '0').replace(/0+$/, '');
    out += `.${fracStr}`;
  }
  return negative && value > 0n ? `-${out}` : out;
}

/** Inverse of formatUnits: "1.5" with 8 decimals -> 150000000n. */
export function parseUnits(value: string, decimals: number): bigint {
  const trimmed = value.trim();
  if (!/^\d+(\.\d*)?$/.test(trimmed)) {
    throw new Error(`parseUnits: not a decimal number: ${value}`);
  }
  const [whole = '0', frac = ''] = trimmed.split('.');
  if (frac.length > decimals) {
    throw new Error(`parseUnits: more than ${decimals} decimal places: ${value}`);
  }
  return BigInt(whole) * 10n ** BigInt(decimals) + BigInt(frac.padEnd(decimals, '0') || '0');
}
