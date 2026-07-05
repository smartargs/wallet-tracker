begin;

\i _helpers/auth.sql

create extension if not exists pgtap with schema extensions;

select plan(7);

select tests.create_supabase_user('alice') \gset alice_
select tests.create_supabase_user('bob')   \gset bob_

set local role service_role;
insert into public.wallet_labels (user_id, address, label)
values
  (:'alice_create_supabase_user'::uuid, 'NikhQp1aAD1YFCiwknhM5LQQebj4464bCJ', 'suspect A'),
  (:'bob_create_supabase_user'::uuid,   'NPmdLGJN47EddqYcxixdGMhtkr7Z5w4Aos', 'bobs wallet');
reset role;


select tests.authenticate_as(:'alice_create_supabase_user'::uuid);

select results_eq(
  $$ select count(*)::int from public.wallet_labels $$,
  $$ values (1) $$,
  'alice sees only her own label'
);

select results_eq(
  $$ select label from public.wallet_labels $$,
  $$ values ('suspect A'::text) $$,
  'alice sees her label, not bobs'
);

select lives_ok(
  $$ insert into public.wallet_labels (user_id, address, label)
     values (auth.uid(), 'NcsKrWuDZ1viezV7ZZRqanuarANyHBXexH', 'bridge?') $$,
  'alice can insert a label for herself'
);

select throws_ok(
  format(
    $fmt$ insert into public.wallet_labels (user_id, address, label)
          values (%L::uuid, 'NepwUjd9GhqgNkrfXaxj9mmsFhFzGoFuWM', 'planted') $fmt$,
    :'bob_create_supabase_user'
  ),
  '42501',
  null,
  'alice cannot insert a label as bob (with check)'
);

select results_eq(
  $$ update public.wallet_labels set label = 'renamed' returning count(*) over ()::int $$,
  $$ values (2) $$,
  'alice updates affect only her own rows'
);


select tests.as_anon();

select is_empty(
  $$ select 1 from public.wallet_labels $$,
  'anon sees no user labels'
);

select results_eq(
  $$ select count(*)::int > 0 from public.famous_labels $$,
  $$ values (true) $$,
  'anon can read the curated famous_labels'
);

select * from finish();
rollback;
