// Deep links into Dora (COZ's explorer) for out-of-app verification.
const DORA_BASE = 'https://dora.coz.io';

export function doraAddressUrl(address: string): string {
  return `${DORA_BASE}/address/neo3/mainnet/${address}`;
}

export function doraTxUrl(txHash: string): string {
  return `${DORA_BASE}/transaction/neo3/mainnet/${txHash}`;
}

export function doraContractUrl(scriptHash: string): string {
  return `${DORA_BASE}/contract/neo3/mainnet/${scriptHash}`;
}
