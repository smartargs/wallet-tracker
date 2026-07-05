import { KNOWN_TOKENS } from '@/data/knownTokens';

const FLAMINGO_PRICES_URL = 'https://neo-api.b-cdn.net/flamingo/live-data/prices/latest';
const COINGECKO_SIMPLE_URL = 'https://api.coingecko.com/api/v3/simple/price';

type FlamingoEntry = {
  symbol: string;
  unwrappedSymbol?: string;
  hash: string;
  usd_price: number;
};

/** USD prices keyed by 0x contract hash (lowercase). */
export type PriceMap = ReadonlyMap<string, number>;

function normalizeHash(hash: string): string {
  const h = hash.toLowerCase();
  return h.startsWith('0x') ? h : `0x${h}`;
}

async function fetchFlamingoPrices(): Promise<Map<string, number>> {
  const res = await fetch(FLAMINGO_PRICES_URL);
  if (!res.ok) throw new Error(`flamingo prices: HTTP ${res.status}`);
  const entries = (await res.json()) as FlamingoEntry[];
  const map = new Map<string, number>();
  for (const entry of entries) {
    if (typeof entry.usd_price === 'number' && Number.isFinite(entry.usd_price)) {
      map.set(normalizeHash(entry.hash), entry.usd_price);
    }
  }
  return map;
}

async function fetchCoingeckoFallback(): Promise<Map<string, number>> {
  const withIds = KNOWN_TOKENS.filter((t) => t.coingeckoId);
  const ids = withIds.map((t) => t.coingeckoId).join(',');
  const res = await fetch(`${COINGECKO_SIMPLE_URL}?ids=${ids}&vs_currencies=usd`);
  if (!res.ok) throw new Error(`coingecko: HTTP ${res.status}`);
  const json = (await res.json()) as Record<string, { usd?: number }>;
  const map = new Map<string, number>();
  for (const token of withIds) {
    const usd = json[token.coingeckoId!]?.usd;
    if (typeof usd === 'number') map.set(token.hash, usd);
  }
  return map;
}

/**
 * Flamingo feed first (36 N3 tokens keyed by contract hash — the ideal join
 * key), CoinGecko for the pinned majors as fallback. bNEO has no CoinGecko
 * listing; when only the fallback succeeded, approximate it with NEO.
 */
export async function fetchPrices(): Promise<PriceMap> {
  try {
    const prices = await fetchFlamingoPrices();
    if (prices.size > 0) return prices;
  } catch {
    // fall through to CoinGecko
  }
  const fallback = await fetchCoingeckoFallback();
  const neoPrice = fallback.get('0xef4073a0f2b305a38ec4050e4d3d28bc40ea63f5');
  const bneoHash = '0x48c40d4666f93408be1bef038b6722404d9a4c2a';
  if (neoPrice !== undefined && !fallback.has(bneoHash)) {
    fallback.set(bneoHash, neoPrice);
  }
  return fallback;
}
