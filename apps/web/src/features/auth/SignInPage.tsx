import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';

import { getSupabase } from '@/lib/supabase';
import { useSession } from '@/lib/session';

export function SignInPage() {
  const { user, ready } = useSession();
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function sendLink(e: React.FormEvent) {
    e.preventDefault();
    setState('sending');
    setErrorMsg(null);
    const { error } = await getSupabase().auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: window.location.origin },
    });
    if (error) {
      setState('error');
      setErrorMsg(error.message);
    } else {
      setState('sent');
    }
  }

  async function signOut() {
    await getSupabase().auth.signOut();
  }

  if (ready && user) {
    return (
      <div className="page-shell">
        <div className="mx-auto mt-24 max-w-sm text-center">
          <h1 className="text-xl font-semibold text-ink">Signed in</h1>
          <p className="mt-2 text-[13px] text-ink-3">{user.email}</p>
          <div className="mt-6 flex justify-center gap-2">
            <Link to="/watchlists" className="btn primary">
              Go to watchlists
            </Link>
            <button className="btn" onClick={signOut}>
              Sign out
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-shell">
      <Helmet>
        <title>Sign in — Wallet Tracker</title>
      </Helmet>
      <div className="mx-auto mt-24 max-w-sm">
        <h1 className="text-center text-xl font-semibold text-ink">Sign in</h1>
        <p className="mt-2 text-center text-[13px] text-ink-3">
          Watchlists, labels and investigations are stored on your account. We email you a magic
          link — no password.
        </p>
        {state === 'sent' ? (
          <div className="state-card mt-8">
            <div className="title">Check your inbox</div>
            <div className="sub">We sent a sign-in link to {email.trim()}.</div>
          </div>
        ) : (
          <form onSubmit={sendLink} className="mt-8 flex flex-col gap-3">
            <div className="field">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                required
                className="text-input"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <button type="submit" className="btn primary block" disabled={state === 'sending'}>
              {state === 'sending' ? 'Sending…' : 'Send magic link'}
            </button>
            {errorMsg && <p className="text-center text-[13px] text-danger">{errorMsg}</p>}
          </form>
        )}
      </div>
    </div>
  );
}
