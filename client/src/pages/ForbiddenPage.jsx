import { Link } from 'react-router-dom';
import { ArrowLeft, ShieldAlert } from 'lucide-react';
import Seo from '../components/ui/Seo';

export default function ForbiddenPage() {
  return (
    <>
      <Seo title="Access denied" noindex />
      <div className="flex min-h-[60vh] items-center justify-center px-4 py-16">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-card">
          <span className="mx-auto mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
            <ShieldAlert className="h-7 w-7" aria-hidden="true" />
          </span>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-red-500">403 — Access denied</p>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900">Administrator access required</h1>
          <p className="mt-3 text-sm leading-6 text-slate-500">
            Your account does not have permission to open the admin dashboard. If you believe this is a mistake, contact the site administrator.
          </p>
          <Link to="/" className="btn btn-primary mt-6">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to ShopScout
          </Link>
        </div>
      </div>
    </>
  );
}
