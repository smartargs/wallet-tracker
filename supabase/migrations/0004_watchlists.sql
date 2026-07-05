create table public.watchlists (
  id          bigint generated always as identity primary key,
  user_id     uuid not null references auth.users (id) on delete cascade,
  name        text not null check (char_length(name) between 1 and 80),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index watchlists_user_idx on public.watchlists (user_id);

create trigger watchlists_updated_at
  before update on public.watchlists
  for each row execute function public.set_updated_at();

-- Per-address watch with optional alert filters. min_amount is in human
-- units (decimals already applied) to match activity_events.amount.
create table public.watchlist_items (
  id            bigint generated always as identity primary key,
  watchlist_id  bigint not null references public.watchlists (id) on delete cascade,
  address       text not null
    check (address ~ '^N[1-9A-HJ-NP-Za-km-z]{33}$'),
  note          text,
  token_hash    text check (token_hash is null or token_hash ~ '^0x[0-9a-f]{40}$'),
  min_amount    numeric check (min_amount is null or min_amount >= 0),
  direction     text not null default 'both' check (direction in ('in','out','both')),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  unique (watchlist_id, address)
);

create index watchlist_items_watchlist_idx on public.watchlist_items (watchlist_id);
create index watchlist_items_address_idx on public.watchlist_items (address);

create trigger watchlist_items_updated_at
  before update on public.watchlist_items
  for each row execute function public.set_updated_at();
