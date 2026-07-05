// Pure trace engine: follows one token's outflows hop by hop. No fetching,
// no React — the transfer source is injected, so the 1000→500/500 detective
// scenario is unit-testable with synthetic data.
import type { LabelCategory } from '@/data/types';
import type { Transfer } from '@/lib/neo';

export type TraceSettings = {
  /** contract hash of the traced token */
  tokenHash: string;
  maxHops: number;
  /** max counterparties expanded per node; the rest are collapsed */
  maxFanOut: number;
  /** ignore outflows below this raw amount */
  minAmountRaw: bigint;
  /** follow outflows for this long after funds arrive at a node */
  windowMs: number;
};

export const DEFAULT_SETTINGS: Omit<TraceSettings, 'tokenHash'> = {
  maxHops: 3,
  maxFanOut: 10,
  minAmountRaw: 0n,
  windowMs: 30 * 86_400_000,
};

/** Label categories where on-chain tracing effectively ends. */
const TERMINAL_CATEGORIES: ReadonlySet<LabelCategory> = new Set([
  'exchange',
  'bridge',
  'contract',
] as LabelCategory[]);

export type TraceNode = {
  address: string;
  hop: number;
  /** ms when traced funds first arrived here (trace start for the root) */
  arrivalMs: number;
  expanded: boolean;
  /** set when expansion stopped at a labeled exchange/bridge/contract */
  terminal: LabelCategory | null;
  /** counterparties dropped by the fan-out cap or min-amount filter */
  droppedOutflows: number;
  /** raw sum of traced-token outflows observed in the window */
  totalOutRaw: string;
};

export type TraceEdge = {
  id: string;
  from: string;
  to: string;
  totalRaw: string;
  count: number;
  firstMs: number;
  lastMs: number;
};

export type TraceGraph = {
  root: string;
  nodes: Record<string, TraceNode>;
  edges: Record<string, TraceEdge>;
};

export type TransferFetcher = (
  address: string,
  range: { startTimeMs: number; endTimeMs: number },
) => Promise<Transfer[]>;

export type LabelLookup = (address: string) => LabelCategory | null;

export function createGraph(root: string, startMs: number): TraceGraph {
  return {
    root,
    nodes: {
      [root]: {
        address: root,
        hop: 0,
        arrivalMs: startMs,
        expanded: false,
        terminal: null,
        droppedOutflows: 0,
        totalOutRaw: '0',
      },
    },
    edges: {},
  };
}

type Outflow = { to: string; totalRaw: bigint; count: number; firstMs: number; lastMs: number };

/**
 * Expand one node in place: fetch its traced-token outflows inside its
 * window, aggregate per counterparty, apply min-amount + fan-out caps, and
 * merge the surviving counterparties into the graph. Newly discovered nodes
 * inherit hop+1 and the earliest arrival time. Returns the addresses added
 * or updated so auto-trace knows what to visit next.
 */
export async function expandNode(
  graph: TraceGraph,
  address: string,
  settings: TraceSettings,
  fetcher: TransferFetcher,
  labelOf: LabelLookup = () => null,
): Promise<string[]> {
  const node = graph.nodes[address];
  if (!node) throw new Error(`expandNode: ${address} not in graph`);
  if (node.expanded) return [];

  const startTimeMs = node.arrivalMs;
  const endTimeMs = node.arrivalMs + settings.windowMs;
  const transfers = await fetcher(address, { startTimeMs, endTimeMs });

  const byCounterparty = new Map<string, Outflow>();
  let totalOut = 0n;
  for (const t of transfers) {
    if (t.direction !== 'out' || !t.counterparty) continue;
    if (t.assetHash !== settings.tokenHash) continue;
    // funds cannot leave before they arrived
    if (t.timestampMs < startTimeMs || t.timestampMs > endTimeMs) continue;
    const amount = BigInt(t.rawAmount);
    totalOut += amount;
    const existing = byCounterparty.get(t.counterparty);
    if (existing) {
      existing.totalRaw += amount;
      existing.count += 1;
      existing.firstMs = Math.min(existing.firstMs, t.timestampMs);
      existing.lastMs = Math.max(existing.lastMs, t.timestampMs);
    } else {
      byCounterparty.set(t.counterparty, {
        to: t.counterparty,
        totalRaw: amount,
        count: 1,
        firstMs: t.timestampMs,
        lastMs: t.timestampMs,
      });
    }
  }

  const aboveMin = [...byCounterparty.values()].filter((o) => o.totalRaw >= settings.minAmountRaw);
  aboveMin.sort((a, b) => (b.totalRaw > a.totalRaw ? 1 : b.totalRaw < a.totalRaw ? -1 : 0));
  const kept = aboveMin.slice(0, settings.maxFanOut);

  node.expanded = true;
  node.totalOutRaw = totalOut.toString();
  node.droppedOutflows = byCounterparty.size - kept.length;

  const touched: string[] = [];
  for (const outflow of kept) {
    const edgeId = `${address}->${outflow.to}`;
    graph.edges[edgeId] = {
      id: edgeId,
      from: address,
      to: outflow.to,
      totalRaw: outflow.totalRaw.toString(),
      count: outflow.count,
      firstMs: outflow.firstMs,
      lastMs: outflow.lastMs,
    };

    const existing = graph.nodes[outflow.to];
    if (existing) {
      if (outflow.firstMs < existing.arrivalMs) existing.arrivalMs = outflow.firstMs;
      existing.hop = Math.min(existing.hop, node.hop + 1);
    } else {
      const category = labelOf(outflow.to);
      graph.nodes[outflow.to] = {
        address: outflow.to,
        hop: node.hop + 1,
        arrivalMs: outflow.firstMs,
        expanded: false,
        terminal: category && TERMINAL_CATEGORIES.has(category) ? category : null,
        droppedOutflows: 0,
        totalOutRaw: '0',
      };
    }
    touched.push(outflow.to);
  }
  return touched;
}

/**
 * Breadth-first auto-trace: expands every non-terminal node within maxHops.
 * Small sequential batches keep public RPC nodes happy. onProgress fires
 * after each expansion so the UI can render the graph growing.
 */
export async function autoTrace(
  graph: TraceGraph,
  settings: TraceSettings,
  fetcher: TransferFetcher,
  labelOf: LabelLookup = () => null,
  onProgress?: (graph: TraceGraph) => void,
): Promise<TraceGraph> {
  const queue: string[] = Object.values(graph.nodes)
    .filter((n) => !n.expanded && !n.terminal && n.hop < settings.maxHops)
    .sort((a, b) => a.hop - b.hop)
    .map((n) => n.address);

  while (queue.length > 0) {
    const address = queue.shift()!;
    const node = graph.nodes[address];
    if (!node || node.expanded || node.terminal || node.hop >= settings.maxHops) continue;
    const touched = await expandNode(graph, address, settings, fetcher, labelOf);
    onProgress?.(graph);
    for (const next of touched) {
      const n = graph.nodes[next];
      if (n && !n.expanded && !n.terminal && n.hop < settings.maxHops) queue.push(next);
    }
  }
  return graph;
}
