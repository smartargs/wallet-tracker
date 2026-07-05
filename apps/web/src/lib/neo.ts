// Browser binding for the shared Neo adapter: resolves RPC endpoints from
// env once, re-exports the adapter bound to them. The adapter itself stays
// env-free so the poller edge function can use it with its own config.
import {
  getAllNep17Transfers,
  getNep17Balances,
  getNep17Transfers,
  getTokenMeta,
  type TransferQuery,
} from '../../../../supabase/functions/_shared/neo/rpc.ts';
import {
  normalizeBalances,
  normalizeTransfers,
} from '../../../../supabase/functions/_shared/neo/nep17.ts';
import type { Balance, Transfer } from '../../../../supabase/functions/_shared/neo/types.ts';

export type { Balance, Transfer };

let endpoints: string[] | null = null;

export function getRpcEndpoints(): string[] {
  if (endpoints) return endpoints;
  const raw = import.meta.env.VITE_NEO_RPC_URLS;
  if (!raw) {
    throw new Error(
      'Missing VITE_NEO_RPC_URLS. Copy apps/web/.env.example to apps/web/.env.local.',
    );
  }
  endpoints = raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  return endpoints;
}

export async function fetchBalances(address: string): Promise<Balance[]> {
  return normalizeBalances(await getNep17Balances(getRpcEndpoints(), address));
}

/** Transfers in [startTimeMs, endTimeMs], newest first. */
export async function fetchTransfers(
  address: string,
  range: { startTimeMs: number; endTimeMs: number },
  limits?: { maxRecords?: number },
): Promise<{ transfers: Transfer[]; truncated: boolean }> {
  const { result, truncated } = await getAllNep17Transfers(
    getRpcEndpoints(),
    address,
    range,
    limits,
  );
  return { transfers: normalizeTransfers(result), truncated };
}

export async function fetchTokenMeta(assetHash: string) {
  return getTokenMeta(getRpcEndpoints(), assetHash);
}

export type { TransferQuery };
export { getNep17Transfers };
