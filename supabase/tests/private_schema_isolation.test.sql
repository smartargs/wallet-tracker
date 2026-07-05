begin;

\i _helpers/auth.sql

create extension if not exists pgtap with schema extensions;

select plan(4);

set local role service_role;
insert into private.poll_state (address, last_time_ms)
values ('NPmdLGJN47EddqYcxixdGMhtkr7Z5w4Aos', 42);
reset role;

select tests.create_supabase_user('alice') \gset alice_
select tests.authenticate_as(:'alice_create_supabase_user'::uuid);

select throws_ok(
  $$ select * from private.poll_state $$,
  '42501',
  null,
  'authenticated cannot read private.poll_state'
);

select tests.as_anon();

select throws_ok(
  $$ select * from private.poll_state $$,
  '42501',
  null,
  'anon cannot read private.poll_state'
);

select tests.clear_auth();
set local role service_role;

select results_eq(
  $$ select last_time_ms::int from private.poll_state $$,
  $$ values (42) $$,
  'service_role reads poll_state'
);

select lives_ok(
  $$ update private.poll_state set last_time_ms = 43 $$,
  'service_role writes poll_state'
);

select * from finish();
rollback;
