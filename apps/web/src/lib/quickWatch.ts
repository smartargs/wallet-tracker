// One-click "Watch" from any surface that shows an address (inspector,
// trace nodes) — cross-feature, so it lives in lib like labels do.
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { useSession } from '@/lib/session';
import { getSupabase } from '@/lib/supabase';

/**
 * One-click watch from anywhere: reuses the user's first watchlist or
 * creates "My watchlist", then adds the address (ignoring duplicates).
 */
export function useQuickWatch() {
  const queryClient = useQueryClient();
  const { user } = useSession();
  return useMutation({
    mutationFn: async (address: string) => {
      if (!user) throw new Error('Sign in to watch wallets');
      const sb = getSupabase();
      const { data: lists, error: listErr } = await sb
        .from('watchlists')
        .select('id')
        .order('created_at', { ascending: true })
        .limit(1);
      if (listErr) throw new Error(listErr.message);
      let watchlistId = lists?.[0]?.id;
      if (watchlistId === undefined) {
        const { data: created, error: createErr } = await sb
          .from('watchlists')
          .insert({ user_id: user.id, name: 'My watchlist' })
          .select('id')
          .single();
        if (createErr) throw new Error(createErr.message);
        watchlistId = created.id;
      }
      const { error } = await sb
        .from('watchlist_items')
        .insert({ watchlist_id: watchlistId, address });
      if (error && !error.message.includes('duplicate')) throw new Error(error.message);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['watchlists'] }),
  });
}
