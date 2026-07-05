import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';

import { KNOWN_TOKEN_BY_HASH } from '@/data/knownTokens';
import { doraTxUrl } from '@/lib/explorer';
import { compactAmount, relativeTime } from '@/lib/format';
import { useSession } from '@/lib/session';
import { isSupabaseConfigured } from '@/lib/supabase';
import { AddressLink } from '@/ui/AddressLink';
import { useActivity, useActivityRealtime, useMarkAllSeen, useUnseenCount } from './queries';

function directionClass(direction: string): string {
  if (direction === 'in' || direction === 'mint') return 'pill dir-in';
  if (direction === 'out' || direction === 'burn') return 'pill dir-out';
  return 'pill dir-mint';
}

export function ActivityFeedPage() {
  const { user, ready } = useSession();
  const activity = useActivity();
  const unseen = useUnseenCount();
  const markAllSeen = useMarkAllSeen();
  useActivityRealtime();

  if (!isSupabaseConfigured() || (ready && !user)) {
    return (
      <div className="page-shell">
        <div className="state-card">
          <div className="title">Sign in to see wallet activity</div>
          <div className="sub">
            Alerts from your{' '}
            <Link to="/watchlists" className="text-neo">
              watchlists
            </Link>{' '}
            land here, live.{' '}
            <Link to="/sign-in" className="text-neo">
              Sign in
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-shell">
      <Helmet>
        <title>Activity — Wallet Tracker</title>
      </Helmet>

      <div className="mb-5 flex items-center gap-3">
        <h1 className="text-[15px] font-semibold text-ink">Activity</h1>
        {(unseen.data ?? 0) > 0 && (
          <>
            <span className="pill dir-in">{unseen.data} new</span>
            <button
              className="btn subtle sm ml-auto"
              onClick={() => markAllSeen.mutate()}
              disabled={markAllSeen.isPending}
            >
              mark all seen
            </button>
          </>
        )}
      </div>

      {activity.isPending ? (
        <div className="skeleton-card">
          <div className="skel-line w-full" />
          <div className="skel-line w-5/6" />
        </div>
      ) : (activity.data ?? []).length === 0 ? (
        <div className="state-card">
          <div className="title">No activity yet</div>
          <div className="sub">
            Watch a wallet and its transfers show up here within about five minutes — even ones that
            happen while you&apos;re away.
          </div>
        </div>
      ) : (
        <div className="overflow-hidden rounded-card border border-border bg-card shadow-rest">
          <ul>
            {activity.data!.map((event) => {
              const token = KNOWN_TOKEN_BY_HASH.get(event.token_hash);
              return (
                <li
                  key={event.id}
                  className={`flex items-center gap-3 border-b border-hairline px-4 py-2.5 last:border-b-0 ${
                    event.seen ? '' : 'bg-neo-soft/40'
                  }`}
                >
                  {!event.seen && <span className="pulse" aria-label="new" />}
                  <span className="w-16 shrink-0 text-[12px] text-ink-4" title={event.block_time}>
                    {relativeTime(new Date(event.block_time).getTime())}
                  </span>
                  <span className={`${directionClass(event.direction)} w-12 justify-center`}>
                    {event.direction}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-[13px]">
                    <span className="font-mono font-medium text-ink">
                      {compactAmount(String(event.amount))}
                    </span>{' '}
                    <span className="text-ink-3">
                      {token?.symbol ?? `${event.token_hash.slice(0, 10)}…`}
                    </span>
                    <span className="text-ink-4"> on </span>
                    <AddressLink address={event.address} />
                    {event.counterparty && (
                      <span className="text-ink-4">
                        {' '}
                        {event.direction === 'in' || event.direction === 'mint'
                          ? 'from'
                          : 'to'}{' '}
                        <AddressLink address={event.counterparty} />
                      </span>
                    )}
                  </span>
                  <a
                    href={doraTxUrl(event.tx_hash)}
                    target="_blank"
                    rel="noreferrer"
                    className="hash-tag shrink-0"
                    title={event.tx_hash}
                  >
                    tx ↗
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
