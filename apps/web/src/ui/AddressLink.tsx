import { Link } from 'react-router-dom';

import { shortAddress } from '@/lib/format';
import { useLabelMap } from '@/lib/labels';

/**
 * Canonical in-app address rendering: mono short form linking to the
 * inspector, with the merged label (user's own name wins over curated)
 * shown as a category-colored pill wherever one exists.
 */
export function AddressLink({ address, full = false }: { address: string; full?: boolean }) {
  const labels = useLabelMap();
  const label = labels.get(address);

  return (
    <Link to={`/address/${address}`} className="inline-flex items-center gap-1.5" title={address}>
      {label && <span className={`pill cat-${label.category}`}>{label.label}</span>}
      <span className="addr">{full ? address : shortAddress(address)}</span>
    </Link>
  );
}
