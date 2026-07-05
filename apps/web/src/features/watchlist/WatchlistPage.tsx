import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useOutletContext } from 'react-router-dom';

import type { LayoutContext } from '@/app/AppLayout';
import { KNOWN_TOKENS } from '@/data/knownTokens';
import { isNeoAddress } from '@/lib/format';
import { useSession } from '@/lib/session';
import { isSupabaseConfigured } from '@/lib/supabase';
import { AddressLink } from '@/ui/AddressLink';
import {
  useAddWatchItem,
  useCreateWatchlist,
  useDeleteWatchlist,
  useRemoveWatchItem,
  useWatchlists,
  type WatchlistRow,
} from './queries';

function tokenSymbol(hash: string | null): string {
  if (!hash) return 'any token';
  return KNOWN_TOKENS.find((t) => t.hash === hash)?.symbol ?? `${hash.slice(0, 10)}…`;
}

function AddItemForm({ watchlist }: { watchlist: WatchlistRow }) {
  const { showToast } = useOutletContext<LayoutContext>();
  const addItem = useAddWatchItem();
  const [address, setAddress] = useState('');
  const [tokenHash, setTokenHash] = useState('');
  const [minAmount, setMinAmount] = useState('');
  const [direction, setDirection] = useState<'in' | 'out' | 'both'>('both');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const a = address.trim();
    if (!isNeoAddress(a)) {
      showToast('Not a valid Neo N3 address');
      return;
    }
    try {
      await addItem.mutateAsync({
        watchlistId: watchlist.id,
        address: a,
        tokenHash: tokenHash || null,
        minAmount: minAmount ? Number(minAmount) : null,
        direction,
      });
      setAddress('');
      setMinAmount('');
      showToast('Now watching');
    } catch (err) {
      showToast(`Failed: ${(err as Error).message}`, 4000);
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-wrap items-center gap-2 px-4 py-3">
      <input
        className="text-input min-w-64 flex-1 rounded-lg border border-border-strong bg-card px-3 py-1.5 font-mono text-[12px] text-ink outline-none focus:border-neo"
        placeholder="Address to watch…"
        value={address}
        onChange={(e) => setAddress(e.target.value)}
        spellCheck={false}
      />
      <select
        className="text-input w-28"
        value={tokenHash}
        onChange={(e) => setTokenHash(e.target.value)}
        aria-label="Token filter"
      >
        <option value="">any token</option>
        {KNOWN_TOKENS.map((t) => (
          <option key={t.hash} value={t.hash}>
            {t.symbol}
          </option>
        ))}
      </select>
      <input
        className="text-input w-24"
        placeholder="min amt"
        inputMode="decimal"
        value={minAmount}
        onChange={(e) => setMinAmount(e.target.value)}
        aria-label="Minimum amount"
      />
      <select
        className="text-input w-20"
        value={direction}
        onChange={(e) => setDirection(e.target.value as 'in' | 'out' | 'both')}
        aria-label="Direction filter"
      >
        <option value="both">in+out</option>
        <option value="in">in</option>
        <option value="out">out</option>
      </select>
      <button type="submit" className="btn sm primary" disabled={addItem.isPending}>
        Watch
      </button>
    </form>
  );
}

export function WatchlistPage() {
  const { user, ready } = useSession();
  const watchlists = useWatchlists();
  const createWatchlist = useCreateWatchlist();
  const deleteWatchlist = useDeleteWatchlist();
  const removeItem = useRemoveWatchItem();
  const [newName, setNewName] = useState('');

  if (!isSupabaseConfigured() || (ready && !user)) {
    return (
      <div className="page-shell">
        <div className="state-card">
          <div className="title">Sign in to watch wallets</div>
          <div className="sub">
            Watched wallets are polled every few minutes; new transfers land in your{' '}
            <Link to="/activity" className="text-neo">
              activity feed
            </Link>
            .{' '}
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
        <title>Watchlists — Wallet Tracker</title>
      </Helmet>

      <div className="mb-5 flex items-center gap-3">
        <h1 className="text-[15px] font-semibold text-ink">Watchlists</h1>
        <form
          className="ml-auto flex gap-2"
          onSubmit={async (e) => {
            e.preventDefault();
            if (!newName.trim()) return;
            await createWatchlist.mutateAsync(newName.trim());
            setNewName('');
          }}
        >
          <input
            className="text-input w-52"
            placeholder="New watchlist name…"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
          />
          <button type="submit" className="btn sm" disabled={createWatchlist.isPending}>
            Create
          </button>
        </form>
      </div>

      {watchlists.isPending ? (
        <div className="skeleton-card">
          <div className="skel-line w-2/3" />
          <div className="skel-line w-1/2" />
        </div>
      ) : (watchlists.data ?? []).length === 0 ? (
        <div className="state-card">
          <div className="title">No watchlists yet</div>
          <div className="sub">
            Create one above, or hit “Watch” on any wallet page — a default list is created for you.
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-5">
          {watchlists.data!.map((wl) => (
            <section
              key={wl.id}
              className="overflow-hidden rounded-card border border-border bg-card shadow-rest"
            >
              <header className="flex items-center gap-2 border-b border-border px-4 py-2.5">
                <h2 className="text-[13px] font-semibold text-ink">{wl.name}</h2>
                <span className="text-[11px] text-ink-4">{wl.watchlist_items.length} watched</span>
                <button
                  className="btn subtle sm danger ml-auto"
                  onClick={() => deleteWatchlist.mutate(wl.id)}
                >
                  delete list
                </button>
              </header>
              <ul>
                {wl.watchlist_items.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center gap-3 border-b border-hairline px-4 py-2.5"
                  >
                    <AddressLink address={item.address} />
                    <span className="text-[11px] text-ink-4">
                      {item.direction === 'both' ? 'in+out' : item.direction} ·{' '}
                      {tokenSymbol(item.token_hash)}
                      {item.min_amount !== null && ` · ≥ ${item.min_amount}`}
                    </span>
                    {item.note && (
                      <span className="min-w-0 flex-1 truncate text-[12px] text-ink-4">
                        {item.note}
                      </span>
                    )}
                    <button
                      className="btn subtle sm danger ml-auto"
                      onClick={() => removeItem.mutate(item.id)}
                    >
                      unwatch
                    </button>
                  </li>
                ))}
              </ul>
              <AddItemForm watchlist={wl} />
            </section>
          ))}
        </div>
      )}

      <p className="mt-4 text-[12px] text-ink-4">
        Watched addresses are polled every 5 minutes server-side. New transfers matching your
        filters appear in the activity feed — including while the app is closed.
      </p>
    </div>
  );
}
