import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';

import { useSession } from '@/lib/session';
import { isSupabaseConfigured } from '@/lib/supabase';
import { AddressLink } from '@/ui/AddressLink';
import { useDeleteInvestigation, useInvestigations } from './queries';

export function InvestigationsPage() {
  const { user, ready } = useSession();
  const investigations = useInvestigations();
  const deleteInvestigation = useDeleteInvestigation();

  if (!isSupabaseConfigured() || (ready && !user)) {
    return (
      <div className="page-shell">
        <div className="state-card">
          <div className="title">Sign in to keep case files</div>
          <div className="sub">
            Saved investigations restore the full trace graph.{' '}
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
        <title>Investigations — Wallet Tracker</title>
      </Helmet>
      <h1 className="mb-3 text-[15px] font-semibold text-ink">Investigations</h1>

      {investigations.isPending ? (
        <div className="skeleton-card">
          <div className="skel-line w-2/3" />
          <div className="skel-line w-1/2" />
        </div>
      ) : (investigations.data ?? []).length === 0 ? (
        <div className="state-card">
          <div className="title">No saved cases</div>
          <div className="sub">
            Run a{' '}
            <Link to="/trace" className="text-neo">
              trace
            </Link>{' '}
            and hit “Save case” to keep the graph for later.
          </div>
        </div>
      ) : (
        <div className="overflow-hidden rounded-card border border-border bg-card shadow-rest">
          <ul>
            {investigations.data!.map((row) => (
              <li
                key={row.id}
                className="flex items-center gap-3 border-b border-hairline px-4 py-3 last:border-b-0"
              >
                <Link
                  to={`/trace?inv=${row.id}`}
                  className="text-[13px] font-medium text-ink hover:text-neo"
                >
                  {row.name}
                </Link>
                <AddressLink address={row.root_address} />
                <span className="ml-auto text-[12px] text-ink-4">
                  {new Date(row.updated_at).toLocaleDateString()}
                </span>
                <button
                  className="btn subtle sm danger"
                  onClick={() => deleteInvestigation.mutate(row.id)}
                >
                  delete
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
