begin;

\i _helpers/auth.sql

create extension if not exists pgtap with schema extensions;

select plan(6);

select tests.create_supabase_user('alice') \gset alice_
select tests.create_supabase_user('bob')   \gset bob_

set local role service_role;
insert into public.activity_events
  (user_id, address, tx_hash, token_hash, direction, amount, block_time)
values
  (:'alice_create_supabase_user'::uuid, 'NPmdLGJN47EddqYcxixdGMhtkr7Z5w4Aos',
   '0xaa', '0xd2a4cff31913016155e38e474a2c06d08be276cf', 'in', 1.5, now()),
  (:'bob_create_supabase_user'::uuid, 'NPmdLGJN47EddqYcxixdGMhtkr7Z5w4Aos',
   '0xbb', '0xd2a4cff31913016155e38e474a2c06d08be276cf', 'out', 2.0, now());
reset role;


select tests.authenticate_as(:'alice_create_supabase_user'::uuid);

select results_eq(
  $$ select tx_hash from public.activity_events $$,
  $$ values ('0xaa'::text) $$,
  'alice sees only her own events'
);

select throws_ok(
  $$ insert into public.activity_events
       (user_id, address, tx_hash, token_hash, direction, amount, block_time)
     values (auth.uid(), 'NPmdLGJN47EddqYcxixdGMhtkr7Z5w4Aos', '0xcc',
             '0xd2a4cff31913016155e38e474a2c06d08be276cf', 'in', 1, now()) $$,
  '42501',
  null,
  'authenticated cannot INSERT events (poller-only, grant revoked)'
);

select lives_ok(
  $$ update public.activity_events set seen = true $$,
  'alice can mark her events seen'
);

select results_eq(
  $$ select seen from public.activity_events where tx_hash = '0xaa' $$,
  $$ values (true) $$,
  'the update landed'
);

select throws_ok(
  $$ delete from public.activity_events $$,
  '42501',
  null,
  'authenticated cannot DELETE events (grant revoked)'
);


select tests.as_anon();

select is_empty(
  $$ select 1 from public.activity_events $$,
  'anon sees no events'
);

select * from finish();
rollback;
