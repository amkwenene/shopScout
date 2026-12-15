import { Link } from 'react-router-dom';
import { cn } from '../../lib/utils';
import { SITE } from '../../lib/constants';

export default function Logo({ onDark = false, to = '/', className, showTagline = true }) {
  return (
    <Link to={to} className={cn('group inline-flex items-center gap-2.5 rounded-lg', className)} aria-label={`${SITE.name} home`}>
      <span className="relative inline-flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-brand-500 to-brand-800 shadow-md ring-1 ring-white/20 transition group-hover:scale-105">
        <svg viewBox="0 0 40 40" className="h-10 w-10" aria-hidden="true">
          <circle cx="17.5" cy="17.5" r="8.5" fill="none" stroke="#fbbf24" strokeWidth="3.4" />
          <path d="M24 24l8 8" stroke="#fbbf24" strokeWidth="4" strokeLinecap="round" />
          <path d="M14 17.8l2.6 2.7 4.8-5.8" fill="none" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span className={cn('text-xl font-extrabold tracking-tight', onDark ? 'text-white' : 'text-brand-950')}>
          Shop<span className={onDark ? 'text-accent-300' : 'text-brand-600'}>Scout</span>
        </span>
        {showTagline && (
          <span className={cn('mt-1 hidden text-[10px] font-semibold uppercase tracking-[0.18em] sm:block', onDark ? 'text-brand-200/80' : 'text-slate-500')}>
            Find it. Click it. Buy it.
          </span>
        )}
      </span>
    </Link>
  );
}
