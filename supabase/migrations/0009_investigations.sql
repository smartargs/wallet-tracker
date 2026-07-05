-- Saved detective cases: the trace graph state (nodes, edges, trace settings)
-- serialized by the client so casework survives sessions and is shareable
-- across the user's devices.
create table public.investigations (
  id            bigint generated always as identity primary key,
  user_id       uuid not null references auth.users (id) on delete cascade,
  name          text not null check (char_length(name) between 1 and 120),
  root_address  text not null,
  graph         jsonb not null default '{}'::jsonb,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index investigations_user_idx on public.investigations (user_id);

create trigger investigations_updated_at
  before update on public.investigations
  for each row execute function public.set_updated_at();

grant select, insert, update, delete on public.investigations to authenticated;

alter table public.investigations enable row level security;

create policy investigations_self on public.investigations
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
