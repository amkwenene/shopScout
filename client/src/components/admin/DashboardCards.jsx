import { cn } from '../../lib/utils';
import { CardsSkeleton } from '../ui/Skeletons';

const TONES = {
  brand: 'bg-brand-50 text-brand-700',
  violet: 'bg-violet-50 text-violet-700',
  makro: 'bg-red-50 text-red-600',
  leroy: 'bg-emerald-50 text-emerald-700',
  amber: 'bg-amber-50 text-amber-600',
};

export default function DashboardCards({ cards = [], loading = false, className }) {
  if (loading) return <CardsSkeleton count={cards.length || 4} />;

  return (
    <div className={cn('grid gap-4 sm:grid-cols-2 xl:grid-cols-4', className)}>
      {cards.map(({ label, value, hint, icon: Icon, tone = 'brand' }) => (
        <div key={label} className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card transition hover:shadow-soft">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-500">{label}</p>
              <p className="mt-2 truncate text-3xl font-extrabold tracking-tight text-slate-900">{value}</p>
            </div>
            {Icon && (
              <span className={cn('inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl', TONES[tone] || TONES.brand)}>
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
            )}
          </div>
          {hint && <p className="mt-4 text-xs font-medium text-slate-500">{hint}</p>}
        </div>
      ))}
    </div>
  );
}
