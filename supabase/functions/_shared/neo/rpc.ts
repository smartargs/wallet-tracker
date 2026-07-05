import type {
  Nep17BalancesResult,
  Nep17TransfersResult,
  RpcRequest,
  RpcResponse,
} from './types.ts';

export class RpcError extends Error {
  readonly code: number | null;
  readonly endpoint: string;

  constructor(message: string, endpoint: string, code: number | null = null) {
    super(`${endpoint}: ${message}`);
    this.name = 'RpcError';
    this.code = code;
    this.endpoint = endpoint;
  }
}

export type RpcOptions = {
  timeoutMs?: number;
};

const DEFAULT_TIMEOUT_MS = 15_000;

async function callOne<T>(
  url: string,
  method: string,
  params: unknown[],
  timeoutMs: number,
): Promise<T> {
  const body: RpcRequest = { jsonrpc: '2.0', method, params, id: 1 };
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    if (!res.ok) throw new RpcError(`HTTP ${res.status}`, url);
    const json = (await res.json()) as RpcResponse<T>;
    if (json.error) throw new RpcError(json.error.message, url, json.error.code);
    if (json.result === undefined) throw new RpcError('empty result', url);
    return json.result;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * JSON-RPC call with endpoint failover: endpoints are tried in order until
 * one answers. RPC-level errors also fail over — a node without the
 * TokensTracker plugin reports "method not found" and the next node may
 * serve it fine.
 */
export async function rpcCall<T>(
  endpoints: readonly string[],
  method: string,
  params: unknown[],
  opts: RpcOptions = {},
): Promise<T> {
  if (endpoints.length === 0) throw new Error('rpcCall: no RPC endpoints configured');
  const timeoutMs = opts.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  let lastError: unknown;
  for (const url of endpoints) {
    try {
      return await callOne<T>(url, method, params, timeoutMs);
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError instanceof Error
    ? lastError
    : new Error(`rpcCall(${method}): all endpoints failed`);
}

export function getNep17Balances(
  endpoints: readonly string[],
  address: string,
  opts?: RpcOptions,
): Promise<Nep17BalancesResult> {
  return rpcCall<Nep17BalancesResult>(endpoints, 'getnep17balances', [address], opts);
}

export type TransferQuery = {
  /** UTC ms, inclusive. Always pass explicitly — nodes default to "last 7 days". */
  startTimeMs: number;
  /** UTC ms, inclusive. */
  endTimeMs: number;
  /** NeoGo extension: max records per request (node caps at 1000). */
  limit?: number;
  /** NeoGo extension: zero-based page. */
  page?: number;
};

export function getNep17Transfers(
  endpoints: readonly string[],
  address: string,
  query: TransferQuery,
  opts?: RpcOptions,
): Promise<Nep17TransfersResult> {
  const params: unknown[] = [address, query.startTimeMs, query.endTimeMs];
  if (query.limit !== undefined) {
    params.push(query.limit, query.page ?? 0);
  }
  return rpcCall<Nep17TransfersResult>(endpoints, 'getnep17transfers', params, opts);
}

type InvokeResult = {
  state: string;
  stack?: Array<{ type: string; value?: unknown }>;
};

/** Read-only contract call via invokefunction (no signers). */
export async function invokeFunction(
  endpoints: readonly string[],
  scriptHash: string,
  operation: string,
  opts?: RpcOptions,
): Promise<InvokeResult> {
  return rpcCall<InvokeResult>(endpoints, 'invokefunction', [scriptHash, operation, []], opts);
}

export type TokenMeta = { symbol: string | null; decimals: number | null };

/**
 * Resolve a NEP-17 token's symbol/decimals from the contract itself —
 * authoritative for any token, unlike explorer APIs. Returns nulls when the
 * contract faults or returns unexpected stack shapes.
 */
export async function getTokenMeta(
  endpoints: readonly string[],
  assetHash: string,
  opts?: RpcOptions,
): Promise<TokenMeta> {
  const [symbolRes, decimalsRes] = await Promise.all([
    invokeFunction(endpoints, assetHash, 'symbol', opts).catch(() => null),
    invokeFunction(endpoints, assetHash, 'decimals', opts).catch(() => null),
  ]);

  let symbol: string | null = null;
  const symbolValue = symbolRes?.state === 'HALT' ? symbolRes.stack?.[0] : undefined;
  if (symbolValue?.type === 'ByteString' && typeof symbolValue.value === 'string') {
    try {
      symbol = atob(symbolValue.value);
    } catch {
      symbol = null;
    }
  }

  let decimals: number | null = null;
  const decimalsValue = decimalsRes?.state === 'HALT' ? decimalsRes.stack?.[0] : undefined;
  if (decimalsValue?.type === 'Integer' && typeof decimalsValue.value === 'string') {
    const n = Number(decimalsValue.value);
    if (Number.isFinite(n) && n >= 0 && n <= 38) decimals = n;
  }

  return { symbol, decimals };
}

/**
 * Paginate getnep17transfers until a page comes back short (NeoGo caps each
 * response at 1000 records across sent+received). maxRecords bounds runaway
 * histories (exchange wallets); callers must treat hitting the cap as
 * "history truncated", not "complete".
 */
export async function getAllNep17Transfers(
  endpoints: readonly string[],
  address: string,
  range: { startTimeMs: number; endTimeMs: number },
  { pageSize = 1000, maxRecords = 5000 }: { pageSize?: number; maxRecords?: number } = {},
  opts?: RpcOptions,
): Promise<{ result: Nep17TransfersResult; truncated: boolean }> {
  const acc: Nep17TransfersResult = { address, sent: [], received: [] };
  let page = 0;
  for (;;) {
    const chunk = await getNep17Transfers(
      endpoints,
      address,
      { ...range, limit: pageSize, page },
      opts,
    );
    acc.sent.push(...chunk.sent);
    acc.received.push(...chunk.received);
    const got = chunk.sent.length + chunk.received.length;
    if (got < pageSize) return { result: acc, truncated: false };
    if (acc.sent.length + acc.received.length >= maxRecords) {
      return { result: acc, truncated: true };
    }
    page += 1;
  }
}
