# wallet-tracker

Neo N3 fund-flow tracker: wallet inspector, hop-by-hop transfer tracing graph,
address labels (curated + per-user), watchlists with an in-app activity feed.
Conventions mirror the sibling `gasetta-saas` project.

## Layout

- `apps/web` — Vite + React 18 + TS strict + Tailwind (CSS-var tokens in
  `src/styles/tokens.css`, dark-first). Feature-first: `src/features/<name>/`
  holds pages, components, and a `queries.ts` with all TanStack Query hooks —
  no queries inside components. Pure logic lives in plain `.ts` siblings
  (unit-tested). Always import via the `@/` alias. Features never import
  other features.
- `supabase/` — sequentially numbered migrations (`0001_…`), RLS everywhere
  (user tables: `user_id = (select auth.uid())`; `private` schema: RLS on,
  zero policies). Edge functions under `functions/`, shared code in
  `functions/_shared/`. `db-types.gen.ts` is generated (`npm run gen:types`
  in apps/web) and committed; CI fails on drift.
- `supabase/functions/_shared/neo/` — the Neo N3 chain adapter. It is
  imported by BOTH the browser app and Deno edge functions, so it must stay
  dependency-free, env-free (rpcUrl is always a parameter), and use explicit
  `.ts` extensions in internal imports.

## Chain facts that bite

- `getnep17transfers` timestamps are UTC **milliseconds**; omitting the range
  silently defaults to the last 7 days — always pass explicit ranges.
- Use NeoGo endpoints (COZ `mainnet1-5.neo.coz.io`, NSPCC) — NGD C# seeds
  return shallow history. NeoGo supports `[addr, start, end, limit, page]`.
- `transferaddress: null` means mint/burn, not a bug.
- Amounts are raw integer strings; apply `decimals` via BigInt (`formatUnits`).
- Never key tokens on symbol (mainnet impostors exist) — contract hash only.

## Checks

```bash
cd apps/web && npm run typecheck && npm run lint && npm run test:unit
cd supabase/functions && deno check poll-watchlists/index.ts
```
