create extension if not exists pg_cron with schema extensions;
create extension if not exists pg_net  with schema extensions;

-- Invoke an edge function with the service-role bearer. Reads the base URL
-- and key from vault secrets; no-ops with a notice when they are unset so
-- local dev without configured secrets stays quiet.
create or replace function private.invoke(fn_name text, payload jsonb default '{}'::jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  base_url    text;
  service_key text;
begin
  select decrypted_secret into base_url
    from vault.decrypted_secrets
   where name = 'functions_base_url';

  select decrypted_secret into service_key
    from vault.decrypted_secrets
   where name = 'service_role_key';

  if base_url is null or base_url = ''
     or service_key is null or service_key = '' then
    raise notice
      'private.invoke(%): vault secrets missing — skipping',
      fn_name;
    return;
  end if;

  perform net.http_post(
    url     := base_url || '/' || fn_name,
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || service_key
    ),
    body                  := payload,
    timeout_milliseconds  := 1500000
  );
end;
$$;

revoke all on function private.invoke(text, jsonb) from public;
grant execute on function private.invoke(text, jsonb) to service_role;


do $$
declare
  v_jobid bigint;
begin
  select jobid into v_jobid from cron.job where jobname = 'wallet-tracker-poller';
  if v_jobid is not null then perform cron.unschedule(v_jobid); end if;
  perform cron.schedule(
    'wallet-tracker-poller',
    '*/5 * * * *',
    $cron$ select private.invoke('poll-watchlists'); $cron$
  );
end$$;
