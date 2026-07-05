// Shared across the browser app and Deno edge functions: keep this folder
// dependency-free and env-free (rpcUrl is always a parameter), with explicit
// .ts extensions on internal imports.

export type RpcRequest = {
  jsonrpc: '2.0';
  method: string;
  params: unknown[];
  id: number;
};

export type RpcErrorShape = { code: number; message: string; data?: unknown };

export type RpcResponse<T> = {
  jsonrpc: '2.0';
  id: number;
  result?: T;
  error?: RpcErrorShape;
};

/** Raw record from getnep17transfers. Verified live against NeoGo 0.120 (2026-07). */
export type Nep17TransferRecord = {
  /** UTC milliseconds */
  timestamp: number;
  assethash: string;
  /** counterparty address; null for mint/burn/system transfers */
  transferaddress: string | null;
  /** raw integer string; apply token decimals */
  amount: string;
  blockindex: number;
  transfernotifyindex: number;
  txhash: string;
};

export type Nep17TransfersResult = {
  address: string;
  sent: Nep17TransferRecord[];
  received: Nep17TransferRecord[];
};

/** Raw record from getnep17balances. Note: decimals arrives as a STRING. */
export type Nep17BalanceRecord = {
  assethash: string;
  amount: string;
  lastupdatedblock: number;
  decimals?: string | number;
  symbol?: string;
  name?: string;
};

export type Nep17BalancesResult = {
  address: string;
  balance: Nep17BalanceRecord[];
};

/** Normalized transfer used by app + poller. */
export type Transfer = {
  direction: 'in' | 'out' | 'mint' | 'burn';
  /** the other side; null when direction is mint/burn */
  counterparty: string | null;
  assetHash: string;
  /** raw integer string */
  rawAmount: string;
  timestampMs: number;
  blockIndex: number;
  notifyIndex: number;
  txHash: string;
};

export type Balance = {
  assetHash: string;
  rawAmount: string;
  lastUpdatedBlock: number;
  decimals: number | null;
  symbol: string | null;
  name: string | null;
};
