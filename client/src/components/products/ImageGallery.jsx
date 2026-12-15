import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Expand } from 'lucide-react';
import { cn } from '../../lib/utils';

export default function ImageGallery({ product }) {
  const images = useMemo(() => {
    const list = [product.image, ...(product.galleryImages || [])].filter(Boolean);
    return [...new Set(list)];
  }, [product.image, product.galleryImages]);

  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    setActiveIndex(0);
  }, [product.id]);

  const safeIndex = Math.min(activeIndex, Math.max(images.length - 1, 0));
  const goPrev = () => setActiveIndex((index) => (index - 1 + images.length) % images.length);
  const goNext = () => setActiveIndex((index) => (index + 1) % images.length);

  return (
    <div className="space-y-3 sm:space-y-4">
      <div className="group relative aspect-[4/3] overflow-hidden rounded-3xl border border-slate-200/80 bg-slate-100 shadow-card">
        <img
          key={images[safeIndex]}
          src={images[safeIndex]}
          alt={`${product.name} — image ${safeIndex + 1} of ${images.length}`}
          width="1200"
          height="900"
          className="h-full w-full animate-fade-in object-cover"
          decoding="async"
          onError={(event) => {
            event.currentTarget.onerror = null;
            event.currentTarget.src = '/favicon.svg';
            event.currentTarget.className = 'h-full w-full object-contain p-16 opacity-40';
          }}
        />

        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              className="absolute left-3 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-700 shadow-md ring-1 ring-slate-900/5 backdrop-blur transition hover:bg-white hover:text-brand-700 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
              aria-label="Show previous image"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={goNext}
              className="absolute right-3 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-700 shadow-md ring-1 ring-slate-900/5 backdrop-blur transition hover:bg-white hover:text-brand-700 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
              aria-label="Show next image"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
            <span className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 rounded-full bg-slate-950/65 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur">
              <Expand className="h-3.5 w-3.5" aria-hidden="true" />
              {safeIndex + 1} / {images.length}
            </span>
          </>
        )}
      </div>

      {images.length > 1 && (
        <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-5 sm:gap-3" role="list" aria-label="Product image gallery">
          {images.map((image, index) => (
            <button
              key={image}
              type="button"
              role="listitem"
              onClick={() => setActiveIndex(index)}
              aria-label={`Show image ${index + 1}: ${product.name}`}
              aria-current={index === safeIndex ? 'true' : undefined}
              className={cn(
                'aspect-[4/3] overflow-hidden rounded-xl border-2 bg-slate-100 transition',
                index === safeIndex
                  ? 'border-brand-600 ring-2 ring-brand-500/20'
                  : 'border-transparent opacity-75 hover:border-brand-300 hover:opacity-100',
              )}
            >
              <img src={image} alt="" width="300" height="225" loading="lazy" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
