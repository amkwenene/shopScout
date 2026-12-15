import { Link } from 'react-router-dom';
import { ArrowRight, Mail, ShieldCheck } from 'lucide-react';
import { SITE, SOCIAL_LINKS } from '../../lib/constants';
import { useCategories } from '../../api/queries';
import Logo from '../ui/Logo';

function SocialIcon({ name }) {
  const common = { className: 'h-4 w-4', fill: 'currentColor', 'aria-hidden': true, viewBox: '0 0 24 24' };
  if (name === 'facebook') {
    return (
      <svg {...common}>
        <path d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.87.25-1.46 1.5-1.46h1.6V4.46A21 21 0 0 0 14.28 4.3c-2.32 0-3.9 1.42-3.9 4.02v2.18H7.8v3h2.58V21h3.12Z" />
      </svg>
    );
  }
  if (name === 'instagram') {
    return (
      <svg {...common} fill="none" stroke="currentColor" strokeWidth="1.8">
        <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
        <circle cx="12" cy="12" r="3.8" />
        <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
      </svg>
    );
  }
  if (name === 'x') {
    return (
      <svg {...common}>
        <path d="M17.8 3h3.1l-6.8 7.8L22 21h-6.3l-4.9-6.4L5 21H1.9l7.3-8.3L2 3h6.4l4.4 5.9L17.8 3Zm-1.1 16.2h1.7L7.5 4.7H5.7l11 14.5Z" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <path d="M6.5 8.8H3.6V21h2.9V8.8ZM5 7.4a1.7 1.7 0 1 0 0-3.4 1.7 1.7 0 0 0 0 3.4ZM21 14.1c0-3.3-1.8-4.9-4.2-4.9-1.9 0-2.8 1.1-3.3 1.8V8.8H10.6V21h2.9v-6.5c0-1.7.6-2.7 2-2.7 1.3 0 1.9.9 1.9 2.7V21H21v-6.9Z" />
    </svg>
  );
}

export default function Footer() {
  const { data: categories = [] } = useCategories();
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto bg-brand-950 text-brand-100">
      <div className="container-page py-12 sm:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <Logo onDark />
            <p className="mt-4 max-w-sm text-sm leading-6 text-brand-200/80">
              ShopScout is a free product discovery service. We bring together standout products from trusted South African retailers so you can compare
              and buy directly from the store you prefer.
            </p>
            <div className="mt-5 flex items-center gap-2">
              {SOCIAL_LINKS.map((social) => (
                <a
                  key={social.name}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`ShopScout on ${social.name}`}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-white/5 text-brand-100 ring-1 ring-white/10 transition hover:bg-accent-400 hover:text-brand-950"
                >
                  <SocialIcon name={social.icon} />
                </a>
              ))}
            </div>
            <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-white/10 bg-white/5 p-3.5 text-xs leading-5 text-brand-100/80">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent-300" aria-hidden="true" />
              <span>We never process payments. Every purchase is completed securely on the partner store’s website.</span>
            </div>
          </div>

          <div className="lg:col-span-2">
            <h2 className="text-sm font-bold uppercase tracking-[0.14em] text-white">Explore</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {[
                { to: '/products', label: 'All products' },
                { to: '/products?featured=true', label: 'Featured' },
                { to: '/products?sort=newest', label: 'Latest arrivals' },
                { to: '/products?sort=popular', label: 'Popular now' },
                { to: '/products?store=both', label: 'Compare stores' },
              ].map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="text-brand-200/80 transition hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h2 className="text-sm font-bold uppercase tracking-[0.14em] text-white">Categories</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {categories.map((category) => (
                <li key={category.id}>
                  <Link to={`/products?category=${category.slug}`} className="text-brand-200/80 transition hover:text-white">
                    {category.name}
                  </Link>
                </li>
              ))}
              {categories.length === 0 && <li className="text-brand-200/60">Browse our categories</li>}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h2 className="text-sm font-bold uppercase tracking-[0.14em] text-white">Company & legal</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {[
                { to: '/about', label: 'About us' },
                { to: '/contact', label: 'Contact' },
                { to: '/terms', label: 'Terms of use' },
                { to: '/privacy', label: 'Privacy policy' },
              ].map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="text-brand-200/80 transition hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <a href={`mailto:${SITE.email}`} className="inline-flex items-center gap-1.5 text-brand-200/80 transition hover:text-white">
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  Email us
                </a>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h2 className="text-sm font-bold uppercase tracking-[0.14em] text-white">Our partners</h2>
            <div className="mt-4 space-y-2.5">
              <a
                href="https://www.makro.co.za"
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between rounded-xl bg-white/5 px-3.5 py-3 text-sm font-bold text-white ring-1 ring-white/10 transition hover:bg-white/10"
              >
                <span className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-makro" aria-hidden="true" />
                  Makro
                </span>
                <ArrowRight className="h-4 w-4 text-brand-200 transition group-hover:translate-x-0.5 group-hover:text-accent-300" aria-hidden="true" />
              </a>
              <a
                href="https://www.leroymerlin.co.za"
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between rounded-xl bg-white/5 px-3.5 py-3 text-sm font-bold text-white ring-1 ring-white/10 transition hover:bg-white/10"
              >
                <span className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-leroy" aria-hidden="true" />
                  Leroy Merlin
                </span>
                <ArrowRight className="h-4 w-4 text-brand-200 transition group-hover:translate-x-0.5 group-hover:text-accent-300" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-page flex flex-col gap-3 py-5 text-xs text-brand-200/65 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} {SITE.name}. All rights reserved.</p>
          <p className="max-w-2xl sm:text-right">
            Prices, ratings and availability are indicative and may change on partner websites. Makro and Leroy Merlin are trademarks of their respective
            owners. {SITE.name} is an independent product discovery platform.
          </p>
        </div>
      </div>
    </footer>
  );
}
