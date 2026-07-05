import { useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useOutletContext, useParams } from 'react-router-dom';

import type { LayoutContext } from '@/app/AppLayout';
import { doraAddressUrl } from '@/lib/explorer';
import { isNeoAddress, shortAddress } from '@/lib/format';
import { useLabelMap } from '@/lib/labels';
import { isSupabaseConfigured } from '@/lib/supabase';
import { LabelEditor } from '@/ui/LabelEditor';
import { useQuickWatch } from '@/lib/quickWatch';
import { BalancesTable } from './BalancesTable';
import { TransfersList } from './TransfersList';
import { useBalances, usePrices, useTokenMetaMap, useTransfers } from './queries';

const RANGES = [
  { days: 7, label: '7d' },
  { days: 30, label: '30d' },
  { days: 90, label: '90d' },
  { days: 365, label: '1y' },
];

export function InspectorPage() {
  const { address = '' } = useParams();
  const { showToast } = useOutletContext<LayoutContext>();
  const [days, setDays] = useState(30);
  const [labeling, setLabeling] = useState(false);
  const label = useLabelMap().get(address);
  const quickWatch = useQuickWatch();

  const valid = isNeoAddress(address);
  const balances = useBalances(address);
  const transfers = useTransfers(address, days);
  const prices = usePrices();

  const transferHashes = useMemo(
    () => (transfers.data ? [...new Set(transfers.data.transfers.map((t) => t.assetHash))] : []),
    [transfers.data],
  );
  const metaMap = useTokenMetaMap(transferHashes, balances.data);

  if (!valid) {
    return (
      <div className="page-shell">
        <div className="state-card error">
          <div className="title">Invalid address</div>
          <div className="sub">“{address}” is not a Neo N3 address.</div>
        </div>
      </div>
    );
  }

  async function copyAddress() {
    await navigator.clipboard.writeText(address);
    showToast('Address copied');
  }

  return (
    <div className="page-shell">
      <Helmet>
        <title>{shortAddress(address)} — Wallet Tracker</title>
      </Helmet>

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-[11px] uppercase tracking-wide text-ink-4">
            Neo N3 wallet
            {label && (
              <span className={`pill cat-${label.category} normal-case tracking-normal`}>
                {label.label}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <h1 className="truncate font-mono text-[16px] font-semibold text-ink">{address}</h1>
            <button className="btn subtle sm" onClick={copyAddress} title="Copy address">
              copy
            </button>
            <a
              className="btn subtle sm"
              href={doraAddressUrl(address)}
              target="_blank"
              rel="noreferrer"
            >
              dora ↗
            </a>
          </div>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Link to={`/trace/${address}`} className="btn primary">
            Start trace
          </Link>
          {isSupabaseConfigured() && (
            <>
              <button
                className="btn"
                disabled={quickWatch.isPending}
                onClick={async () => {
                  try {
                    await quickWatch.mutateAsync(address);
                    showToast('Added to your watchlist');
                  } catch (err) {
                    showToast((err as Error).message, 4000);
                  }
                }}
              >
                Watch
              </button>
              <button className="btn" onClick={() => setLabeling(true)}>
                {label?.own ? 'Edit label' : 'Label'}
              </button>
            </>
          )}
        </div>
      </div>

      <section className="mb-8">
        <h2 className="mb-3 text-[13px] font-semibold uppercase tracking-wide text-ink-3">
          Holdings
        </h2>
        {balances.isPending ? (
          <div className="skeleton-card">
            <div className="skel-line w-2/3" />
            <div className="skel-line w-1/2" />
            <div className="skel-line w-3/5" />
          </div>
        ) : balances.isError ? (
          <div className="state-card error">
            <div className="title">Could not load balances</div>
            <div className="sub">{(balances.error as Error).message}</div>
          </div>
        ) : (
          <BalancesTable balances={balances.data} prices={prices.data} />
        )}
      </section>

      <section>
        <div className="mb-3 flex items-center gap-3">
          <h2 className="text-[13px] font-semibold uppercase tracking-wide text-ink-3">
            Transfers
          </h2>
          <div className="seg-radio ml-auto w-52">
            {RANGES.map((r) => (
              <button key={r.days} aria-pressed={days === r.days} onClick={() => setDays(r.days)}>
                {r.label}
              </button>
            ))}
          </div>
        </div>
        {transfers.isPending ? (
          <div className="skeleton-card">
            <div className="skel-line w-full" />
            <div className="skel-line w-5/6" />
            <div className="skel-line w-4/6" />
          </div>
        ) : transfers.isError ? (
          <div className="state-card error">
            <div className="title">Could not load transfers</div>
            <div className="sub">{(transfers.error as Error).message}</div>
          </div>
        ) : (
          <TransfersList
            transfers={transfers.data.transfers}
            metaMap={metaMap}
            truncated={transfers.data.truncated}
          />
        )}
      </section>

      {labeling && (
        <LabelEditor
          address={address}
          onClose={() => setLabeling(false)}
          onSaved={(name) => {
            setLabeling(false);
            showToast(`Labeled as “${name}”`);
          }}
        />
      )}
    </div>
  );
}
