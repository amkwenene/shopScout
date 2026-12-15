import { Link } from 'react-router-dom';
import { ArrowLeft, Compass, Search } from 'lucide-react';
import Seo from '../components/ui/Seo';

export default function NotFoundPage() {
  return (
    <>
      <Seo title="Page not found" description="The page you are looking for could not be found." path="/404" noindex />
      <section className="container-page flex min-h-[60vh] flex-col items-center justify-center py-16 text-center sm:py-24">
        <div className="relative">
          <p className="select-none text-[7rem] font-extrabold leading-none tracking-tighter text-brand-100 sm:text-[10rem]">404</p>
          <span className="absolute left-1/2 top-1/2 inline-flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-3xl bg-brand-900 text-accent-300 shadow-soft">
            <Compass className="h-9 w-9" aria-hidden="true" />
          </span>
        </div>
        <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">This page went shopping without us</h1>
        <p className="mt-3 max-w-md text-sm leading-6 text-slate-500">
          The page you are looking for does not exist, has moved, or the link may be incorrect. Let’s get you back to something useful.
        </p>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <Link to="/" className="btn btn-primary px-5 py-3">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to home
          </Link>
          <Link to="/products" className="btn btn-secondary px-5 py-3">
            <Search className="h-4 w-4" aria-hidden="true" />
            Browse products
          </Link>
        </div>
      </section>
    </>
  );
}
