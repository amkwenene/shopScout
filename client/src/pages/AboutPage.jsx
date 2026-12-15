import { Link } from 'react-router-dom';
import { ArrowRight, BadgeCheck, Eye, HeartHandshake, Search, ShieldCheck, Store } from 'lucide-react';
import Seo from '../components/ui/Seo';
import PageHeader from '../components/ui/PageHeader';

const VALUES = [
  {
    icon: Eye,
    title: 'Clear and honest',
    text: 'We show indicative prices, real specifications and which store stocks each product — no hidden mark-ups or surprise fees.',
  },
  {
    icon: HeartHandshake,
    title: 'On your side',
    text: 'ShopScout is independent. We help you find the right product and point you to the official store to complete your purchase.',
  },
  {
    icon: ShieldCheck,
    title: 'Trusted stores only',
    text: 'Every external button leads to an official Makro or Leroy Merlin page, so you can shop with confidence.',
  },
];

export default function AboutPage() {
  return (
    <>
      <Seo
        title="About us"
        description="Learn how ShopScout helps South African shoppers discover products and buy directly from trusted partner stores like Makro and Leroy Merlin."
        path="/about"
      />
      <PageHeader
        eyebrow="About ShopScout"
        title="A simpler way to find what you need."
        description="ShopScout brings products from trusted South African retailers into one easy-to-browse catalogue. You discover and compare here, then buy directly from the store you trust."
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'About' }]}
      />

      <div className="container-page py-12 sm:py-16">
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            { value: '2', label: 'Trusted partner stores', icon: Store },
            { value: '6', label: 'Curated product categories', icon: Search },
            { value: '0', label: 'Extra fees added by us', icon: BadgeCheck },
          ].map(({ value, label, icon: Icon }) => (
            <div key={label} className="card flex items-center gap-4 p-5 sm:p-6">
              <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-2xl font-extrabold text-slate-900">{value}</p>
                <p className="text-sm text-slate-500">{label}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-12 grid gap-10 lg:grid-cols-2 lg:gap-16">
          <section>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-600">Why we exist</p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">Less tab-hopping. More confident choices.</h2>
            <div className="mt-4 space-y-4 text-sm leading-7 text-slate-600 sm:text-[15px]">
              <p>
                Finding the right product at the right price usually means jumping between store websites, comparing specs in one tab and prices in another.
                ShopScout simplifies that process by presenting a curated catalogue with the details that matter most.
              </p>
              <p>
                We are not a store and we do not process payments. When you find something you like, the red and green buttons take you straight to the official
                Makro or Leroy Merlin page to complete your purchase.
              </p>
              <p>
                That means the price you pay is the store’s price, your order is fulfilled by the store, and any returns or warranty claims are handled by the
                store according to its policies.
              </p>
            </div>
          </section>

          <section className="card p-6 sm:p-8">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-600">How it works</p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900">Three simple steps</h2>
            <ol className="mt-6 space-y-6">
              {[
                { title: 'Discover', text: 'Search or browse categories to find products worth a closer look.' },
                { title: 'Compare', text: 'Review descriptions, specifications, ratings, indicative prices and store availability.' },
                { title: 'Buy at the store', text: 'Click through to Makro or Leroy Merlin and complete your purchase securely on their website.' },
              ].map((step, index) => (
                <li key={step.title} className="flex gap-4">
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-900 text-sm font-extrabold text-white">{index + 1}</span>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">{step.title}</h3>
                    <p className="mt-1 text-sm leading-6 text-slate-500">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <section className="mt-14">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-600">What guides us</p>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">Our principles</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {VALUES.map(({ icon: Icon, title, text }) => (
              <div key={title} className="card p-6">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-accent-100 text-accent-600">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-base font-bold text-slate-900">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-500">{text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="relative mt-14 overflow-hidden rounded-3xl bg-brand-950 px-6 py-10 text-white sm:px-10">
          <div className="absolute inset-0 bg-hero-grid opacity-60" aria-hidden="true" />
          <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-extrabold tracking-tight text-white">Ready to start exploring?</h2>
              <p className="mt-2 text-sm leading-6 text-brand-100/80">Browse the catalogue or get in touch — we would love to hear from you.</p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link to="/products" className="btn btn-primary px-5 py-3">
                Browse products
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link to="/contact" className="inline-flex items-center justify-center rounded-lg border border-white/25 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/15">
                Contact us
              </Link>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
