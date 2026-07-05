import type {
  Balance,
  Nep17BalanceRecord,
  Nep17BalancesResult,
  Nep17TransferRecord,
  Nep17TransfersResult,
  Transfer,
} from './types.ts';

function toTransfer(record: Nep17TransferRecord, sent: boolean): Transfer {
  const system = record.transferaddress === null;
  return {
    direction: system ? (sent ? 'burn' : 'mint') : sent ? 'out' : 'in',
    counterparty: record.transferaddress,
    assetHash: record.assethash,
    rawAmount: record.amount,
    timestampMs: record.timestamp,
    blockIndex: record.blockindex,
    notifyIndex: record.transfernotifyindex,
    txHash: record.txhash,
  };
}

/** Merge sent+received into one newest-first list. */
export function normalizeTransfers(result: Nep17TransfersResult): Transfer[] {
  const all = [
    ...result.sent.map((r) => toTransfer(r, true)),
    ...result.received.map((r) => toTransfer(r, false)),
  ];
  all.sort(
    (a, b) => b.timestampMs - a.timestampMs || b.notifyIndex - a.notifyIndex,
  );
  return all;
}

function toBalance(record: Nep17BalanceRecord): Balance {
  // decimals arrives as a string on current nodes; tolerate both.
  const decimals =
    record.decimals === undefined || record.decimals === null
      ? null
      : Number(record.decimals);
  return {
    assetHash: record.assethash,
    rawAmount: record.amount,
    lastUpdatedBlock: record.lastupdatedblock,
    decimals: decimals !== null && Number.isFinite(decimals) ? decimals : null,
    symbol: record.symbol ?? null,
    name: record.name ?? null,
  };
}

export function normalizeBalances(result: Nep17BalancesResult): Balance[] {
  return result.balance.map(toBalance);
}
