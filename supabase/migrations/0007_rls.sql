-- Grants + row-level security. Default privileges were revoked in 0001, so
-- every grant here is explicit.

-- Reference tables: world-readable, written only via migrations/service role.
do $$
declare
  t text;
  reference_tables text[] := array['tokens','famous_labels'];
begin
  foreach t in array reference_tables loop
    execute format('grant select on public.%I to anon, authenticated', t);
  end loop;
end
$$;

-- User-owned tables: full CRUD for authenticated (scoped by policies below).
-- activity_events gets no insert/delete grant — rows are poller-written and
-- kept until pruned server-side; users only read and mark seen.
do $$
declare
  t text;
  user_tables text[] := array['wallet_labels','watchlists','watchlist_items'];
begin
  foreach t in array user_tables loop
    execute format(
      'grant select, insert, update, delete on public.%I to authenticated',
      t
    );
  end loop;
end
$$;

grant select, update on public.activity_events to authenticated;

alter table public.tokens            enable row level security;
alter table public.famous_labels     enable row level security;
alter table public.wallet_labels     enable row level security;
alter table public.watchlists        enable row level security;
alter table public.watchlist_items   enable row level security;
alter table public.activity_events   enable row level security;

-- RLS on, zero policies: deny-by-default for everyone but service_role.
alter table private.poll_state       enable row level security;


create policy read_tokens on public.tokens
  for select to anon, authenticated
  using (true);

create policy read_famous_labels on public.famous_labels
  for select to anon, authenticated
  using (true);

create policy wallet_labels_self on public.wallet_labels
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy watchlists_self on public.watchlists
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy watchlist_items_self on public.watchlist_items
  for all to authenticated
  using (watchlist_id in (
    select id from public.watchlists where user_id = (select auth.uid())
  ))
  with check (watchlist_id in (
    select id from public.watchlists where user_id = (select auth.uid())
  ));

create policy activity_events_self_select on public.activity_events
  for select to authenticated
  using (user_id = (select auth.uid()));

create policy activity_events_self_update on public.activity_events
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));


do $$
declare
  t text;
  all_public_tables text[] := array[
    'tokens','famous_labels','wallet_labels',
    'watchlists','watchlist_items','activity_events'
  ];
  all_private_tables text[] := array['poll_state'];
begin
  foreach t in array all_public_tables loop
    execute format(
      'grant select, insert, update, delete on public.%I to service_role', t
    );
  end loop;
  foreach t in array all_private_tables loop
    execute format(
      'grant select, insert, update, delete on private.%I to service_role', t
    );
  end loop;
end
$$;

grant usage on all sequences in schema public  to service_role;
grant usage on all sequences in schema private to service_role;

alter default privileges in schema public
  grant select, insert, update, delete on tables to service_role;
alter default privileges in schema public
  grant usage on sequences to service_role;
alter default privileges in schema private
  grant select, insert, update, delete on tables to service_role;
alter default privileges in schema private
  grant usage on sequences to service_role;

grant usage on schema private to service_role;
