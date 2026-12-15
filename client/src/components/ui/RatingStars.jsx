import { Star } from 'lucide-react';
import { cn, formatRating } from '../../lib/utils';

export default function RatingStars({ value, size = 'sm', showValue = true, className }) {
  const rating = Math.max(0, Math.min(5, Number(value) || 0));
  const starSize = size === 'lg' ? 'h-5 w-5' : size === 'md' ? 'h-4 w-4' : 'h-3.5 w-3.5';
  const percentage = (rating / 5) * 100;

  if (rating <= 0) {
    return (
      <span className={cn('inline-flex items-center gap-1.5 text-xs font-medium text-slate-500', className)}>
        <Star className={cn(starSize, 'text-slate-300')} aria-hidden="true" />
        {showValue && 'No rating yet'}
      </span>
    );
  }

  return (
    <span
      className={cn('inline-flex items-center gap-1.5', className)}
      role="img"
      aria-label={`Rated ${rating.toFixed(1)} out of 5`}
    >
      <span className="relative inline-flex" aria-hidden="true">
        <span className="inline-flex gap-0.5 text-slate-200">
          {[0, 1, 2, 3, 4].map((index) => (
            <Star key={index} className={cn(starSize, 'fill-current')} />
          ))}
        </span>
        <span className="absolute inset-0 inline-flex gap-0.5 overflow-hidden text-accent-400" style={{ width: `${percentage}%` }}>
          {[0, 1, 2, 3, 4].map((index) => (
            <Star key={index} className={cn(starSize, 'shrink-0 fill-current')} />
          ))}
        </span>
      </span>
      {showValue && <span className="text-xs font-bold text-slate-700">{formatRating(rating)}</span>}
    </span>
  );
}
