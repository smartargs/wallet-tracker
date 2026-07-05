import type { LabelCategory } from '@/data/types';

// Built-in Neo N3 known-address directory — the baseline label set that works
// without any backend. Contracts appear under both their 0x script hash (in
// balances/assets) and their derived N3 address form (as transfer
// counterparties), so both are listed. Research verified 2026-07-05: every
// address base58check-validated and confirmed live on-chain; exchange
// attributions from Neo's official statements, exchange notice timelines and
// on-chain clustering. The famous_labels DB table can extend/override this
// list once Supabase is configured.

export type KnownAddress = {
  value: string; // N3 address or 0x contract hash
  label: string;
  category: Exclude<LabelCategory, 'user'>;
};

export const KNOWN_ADDRESSES: readonly KnownAddress[] = [
  // ── native token contracts ────────────────────────────────────────────
  { value: '0xef4073a0f2b305a38ec4050e4d3d28bc40ea63f5', label: 'NEO Token', category: 'contract' },
  { value: 'NiHURyS83nX2mpxtA7xq84cGxVbHojj5Wc', label: 'NEO Token', category: 'contract' },
  { value: '0xd2a4cff31913016155e38e474a2c06d08be276cf', label: 'GAS Token', category: 'contract' },
  { value: 'NepwUjd9GhqgNkrfXaxj9mmsFhFzGoFuWM', label: 'GAS Token', category: 'contract' },

  // ── exchanges ─────────────────────────────────────────────────────────
  {
    value: 'NUqLhf1p1vQyP2KJjMcEwmdEBPnbCGouVp',
    label: 'Binance hot wallet',
    category: 'exchange',
  },
  { value: 'NNQ7K2a7YBujyKeRjxPjAg2tdJcMtSz3J5', label: 'Binance reserve', category: 'exchange' },
  { value: 'NUigF1Wgqmjb2LZAeTvPtchAAwPcSGkrgF', label: 'Binance staking', category: 'exchange' },
  {
    value: 'NcScdqRaoE6DVzvGDBAnias9GTivdWfrDf',
    label: 'BinanceStaking1 node',
    category: 'exchange',
  },
  {
    value: 'NZGbJEdb2hXvX8RJXQq7saVj7qvHmWYKmi',
    label: 'BinanceStaking node (retired)',
    category: 'exchange',
  },
  { value: 'NhWXj9JfCsF4X6v5ahzHrRH8PQHnrfB8FT', label: 'Upbit custody', category: 'exchange' },
  {
    value: 'NN2JGGD2NU1UnZa9Qv8tJCTM1n6XsVg6RH',
    label: 'Upbit former custody',
    category: 'exchange',
  },
  {
    value: 'NLA4gJ8K4UHqqHMUfdFC36L9w7wbHze1Th',
    label: 'Upbit N3 migration wallet',
    category: 'exchange',
  },

  // ── Neo Foundation / governance ───────────────────────────────────────
  {
    value: 'NVg7LjGcUSrgxgjX3zEgqaksfMaiS8Z6e1',
    label: 'Neo Foundation fund',
    category: 'foundation',
  },
  {
    value: 'NZeAarn3UMCqNsTymTMF2Pn6X7Yw3GhqDv',
    label: 'Neo Foundation NF1 node',
    category: 'foundation',
  },
  {
    value: 'NXBhD662PnMFHZ1jJnreVTx71tdmqtrjL9',
    label: 'Neo Foundation NF2 node',
    category: 'foundation',
  },
  {
    value: 'Nhvpo1kz1iv8KuBB1KGAbUxHet4V1Gzz4u',
    label: 'Neo Foundation NF3 node',
    category: 'foundation',
  },
  {
    value: 'NYz4EgdsM1ATNedAbxFJw499kDBWhc8uut',
    label: 'Neo Foundation NF4 node',
    category: 'foundation',
  },
  {
    value: 'NXsJYaejf5EFrFgSuPp4XUXajQ8BXUVoN8',
    label: 'Neo Foundation NF5 node',
    category: 'foundation',
  },
  {
    value: 'NV17k94y5JS4mBjETmeKyHs3y3kxEfiRsM',
    label: 'Neo Foundation NF6 node',
    category: 'foundation',
  },
  {
    value: 'NTE8wUDSXVk7oqbG1kZKTxSPX5Xj2nsLjd',
    label: 'Neo Foundation NF7 node',
    category: 'foundation',
  },
  { value: 'NYKMfwzN1PdFK4i172zUWPXjWDBzCg1YrV', label: 'NGD1 node', category: 'foundation' },
  { value: 'NSLuC9wGAkTaHYC87mXR4xynLcitGBwRbN', label: 'NGD2 node', category: 'foundation' },
  { value: 'NfiCaZsXmDZHy4LHoZXGdLdz9yeUhTFGw9', label: 'NGD3 node', category: 'foundation' },
  { value: 'NXMSUhKfia45bxbiRGbzBgcbRmAvSGL96s', label: 'NGD4 node', category: 'foundation' },
  { value: 'NPquVHzfCCQS8mXSovmJ39SofzUsBYZpsN', label: 'NGD5 node', category: 'foundation' },
  { value: 'NdtjAqrUnk1fcnfGLfsi3TNdz5ejAJJ6QQ', label: 'NGD6 node', category: 'foundation' },
  { value: 'NNTw7SisSeQrTizGD74HUfwm5JSWKsr3po', label: 'NGD7 node', category: 'foundation' },
  { value: 'NSkSDp2FjS4G3ngP5Rryi77qa6yWFuR8LK', label: 'NGD8 node', category: 'foundation' },
  {
    value: 'NV96QgerjXNmu4jLdMW4ZWkhySVMYX52Ex',
    label: 'Neo Legacy→N3 migration payout',
    category: 'foundation',
  },

  // ── NeoBurger ─────────────────────────────────────────────────────────
  {
    value: '0x48c40d4666f93408be1bef038b6722404d9a4c2a',
    label: 'NeoBurger bNEO',
    category: 'contract',
  },
  { value: 'NPmdLGJN47EddqYcxixdGMhtkr7Z5w4Aos', label: 'NeoBurger bNEO', category: 'contract' },
  {
    value: '0x7fb4e2ee78537d1629c904f0f929303da5fe83e2',
    label: 'NeoBurger BurgerAgent0',
    category: 'contract',
  },
  {
    value: 'NgZg2GCEbTmJHJpRjkJbtzZQEym9nTDCkh',
    label: 'NeoBurger BurgerAgent0',
    category: 'contract',
  },
  {
    value: 'NaqNz8kAYezSMUnK6CZxduc7oFxDaYZeCb',
    label: 'NeoBurger council node',
    category: 'dapp',
  },

  // ── GhostMarket ───────────────────────────────────────────────────────
  {
    value: '0xcc638d55d99fc81295daccbaf722b84f179fb9c4',
    label: 'GhostMarket trading',
    category: 'contract',
  },
  {
    value: 'Ndr9zZP9R2bzHN62skQMEpQufLYuGXBucV',
    label: 'GhostMarket trading',
    category: 'contract',
  },
  {
    value: '0x577a51f7d39162c9de1db12a6b319c848e4c54e5',
    label: 'GhostMarket NFT',
    category: 'contract',
  },
  {
    value: '0x9b049f1283515eef1d3f6ac610e1595ed25ca3e9',
    label: 'GhostMarket GM token',
    category: 'contract',
  },
  {
    value: 'Nc8EimiHubCEX329XAnVFsS15yzwdnRYj1',
    label: 'GhostMarket council node',
    category: 'dapp',
  },

  // ── Flamingo ──────────────────────────────────────────────────────────
  {
    value: '0xf0151f528127558851b39c2cd8aa47da7418ab28',
    label: 'Flamingo FLM',
    category: 'contract',
  },
  { value: 'NPd1BMZBetu5dRSNeAd3G2MdT63SHTF5Kt', label: 'Flamingo FLM', category: 'contract' },
  {
    value: '0xf970f4ccecd765b63732b821775dc38c25d74f23',
    label: 'Flamingo SwapRouter',
    category: 'contract',
  },
  {
    value: 'NP8gUsxdF7TdEjS9rVie9x5GPp6KFHDSZp',
    label: 'Flamingo SwapRouter',
    category: 'contract',
  },
  {
    value: '0xfb75a5314069b56e136713d38477f647a13991b4',
    label: 'Flamingo SwapFactory',
    category: 'contract',
  },
  {
    value: '0xf8465c7a0700c8ee0bfdb932c7586b66938f90d2',
    label: 'Flamingo Wrapper',
    category: 'contract',
  },
  { value: 'Nf7LGJaCrhD7EvWiyNZLaYoJwoN9LBP77m', label: 'Flamingo Wrapper', category: 'contract' },
  { value: 'NhUHywGfUYevMjtbpRDDgGBgkwzYiGD9W9', label: 'Flamingo council node', category: 'dapp' },
  {
    value: 'NNKXKPsXkVCCc7ZaaNBuvYpdQ5QugVEvHf',
    label: 'Flamingo council node 2',
    category: 'dapp',
  },

  // ── bridges — funds leaving here cross chains ─────────────────────────
  {
    value: '0x5ba6c543c5a86a85e9ab3f028a4ad849b924fab9',
    label: 'Poly Network Bridge (CCMC)',
    category: 'bridge',
  },
  {
    value: 'NcsKrWuDZ1viezV7ZZRqanuarANyHBXexH',
    label: 'Poly Network Bridge (CCMC)',
    category: 'bridge',
  },
  {
    value: '0x385501cb0288b2953db767b0dc971478539456cb',
    label: 'Poly Network lock proxy',
    category: 'bridge',
  },
  {
    value: 'NeT85LegV3eNQCJjLjhUSgsTxuXcfra2bp',
    label: 'Poly Network lock proxy',
    category: 'bridge',
  },
  {
    value: '0xf8328398c4c8e77b6c5843f5e404be0170d5012e',
    label: 'Poly Network fee wrapper',
    category: 'bridge',
  },
  {
    value: 'NQ7ETzQqh7d3EEHZUQF9doPA2Kadp4rrmv',
    label: 'Poly Network fee wrapper',
    category: 'bridge',
  },
  {
    value: '0xbb19cfc864b73159277e1fd39694b3fd5fc613d2',
    label: 'Neo X Bridge',
    category: 'bridge',
  },
  { value: 'Nf4kn2P7X9bdwvu4KXfrGW4aZALBeKYH2n', label: 'Neo X Bridge', category: 'bridge' },

  // ── native system contracts ──
  {
    value: '0xfffdc93764dbaddd97c48f252a53ea4643faa3fd',
    label: 'ContractManagement',
    category: 'contract',
  },
  {
    value: 'Nj36aekV3CLybZQJ5NfjYoFgRXEzhV9GtS',
    label: 'ContractManagement',
    category: 'contract',
  },
  { value: '0xacce6fd80d44e1796aa0c2c625e9e4e0ce39efc0', label: 'StdLib', category: 'contract' },
  { value: 'NdW7WHg1K4bDeNiBSdPchdvvFvTCUFJgXH', label: 'StdLib', category: 'contract' },
  { value: '0x726cb6e0cd8628a1350a611384688911ab75f51b', label: 'CryptoLib', category: 'contract' },
  { value: 'NNToUmdQBe5n8o53BTzjTFAnSEcpouyy3B', label: 'CryptoLib', category: 'contract' },
  {
    value: '0xda65b600f7124ce6c79950c1772a36403104f2be',
    label: 'LedgerContract',
    category: 'contract',
  },
  { value: 'NdKbVo9EQNus6YH3CkKWGSWghGpxKCYLoU', label: 'LedgerContract', category: 'contract' },
  {
    value: '0xcc5e4edd9f5f8dba8bb65734541df7a1c081c67b',
    label: 'PolicyContract',
    category: 'contract',
  },
  { value: 'NXCS6rAgYY2ofNJiZFinQrKkffub6RYfcd', label: 'PolicyContract', category: 'contract' },
  {
    value: '0x49cf4e5378ffcd4dec034fd98a174c5491e395e2',
    label: 'RoleManagement',
    category: 'contract',
  },
  { value: 'Nga3TaLE2wfATqxw8A1CsULd4PmaZq7aTe', label: 'RoleManagement', category: 'contract' },
  {
    value: '0xfe924b7cfe89ddd271abaf7210a80a7e11178758',
    label: 'OracleContract',
    category: 'contract',
  },
  { value: 'NTz4UrybSL4C7HSfaVpXV6hcsWTkks8Nrj', label: 'OracleContract', category: 'contract' },
  { value: '0xc1e14f19c3e60d0b9244d06dd7ba9b113135ec3b', label: 'Notary', category: 'contract' },
  { value: 'NRNp25VPHahL3umVxBcMLuEENGZR9cHxtc', label: 'Notary', category: 'contract' },
  { value: '0x156326f25b1b5d839a4d326aeaa75383c9563ac1', label: 'Treasury', category: 'contract' },
  { value: 'NdXfVF9xyWU6wMFKaT2iodJMftjho3NGaL', label: 'Treasury', category: 'contract' },
  // ── NeoBurger vote-custody agents (github.com/neoburger/code README) ──
  {
    value: '0x837e1e5e4133cd9fb1ea47afe5ec699aed60b86a',
    label: 'NeoBurger BurgerAgent1',
    category: 'contract',
  },
  {
    value: 'NVeFgwZM3f6J9oHCXjSEU5NpDdqmiizUpw',
    label: 'NeoBurger BurgerAgent1',
    category: 'contract',
  },
  {
    value: '0x6c1a002394d57fa48349e12f83cca95b5c1c5f01',
    label: 'NeoBurger BurgerAgent2',
    category: 'contract',
  },
  {
    value: 'NL3DoMtQVkSj23eg1WS1Qbp1mrbDbfDAV4',
    label: 'NeoBurger BurgerAgent2',
    category: 'contract',
  },
  {
    value: '0x64a93c07145d3361a5299c63d32795ebc687d82b',
    label: 'NeoBurger BurgerAgent3',
    category: 'contract',
  },
  {
    value: 'NPuodoJaigykeAiEjYZwv21AUjcHYAMg9Z',
    label: 'NeoBurger BurgerAgent3',
    category: 'contract',
  },
  {
    value: '0x38844e806adb7a4ec6d396fbabe908361c600e87',
    label: 'NeoBurger BurgerAgent4',
    category: 'contract',
  },
  {
    value: 'NYE5dUXknshTNqXavC87CpSuZZgDhaKex8',
    label: 'NeoBurger BurgerAgent4',
    category: 'contract',
  },
  {
    value: '0xf1656deda84d1a3db210898d28a5b3bf3e525031',
    label: 'NeoBurger BurgerAgent5',
    category: 'contract',
  },
  {
    value: 'NQQiWyXDfjc3NgGBCdW5Yi2n76xBy1Rbun',
    label: 'NeoBurger BurgerAgent5',
    category: 'contract',
  },
  {
    value: '0xb775dd0fb0f00d0a917e42893dc824e08313e933',
    label: 'NeoBurger BurgerAgent6',
    category: 'contract',
  },
  {
    value: 'NQeSrxcpNjUydmcN8UaXTUgmMS67M755Sa',
    label: 'NeoBurger BurgerAgent6',
    category: 'contract',
  },
  {
    value: '0xf14aeb323b9143334ad76c001b8f9c3541f1c93b',
    label: 'NeoBurger BurgerAgent7',
    category: 'contract',
  },
  {
    value: 'NRN6yH5Lfd744U9jgY4DjqZ4xejQcRZfnJ',
    label: 'NeoBurger BurgerAgent7',
    category: 'contract',
  },
  {
    value: '0x8a10ae24a13a9abc83c83d78538961d604170c4f',
    label: 'NeoBurger BurgerAgent8',
    category: 'contract',
  },
  {
    value: 'NT7w3w42pyCFWqMU4ywN7mLfkZ4YCrRo4s',
    label: 'NeoBurger BurgerAgent8',
    category: 'contract',
  },
  {
    value: '0x6d397bdfa00a2eb2ab5a8e5af524c8f7388840d8',
    label: 'NeoBurger BurgerAgent9',
    category: 'contract',
  },
  {
    value: 'NfdQSxiz5mjHspPL6R44TusjRMY18g9n7s',
    label: 'NeoBurger BurgerAgent9',
    category: 'contract',
  },
  {
    value: '0xe4eb3f85deb5d5bc49236f163a7b1ef88ce6d6e8',
    label: 'NeoBurger BurgerAgent10',
    category: 'contract',
  },
  {
    value: 'Nh97PpEonNcmyYG7HXvgcw4BxWZnmzoAnj',
    label: 'NeoBurger BurgerAgent10',
    category: 'contract',
  },
  {
    value: '0x8975c5d74808a0e0b2007e02f6554be9edb21d3e',
    label: 'NeoBurger BurgerAgent11',
    category: 'contract',
  },
  {
    value: 'NRaQfAhvTepDyFDsZCVRPwrBKhNMsUGiP9',
    label: 'NeoBurger BurgerAgent11',
    category: 'contract',
  },
  {
    value: '0xaf5535ede2b49669dd661e4bc3996af517e79e93',
    label: 'NeoBurger BurgerAgent12',
    category: 'contract',
  },
  {
    value: 'NZNWsi4jf7NpmhCrvggkb1ENXe5XoK5jKb',
    label: 'NeoBurger BurgerAgent12',
    category: 'contract',
  },
  {
    value: '0xf46de0ccb33e37a8cc15e5eff3654a3b9b503dea',
    label: 'NeoBurger BurgerAgent13',
    category: 'contract',
  },
  {
    value: 'NhGWksmDQnAjvZJbXsMQcY9pHveLPqX9sp',
    label: 'NeoBurger BurgerAgent13',
    category: 'contract',
  },
  {
    value: '0xc944d919d1d078c46b4758074a59a8671282241b',
    label: 'NeoBurger BurgerAgent14',
    category: 'contract',
  },
  {
    value: 'NNPVAZZP8RfjNJqc4o82e8niQMNXetB2vy',
    label: 'NeoBurger BurgerAgent14',
    category: 'contract',
  },
  {
    value: '0xb59b140ab990df29e0a1881e70ba06f2c5029dda',
    label: 'NeoBurger BurgerAgent15',
    category: 'contract',
  },
  {
    value: 'NfqtasvtbNb6F7QvLNUiy6hXxWaBtZMcDn',
    label: 'NeoBurger BurgerAgent15',
    category: 'contract',
  },
  {
    value: '0x03b5e3aa83799806d7fb455629360bed00aefec1',
    label: 'NeoBurger BurgerAgent16',
    category: 'contract',
  },
  {
    value: 'NdbihEbAxM1TP4UpaS9QkogASc1Ny5xaoD',
    label: 'NeoBurger BurgerAgent16',
    category: 'contract',
  },
  {
    value: '0x75ba3217434420966c267ba1d5a092b18b4f7f9a',
    label: 'NeoBurger BurgerAgent17',
    category: 'contract',
  },
  {
    value: 'NZzsm15LKpqU8vpKr5A6gW2V5QnzYbrf3a',
    label: 'NeoBurger BurgerAgent17',
    category: 'contract',
  },
  {
    value: '0xde03aacd17a6c5563c057a94b5ec9e9732343df6',
    label: 'NeoBurger BurgerAgent18',
    category: 'contract',
  },
  {
    value: 'NiMxjU55iqAEe675LRZ3QWXZdv8N6xKihL',
    label: 'NeoBurger BurgerAgent18',
    category: 'contract',
  },
  {
    value: '0xc02f4d648692191d03afc62b62d90c4a63a7fa4b',
    label: 'NeoBurger BurgerAgent19',
    category: 'contract',
  },
  {
    value: 'NSqi8sv4Tag8omNaGzC1uYB9wpLVcb5EUV',
    label: 'NeoBurger BurgerAgent19',
    category: 'contract',
  },
  {
    value: '0xab12e4fe51f4195414e46184bcd58649c00d8331',
    label: 'NeoBurger BurgerAgent20',
    category: 'contract',
  },
  {
    value: 'NQRmHvk5gjrqKiNsAN5UvS219vTWxDBXx6',
    label: 'NeoBurger BurgerAgent20',
    category: 'contract',
  },
  {
    value: '0xfce9a62aa9485b7bbb20882dee38cb9f6d8c3986',
    label: 'NeoBurger BurgerAgent21',
    category: 'contract',
  },
  {
    value: 'NY9gg1D8UJRaQLyc9FX7cWA8TYRkHNSx2d',
    label: 'NeoBurger BurgerAgent21',
    category: 'contract',
  },
  // ── named council candidates (on-chain CommitteeInfoContract registry) ──
  {
    value: 'NZ6bKQGT6mWqbXRNjX9ohAr5fVZwifWtGW',
    label: 'AxLabs (neow3j) council node',
    category: 'dapp',
  },
  { value: 'NiYfNbJXhHs9WvuP2PWR5RFR9VCjdGn69w', label: 'COZ council node', category: 'dapp' },
  {
    value: 'NZ9rkPKcDQqH6bffyYqU6yd5A2cUvuDLUw',
    label: 'Everstake council node',
    category: 'dapp',
  },
  {
    value: 'NaxjMApXDkYQc3paoyAErLsm6XWo1FUw4X',
    label: 'HashKey Cloud council node',
    category: 'dapp',
  },
  {
    value: 'NiymdbpxariiQ5kW16TnAkPdPwd9KNJUBT',
    label: 'InfStones council node',
    category: 'dapp',
  },
  {
    value: 'NSDJEoSr7ugVhJmo6vVAVcTEHahCVYHzve',
    label: 'Linkd Academy council node',
    category: 'dapp',
  },
  {
    value: 'NRpsHvG4WY6WcAZpSb58d547cSQFiBxrUS',
    label: 'MakeNeoGreatAgain council node',
    category: 'dapp',
  },
  {
    value: 'NbobgCMmKhHFfdfAfL7579W4bHrsh66wPt',
    label: 'NEXT (NeoLine) council node',
    category: 'dapp',
  },
  {
    value: 'NhkVeDbeZc6So1LbzhAt9KNH8A9yuPEhDS',
    label: 'Nash.io council node',
    category: 'exchange',
  },
  {
    value: 'NSTSntFPK36QXsjEK6oAhnPzSyfgfVA2GQ',
    label: 'Neo News Today council node',
    category: 'dapp',
  },
  {
    value: 'NTp4QmyuAqasqoeDCjAZAbMun5kjHyWvXx',
    label: 'NeoResearch council node',
    category: 'dapp',
  },
  { value: 'NSPCCpw8YmgNDYWiBfXJHRfz38NDjv6WW3', label: 'NeoSPCC council node', category: 'dapp' },
  { value: 'NhWxcoEc9qtmnjsTLF1fVF6myJ5MZZhSMK', label: 'R3E council node', category: 'dapp' },
  { value: 'NZWWneZw9ucujrXUQvV6fLtENmn8xvKZ3u', label: 'Red4Sec council node', category: 'dapp' },
  {
    value: 'NSZunX9DXXvdMrjQqQWqGAMvgNTPsbhQ2L',
    label: 'Switcheo Labs council node',
    category: 'dapp',
  },
  {
    value: 'Nj39M97Rk2e23JiULBBMQmvpcnKaRHqxFf',
    label: 'The Neo Order council node',
    category: 'dapp',
  },
  {
    value: 'NhRDsXGjsdbzXNTpA4tRfHPRgCE3GRk6Cg',
    label: 'chainnode council node',
    category: 'dapp',
  },
  { value: 'NhMvRrhBnZyAwZnw8y9mHoCzwSEDmZJo2n', label: 'lazynode council node', category: 'dapp' },

  // ── impostors observed on mainnet ─────────────────────────────────────
  {
    value: '0xb249c1c038545a9e9d223f54accd85e457e4909e',
    label: 'Fake GAS token',
    category: 'scam',
  },
];

export const KNOWN_ADDRESS_BY_VALUE: ReadonlyMap<string, KnownAddress> = new Map(
  KNOWN_ADDRESSES.map((entry) => [entry.value, entry]),
);
