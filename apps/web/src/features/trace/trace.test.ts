import { describe, expect, it } from 'vitest';

import type { Transfer } from '@/lib/neo';
import {
  autoTrace,
  createGraph,
  expandNode,
  type TraceSettings,
  type TransferFetcher,
} from './trace';

const NEO = '0xef4073a0f2b305a38ec4050e4d3d28bc40ea63f5';
const GAS = '0xd2a4cff31913016155e38e474a2c06d08be276cf';

const SETTINGS: TraceSettings = {
  tokenHash: NEO,
  maxHops: 3,
  maxFanOut: 10,
  minAmountRaw: 0n,
  windowMs: 30 * 86_400_000,
};

function out(from: string, to: string | null, amount: string, ms: number, asset = NEO): Transfer {
  void from;
  return {
    direction: 'out',
    counterparty: to,
    assetHash: asset,
    rawAmount: amount,
    timestampMs: ms,
    blockIndex: 1,
    notifyIndex: 0,
    txHash: `0x${ms.toString(16)}`,
  };
}

/** Fetcher over a static per-address transfer table. */
function tableFetcher(table: Record<string, Transfer[]>): TransferFetcher {
  return (address, range) =>
    Promise.resolve(
      (table[address] ?? []).filter(
        (t) => t.timestampMs >= range.startTimeMs && t.timestampMs <= range.endTimeMs,
      ),
    );
}

describe('expandNode', () => {
  it('follows the classic 1000 → 500/500 split', async () => {
    const fetcher = tableFetcher({
      A: [out('A', 'B', '500', 1000), out('A', 'C', '500', 2000)],
    });
    const graph = createGraph('A', 0);
    const touched = await expandNode(graph, 'A', SETTINGS, fetcher);

    expect(touched.sort()).toEqual(['B', 'C']);
    expect(graph.edges['A->B']).toMatchObject({ totalRaw: '500', count: 1 });
    expect(graph.nodes['B']).toMatchObject({ hop: 1, arrivalMs: 1000, expanded: false });
    expect(graph.nodes['A'].totalOutRaw).toBe('1000');
  });

  it('aggregates repeated transfers to the same counterparty into one edge', async () => {
    const fetcher = tableFetcher({
      A: [out('A', 'B', '300', 1000), out('A', 'B', '700', 5000)],
    });
    const graph = createGraph('A', 0);
    await expandNode(graph, 'A', SETTINGS, fetcher);

    expect(graph.edges['A->B']).toMatchObject({
      totalRaw: '1000',
      count: 2,
      firstMs: 1000,
      lastMs: 5000,
    });
  });

  it('ignores other tokens, inflows, mints and out-of-window transfers', async () => {
    const windowMs = SETTINGS.windowMs;
    const fetcher = tableFetcher({
      A: [
        out('A', 'B', '10', 1000, GAS), // wrong token
        out('A', null, '10', 1000), // burn
        { ...out('A', 'B', '10', 1000), direction: 'in' }, // inflow
        out('A', 'B', '10', windowMs + 1_000_000), // outside window
        out('A', 'C', '42', 2000), // the only real outflow
      ],
    });
    const graph = createGraph('A', 0);
    const touched = await expandNode(graph, 'A', SETTINGS, fetcher);

    expect(touched).toEqual(['C']);
    expect(Object.keys(graph.edges)).toEqual(['A->C']);
  });

  it('applies min-amount filter and fan-out cap, counting dropped outflows', async () => {
    const fetcher = tableFetcher({
      A: [
        out('A', 'B', '1000', 1000),
        out('A', 'C', '900', 1000),
        out('A', 'D', '800', 1000),
        out('A', 'E', '5', 1000), // below min
      ],
    });
    const graph = createGraph('A', 0);
    await expandNode(graph, 'A', { ...SETTINGS, maxFanOut: 2, minAmountRaw: 10n }, fetcher);

    expect(Object.keys(graph.edges).sort()).toEqual(['A->B', 'A->C']);
    // D dropped by fan-out cap, E dropped by min-amount
    expect(graph.nodes['A'].droppedOutflows).toBe(2);
  });

  it('funds cannot leave a node before they arrived', async () => {
    const fetcher = tableFetcher({
      A: [out('A', 'B', '100', 5000)],
      B: [out('B', 'C', '100', 3000), out('B', 'D', '100', 6000)],
    });
    const graph = createGraph('A', 0);
    await expandNode(graph, 'A', SETTINGS, fetcher);
    await expandNode(graph, 'B', SETTINGS, fetcher);

    // B received at t=5000; its t=3000 outflow predates arrival
    expect(Object.keys(graph.edges).sort()).toEqual(['A->B', 'B->D']);
  });
});

describe('autoTrace', () => {
  const chain = {
    A: [out('A', 'B', '1000', 1000)],
    B: [out('B', 'C', '500', 2000), out('B', 'D', '500', 2000)],
    C: [out('C', 'E', '500', 3000)],
    D: [],
    E: [out('E', 'F', '500', 4000)],
  };

  it('expands breadth-first up to maxHops', async () => {
    const graph = createGraph('A', 0);
    await autoTrace(graph, { ...SETTINGS, maxHops: 2 }, tableFetcher(chain));

    // A (hop 0) and B (hop 1) expand; C/D sit at hop 2 == maxHops and stop
    expect(graph.nodes['A'].expanded).toBe(true);
    expect(graph.nodes['B'].expanded).toBe(true);
    expect(graph.nodes['C'].expanded).toBe(false);
    expect(graph.nodes['E']).toBeUndefined();
  });

  it('reaches deeper with more hops and reports progress', async () => {
    const graph = createGraph('A', 0);
    let ticks = 0;
    await autoTrace(graph, { ...SETTINGS, maxHops: 4 }, tableFetcher(chain), undefined, () => {
      ticks += 1;
    });

    expect(graph.nodes['F']).toMatchObject({ hop: 4 });
    expect(ticks).toBeGreaterThanOrEqual(4);
  });

  it('stops at terminal labels (exchanges) without expanding them', async () => {
    const graph = createGraph('A', 0);
    const labelOf = (address: string) => (address === 'B' ? ('exchange' as const) : null);
    await autoTrace(graph, { ...SETTINGS, maxHops: 4 }, tableFetcher(chain), labelOf);

    expect(graph.nodes['B'].terminal).toBe('exchange');
    expect(graph.nodes['B'].expanded).toBe(false);
    expect(graph.nodes['C']).toBeUndefined();
  });
});
