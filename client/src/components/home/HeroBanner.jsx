import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, BadgeCheck, MousePointerClick, ShieldCheck, Sparkles, Store } from 'lucide-react';
import SearchBar from '../products/SearchBar';

const QUICK_SEARCHES = ['Smart TV', 'Cordless Drill', 'Air Fryer', 'Office Desk'];

export default function HeroBanner() {
  const navigate = useNavigate();

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-brand-950 via-brand-900 to-brand-700 text-white">
      <div className="absolute inset-0 bg-hero-grid opacity-70" aria-hidden="true" />
      <div className="absolute -left-24 top-10 h-80 w-80 rounded-full bg-brand-500/30 blur-3xl" aria-hidden="true" />
      <div className="absolute -right-20 bottom-0 h-96 w-96 rounded-full bg-accent-400/20 blur-3xl" aria-hidden="true" />
      <div className="absolute right-1/3 top-1/2 h-64 w-64 rounded-full bg-cyan-400/10 blur-3xl" aria-hidden="true" />

      <div className="container-page relative grid items-center gap-10 py-10 sm:py-14 lg:grid-cols-12 lg:gap-8 lg:py-20">
        <div className="lg:col-span-7">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-brand-50 backdrop-blur">
            <Sparkles className="h-3.5 w-3.5 text-accent-300" aria-hidden="true" />
            Smarter shopping starts here
          </span>

          <h1 className="mt-5 max-w-2xl text-balance text-3xl font-extrabold leading-[1.1] tracking-tight text-white sm:text-5xl lg:text-[3.4rem]">
            Everything you need.{' '}
            <span className="relative inline-block text-accent-300">
              One place to find it.
              <svg className="absolute -bottom-2 left-0 h-2.5 w-full text-accent-400/70" viewBox="0 0 240 12" preserveAspectRatio="none" aria-hidden="true">
                <path d="M2 9C50 2 150 2 238 8" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
              </svg>
            </span>
          </h1>

          <p className="mt-6 max-w-xl text-sm leading-7 text-brand-100/85 sm:text-base">
            Discover standout products across electronics, tools, furniture, kitchen, garden, fashion and more. Compare your options and buy directly from
            trusted South African stores — Makro and Leroy Merlin.
          </p>

          <div className="mt-7 max-w-2xl">
            <SearchBar
              id="hero-search"
              size="hero"
              placeholder="What are you looking for? Try “air fryer” or “drill”…"
              onSearch={(query) => navigate(query ? `/products?search=${encodeURIComponent(query)}` : '/products')}
            />
            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
              <span className="font-semibold text-brand-200/75">Popular:</span>
              {QUICK_SEARCHES.map((term) => (
                <Link
                  key={term}
                  to={`/products?search=${encodeURIComponent(term)}`}
                  className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5 font-semibold text-brand-50 transition hover:border-accent-300/60 hover:bg-white/15 hover:text-white"
                >
                  {term}
                </Link>
              ))}
            </div>
          </div>

          <dl className="mt-8 grid max-w-xl grid-cols-1 gap-3 text-sm sm:grid-cols-3">
            {[
              { icon: Store, label: '2 trusted partner stores' },
              { icon: ShieldCheck, label: 'No mark-up, no middleman' },
              { icon: MousePointerClick, label: 'Buy securely at the store' },
            ].map(({ icon: Icon, label }) => (
              <div key={label} className="flex items-center gap-2.5 text-brand-100/85">
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10 text-accent-300">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <dt className="sr-only">Benefit</dt>
                <dd className="text-xs font-semibold leading-4">{label}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Hero visual */}
        <div className="relative mx-auto w-full max-w-sm sm:max-w-md lg:col-span-5 lg:max-w-none">
          <div className="absolute -inset-8 rounded-full bg-white/10 blur-3xl" aria-hidden="true" />
          <div className="relative mx-auto grid max-w-md grid-cols-[1.08fr_0.92fr] items-center gap-3 sm:gap-4">
            <Link
              to="/product/samsung-55-smart-tv"
              className="block -rotate-2 overflow-hidden rounded-3xl bg-white p-2.5 shadow-2xl ring-1 ring-slate-900/10 transition duration-300 hover:rotate-0 hover:scale-[1.03]"
            >
              <img
                src="/images/seed/samsung-55-smart-tv-1.svg"
                alt="Samsung 55 inch Smart TV"
                width="1200"
                height="900"
                className="aspect-[4/3] w-full rounded-2xl object-cover"
                fetchPriority="high"
              />
              <div className="px-1.5 pb-1 pt-2.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-brand-600">Featured pick</p>
                <p className="mt-0.5 text-sm font-extrabold leading-tight text-slate-900">Samsung 55&quot; Smart TV</p>
                <div className="mt-2.5 flex items-center justify-between gap-2">
                  <span className="rounded-lg bg-brand-950 px-2.5 py-1 text-xs font-extrabold text-white">R8 999</span>
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-accent-400 text-brand-950">
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </div>
              </div>
            </Link>

            <div className="flex flex-col gap-3 sm:gap-4">
              <div className="flex -rotate-1 items-center gap-2.5 rounded-2xl bg-white/10 px-3 py-2.5 text-white ring-1 ring-white/15 backdrop-blur">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-400/20 text-emerald-300">
                  <BadgeCheck className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-brand-200/80">Compare</p>
                  <p className="text-xs font-extrabold">2 stores, one click</p>
                </div>
              </div>

              <Link
                to="/product/bosch-drill"
                className="block rotate-2 overflow-hidden rounded-2xl bg-white p-2 shadow-xl ring-1 ring-slate-900/10 transition duration-300 hover:rotate-0 hover:scale-[1.03]"
              >
                <img
                  src="/images/seed/bosch-drill-1.svg"
                  alt="Bosch Drill"
                  width="1200"
                  height="900"
                  className="aspect-[4/3] w-full rounded-xl object-cover"
                />
                <div className="px-1.5 pb-1 pt-2">
                  <p className="truncate text-xs font-extrabold text-slate-900">Bosch Drill</p>
                  <p className="mt-0.5 text-[11px] font-bold text-brand-700">Makro &amp; Leroy Merlin</p>
                </div>
              </Link>

              <Link
                to="/products?sort=popular"
                className="inline-flex rotate-1 items-center justify-center gap-1.5 rounded-2xl bg-accent-400 px-3.5 py-3 text-xs font-extrabold text-brand-950 shadow-xl transition hover:scale-[1.03] hover:bg-accent-300 sm:text-sm"
              >
                See what’s popular
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
