import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate, useOutletContext, useParams, useSearchParams } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';

import type { LayoutContext } from '@/app/AppLayout';
import { KNOWN_TOKENS, KNOWN_TOKEN_BY_HASH } from '@/data/knownTokens';
import { isNeoAddress, parseUnits, shortAddress } from '@/lib/format';
import { useLabelMap } from '@/lib/labels';
import { fetchTransfers, type Transfer } from '@/lib/neo';
import { useSession } from '@/lib/session';
import { isSupabaseConfigured } from '@/lib/supabase';
import { useBalances } from '@/features/inspector/queries';
import { FlowGraph } from './FlowGraph';
import {
  settingsFromSnapshot,
  snapshotOf,
  useInvestigation,
  useSaveInvestigation,
} from './queries';
import {
  autoTrace,
  createGraph,
  DEFAULT_SETTINGS,
  expandNode,
  type TraceGraph,
  type TraceSettings,
  type TransferFetcher,
} from './trace';

const NEO_HASH = '0xef4073a0f2b305a38ec4050e4d3d28bc40ea63f5';

export function TracePage() {
  const { address: routeAddress = '' } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { showToast } = useOutletContext<LayoutContext>();
  const queryClient = useQueryClient();
  const { user } = useSession();
  const labels = useLabelMap();

  const invId = searchParams.get('inv') ? Number(searchParams.get('inv')) : null;
  const investigation = useInvestigation(invId);
  const saveInvestigation = useSaveInvestigation();

  // ── trace state ────────────────────────────────────────────────
  const graphRef = useRef<TraceGraph | null>(null);
  const [graph, setGraph] = useState<TraceGraph | null>(null);
  const [busy, setBusy] = useState(false);
  const [caseName, setCaseName] = useState('');
  const [savedId, setSavedId] = useState<number | null>(null);

  // settings (form state)
  const [tokenHash, setTokenHash] = useState(NEO_HASH);
  const [maxHops, setMaxHops] = useState(DEFAULT_SETTINGS.maxHops);
  const [maxFanOut, setMaxFanOut] = useState(DEFAULT_SETTINGS.maxFanOut);
  const [minAmount, setMinAmount] = useState('0');
  const [windowDays, setWindowDays] = useState(30);
  const [addressInput, setAddressInput] = useState('');

  const rootBalances = useBalances(routeAddress);

  const tokenOptions = useMemo(() => {
    const options = new Map(
      KNOWN_TOKENS.map((t) => [t.hash, { symbol: t.symbol, decimals: t.decimals }]),
    );
    for (const b of rootBalances.data ?? []) {
      if (!options.has(b.assetHash) && b.symbol && b.decimals !== null) {
        options.set(b.assetHash, { symbol: b.symbol, decimals: b.decimals });
      }
    }
    return options;
  }, [rootBalances.data]);

  const tokenMeta = tokenOptions.get(tokenHash) ??
    KNOWN_TOKEN_BY_HASH.get(tokenHash) ?? { symbol: '?', decimals: 0 };

  const settings = useMemo((): TraceSettings => {
    let minAmountRaw = 0n;
    try {
      minAmountRaw = parseUnits(minAmount || '0', tokenMeta.decimals);
    } catch {
      minAmountRaw = 0n;
    }
    return {
      tokenHash,
      maxHops,
      maxFanOut,
      minAmountRaw,
      windowMs: windowDays * 86_400_000,
    };
  }, [tokenHash, maxHops, maxFanOut, minAmount, windowDays, tokenMeta.decimals]);

  // transfer fetcher with query-cache dedupe (re-expansions are free)
  const fetcher: TransferFetcher = useCallback(
    async (address, range) => {
      const { transfers } = await queryClient.fetchQuery({
        queryKey: ['trace-transfers', address, range.startTimeMs, range.endTimeMs],
        queryFn: () => fetchTransfers(address, range, { maxRecords: 3000 }),
        staleTime: 5 * 60_000,
      });
      return transfers as Transfer[];
    },
    [queryClient],
  );

  const labelOf = useCallback(
    (address: string) => {
      const l = labels.get(address);
      return l && !l.own ? l.category : null;
    },
    [labels],
  );

  const publish = useCallback((g: TraceGraph) => {
    setGraph({ root: g.root, nodes: { ...g.nodes }, edges: { ...g.edges } });
  }, []);

  // fresh root when the address (or traced token/window) changes
  useEffect(() => {
    if (!routeAddress || !isNeoAddress(routeAddress) || invId !== null) return;
    const g = createGraph(routeAddress, Date.now() - settings.windowMs);
    graphRef.current = g;
    publish(g);
    setSavedId(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routeAddress, tokenHash, windowDays, invId]);

  // hydrate a loaded investigation
  useEffect(() => {
    if (!investigation.data) return;
    const snap = investigation.data.graph;
    const loaded = settingsFromSnapshot(snap);
    setTokenHash(loaded.tokenHash);
    setMaxHops(loaded.maxHops);
    setMaxFanOut(loaded.maxFanOut);
    setWindowDays(Math.round(loaded.windowMs / 86_400_000));
    setCaseName(investigation.data.name);
    setSavedId(investigation.data.id);
    graphRef.current = snap.graph;
    publish(snap.graph);
  }, [investigation.data, publish]);

  async function runAutoTrace() {
    const g = graphRef.current;
    if (!g) return;
    setBusy(true);
    try {
      await autoTrace(g, settings, fetcher, labelOf, publish);
      publish(g);
    } catch (err) {
      showToast(`Trace failed: ${(err as Error).message}`, 4000);
    } finally {
      setBusy(false);
    }
  }

  const handleExpand = useCallback(
    async (address: string) => {
      const g = graphRef.current;
      if (!g) return;
      setBusy(true);
      try {
        await expandNode(g, address, settings, fetcher, labelOf);
        publish(g);
      } catch (err) {
        showToast(`Expand failed: ${(err as Error).message}`, 4000);
      } finally {
        setBusy(false);
      }
    },
    [settings, fetcher, labelOf, publish, showToast],
  );

  async function saveCase() {
    const g = graphRef.current;
    if (!g) return;
    const name = caseName.trim() || `Trace of ${shortAddress(g.root)}`;
    try {
      const id = await saveInvestigation.mutateAsync({
        id: savedId,
        name,
        rootAddress: g.root,
        snapshot: snapshotOf(g, settings),
      });
      setSavedId(id);
      showToast('Investigation saved');
    } catch (err) {
      showToast(`Save failed: ${(err as Error).message}`, 4000);
    }
  }

  // ── no address yet: ask for one ────────────────────────────────
  if (!routeAddress && invId === null) {
    return (
      <div className="page-shell">
        <Helmet>
          <title>Trace — Wallet Tracker</title>
        </Helmet>
        <div className="mx-auto mt-24 max-w-xl text-center">
          <h1 className="text-2xl font-bold text-ink">Trace fund flows</h1>
          <p className="mt-2 text-[13px] text-ink-3">
            Start from a wallet and follow a token hop by hop until the trail ends at an exchange,
            bridge, or contract.
          </p>
          <form
            className="mt-6 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              const a = addressInput.trim();
              if (isNeoAddress(a)) navigate(`/trace/${a}`);
              else showToast('Not a valid Neo N3 address');
            }}
          >
            <input
              className="text-input w-full rounded-lg border border-border-strong bg-card px-4 py-3 font-mono text-[13px] text-ink outline-none focus:border-neo"
              placeholder="Root address to trace from"
              value={addressInput}
              onChange={(e) => setAddressInput(e.target.value)}
              spellCheck={false}
            />
            <button type="submit" className="btn primary lg">
              Trace
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="page-shell !max-w-none">
      <Helmet>
        <title>Trace {graph ? shortAddress(graph.root) : ''} — Wallet Tracker</title>
      </Helmet>

      {/* settings bar */}
      <div className="mb-4 flex flex-wrap items-end gap-3 rounded-card border border-border bg-card px-4 py-3 shadow-rest">
        <div className="field w-36">
          <label htmlFor="trace-token">Token</label>
          <select
            id="trace-token"
            className="text-input"
            value={tokenHash}
            onChange={(e) => setTokenHash(e.target.value)}
          >
            {[...tokenOptions.entries()].map(([hash, meta]) => (
              <option key={hash} value={hash}>
                {meta.symbol}
              </option>
            ))}
          </select>
        </div>
        <div className="field w-24">
          <label htmlFor="trace-hops">Max hops</label>
          <select
            id="trace-hops"
            className="text-input"
            value={maxHops}
            onChange={(e) => setMaxHops(Number(e.target.value))}
          >
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>
        <div className="field w-28">
          <label htmlFor="trace-fanout">Fan-out cap</label>
          <select
            id="trace-fanout"
            className="text-input"
            value={maxFanOut}
            onChange={(e) => setMaxFanOut(Number(e.target.value))}
          >
            {[5, 10, 20, 50].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>
        <div className="field w-32">
          <label htmlFor="trace-min">Min amount</label>
          <input
            id="trace-min"
            className="text-input"
            inputMode="decimal"
            value={minAmount}
            onChange={(e) => setMinAmount(e.target.value)}
          />
        </div>
        <div className="field w-28">
          <label htmlFor="trace-window">Window</label>
          <select
            id="trace-window"
            className="text-input"
            value={windowDays}
            onChange={(e) => setWindowDays(Number(e.target.value))}
          >
            {[7, 30, 90, 365].map((n) => (
              <option key={n} value={n}>
                {n}d
              </option>
            ))}
          </select>
        </div>
        <button className="btn primary" onClick={runAutoTrace} disabled={busy || !graph}>
          {busy ? 'Tracing…' : 'Auto-trace'}
        </button>
        {isSupabaseConfigured() && (
          <div className="ml-auto flex items-end gap-2">
            <div className="field w-48">
              <label htmlFor="trace-name">Case name</label>
              <input
                id="trace-name"
                className="text-input"
                placeholder="Untitled investigation"
                value={caseName}
                onChange={(e) => setCaseName(e.target.value)}
              />
            </div>
            <button
              className="btn"
              onClick={saveCase}
              disabled={busy || !graph || !user}
              title={!user ? 'Sign in to save investigations' : undefined}
            >
              {savedId ? 'Update case' : 'Save case'}
            </button>
          </div>
        )}
      </div>

      {invId !== null && investigation.isPending ? (
        <div className="skeleton-card">
          <div className="skel-line w-2/3" />
          <div className="skel-line w-1/2" />
        </div>
      ) : graph ? (
        <FlowGraph
          graph={graph}
          labels={labels}
          tokenSymbol={tokenMeta.symbol}
          tokenDecimals={tokenMeta.decimals}
          busy={busy}
          onExpand={handleExpand}
        />
      ) : (
        <div className="state-card error">
          <div className="title">Nothing to trace</div>
          <div className="sub">Invalid address or investigation.</div>
        </div>
      )}

      <p className="mt-3 text-[12px] text-ink-4">
        Money flows left to right. Nodes stop expanding at labeled exchanges, bridges and contracts
        — that&apos;s where on-chain tracing ends. Click “expand” on any node to follow it manually,
        or auto-trace to expand everything within the hop limit.
      </p>
    </div>
  );
}
