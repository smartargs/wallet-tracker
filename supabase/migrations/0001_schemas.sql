create extension if not exists pgcrypto;

create schema if not exists private;

grant usage on schema public to anon, authenticated;
revoke all on schema private from anon, authenticated, public;

alter default privileges in schema private
  revoke all on tables    from anon, authenticated;
alter default privileges in schema private
  revoke all on sequences from anon, authenticated;
alter default privileges in schema private
  revoke all on functions from anon, authenticated;

alter default privileges in schema public
  revoke all on tables    from anon, authenticated;
alter default privileges in schema public
  revoke all on sequences from anon, authenticated;
alter default privileges in schema public
  revoke all on functions from anon, authenticated;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end
$$;
