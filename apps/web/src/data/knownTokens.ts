// Pinned contract hashes for native/major tokens. Mainnet has impostor
// tokens reusing these symbols (a fake "GAS" exists at 0xb249c1c0…), so
// anything symbol-based must resolve through this map first and flag
// collisions from unpinned contracts.

export type KnownToken = {
  hash: string;
  symbol: string;
  name: string;
  decimals: number;
  coingeckoId: string | null;
};

export const KNOWN_TOKENS: readonly KnownToken[] = [
  {
    hash: '0xef4073a0f2b305a38ec4050e4d3d28bc40ea63f5',
    symbol: 'NEO',
    name: 'Neo',
    decimals: 0,
    coingeckoId: 'neo',
  },
  {
    hash: '0xd2a4cff31913016155e38e474a2c06d08be276cf',
    symbol: 'GAS',
    name: 'Gas',
    decimals: 8,
    coingeckoId: 'gas',
  },
  {
    hash: '0x48c40d4666f93408be1bef038b6722404d9a4c2a',
    symbol: 'bNEO',
    name: 'BurgerNEO',
    decimals: 8,
    // not listed on CoinGecko; priced ≈ NEO via the Flamingo feed
    coingeckoId: null,
  },
  {
    hash: '0xf0151f528127558851b39c2cd8aa47da7418ab28',
    symbol: 'FLM',
    name: 'Flamingo',
    decimals: 8,
    coingeckoId: 'flamingo-finance',
  },
];

export const KNOWN_TOKEN_BY_HASH: ReadonlyMap<string, KnownToken> = new Map(
  KNOWN_TOKENS.map((t) => [t.hash, t]),
);

const PINNED_SYMBOLS: ReadonlySet<string> = new Set(KNOWN_TOKENS.map((t) => t.symbol));

/** An unpinned contract using a pinned symbol is a likely impostor. */
export function isImpostorSymbol(hash: string, symbol: string | null): boolean {
  if (!symbol) return false;
  const pinned = KNOWN_TOKEN_BY_HASH.get(hash);
  if (pinned) return false;
  return PINNED_SYMBOLS.has(symbol.toUpperCase() === 'BNEO' ? 'bNEO' : symbol);
}
