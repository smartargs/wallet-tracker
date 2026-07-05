-- NEP-17 token metadata cache. Seeded with pinned native/major contracts,
-- extended lazily by the poller and (via service role) by enrichment jobs.
-- Mainnet has impostor tokens reusing symbols like "GAS": `verified` marks
-- rows whose contract hash was pinned by us, never inferred from a symbol.
create table public.tokens (
  contract_hash text primary key
    check (contract_hash ~ '^0x[0-9a-f]{40}$'),
  symbol        text not null,
  decimals      int  not null default 0 check (decimals between 0 and 38),
  name          text,
  coingecko_id  text,
  verified      boolean not null default false,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create trigger tokens_updated_at
  before update on public.tokens
  for each row execute function public.set_updated_at();
