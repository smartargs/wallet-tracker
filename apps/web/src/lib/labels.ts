// Cross-feature label data: every surface that renders an address (inspector,
// trace graph, activity feed, watchlists) joins against this map.
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { KNOWN_ADDRESSES } from '@/data/knownAddresses';
import type { AddressLabel, LabelCategory } from '@/data/types';
import { useSession } from '@/lib/session';
import { getSupabase, isSupabaseConfigured } from '@/lib/supabase';

const FAMOUS_CATEGORIES: ReadonlySet<string> = new Set([
  'exchange',
  'contract',
  'bridge',
  'dapp',
  'foundation',
  'scam',
]);

function toCategory(raw: string): LabelCategory {
  return (FAMOUS_CATEGORIES.has(raw) ? raw : 'contract') as LabelCategory;
}

export function useFamousLabels() {
  return useQuery({
    queryKey: ['labels', 'famous'],
    queryFn: async () => {
      const { data, error } = await getSupabase()
        .from('famous_labels')
        .select('address, label, category, url, notes');
      if (error) throw new Error(`famous_labels: ${error.message}`);
      return data;
    },
    enabled: isSupabaseConfigured(),
    staleTime: 60 * 60_000,
  });
}

export type WalletLabelRow = {
  id: number;
  address: string;
  label: string;
  color: string | null;
  notes: string | null;
};

export function useMyLabels() {
  const { user } = useSession();
  return useQuery({
    queryKey: ['labels', 'mine', user?.id],
    queryFn: async () => {
      const { data, error } = await getSupabase()
        .from('wallet_labels')
        .select('id, address, label, color, notes')
        .order('updated_at', { ascending: false });
      if (error) throw new Error(`wallet_labels: ${error.message}`);
      return data as WalletLabelRow[];
    },
    enabled: isSupabaseConfigured() && !!user,
  });
}

/**
 * Merged lookup, lowest to highest precedence: built-in hardcoded directory
 * (works without any backend) -> curated famous_labels from the DB -> the
 * user's own names.
 */
export function useLabelMap(): Map<string, AddressLabel> {
  const famous = useFamousLabels();
  const mine = useMyLabels();

  const map = new Map<string, AddressLabel>();
  for (const entry of KNOWN_ADDRESSES) {
    map.set(entry.value, {
      address: entry.value,
      label: entry.label,
      category: entry.category,
      own: false,
    });
  }
  for (const row of famous.data ?? []) {
    map.set(row.address, {
      address: row.address,
      label: row.label,
      category: toCategory(row.category),
      own: false,
    });
  }
  for (const row of mine.data ?? []) {
    map.set(row.address, {
      address: row.address,
      label: row.label,
      category: 'user',
      own: true,
    });
  }
  return map;
}

export function useSaveLabel() {
  const queryClient = useQueryClient();
  const { user } = useSession();
  return useMutation({
    mutationFn: async (input: { address: string; label: string; notes?: string | null }) => {
      if (!user) throw new Error('Sign in to save labels');
      const { error } = await getSupabase()
        .from('wallet_labels')
        .upsert(
          {
            user_id: user.id,
            address: input.address,
            label: input.label,
            notes: input.notes ?? null,
          },
          { onConflict: 'user_id,address' },
        );
      if (error) throw new Error(error.message);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['labels', 'mine'] }),
  });
}

export function useDeleteLabel() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const { error } = await getSupabase().from('wallet_labels').delete().eq('id', id);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['labels', 'mine'] }),
  });
}
