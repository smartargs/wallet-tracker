import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';

import { useActivityRealtime, useUnseenCount } from '@/features/activity/queries';
import { isNeoAddress } from '@/lib/format';
import { useSession } from '@/lib/session';
import { isSupabaseConfigured } from '@/lib/supabase';

// Everything but Trace needs Supabase (accounts); those entries hide until
// VITE_SUPABASE_URL/ANON_KEY are configured and reappear automatically.
const NAV = [
  { to: '/trace', label: 'Trace', needsAccount: false },
  { to: '/watchlists', label: 'Watchlists', needsAccount: true },
  { to: '/activity', label: 'Activity', needsAccount: true },
  { to: '/investigations', label: 'Investigations', needsAccount: true },
  { to: '/labels', label: 'Labels', needsAccount: true },
];

function AddressSearch() {
  const navigate = useNavigate();
  const [value, setValue] = useState('');
  const [invalid, setInvalid] = useState(false);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const address = value.trim();
        if (isNeoAddress(address)) {
          setValue('');
          setInvalid(false);
          navigate(`/address/${address}`);
        } else {
          setInvalid(true);
        }
      }}
    >
      <input
        className={`w-64 rounded-lg border bg-card px-3 py-1.5 font-mono text-[11.5px] text-ink outline-none transition-colors placeholder:font-sans ${
          invalid ? 'border-danger' : 'border-border-strong focus:border-neo'
        }`}
        placeholder="Jump to address…"
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          setInvalid(false);
        }}
        spellCheck={false}
        aria-label="Jump to address"
        aria-invalid={invalid}
      />
    </form>
  );
}

export function TopBar() {
  const { user, ready } = useSession();
  const unseen = useUnseenCount();
  // app-level subscription: the badge updates live on every page
  useActivityRealtime();

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-bg/90 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-page items-center gap-6 px-5">
        <Link to="/" className="flex items-baseline gap-0.5 text-[17px] font-bold text-ink">
          Wallet<span className="text-neo">Tracker</span>
        </Link>
        <nav className="flex items-center gap-1">
          {NAV.filter((item) => !item.needsAccount || isSupabaseConfigured()).map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `rounded-md px-3 py-1.5 text-[13px] font-medium ${
                  isActive ? 'bg-bg-tint text-ink' : 'text-ink-3 hover:text-ink'
                }`
              }
            >
              {item.label}
              {item.to === '/activity' && (unseen.data ?? 0) > 0 && (
                <span className="ml-1.5 inline-flex min-w-[18px] items-center justify-center rounded-pill bg-neo px-1 text-[10px] font-bold text-[#07140c]">
                  {unseen.data! > 99 ? '99+' : unseen.data}
                </span>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-3">
          <AddressSearch />
          {isSupabaseConfigured() &&
            ready &&
            (user ? (
              <span className="text-[12px] text-ink-3">{user.email}</span>
            ) : (
              <Link to="/sign-in" className="btn sm">
                Sign in
              </Link>
            ))}
        </div>
      </div>
    </header>
  );
}
