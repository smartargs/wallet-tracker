import { useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';

import { useDeleteLabel, useFamousLabels, useMyLabels } from '@/lib/labels';
import { useSession } from '@/lib/session';
import { isSupabaseConfigured } from '@/lib/supabase';
import { AddressLink } from '@/ui/AddressLink';
import { LabelEditor } from '@/ui/LabelEditor';

export function LabelsPage() {
  const { user, ready } = useSession();
  const mine = useMyLabels();
  const famous = useFamousLabels();
  const deleteLabel = useDeleteLabel();
  const [filter, setFilter] = useState('');
  const [editing, setEditing] = useState<string | null>(null);

  const famousFiltered = useMemo(() => {
    const rows = famous.data ?? [];
    const q = filter.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(
      (r) =>
        r.label.toLowerCase().includes(q) ||
        r.address.toLowerCase().includes(q) ||
        r.category.includes(q),
    );
  }, [famous.data, filter]);

  if (!isSupabaseConfigured()) {
    return (
      <div className="page-shell">
        <div className="state-card">
          <div className="title">Supabase not configured</div>
          <div className="sub">
            Labels are stored in Supabase. Fill in apps/web/.env.local to enable them.
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-shell">
      <Helmet>
        <title>Labels — Wallet Tracker</title>
      </Helmet>

      <section className="mb-10">
        <h1 className="mb-3 text-[15px] font-semibold text-ink">Your labels</h1>
        {ready && !user ? (
          <div className="state-card">
            <div className="title">Sign in to name wallets</div>
            <div className="sub">
              <Link to="/sign-in" className="text-neo">
                Sign in
              </Link>{' '}
              and your names will show up everywhere those addresses appear.
            </div>
          </div>
        ) : (mine.data ?? []).length === 0 ? (
          <div className="state-card">
            <div className="title">No labels yet</div>
            <div className="sub">
              Open any wallet and hit “Label” to start building your case file.
            </div>
          </div>
        ) : (
          <div className="overflow-hidden rounded-card border border-border bg-card shadow-rest">
            <ul>
              {mine.data!.map((row) => (
                <li
                  key={row.id}
                  className="flex items-center gap-3 border-b border-hairline px-4 py-2.5 last:border-b-0"
                >
                  <span className="pill cat-user">{row.label}</span>
                  <AddressLink address={row.address} />
                  {row.notes && (
                    <span className="min-w-0 flex-1 truncate text-[12px] text-ink-4">
                      {row.notes}
                    </span>
                  )}
                  <span className="ml-auto flex shrink-0 gap-1">
                    <button className="btn subtle sm" onClick={() => setEditing(row.address)}>
                      edit
                    </button>
                    <button
                      className="btn subtle sm danger"
                      onClick={() => deleteLabel.mutate(row.id)}
                    >
                      delete
                    </button>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <section>
        <div className="mb-3 flex items-center gap-3">
          <h2 className="text-[15px] font-semibold text-ink">Famous wallets</h2>
          <input
            className="text-input ml-auto max-w-xs rounded-lg border border-border-strong bg-card px-3 py-1.5 text-[13px] text-ink outline-none focus:border-neo"
            placeholder="Filter by name, address, category…"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          />
        </div>
        {famous.isPending ? (
          <div className="skeleton-card">
            <div className="skel-line w-2/3" />
            <div className="skel-line w-1/2" />
          </div>
        ) : famousFiltered.length === 0 ? (
          <div className="state-card">
            <div className="title">Nothing matches</div>
            <div className="sub">The curated list grows over time.</div>
          </div>
        ) : (
          <div className="overflow-hidden rounded-card border border-border bg-card shadow-rest">
            <ul>
              {famousFiltered.map((row) => (
                <li
                  key={row.address}
                  className="flex items-center gap-3 border-b border-hairline px-4 py-2.5 last:border-b-0"
                >
                  <span className={`pill cat-${row.category}`}>{row.category}</span>
                  <span className="text-[13px] font-medium text-ink">{row.label}</span>
                  <AddressLink address={row.address} />
                  {row.notes && (
                    <span className="min-w-0 flex-1 truncate text-[12px] text-ink-4">
                      {row.notes}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {editing && (
        <LabelEditor
          address={editing}
          onClose={() => setEditing(null)}
          onSaved={() => setEditing(null)}
        />
      )}
    </div>
  );
}
