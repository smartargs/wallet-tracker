import { useQueries, useQuery } from '@tanstack/react-query';

import { KNOWN_TOKEN_BY_HASH, isImpostorSymbol } from '@/data/knownTokens';
import { isNeoAddress } from '@/lib/format';
import { fetchBalances, fetchTokenMeta, fetchTransfers, type Balance } from '@/lib/neo';
import { fetchPrices, type PriceMap } from '@/lib/prices';

export function useBalances(address: string) {
  return useQuery({
    queryKey: ['balances', address],
    queryFn: () => fetchBalances(address),
    enabled: isNeoAddress(address),
  });
}

export function useTransfers(address: string, days: number) {
  return useQuery({
    queryKey: ['transfers', address, days],
    queryFn: () => {
      const endTimeMs = Date.now();
      const startTimeMs = endTimeMs - days * 86_400_000;
      return fetchTransfers(address, { startTimeMs, endTimeMs }, { maxRecords: 4000 });
    },
    enabled: isNeoAddress(address),
  });
}

export function usePrices() {
  return useQuery<PriceMap>({
    queryKey: ['prices'],
    queryFn: fetchPrices,
    staleTime: 60_000,
    refetchInterval: 120_000,
  });
}

export type TokenDisplayMeta = {
  symbol: string;
  decimals: number | null;
  pinned: boolean;
  impostor: boolean;
};

/**
 * Resolve display metadata for a set of asset hashes. Resolution order:
 * pinned KNOWN_TOKENS -> inline metadata from getnep17balances (when the
 * inspected wallet holds the token) -> per-contract RPC symbol()/decimals().
 * Contract metadata is immutable enough to cache forever.
 */
export function useTokenMetaMap(
  hashes: readonly string[],
  inlineSource?: readonly Balance[],
): Map<string, TokenDisplayMeta> {
  const inline = new Map<string, { symbol: string | null; decimals: number | null }>();
  for (const b of inlineSource ?? []) {
    inline.set(b.assetHash, { symbol: b.symbol, decimals: b.decimals });
  }

  const unresolved = [...new Set(hashes)].filter(
    (h) => !KNOWN_TOKEN_BY_HASH.has(h) && !inline.has(h),
  );

  const fetched = useQueries({
    queries: unresolved.map((hash) => ({
      queryKey: ['token', hash],
      queryFn: () => fetchTokenMeta(hash),
      staleTime: Infinity,
      gcTime: 24 * 60 * 60_000,
    })),
  });

  const map = new Map<string, TokenDisplayMeta>();
  for (const hash of new Set(hashes)) {
    const known = KNOWN_TOKEN_BY_HASH.get(hash);
    if (known) {
      map.set(hash, {
        symbol: known.symbol,
        decimals: known.decimals,
        pinned: true,
        impostor: false,
      });
      continue;
    }
    const source = inline.get(hash) ?? fetched[unresolved.indexOf(hash)]?.data;
    const symbol = source?.symbol ?? null;
    map.set(hash, {
      symbol: symbol ?? `${hash.slice(0, 10)}…`,
      decimals: source?.decimals ?? null,
      pinned: false,
      impostor: isImpostorSymbol(hash, symbol),
    });
  }
  return map;
}
