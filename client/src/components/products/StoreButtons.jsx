import { ExternalLink } from 'lucide-react';
import { trackClick } from '../../api/services';
import { cn } from '../../lib/utils';

const BASE =
  'inline-flex w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-2 font-bold transition duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 sm:px-3';

const STYLES = {
  makro: {
    active: 'bg-makro text-white shadow-sm hover:bg-makro-dark focus-visible:ring-makro',
    disabled: 'cursor-not-allowed border border-slate-200 bg-slate-100 text-slate-400',
  },
  leroy: {
    active: 'bg-leroy text-white shadow-sm hover:bg-leroy-dark focus-visible:ring-leroy',
    disabled: 'cursor-not-allowed border border-slate-200 bg-slate-100 text-slate-400',
  },
};

/**
 * The two external store actions shown on every product card and detail page.
 * Existing links open in a new tab with noopener/noreferrer and log a click;
 * unavailable stores render a genuinely disabled button instead of a dead link.
 */
export default function StoreButtons({ product, size = 'sm', className }) {
  const sizeClass = size === 'lg' ? 'py-3.5 text-sm sm:text-base' : 'py-2.5 text-[11px] min-[390px]:text-xs lg:text-[12px] xl:text-[13px]';

  const renderButton = ({ store, label, url, trackingStore }) => {
    const classes = cn(BASE, sizeClass, url ? STYLES[store].active : STYLES[store].disabled);

    if (!url) {
      return (
        <button
          type="button"
          disabled
          className={classes}
          title={`Not available on ${label}`}
          aria-label={`${product.name} is not available on ${label}`}
        >
          View on {label}
        </button>
      );
    }

    return (
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackClick(product.id, trackingStore)}
        className={classes}
        aria-label={`View ${product.name} on ${label} (opens in a new tab)`}
      >
        View on {label}
        <ExternalLink className={cn('shrink-0 opacity-80', size === 'lg' ? 'h-4 w-4' : 'h-3 w-3 sm:h-3.5 sm:w-3.5')} aria-hidden="true" />
      </a>
    );
  };

  return (
    <div className={cn('grid gap-2', className)}>
      {renderButton({ store: 'makro', label: 'Makro', url: product.makroUrl, trackingStore: 'MAKRO' })}
      {renderButton({ store: 'leroy', label: 'Leroy Merlin', url: product.leroyMerlinUrl, trackingStore: 'LEROY_MERLIN' })}
    </div>
  );
}
