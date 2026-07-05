export { formatUnits, parseUnits } from '../../../../supabase/functions/_shared/neo/units.ts';

const NEO_ADDRESS_RE = /^N[1-9A-HJ-NP-Za-km-z]{33}$/;
const SCRIPT_HASH_RE = /^0x[0-9a-f]{40}$/;

export function isNeoAddress(value: string): boolean {
  return NEO_ADDRESS_RE.test(value);
}

export function isScriptHash(value: string): boolean {
  return SCRIPT_HASH_RE.test(value);
}

/** NikhQp1aAD1YFCiwknhM5LQQebj4464bCJ -> NikhQp…4bCJ */
export function shortAddress(address: string, head = 6, tail = 4): string {
  if (address.length <= head + tail + 1) return address;
  return `${address.slice(0, head)}…${address.slice(-tail)}`;
}

/** Compact display: 1234567.8 -> "1.23M", keeps small numbers exact-ish. */
export function compactAmount(value: string): string {
  const n = Number(value);
  if (!Number.isFinite(n)) return value;
  if (Math.abs(n) >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(2)}B`;
  if (Math.abs(n) >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`;
  if (Math.abs(n) >= 10_000) return `${(n / 1_000).toFixed(1)}K`;
  if (Math.abs(n) >= 1) return n.toLocaleString('en-US', { maximumFractionDigits: 4 });
  return n.toLocaleString('en-US', { maximumFractionDigits: 8 });
}

export function formatUsd(value: number): string {
  if (!Number.isFinite(value)) return '—';
  if (value !== 0 && Math.abs(value) < 0.01) return '<$0.01';
  return value.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  });
}

/** "3m ago" / "2h ago" / "5d ago"; falls back to a date past 30 days. */
export function relativeTime(timestampMs: number, nowMs = Date.now()): string {
  const diff = nowMs - timestampMs;
  if (diff < 0) return 'just now';
  const minutes = Math.floor(diff / 60_000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days <= 30) return `${days}d ago`;
  return new Date(timestampMs).toISOString().slice(0, 10);
}
