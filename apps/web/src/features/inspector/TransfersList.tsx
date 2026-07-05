import { useState } from 'react';

import { compactAmount, formatUnits, relativeTime } from '@/lib/format';
import { doraTxUrl } from '@/lib/explorer';
import type { Transfer } from '@/lib/neo';
import { AddressLink } from '@/ui/AddressLink';
import type { TokenDisplayMeta } from './queries';

const PAGE = 25;

const DIRECTION_LABEL: Record<Transfer['direction'], string> = {
  in: 'in',
  out: 'out',
  mint: 'mint',
  burn: 'burn',
};

function directionClass(direction: Transfer['direction']): string {
  if (direction === 'in') return 'pill dir-in';
  if (direction === 'out') return 'pill dir-out';
  return 'pill dir-mint';
}

export function TransfersList({
  transfers,
  metaMap,
  truncated,
}: {
  transfers: Transfer[];
  metaMap: Map<string, TokenDisplayMeta>;
  truncated: boolean;
}) {
  const [visible, setVisible] = useState(PAGE);

  if (transfers.length === 0) {
    return (
      <div className="state-card">
        <div className="title">No transfers in this window</div>
        <div className="sub">Try a longer time range.</div>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-card border border-border bg-card shadow-rest">
      {truncated && (
        <div className="border-b border-border bg-warn-soft px-4 py-2 text-[12px] text-warn">
          History truncated — this address has more transfers than the fetch cap. Narrow the time
          range for complete results.
        </div>
      )}
      <ul>
        {transfers.slice(0, visible).map((t) => {
          const meta = metaMap.get(t.assetHash);
          const amount = meta?.decimals != null ? formatUnits(t.rawAmount, meta.decimals) : null;
          return (
            <li
              key={`${t.txHash}-${t.assetHash}-${t.direction}-${t.notifyIndex}`}
              className="flex items-center gap-3 border-b border-hairline px-4 py-2.5 last:border-b-0"
            >
              <span
                className="w-16 shrink-0 text-[12px] text-ink-4"
                title={new Date(t.timestampMs).toISOString()}
              >
                {relativeTime(t.timestampMs)}
              </span>
              <span className={`${directionClass(t.direction)} w-12 justify-center`}>
                {DIRECTION_LABEL[t.direction]}
              </span>
              <span className="min-w-0 flex-1 truncate text-[13px]">
                <span className="font-mono font-medium text-ink">
                  {amount !== null ? compactAmount(amount) : `${t.rawAmount} (raw)`}
                </span>{' '}
                <span className={meta?.impostor ? 'text-cat-scam' : 'text-ink-3'}>
                  {meta?.symbol ?? t.assetHash.slice(0, 10)}
                  {meta?.impostor ? ' ⚠' : ''}
                </span>
                {t.counterparty ? (
                  <span className="text-ink-4">
                    {' '}
                    {t.direction === 'in' ? 'from' : 'to'} <AddressLink address={t.counterparty} />
                  </span>
                ) : (
                  <span className="text-ink-4"> (system)</span>
                )}
              </span>
              <a
                href={doraTxUrl(t.txHash)}
                target="_blank"
                rel="noreferrer"
                className="hash-tag shrink-0"
                title={t.txHash}
              >
                tx ↗
              </a>
            </li>
          );
        })}
      </ul>
      {visible < transfers.length && (
        <div className="border-t border-border p-3 text-center">
          <button className="btn sm" onClick={() => setVisible((v) => v + PAGE)}>
            Show more ({transfers.length - visible} remaining)
          </button>
        </div>
      )}
    </div>
  );
}
