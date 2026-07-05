// App-level domain types. Raw DB rows (from db-types.gen.ts) and raw RPC
// shapes (from the shared neo adapter) are mapped into these in queries.ts
// files, never used directly in components.

export type LabelCategory =
  'exchange' | 'contract' | 'bridge' | 'dapp' | 'foundation' | 'scam' | 'user';

export type AddressLabel = {
  address: string;
  label: string;
  category: LabelCategory;
  /** true when it comes from the user's own wallet_labels, not famous_labels */
  own: boolean;
};

export type TransferDirection = 'in' | 'out' | 'mint' | 'burn';
