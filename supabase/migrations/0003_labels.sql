-- Address labeling. Two layers:
--   famous_labels  — global, curated (exchanges, bridges, contracts, scams);
--                    written only via migrations / service role.
--   wallet_labels  — per-user private naming for detective work.
-- Addresses are Neo N3 base58 (N…) or a 0x contract script hash — contracts
-- appear in transfer records under either form depending on the source.

create table public.famous_labels (
  address     text primary key
    check (address ~ '^N[1-9A-HJ-NP-Za-km-z]{33}$' or address ~ '^0x[0-9a-f]{40}$'),
  label       text not null,
  category    text not null
    check (category in ('exchange','contract','bridge','dapp','foundation','scam')),
  url         text,
  notes       text,
  source      text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create trigger famous_labels_updated_at
  before update on public.famous_labels
  for each row execute function public.set_updated_at();

create table public.wallet_labels (
  id          bigint generated always as identity primary key,
  user_id     uuid not null references auth.users (id) on delete cascade,
  address     text not null
    check (address ~ '^N[1-9A-HJ-NP-Za-km-z]{33}$' or address ~ '^0x[0-9a-f]{40}$'),
  label       text not null check (char_length(label) between 1 and 80),
  color       text,
  notes       text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (user_id, address)
);

create index wallet_labels_user_idx on public.wallet_labels (user_id);

create trigger wallet_labels_updated_at
  before update on public.wallet_labels
  for each row execute function public.set_updated_at();
