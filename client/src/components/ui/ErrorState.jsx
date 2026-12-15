import { CircleAlert, RefreshCw } from 'lucide-react';
import { cn } from '../../lib/utils';

export default function ErrorState({ title = 'Something went wrong', message = 'We could not load this content. Please try again.', onRetry, className }) {
  return (
    <div className={cn('flex flex-col items-center justify-center rounded-2xl border border-red-100 bg-red-50/60 px-6 py-12 text-center', className)} role="alert">
      <span className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-red-100 text-red-600">
        <CircleAlert className="h-6 w-6" aria-hidden="true" />
      </span>
      <h3 className="text-base font-bold text-slate-900">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm leading-6 text-slate-600">{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn btn-secondary mt-5">
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          Try again
        </button>
      )}
    </div>
  );
}
