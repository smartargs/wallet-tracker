import { createClient, type SupabaseClient } from '@supabase/supabase-js';

import type { Database } from '../../db-types.gen.ts';

// Loose-typed so edge-fn calls work against tables/views that the currently
// regenerated db-types.gen.ts hasn't caught up with. The browser-side typed
// client (lib/supabase.ts) keeps its narrow Database parameter for tables.
// deno-lint-ignore no-explicit-any
type LooseDatabase = any;

export type Db = SupabaseClient<LooseDatabase>;

export function createServiceClient(): Db {
  const url = Deno.env.get('SUPABASE_URL');
  const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !key) {
    throw new Error('SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY missing from env');
  }
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { 'x-application': 'wallet-tracker-functions' } },
  }) as unknown as Db;
}
