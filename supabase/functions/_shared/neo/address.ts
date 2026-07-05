// Neo N3 address utilities — dependency-free (base58 + WebCrypto sha256,
// available in both the browser and Deno).

const NEO_ADDRESS_RE = /^N[1-9A-HJ-NP-Za-km-z]{33}$/;
const SCRIPT_HASH_RE = /^0x[0-9a-f]{40}$/;

/** N3 address version byte (mainnet + testnet). */
const ADDRESS_VERSION = 0x35;

const B58_ALPHABET = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';

export function isNeoAddress(value: string): boolean {
  return NEO_ADDRESS_RE.test(value);
}

export function isScriptHash(value: string): boolean {
  return SCRIPT_HASH_RE.test(value);
}

function b58encode(bytes: Uint8Array): string {
  let n = 0n;
  for (const byte of bytes) n = (n << 8n) | BigInt(byte);
  let out = '';
  while (n > 0n) {
    out = B58_ALPHABET[Number(n % 58n)] + out;
    n /= 58n;
  }
  for (const byte of bytes) {
    if (byte !== 0) break;
    out = '1' + out;
  }
  return out;
}

async function sha256(bytes: Uint8Array): Promise<Uint8Array> {
  return new Uint8Array(await crypto.subtle.digest('SHA-256', bytes as BufferSource));
}

/**
 * Convert a 0x script hash (big-endian display form, as used by assethash /
 * contract hashes) to its N3 address — e.g. bNEO's contract hash to the
 * address form it appears under in transfer records.
 */
export async function scriptHashToAddress(scriptHash: string): Promise<string> {
  if (!isScriptHash(scriptHash)) {
    throw new Error(`scriptHashToAddress: not a 0x script hash: ${scriptHash}`);
  }
  const big = scriptHash.slice(2);
  const bytes = new Uint8Array(20);
  // address payload wants the hash little-endian: reverse the display bytes
  for (let i = 0; i < 20; i++) {
    bytes[19 - i] = parseInt(big.slice(i * 2, i * 2 + 2), 16);
  }
  const payload = new Uint8Array(21);
  payload[0] = ADDRESS_VERSION;
  payload.set(bytes, 1);
  const checksum = (await sha256(await sha256(payload))).slice(0, 4);
  const full = new Uint8Array(25);
  full.set(payload, 0);
  full.set(checksum, 21);
  return b58encode(full);
}
