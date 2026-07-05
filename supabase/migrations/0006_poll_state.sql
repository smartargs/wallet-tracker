-- Poller watermarks, one row per distinct watched address (shared across all
-- users watching it, so each address is polled once per cycle).
-- last_time_ms is the getnep17transfers timestamp (UTC milliseconds) of the
-- newest transfer already ingested.
create table private.poll_state (
  address         text primary key,
  last_time_ms    bigint not null default 0,
  last_polled_at  timestamptz,
  created_at      timestamptz not null default now()
);
