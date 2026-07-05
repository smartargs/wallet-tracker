import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import { useMyLabels, useSaveLabel } from '@/lib/labels';
import { useSession } from '@/lib/session';
import { isSupabaseConfigured } from '@/lib/supabase';

/**
 * Small modal for naming a wallet. Rendered from anywhere an address
 * appears with a "Label" action (inspector header, trace nodes).
 */
export function LabelEditor({
  address,
  onClose,
  onSaved,
}: {
  address: string;
  onClose: () => void;
  onSaved: (label: string) => void;
}) {
  const { user, ready } = useSession();
  const myLabels = useMyLabels();
  const save = useSaveLabel();
  const existing = myLabels.data?.find((l) => l.address === address);

  const [name, setName] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    setName(existing?.label ?? '');
    setNotes(existing?.notes ?? '');
  }, [existing]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const label = name.trim();
    if (!label) return;
    await save.mutateAsync({ address, label, notes: notes.trim() || null });
    onSaved(label);
  }

  const signedOut = !isSupabaseConfigured() || (ready && !user);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      style={{ background: 'var(--overlay)' }}
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-label="Label wallet"
        className="w-full max-w-md rounded-card border border-border bg-card p-5 shadow-pop"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-[15px] font-semibold text-ink">Label this wallet</h2>
        <p className="mt-1 break-all font-mono text-[11px] text-ink-4">{address}</p>

        {signedOut ? (
          <div className="state-card mt-4">
            <div className="title">Sign in to save labels</div>
            <div className="sub">
              Labels are stored on your account so they follow you across devices.{' '}
              <Link to="/sign-in" className="text-neo">
                Sign in
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-4 flex flex-col gap-3">
            <div className="field">
              <label htmlFor="label-name">Name</label>
              <input
                id="label-name"
                className="text-input"
                placeholder="e.g. Suspect A, My cold wallet, Binance?"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={80}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="label-notes">
                Notes<span className="opt">optional</span>
              </label>
              <textarea
                id="label-notes"
                className="text-input"
                rows={2}
                placeholder="Why this wallet matters…"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
            {save.isError && (
              <p className="text-[12px] text-danger">{(save.error as Error).message}</p>
            )}
            <div className="flex justify-end gap-2">
              <button type="button" className="btn" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="btn primary" disabled={save.isPending}>
                {save.isPending ? 'Saving…' : existing ? 'Update label' : 'Save label'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
