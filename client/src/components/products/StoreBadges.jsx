import { Store } from 'lucide-react';
import { cn } from '../../lib/utils';

export default function StoreBadges({ product, className }) {
  const hasMakro = Boolean(product?.makroUrl);
  const hasLeroy = Boolean(product?.leroyMerlinUrl);
  if (!hasMakro && !hasLeroy) return null;

  return (
    <div className={cn('flex flex-wrap items-center gap-1.5', className)}>
      {hasMakro && (
        <span className="chip bg-makro-light text-makro-dark ring-1 ring-inset ring-makro/15">
          <Store className="h-3 w-3" aria-hidden="true" />
          Makro
        </span>
      )}
      {hasLeroy && (
        <span className="chip bg-leroy-light text-leroy-dark ring-1 ring-inset ring-leroy/15">
          <Store className="h-3 w-3" aria-hidden="true" />
          Leroy Merlin
        </span>
      )}
    </div>
  );
}
