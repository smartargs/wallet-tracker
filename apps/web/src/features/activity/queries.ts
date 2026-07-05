import { useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useSession } from '@/lib/session';
import { getSupabase, isSupabaseConfigured } from '@/lib/supabase';

export type ActivityEventRow = {
  id: number;
  address: string;
  tx_hash: string;
  token_hash: string;
  direction: string;
  amount: number;
  counterparty: string | null;
  block_time: string;
  seen: boolean;
};

export function useActivity(limit = 100) {
  const { user } = useSession();
  return useQuery({
    queryKey: ['activity', user?.id, limit],
    queryFn: async () => {
      const { data, error } = await getSupabase()
        .from('activity_events')
        .select(
          'id, address, tx_hash, token_hash, direction, amount, counterparty, block_time, seen',
        )
        .order('block_time', { ascending: false })
        .limit(limit);
      if (error) throw new Error(error.message);
      return data as ActivityEventRow[];
    },
    enabled: isSupabaseConfigured() && !!user,
  });
}

export function useUnseenCount() {
  const { user } = useSession();
  return useQuery({
    queryKey: ['activity', 'unseen', user?.id],
    queryFn: async () => {
      const { count, error } = await getSupabase()
        .from('activity_events')
        .select('id', { count: 'exact', head: true })
        .eq('seen', false);
      if (error) throw new Error(error.message);
      return count ?? 0;
    },
    enabled: isSupabaseConfigured() && !!user,
    refetchInterval: 60_000,
  });
}

export function useMarkAllSeen() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { error } = await getSupabase()
        .from('activity_events')
        .update({ seen: true })
        .eq('seen', false);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['activity'] }),
  });
}

/**
 * Live feed: Supabase Realtime pushes INSERTs on activity_events (RLS scopes
 * them to the signed-in user); any push invalidates the feed + badge queries.
 */
export function useActivityRealtime() {
  const queryClient = useQueryClient();
  const { user } = useSession();

  useEffect(() => {
    if (!isSupabaseConfigured() || !user) return;
    const channel = getSupabase()
      .channel('activity-feed')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'activity_events' }, () =>
        queryClient.invalidateQueries({ queryKey: ['activity'] }),
      )
      .subscribe();
    return () => {
      void channel.unsubscribe();
    };
  }, [queryClient, user]);
}
