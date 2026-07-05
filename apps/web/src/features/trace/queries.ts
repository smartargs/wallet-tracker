import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useSession } from '@/lib/session';
import { getSupabase, isSupabaseConfigured } from '@/lib/supabase';
import type { TraceGraph, TraceSettings } from './trace';

/** JSON-safe snapshot stored in investigations.graph. */
export type InvestigationSnapshot = {
  version: 1;
  settings: Omit<TraceSettings, 'minAmountRaw'> & { minAmountRaw: string };
  graph: TraceGraph;
};

export function snapshotOf(graph: TraceGraph, settings: TraceSettings): InvestigationSnapshot {
  return {
    version: 1,
    settings: { ...settings, minAmountRaw: settings.minAmountRaw.toString() },
    graph,
  };
}

export function settingsFromSnapshot(snap: InvestigationSnapshot): TraceSettings {
  return { ...snap.settings, minAmountRaw: BigInt(snap.settings.minAmountRaw) };
}

export type InvestigationRow = {
  id: number;
  name: string;
  root_address: string;
  graph: InvestigationSnapshot;
  updated_at: string;
};

export function useInvestigations() {
  const { user } = useSession();
  return useQuery({
    queryKey: ['investigations', user?.id],
    queryFn: async () => {
      const { data, error } = await getSupabase()
        .from('investigations')
        .select('id, name, root_address, updated_at')
        .order('updated_at', { ascending: false });
      if (error) throw new Error(error.message);
      return data;
    },
    enabled: isSupabaseConfigured() && !!user,
  });
}

export function useInvestigation(id: number | null) {
  return useQuery({
    queryKey: ['investigations', 'one', id],
    queryFn: async () => {
      const { data, error } = await getSupabase()
        .from('investigations')
        .select('id, name, root_address, graph, updated_at')
        .eq('id', id!)
        .single();
      if (error) throw new Error(error.message);
      return data as unknown as InvestigationRow;
    },
    enabled: isSupabaseConfigured() && id !== null,
  });
}

export function useSaveInvestigation() {
  const queryClient = useQueryClient();
  const { user } = useSession();
  return useMutation({
    mutationFn: async (input: {
      id: number | null;
      name: string;
      rootAddress: string;
      snapshot: InvestigationSnapshot;
    }): Promise<number> => {
      if (!user) throw new Error('Sign in to save investigations');
      if (input.id !== null) {
        const { error } = await getSupabase()
          .from('investigations')
          .update({ name: input.name, graph: input.snapshot })
          .eq('id', input.id);
        if (error) throw new Error(error.message);
        return input.id;
      }
      const { data, error } = await getSupabase()
        .from('investigations')
        .insert({
          user_id: user.id,
          name: input.name,
          root_address: input.rootAddress,
          graph: input.snapshot,
        })
        .select('id')
        .single();
      if (error) throw new Error(error.message);
      return data.id;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['investigations'] }),
  });
}

export function useDeleteInvestigation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const { error } = await getSupabase().from('investigations').delete().eq('id', id);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['investigations'] }),
  });
}
