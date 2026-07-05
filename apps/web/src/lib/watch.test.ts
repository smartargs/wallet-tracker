import { describe, expect, it } from 'vitest';

import type { Transfer } from '@/lib/neo';
import {
  eventsForAddress,
  newestTimestamp,
  type WatchItem,
} from '../../../../supabase/functions/_shared/neo/watch.ts';

const GAS = '0xd2a4cff31913016155e38e474a2c06d08be276cf';
const NEO = '0xef4073a0f2b305a38ec4050e4d3d28bc40ea63f5';

function transfer(overrides: Partial<Transfer>): Transfer {
  return {
    direction: 'in',
    counterparty: 'Nsender',
    assetHash: GAS,
    rawAmount: '150000000',
    timestampMs: 2000,
    blockIndex: 1,
    notifyIndex: 0,
    txHash: '0xabc',
    ...overrides,
  };
}

function item(overrides: Partial<WatchItem>): WatchItem {
  return {
    id: 1,
    watchlistId: 10,
    userId: 'user-a',
    address: 'Nwatched',
    tokenHash: null,
    minAmount: null,
    direction: 'both',
    ...overrides,
  };
}

const gasDecimals = (hash: string) => (hash === GAS ? 8 : null);

describe('eventsForAddress', () => {
  it('emits an event per matching item with human-unit amounts', () => {
    const events = eventsForAddress(
      [transfer({})],
      [item({}), item({ id: 2, userId: 'user-b', watchlistId: 20 })],
      gasDecimals,
      1000,
    );
    expect(events).toHaveLength(2);
    expect(events[0]).toMatchObject({
      user_id: 'user-a',
      amount: 1.5,
      token_hash: GAS,
      direction: 'in',
      block_time: new Date(2000).toISOString(),
    });
  });

  it('skips transfers at or below the watermark', () => {
    const events = eventsForAddress(
      [transfer({ timestampMs: 1000 })],
      [item({})],
      gasDecimals,
      1000,
    );
    expect(events).toHaveLength(0);
  });

  it('applies token, direction and min-amount filters', () => {
    const transfers = [
      transfer({ txHash: '0x1', assetHash: NEO, rawAmount: '5' }), // wrong token for item
      transfer({ txHash: '0x2', direction: 'out' }), // wrong direction
      transfer({ txHash: '0x3', rawAmount: '50000000' }), // 0.5 GAS, below min
      transfer({ txHash: '0x4', rawAmount: '250000000' }), // 2.5 GAS — matches
    ];
    const events = eventsForAddress(
      transfers,
      [item({ tokenHash: GAS, direction: 'in', minAmount: 1 })],
      gasDecimals,
      0,
    );
    expect(events.map((e) => e.tx_hash)).toEqual(['0x4']);
  });

  it('treats mint as inbound for direction filters', () => {
    const events = eventsForAddress(
      [transfer({ direction: 'mint', counterparty: null })],
      [item({ direction: 'in' })],
      gasDecimals,
      0,
    );
    expect(events).toHaveLength(1);
    expect(events[0]!.direction).toBe('mint');
  });

  it('alerts with raw amount when decimals are unknown instead of staying silent', () => {
    const events = eventsForAddress(
      [transfer({ assetHash: '0x' + 'a'.repeat(40), rawAmount: '7' })],
      [item({ minAmount: 100 })], // min-amount cannot be evaluated -> still alerts
      () => null,
      0,
    );
    expect(events).toHaveLength(1);
    expect(events[0]!.amount).toBe(7);
  });
});

describe('newestTimestamp', () => {
  it('returns the max timestamp with fallback', () => {
    expect(newestTimestamp([transfer({ timestampMs: 5 }), transfer({ timestampMs: 9 })], 0)).toBe(
      9,
    );
    expect(newestTimestamp([], 42)).toBe(42);
  });
});
