// Pure matching between normalized transfers and watch items — used by the
// poll-watchlists edge function, unit-tested from the web workspace.
import { formatUnits } from './units.ts';
import type { Transfer } from './types.ts';

export type WatchItem = {
  id: number;
  watchlistId: number;
  userId: string;
  address: string;
  /** only alert on this token; null = any token */
  tokenHash: string | null;
  /** human units of the transferred token; null = any amount */
  minAmount: number | null;
  direction: 'in' | 'out' | 'both';
};

export type ActivityEventInsert = {
  user_id: string;
  watchlist_id: number;
  address: string;
  tx_hash: string;
  notify_index: number;
  token_hash: string;
  direction: string;
  amount: number;
  counterparty: string | null;
  block_time: string;
};

/** mint counts as incoming, burn as outgoing for direction filters. */
function directionMatches(item: WatchItem, transfer: Transfer): boolean {
  if (item.direction === 'both') return true;
  const inbound = transfer.direction === 'in' || transfer.direction === 'mint';
  return item.direction === 'in' ? inbound : !inbound;
}

/**
 * Build feed rows for one watched address: every transfer newer than the
 * watermark, fanned out to each watch item whose filters it passes.
 * Unknown-decimals tokens alert with the raw integer as the amount rather
 * than staying silent — a wrong scale beats a missed alert.
 */
export function eventsForAddress(
  transfers: readonly Transfer[],
  items: readonly WatchItem[],
  decimalsOf: (assetHash: string) => number | null,
  watermarkMs: number,
): ActivityEventInsert[] {
  const events: ActivityEventInsert[] = [];
  for (const transfer of transfers) {
    if (transfer.timestampMs <= watermarkMs) continue;
    const decimals = decimalsOf(transfer.assetHash);
    const amount = Number(formatUnits(transfer.rawAmount, decimals ?? 0));
    for (const item of items) {
      if (item.tokenHash && item.tokenHash !== transfer.assetHash) continue;
      if (!directionMatches(item, transfer)) continue;
      if (item.minAmount !== null && decimals !== null && amount < item.minAmount) continue;
      events.push({
        user_id: item.userId,
        watchlist_id: item.watchlistId,
        address: item.address,
        tx_hash: transfer.txHash,
        notify_index: transfer.notifyIndex,
        token_hash: transfer.assetHash,
        direction: transfer.direction,
        amount,
        counterparty: transfer.counterparty,
        block_time: new Date(transfer.timestampMs).toISOString(),
      });
    }
  }
  return events;
}

/** Newest transfer timestamp, for advancing the poll watermark. */
export function newestTimestamp(transfers: readonly Transfer[], fallback: number): number {
  return transfers.reduce((max, t) => Math.max(max, t.timestampMs), fallback);
}
