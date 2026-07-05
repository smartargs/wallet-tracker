import { afterEach, describe, expect, it, vi } from 'vitest';

import { scriptHashToAddress } from '../../../../supabase/functions/_shared/neo/address.ts';
import {
  normalizeBalances,
  normalizeTransfers,
} from '../../../../supabase/functions/_shared/neo/nep17.ts';
import {
  getAllNep17Transfers,
  getNep17Transfers,
  rpcCall,
  RpcError,
} from '../../../../supabase/functions/_shared/neo/rpc.ts';
import type {
  Nep17BalancesResult,
  Nep17TransferRecord,
  Nep17TransfersResult,
} from '../../../../supabase/functions/_shared/neo/types.ts';

function rpcOk(result: unknown): Response {
  return new Response(JSON.stringify({ jsonrpc: '2.0', id: 1, result }), {
    headers: { 'content-type': 'application/json' },
  });
}

function rpcErr(code: number, message: string): Response {
  return new Response(JSON.stringify({ jsonrpc: '2.0', id: 1, error: { code, message } }), {
    headers: { 'content-type': 'application/json' },
  });
}

function record(overrides: Partial<Nep17TransferRecord> = {}): Nep17TransferRecord {
  return {
    timestamp: 1_783_236_507_293,
    assethash: '0xef4073a0f2b305a38ec4050e4d3d28bc40ea63f5',
    transferaddress: 'NgZg2GCEbTmJHJpRjkJbtzZQEym9nTDCkh',
    amount: '72',
    blockindex: 11_256_723,
    transfernotifyindex: 0,
    txhash: '0x1d13c5eb91a75d9485ef7748d53946ce2e12ecdb3edae8a41b4161413ae0aa60',
    ...overrides,
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('rpcCall', () => {
  it('fails over to the next endpoint on network error', async () => {
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new TypeError('network down'))
      .mockResolvedValueOnce(rpcOk({ ok: true }));
    vi.stubGlobal('fetch', fetchMock);

    const result = await rpcCall<{ ok: boolean }>(['https://a', 'https://b'], 'getversion', []);
    expect(result).toEqual({ ok: true });
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls[1][0]).toBe('https://b');
  });

  it('fails over on RPC-level errors (node missing the plugin)', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(rpcErr(-32601, 'Method not found'))
      .mockResolvedValueOnce(rpcOk({ ok: true }));
    vi.stubGlobal('fetch', fetchMock);

    const result = await rpcCall(['https://a', 'https://b'], 'getnep17transfers', []);
    expect(result).toEqual({ ok: true });
  });

  it('throws the last error when all endpoints fail', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(rpcErr(-32601, 'Method not found')));
    await expect(rpcCall(['https://a'], 'x', [])).rejects.toBeInstanceOf(RpcError);
  });
});

describe('getNep17Transfers', () => {
  it('sends [address, start, end] without pagination', async () => {
    const fetchMock = vi.fn().mockResolvedValue(rpcOk({ address: 'N', sent: [], received: [] }));
    vi.stubGlobal('fetch', fetchMock);

    await getNep17Transfers(['https://a'], 'Naddr', { startTimeMs: 1, endTimeMs: 2 });
    const body = JSON.parse(fetchMock.mock.calls[0][1].body as string);
    expect(body.params).toEqual(['Naddr', 1, 2]);
  });

  it('appends NeoGo limit/page when requested', async () => {
    const fetchMock = vi.fn().mockResolvedValue(rpcOk({ address: 'N', sent: [], received: [] }));
    vi.stubGlobal('fetch', fetchMock);

    await getNep17Transfers(['https://a'], 'Naddr', {
      startTimeMs: 1,
      endTimeMs: 2,
      limit: 100,
      page: 3,
    });
    const body = JSON.parse(fetchMock.mock.calls[0][1].body as string);
    expect(body.params).toEqual(['Naddr', 1, 2, 100, 3]);
  });
});

describe('getAllNep17Transfers', () => {
  it('accumulates pages until a short page arrives', async () => {
    const full: Nep17TransfersResult = {
      address: 'N',
      sent: [record()],
      received: [record({ transferaddress: null })],
    };
    const short: Nep17TransfersResult = { address: 'N', sent: [record()], received: [] };
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(rpcOk(full))
      .mockResolvedValueOnce(rpcOk(short));
    vi.stubGlobal('fetch', fetchMock);

    const { result, truncated } = await getAllNep17Transfers(
      ['https://a'],
      'N',
      { startTimeMs: 0, endTimeMs: 10 },
      { pageSize: 2, maxRecords: 100 },
    );
    expect(truncated).toBe(false);
    expect(result.sent).toHaveLength(2);
    expect(result.received).toHaveLength(1);
    const page1 = JSON.parse(fetchMock.mock.calls[1][1].body as string);
    expect(page1.params).toEqual(['N', 0, 10, 2, 1]);
  });

  it('flags truncation at the record cap', async () => {
    const full: Nep17TransfersResult = {
      address: 'N',
      sent: [record(), record()],
      received: [],
    };
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation(() => Promise.resolve(rpcOk(full))),
    );

    const { truncated } = await getAllNep17Transfers(
      ['https://a'],
      'N',
      { startTimeMs: 0, endTimeMs: 10 },
      { pageSize: 2, maxRecords: 4 },
    );
    expect(truncated).toBe(true);
  });
});

describe('normalizeTransfers', () => {
  it('maps directions including mint/burn and sorts newest first', () => {
    const result: Nep17TransfersResult = {
      address: 'N',
      sent: [
        record({ timestamp: 100, transferaddress: 'Ncounterparty' }),
        record({ timestamp: 300, transferaddress: null }),
      ],
      received: [
        record({ timestamp: 200, transferaddress: 'Ncounterparty' }),
        record({ timestamp: 400, transferaddress: null }),
      ],
    };
    const transfers = normalizeTransfers(result);
    expect(transfers.map((t) => t.direction)).toEqual(['mint', 'burn', 'in', 'out']);
    expect(transfers.map((t) => t.timestampMs)).toEqual([400, 300, 200, 100]);
  });
});

describe('normalizeBalances', () => {
  it('coerces string decimals and tolerates missing metadata', () => {
    const result: Nep17BalancesResult = {
      address: 'N',
      balance: [
        {
          assethash: '0xd2a4cff31913016155e38e474a2c06d08be276cf',
          amount: '10000000000000000',
          lastupdatedblock: 0,
          decimals: '8',
          symbol: 'GAS',
          name: 'GasToken',
        },
        {
          assethash: '0xabc4cff31913016155e38e474a2c06d08be276cf',
          amount: '5',
          lastupdatedblock: 12,
        },
      ],
    };
    const balances = normalizeBalances(result);
    expect(balances[0]).toMatchObject({ decimals: 8, symbol: 'GAS' });
    expect(balances[1]).toMatchObject({ decimals: null, symbol: null, name: null });
  });
});

describe('scriptHashToAddress', () => {
  it('matches live-verified conversions', async () => {
    await expect(scriptHashToAddress('0x48c40d4666f93408be1bef038b6722404d9a4c2a')).resolves.toBe(
      'NPmdLGJN47EddqYcxixdGMhtkr7Z5w4Aos',
    );
    await expect(scriptHashToAddress('0xef4073a0f2b305a38ec4050e4d3d28bc40ea63f5')).resolves.toBe(
      'NiHURyS83nX2mpxtA7xq84cGxVbHojj5Wc',
    );
  });

  it('rejects non-hash input', async () => {
    await expect(scriptHashToAddress('NotAHash')).rejects.toThrow();
  });
});
