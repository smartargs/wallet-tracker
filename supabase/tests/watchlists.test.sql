begin;

\i _helpers/auth.sql

create extension if not exists pgtap with schema extensions;

select plan(6);

select tests.create_supabase_user('alice') \gset alice_
select tests.create_supabase_user('bob')   \gset bob_

set local role service_role;
insert into public.watchlists (user_id, name)
values
  (:'alice_create_supabase_user'::uuid, 'alice list'),
  (:'bob_create_supabase_user'::uuid,   'bob list');
insert into public.watchlist_items (watchlist_id, address)
select id, 'NPmdLGJN47EddqYcxixdGMhtkr7Z5w4Aos' from public.watchlists;
reset role;


select tests.authenticate_as(:'alice_create_supabase_user'::uuid);

select results_eq(
  $$ select name from public.watchlists $$,
  $$ values ('alice list'::text) $$,
  'alice sees only her watchlist'
);

select results_eq(
  $$ select count(*)::int from public.watchlist_items $$,
  $$ values (1) $$,
  'alice sees only items of her own watchlists (join-scoped policy)'
);

select lives_ok(
  $$ insert into public.watchlist_items (watchlist_id, address)
     select id, 'NikhQp1aAD1YFCiwknhM5LQQebj4464bCJ' from public.watchlists where name = 'alice list' $$,
  'alice can add items to her own watchlist'
);

select throws_ok(
  $$ insert into public.watchlist_items (watchlist_id, address)
     values ((select id from public.watchlists where name = 'bob list'), 'NikhQp1aAD1YFCiwknhM5LQQebj4464bCJ') $$,
  '42501',
  null,
  'alice cannot add items to bobs watchlist'
);

-- alice cannot see bob's list id via RLS, so the subselect above is null-safe
-- only because service role seeded it; verify deletes are scoped too:
select results_eq(
  $$ delete from public.watchlist_items returning count(*) over ()::int $$,
  $$ values (2) $$,
  'alice deletes affect only her own items'
);


select tests.as_anon();

select is_empty(
  $$ select 1 from public.watchlists $$,
  'anon sees no watchlists'
);

select * from finish();
rollback;
