import { requireServiceRole } from '../_shared/auth.ts';
import { pool } from '../_shared/concurrency.ts';
import { createServiceClient, type Db } from '../_shared/db.ts';
import { normalizeTransfers } from '../_shared/neo/nep17.ts';
import { getAllNep17Transfers, getTokenMeta } from '../_shared/neo/rpc.ts';
import {
  eventsForAddress,
  newestTimestamp,
  type ActivityEventInsert,
  type WatchItem,
} from '../_shared/neo/watch.ts';

const FIRST_POLL_LOOKBACK_MS = 60 * 60_000; // first poll of an address: last hour only
const MAX_RECORDS_PER_ADDRESS = 2000;

function rpcEndpoints(): string[] {
  const raw = Deno.env.get('NEO_RPC_URLS');
  if (!raw) throw new Error('NEO_RPC_URLS missing from env');
  return raw.split(',').map((s) => s.trim()).filter(Boolean);
}

type ItemRow = {
  id: number;
  watchlist_id: number;
  address: string;
  token_hash: string | null;
  min_amount: number | null;
  direction: string;
  // PostgREST returns an object for this many-to-one join, but without FK
  // metadata in the generated types supabase-js infers an array — accept both.
  watchlists: { user_id: string } | { user_id: string }[] | null;
};

function joinedUserId(row: ItemRow): string | null {
  const w = row.watchlists;
  if (!w) return null;
  return Array.isArray(w) ? (w[0]?.user_id ?? null) : w.user_id;
}

async function loadWatchItems(db: Db): Promise<Map<string, WatchItem[]>> {
  const { data, error } = await db
    .from('watchlist_items')
    .select('id, watchlist_id, address, token_hash, min_amount, direction, watchlists(user_id)');
  if (error) throw new Error(`loadWatchItems: ${error.message}`);
  const byAddress = new Map<string, WatchItem[]>();
  for (const row of (data ?? []) as unknown as ItemRow[]) {
    const userId = joinedUserId(row);
    if (!userId) continue;
    const item: WatchItem = {
      id: row.id,
      watchlistId: row.watchlist_id,
      userId,
      address: row.address,
      tokenHash: row.token_hash,
      minAmount: row.min_amount,
      direction: (row.direction as WatchItem['direction']) ?? 'both',
    };
    const list = byAddress.get(row.address);
    if (list) list.push(item);
    else byAddress.set(row.address, [item]);
  }
  return byAddress;
}

async function loadWatermarks(db: Db, addresses: string[]): Promise<Map<string, number>> {
  if (addresses.length === 0) return new Map();
  const { data, error } = await db
    .schema('private')
    .from('poll_state')
    .select('address, last_time_ms')
    .in('address', addresses);
  if (error) throw new Error(`loadWatermarks: ${error.message}`);
  return new Map((data ?? []).map((r: { address: string; last_time_ms: number }) => [
    r.address,
    Number(r.last_time_ms),
  ]));
}

/** tokens-table decimals cache; unknown contracts resolved via RPC and cached back. */
async function makeDecimalsResolver(db: Db, endpoints: string[]) {
  const { data, error } = await db.from('tokens').select('contract_hash, decimals');
  if (error) throw new Error(`tokens: ${error.message}`);
  const cache = new Map<string, number | null>(
    (data ?? []).map((r: { contract_hash: string; decimals: number }) => [
      r.contract_hash,
      r.decimals,
    ]),
  );
  return {
    decimalsOf: (hash: string) => cache.get(hash) ?? null,
    resolveUnknown: async (hashes: string[]) => {
      const unknown = hashes.filter((h) => !cache.has(h));
      for (const hash of unknown) {
        const meta = await getTokenMeta(endpoints, hash).catch(() => null);
        cache.set(hash, meta?.decimals ?? null);
        if (meta?.symbol && meta.decimals !== null) {
          await db
            .from('tokens')
            .upsert(
              { contract_hash: hash, symbol: meta.symbol, decimals: meta.decimals },
              { onConflict: 'contract_hash', ignoreDuplicates: true },
            );
        }
      }
    },
  };
}

Deno.serve(async (req) => {
  const guard = requireServiceRole(req);
  if (guard) return guard;

  const db = createServiceClient();
  const endpoints = rpcEndpoints();
  const concurrency = Number(Deno.env.get('POLLER_CONCURRENCY') ?? '5');

  const byAddress = await loadWatchItems(db);
  const addresses = [...byAddress.keys()];
  const watermarks = await loadWatermarks(db, addresses);
  const { decimalsOf, resolveUnknown } = await makeDecimalsResolver(db, endpoints);

  let totalEvents = 0;
  const errors: string[] = [];

  await pool(addresses, concurrency, async (address) => {
    try {
      const now = Date.now();
      const watermark = watermarks.get(address) ?? now - FIRST_POLL_LOOKBACK_MS;
      const { result } = await getAllNep17Transfers(
        endpoints,
        address,
        { startTimeMs: watermark + 1, endTimeMs: now },
        { maxRecords: MAX_RECORDS_PER_ADDRESS },
      );
      const transfers = normalizeTransfers(result);
      await resolveUnknown([...new Set(transfers.map((t) => t.assetHash))]);

      const events: ActivityEventInsert[] = eventsForAddress(
        transfers,
        byAddress.get(address) ?? [],
        decimalsOf,
        watermark,
      );
      if (events.length > 0) {
        const { error } = await db
          .from('activity_events')
          .upsert(events, {
            onConflict: 'user_id,tx_hash,address,token_hash,notify_index',
            ignoreDuplicates: true,
          });
        if (error) throw new Error(`insert events: ${error.message}`);
        totalEvents += events.length;
      }

      const { error: stateError } = await db
        .schema('private')
        .from('poll_state')
        .upsert(
          {
            address,
            last_time_ms: newestTimestamp(transfers, watermark),
            last_polled_at: new Date(now).toISOString(),
          },
          { onConflict: 'address' },
        );
      if (stateError) throw new Error(`poll_state: ${stateError.message}`);
    } catch (err) {
      errors.push(`${address}: ${(err as Error).message}`);
    }
  });

  const body = { ok: errors.length === 0, polled: addresses.length, events: totalEvents, errors };
  if (errors.length > 0) console.error('[poll-watchlists]', errors.join('; '));
  return new Response(JSON.stringify(body), {
    headers: { 'content-type': 'application/json' },
  });
});
