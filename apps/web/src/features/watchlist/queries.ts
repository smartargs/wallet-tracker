import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useSession } from '@/lib/session';
import { getSupabase, isSupabaseConfigured } from '@/lib/supabase';

export type WatchlistItemRow = {
  id: number;
  watchlist_id: number;
  address: string;
  note: string | null;
  token_hash: string | null;
  min_amount: number | null;
  direction: string;
};

export type WatchlistRow = {
  id: number;
  name: string;
  watchlist_items: WatchlistItemRow[];
};

export function useWatchlists() {
  const { user } = useSession();
  return useQuery({
    queryKey: ['watchlists', user?.id],
    queryFn: async () => {
      const { data, error } = await getSupabase()
        .from('watchlists')
        .select(
          'id, name, watchlist_items(id, watchlist_id, address, note, token_hash, min_amount, direction)',
        )
        .order('created_at', { ascending: true });
      if (error) throw new Error(error.message);
      return data as unknown as WatchlistRow[];
    },
    enabled: isSupabaseConfigured() && !!user,
  });
}

export function useCreateWatchlist() {
  const queryClient = useQueryClient();
  const { user } = useSession();
  return useMutation({
    mutationFn: async (name: string): Promise<number> => {
      if (!user) throw new Error('Sign in to create watchlists');
      const { data, error } = await getSupabase()
        .from('watchlists')
        .insert({ user_id: user.id, name })
        .select('id')
        .single();
      if (error) throw new Error(error.message);
      return data.id;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['watchlists'] }),
  });
}

export function useDeleteWatchlist() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const { error } = await getSupabase().from('watchlists').delete().eq('id', id);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['watchlists'] }),
  });
}

export function useAddWatchItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      watchlistId: number;
      address: string;
      note?: string | null;
      tokenHash?: string | null;
      minAmount?: number | null;
      direction?: 'in' | 'out' | 'both';
    }) => {
      const { error } = await getSupabase()
        .from('watchlist_items')
        .insert({
          watchlist_id: input.watchlistId,
          address: input.address,
          note: input.note ?? null,
          token_hash: input.tokenHash ?? null,
          min_amount: input.minAmount ?? null,
          direction: input.direction ?? 'both',
        });
      if (error) throw new Error(error.message);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['watchlists'] }),
  });
}

export function useRemoveWatchItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const { error } = await getSupabase().from('watchlist_items').delete().eq('id', id);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['watchlists'] }),
  });
}
