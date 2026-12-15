import { ExternalLink, Search, Store } from 'lucide-react';

const STEPS = [
  {
    icon: Search,
    title: 'Find it',
    text: 'Search by name or browse categories to discover products worth a closer look.',
  },
  {
    icon: Store,
    title: 'Compare it',
    text: 'Check the price, rating, specs and which partner stores stock the product.',
  },
  {
    icon: ExternalLink,
    title: 'Buy it there',
    text: 'Tap “View on Makro” or “View on Leroy Merlin” to complete your purchase on their website.',
  },
];

export default function HowItWorks() {
  return (
    <section className="border-b border-slate-200/80 bg-white">
      <div className="container-page grid gap-6 py-8 sm:grid-cols-3 sm:gap-8 sm:py-10">
        {STEPS.map(({ icon: Icon, title, text }, index) => (
          <div key={title} className="flex items-start gap-4">
            <div className="relative shrink-0">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="absolute -right-1.5 -top-1.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-brand-900 text-[10px] font-extrabold text-white ring-2 ring-white">
                {index + 1}
              </span>
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900 sm:text-base">{title}</h2>
              <p className="mt-1 text-sm leading-6 text-slate-500">{text}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
