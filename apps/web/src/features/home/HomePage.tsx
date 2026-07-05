import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate } from 'react-router-dom';

import { isNeoAddress } from '@/lib/format';

export function HomePage() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [error, setError] = useState<string | null>(null);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const address = query.trim();
    if (!address) return;
    if (!isNeoAddress(address)) {
      setError('That does not look like a Neo N3 address (34 chars, starts with N).');
      return;
    }
    navigate(`/address/${address}`);
  }

  return (
    <div className="page-shell">
      <Helmet>
        <title>Wallet Tracker — follow the money on Neo N3</title>
      </Helmet>
      <div className="mx-auto mt-24 max-w-xl text-center">
        <h1 className="text-3xl font-bold text-ink">
          Follow the money on <span className="text-neo">Neo N3</span>
        </h1>
        <p className="mt-3 text-[14px] text-ink-3">
          Inspect any wallet, trace transfers hop by hop, label addresses and watch for new
          activity.
        </p>
        <form onSubmit={submit} className="mt-8 flex gap-2">
          <input
            className="text-input w-full rounded-lg border border-border-strong bg-card px-4 py-3 font-mono text-[13px] text-ink outline-none focus:border-neo"
            placeholder="Neo N3 address, e.g. NikhQp1aAD1YFCiwknhM5LQQebj4464bCJ"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setError(null);
            }}
            spellCheck={false}
          />
          <button type="submit" className="btn primary lg">
            Inspect
          </button>
        </form>
        {error && <p className="mt-3 text-[13px] text-danger">{error}</p>}
      </div>
    </div>
  );
}
