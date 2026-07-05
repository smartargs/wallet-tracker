-- In-app activity feed. Rows are inserted only by the poll-watchlists edge
-- function (service role); users read their own rows and toggle `seen`.
-- notify_index disambiguates multiple transfers of the same token within one
-- transaction (maps to the RPC's transfernotifyindex).
create table public.activity_events (
  id            bigint generated always as identity primary key,
  user_id       uuid not null references auth.users (id) on delete cascade,
  watchlist_id  bigint references public.watchlists (id) on delete set null,
  address       text not null,
  tx_hash       text not null,
  notify_index  int  not null default 0,
  token_hash    text not null,
  direction     text not null check (direction in ('in','out','mint','burn')),
  amount        numeric not null,
  counterparty  text,
  block_time    timestamptz not null,
  seen          boolean not null default false,
  created_at    timestamptz not null default now(),
  unique (user_id, tx_hash, address, token_hash, notify_index)
);

create index activity_events_user_created_idx
  on public.activity_events (user_id, created_at desc);
create index activity_events_user_unseen_idx
  on public.activity_events (user_id) where not seen;

-- Live feed: RLS applies to realtime, so clients only receive their own rows.
alter publication supabase_realtime add table public.activity_events;
