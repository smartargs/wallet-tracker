import { isImpostorSymbol } from '@/data/knownTokens';
import { compactAmount, formatUnits, formatUsd } from '@/lib/format';
import type { Balance } from '@/lib/neo';
import type { PriceMap } from '@/lib/prices';

type Row = {
  balance: Balance;
  amount: string | null;
  usd: number | null;
  impostor: boolean;
};

export function BalancesTable({
  balances,
  prices,
}: {
  balances: Balance[];
  prices: PriceMap | undefined;
}) {
  const rows: Row[] = balances.map((balance) => {
    const amount =
      balance.decimals === null ? null : formatUnits(balance.rawAmount, balance.decimals);
    const price = prices?.get(balance.assetHash);
    return {
      balance,
      amount,
      usd: amount !== null && price !== undefined ? Number(amount) * price : null,
      impostor: isImpostorSymbol(balance.assetHash, balance.symbol),
    };
  });
  rows.sort((a, b) => (b.usd ?? -1) - (a.usd ?? -1));
  const total = rows.reduce((sum, r) => sum + (r.usd ?? 0), 0);

  if (rows.length === 0) {
    return (
      <div className="state-card">
        <div className="title">No token balances</div>
        <div className="sub">This wallet holds no NEP-17 tokens right now.</div>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-card border border-border bg-card shadow-rest">
      <table className="w-full text-[13px]">
        <thead>
          <tr className="border-b border-border text-left text-[11px] uppercase tracking-wide text-ink-4">
            <th className="px-4 py-2.5 font-medium">Token</th>
            <th className="px-4 py-2.5 text-right font-medium">Amount</th>
            <th className="px-4 py-2.5 text-right font-medium">USD value</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ balance, amount, usd, impostor }) => (
            <tr key={balance.assetHash} className="border-b border-hairline last:border-b-0">
              <td className="px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-ink">{balance.symbol ?? '?'}</span>
                  {impostor && (
                    <span
                      className="pill cat-scam"
                      title={`Unrecognized contract reusing the ${balance.symbol} symbol: ${balance.assetHash}`}
                    >
                      impostor?
                    </span>
                  )}
                  <span className="hidden text-ink-4 sm:inline">{balance.name}</span>
                </div>
                <div className="mt-0.5 font-mono text-[10.5px] text-ink-4">{balance.assetHash}</div>
              </td>
              <td className="px-4 py-3 text-right font-mono text-ink" title={amount ?? undefined}>
                {amount !== null ? compactAmount(amount) : `${balance.rawAmount} (raw)`}
              </td>
              <td className="px-4 py-3 text-right text-ink-2">
                {usd !== null ? formatUsd(usd) : '—'}
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="border-t border-border">
            <td className="px-4 py-2.5 text-[11px] uppercase tracking-wide text-ink-4">Total</td>
            <td />
            <td className="px-4 py-2.5 text-right font-semibold text-ink">{formatUsd(total)}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
