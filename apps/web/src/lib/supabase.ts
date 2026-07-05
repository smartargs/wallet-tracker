import { createClient, type SupabaseClient } from '@supabase/supabase-js';

import type { Database } from '../../../../supabase/db-types.gen';

let client: SupabaseClient<Database> | null = null;

/** Chain features work without Supabase; account features check this first. */
export function isSupabaseConfigured(): boolean {
  return Boolean(import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY);
}

export function getSupabase(): SupabaseClient<Database> {
  if (client) return client;

  const url = import.meta.env.VITE_SUPABASE_URL;
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error(
      'Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY. ' +
        'Copy apps/web/.env.example to apps/web/.env.local and fill it in.',
    );
  }

  // Sessions persist: watchlists, labels and investigations are per-account.
  client = createClient<Database>(url, anonKey, {
    auth: { persistSession: true, autoRefreshToken: true },
  });
  return client;
}
