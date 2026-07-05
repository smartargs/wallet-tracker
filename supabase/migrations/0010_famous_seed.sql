-- Curated reference data, verified 2026-07-05. Contracts appear in transfer
-- records under their N3 address form and in balances under their 0x script
-- hash, so each contract is seeded under both. Address forms were derived
-- with the base58check conversion validated against live bNEO activity.
-- Extend via follow-up migrations; `source` keeps provenance auditable.

insert into public.tokens (contract_hash, symbol, decimals, name, coingecko_id, verified) values
  ('0xef4073a0f2b305a38ec4050e4d3d28bc40ea63f5', 'NEO',  0, 'Neo',       'neo',              true),
  ('0xd2a4cff31913016155e38e474a2c06d08be276cf', 'GAS',  8, 'Gas',       'gas',              true),
  ('0x48c40d4666f93408be1bef038b6722404d9a4c2a', 'bNEO', 8, 'BurgerNEO', null,               true),
  ('0xf0151f528127558851b39c2cd8aa47da7418ab28', 'FLM',  8, 'Flamingo',  'flamingo-finance', true)
on conflict (contract_hash) do nothing;

insert into public.famous_labels (address, label, category, url, notes, source) values
  -- native contracts
  ('0xef4073a0f2b305a38ec4050e4d3d28bc40ea63f5', 'NEO Token', 'contract',
   'https://neo.org', 'Native NEO governance token contract', 'neo docs'),
  ('NiHURyS83nX2mpxtA7xq84cGxVbHojj5Wc', 'NEO Token', 'contract',
   'https://neo.org', 'Native NEO token contract (address form)', 'derived from contract hash'),
  ('0xd2a4cff31913016155e38e474a2c06d08be276cf', 'GAS Token', 'contract',
   'https://neo.org', 'Native GAS utility token contract', 'neo docs'),
  ('NepwUjd9GhqgNkrfXaxj9mmsFhFzGoFuWM', 'GAS Token', 'contract',
   'https://neo.org', 'Native GAS token contract (address form)', 'derived from contract hash'),

  -- NeoBurger
  ('0x48c40d4666f93408be1bef038b6722404d9a4c2a', 'NeoBurger bNEO', 'contract',
   'https://neoburger.io', 'Liquid-staked NEO (bNEO) contract', 'github.com/neoburger'),
  ('NPmdLGJN47EddqYcxixdGMhtkr7Z5w4Aos', 'NeoBurger bNEO', 'contract',
   'https://neoburger.io', 'bNEO contract (address form); NEO deposits/withdrawals flow through here',
   'derived from contract hash, verified against live activity'),

  -- Flamingo
  ('0xf0151f528127558851b39c2cd8aa47da7418ab28', 'Flamingo FLM', 'contract',
   'https://flamingo.finance', 'FLM token contract', 'flamingo price feed'),
  ('NPd1BMZBetu5dRSNeAd3G2MdT63SHTF5Kt', 'Flamingo FLM', 'contract',
   'https://flamingo.finance', 'FLM token contract (address form)', 'derived from contract hash'),

  -- bridges
  ('0x5ba6c543c5a86a85e9ab3f028a4ad849b924fab9', 'Poly Network Bridge', 'bridge',
   'https://poly.network', 'Cross-chain management contract (CCMC) on N3',
   'github.com/polynetwork/neo3-relayer config'),
  ('NcsKrWuDZ1viezV7ZZRqanuarANyHBXexH', 'Poly Network Bridge', 'bridge',
   'https://poly.network', 'Poly CCMC (address form); funds leaving here cross chains',
   'derived from contract hash'),

  -- impostors observed on mainnet
  ('0xb249c1c038545a9e9d223f54accd85e457e4909e', 'Fake GAS token', 'scam',
   null, 'Impostor contract reusing the GAS symbol — not the native GAS contract',
   'observed on mainnet 2026-07-05'),

  -- ── exchanges ───────────────────────────────────────────────────────────
  ('NUqLhf1p1vQyP2KJjMcEwmdEBPnbCGouVp', 'Binance hot wallet', 'exchange',
   'https://binance.com', 'Deposit/withdrawal hot wallet (NEO, GAS, FLM)',
   'Named in Neo official statement, x.com/Neo_Blockchain/status/1907079105646092787'),
  ('NNQ7K2a7YBujyKeRjxPjAg2tdJcMtSz3J5', 'Binance reserve (attributed)', 'exchange',
   'https://binance.com', 'Cold/reserve wallet; on-chain cluster with the verified hot wallet',
   'on-chain clustering 2026-07-05'),
  ('NUigF1Wgqmjb2LZAeTvPtchAAwPcSGkrgF', 'Binance staking (attributed)', 'exchange',
   'https://binance.com', 'Votes for the BinanceStaking1 council node',
   'on-chain vote target + clustering 2026-07-05'),
  ('NcScdqRaoE6DVzvGDBAnias9GTivdWfrDf', 'BinanceStaking1 node', 'exchange',
   'https://binance.com', 'Binance Neo council/candidate node',
   'on-chain CommitteeInfoContract'),
  ('NZGbJEdb2hXvX8RJXQq7saVj7qvHmWYKmi', 'BinanceStaking node (retired)', 'exchange',
   'https://binance.com', 'Older Binance candidate node', 'on-chain CommitteeInfoContract'),
  ('NhWXj9JfCsF4X6v5ahzHrRH8PQHnrfB8FT', 'Upbit custody (attributed)', 'exchange',
   'https://upbit.com', 'Main custody wallet since Jan 2023; largest NEO holder',
   'on-chain lineage matched to Upbit notices 2156/2161'),
  ('NN2JGGD2NU1UnZa9Qv8tJCTM1n6XsVg6RH', 'Upbit former custody (attributed)', 'exchange',
   'https://upbit.com', 'Main wallet Sep 2021 – Jan 2023; cut over to current custody',
   'on-chain lineage matched to Upbit notices'),
  ('NLA4gJ8K4UHqqHMUfdFC36L9w7wbHze1Th', 'Upbit N3 migration wallet (attributed)', 'exchange',
   'https://upbit.com', 'Received the 8.1M-NEO Legacy→N3 migration payout during Upbit suspension window',
   'on-chain trace + Upbit notice timeline'),

  -- ── Neo Foundation / governance ─────────────────────────────────────────
  ('NVg7LjGcUSrgxgjX3zEgqaksfMaiS8Z6e1', 'Neo Foundation fund', 'foundation',
   'https://transparency.neo.org', 'Primary Neo Foundation fund wallet', 'transparency.neo.org'),
  ('NZeAarn3UMCqNsTymTMF2Pn6X7Yw3GhqDv', 'Neo Foundation NF1 node', 'foundation',
   'https://neo.org', null, 'on-chain CommitteeInfoContract'),
  ('NXBhD662PnMFHZ1jJnreVTx71tdmqtrjL9', 'Neo Foundation NF2 node', 'foundation',
   'https://neo.org', null, 'on-chain CommitteeInfoContract'),
  ('Nhvpo1kz1iv8KuBB1KGAbUxHet4V1Gzz4u', 'Neo Foundation NF3 node', 'foundation',
   'https://neo.org', null, 'on-chain CommitteeInfoContract'),
  ('NYz4EgdsM1ATNedAbxFJw499kDBWhc8uut', 'Neo Foundation NF4 node', 'foundation',
   'https://neo.org', null, 'on-chain CommitteeInfoContract'),
  ('NXsJYaejf5EFrFgSuPp4XUXajQ8BXUVoN8', 'Neo Foundation NF5 node', 'foundation',
   'https://neo.org', null, 'on-chain CommitteeInfoContract'),
  ('NV17k94y5JS4mBjETmeKyHs3y3kxEfiRsM', 'Neo Foundation NF6 node', 'foundation',
   'https://neo.org', null, 'on-chain CommitteeInfoContract'),
  ('NTE8wUDSXVk7oqbG1kZKTxSPX5Xj2nsLjd', 'Neo Foundation NF7 node', 'foundation',
   'https://neo.org', null, 'on-chain CommitteeInfoContract'),
  ('NYKMfwzN1PdFK4i172zUWPXjWDBzCg1YrV', 'NGD1 node', 'foundation',
   'https://neo.org', null, 'on-chain CommitteeInfoContract'),
  ('NSLuC9wGAkTaHYC87mXR4xynLcitGBwRbN', 'NGD2 node', 'foundation',
   'https://neo.org', null, 'on-chain CommitteeInfoContract'),
  ('NfiCaZsXmDZHy4LHoZXGdLdz9yeUhTFGw9', 'NGD3 node', 'foundation',
   'https://neo.org', null, 'on-chain CommitteeInfoContract'),
  ('NXMSUhKfia45bxbiRGbzBgcbRmAvSGL96s', 'NGD4 node', 'foundation',
   'https://neo.org', null, 'on-chain CommitteeInfoContract'),
  ('NPquVHzfCCQS8mXSovmJ39SofzUsBYZpsN', 'NGD5 node', 'foundation',
   'https://neo.org', null, 'on-chain CommitteeInfoContract'),
  ('NdtjAqrUnk1fcnfGLfsi3TNdz5ejAJJ6QQ', 'NGD6 node', 'foundation',
   'https://neo.org', null, 'on-chain CommitteeInfoContract'),
  ('NNTw7SisSeQrTizGD74HUfwm5JSWKsr3po', 'NGD7 node', 'foundation',
   'https://neo.org', null, 'on-chain CommitteeInfoContract'),
  ('NSkSDp2FjS4G3ngP5Rryi77qa6yWFuR8LK', 'NGD8 node', 'foundation',
   'https://neo.org', null, 'on-chain CommitteeInfoContract'),
  ('NV96QgerjXNmu4jLdMW4ZWkhySVMYX52Ex', 'Neo Legacy→N3 migration payout', 'foundation',
   'https://neo.org', 'Token-swap distributor (mass payouts, Sep–Oct 2021)',
   'on-chain behavior'),

  -- ── NeoBurger ───────────────────────────────────────────────────────────
  ('0x7fb4e2ee78537d1629c904f0f929303da5fe83e2', 'NeoBurger BurgerAgent0', 'contract',
   'https://neoburger.io', 'Vote-custody agent contract holding pooled NEO',
   'on-chain contract manifest'),
  ('NgZg2GCEbTmJHJpRjkJbtzZQEym9nTDCkh', 'NeoBurger BurgerAgent0', 'contract',
   'https://neoburger.io', 'Vote-custody agent (address form)', 'derived from contract hash'),
  ('NaqNz8kAYezSMUnK6CZxduc7oFxDaYZeCb', 'NeoBurger council node', 'dapp',
   'https://neoburger.io', 'bNEO representative council node', 'on-chain CommitteeInfoContract'),

  -- ── GhostMarket ─────────────────────────────────────────────────────────
  ('0xcc638d55d99fc81295daccbaf722b84f179fb9c4', 'GhostMarket trading', 'contract',
   'https://ghostmarket.io', 'NFT marketplace trading contract', 'on-chain contract manifest'),
  ('Ndr9zZP9R2bzHN62skQMEpQufLYuGXBucV', 'GhostMarket trading', 'contract',
   'https://ghostmarket.io', 'Trading contract (address form)', 'derived from contract hash'),
  ('0x577a51f7d39162c9de1db12a6b319c848e4c54e5', 'GhostMarket NFT', 'contract',
   'https://ghostmarket.io', 'NEP-11 collection contract', 'on-chain contract manifest'),
  ('0x9b049f1283515eef1d3f6ac610e1595ed25ca3e9', 'GhostMarket GM token', 'contract',
   'https://ghostmarket.io', null, 'on-chain contract manifest'),
  ('Nc8EimiHubCEX329XAnVFsS15yzwdnRYj1', 'GhostMarket council node', 'dapp',
   'https://ghostmarket.io', null, 'on-chain CommitteeInfoContract'),

  -- ── Flamingo ────────────────────────────────────────────────────────────
  ('0xf970f4ccecd765b63732b821775dc38c25d74f23', 'Flamingo SwapRouter', 'contract',
   'https://flamingo.finance', null, 'on-chain contract manifest'),
  ('NP8gUsxdF7TdEjS9rVie9x5GPp6KFHDSZp', 'Flamingo SwapRouter', 'contract',
   'https://flamingo.finance', 'SwapRouter (address form)', 'derived from contract hash'),
  ('0xfb75a5314069b56e136713d38477f647a13991b4', 'Flamingo SwapFactory', 'contract',
   'https://flamingo.finance', null, 'on-chain contract manifest'),
  ('0xf8465c7a0700c8ee0bfdb932c7586b66938f90d2', 'Flamingo Wrapper', 'contract',
   'https://flamingo.finance', null, 'on-chain contract manifest'),
  ('Nf7LGJaCrhD7EvWiyNZLaYoJwoN9LBP77m', 'Flamingo Wrapper', 'contract',
   'https://flamingo.finance', 'Wrapper (address form)', 'derived from contract hash'),
  ('NhUHywGfUYevMjtbpRDDgGBgkwzYiGD9W9', 'Flamingo council node', 'dapp',
   'https://flamingo.finance', null, 'on-chain CommitteeInfoContract'),
  ('NNKXKPsXkVCCc7ZaaNBuvYpdQ5QugVEvHf', 'Flamingo council node 2', 'dapp',
   'https://flamingo.finance', null, 'on-chain CommitteeInfoContract'),

  -- ── bridges (funds leaving here cross chains) ───────────────────────────
  ('0x385501cb0288b2953db767b0dc971478539456cb', 'Poly Network lock proxy', 'bridge',
   'https://poly.network', 'Holds bridged assets (bNEO, FLM, NEP)', 'deployed alongside CCMC'),
  ('NeT85LegV3eNQCJjLjhUSgsTxuXcfra2bp', 'Poly Network lock proxy', 'bridge',
   'https://poly.network', 'Lock proxy (address form)', 'derived from contract hash'),
  ('0xf8328398c4c8e77b6c5843f5e404be0170d5012e', 'Poly Network fee wrapper', 'bridge',
   'https://poly.network', null, 'on-chain contract manifest'),
  ('0xbb19cfc864b73159277e1fd39694b3fd5fc613d2', 'Neo X Bridge', 'bridge',
   'https://xdocs.ngd.network', 'Official Neo N3 ⇄ Neo X native bridge',
   'on-chain manifest + github.com/bane-labs/bridge-neo-contracts'),
  ('Nf4kn2P7X9bdwvu4KXfrGW4aZALBeKYH2n', 'Neo X Bridge', 'bridge',
   'https://xdocs.ngd.network', 'Neo X bridge (address form)', 'derived from contract hash')
on conflict (address) do nothing;
