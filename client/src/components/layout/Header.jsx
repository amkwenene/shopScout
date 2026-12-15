import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  ChevronRight,
  LayoutDashboard,
  LayoutGrid,
  LogOut,
  Menu,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCategories } from '../../api/queries';
import { cn } from '../../lib/utils';
import CategoryIcon from '../ui/CategoryIcon';
import Logo from '../ui/Logo';

const PRIMARY_LINKS = [
  { to: '/products?featured=true', label: 'Featured' },
  { to: '/products?sort=newest', label: 'Latest' },
  { to: '/products?sort=popular', label: 'Popular' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

function isPrimaryActive(link, location) {
  const [path, query = ''] = link.to.split('?');
  if (location.pathname !== path) return false;
  if (!query) return true;
  const current = new URLSearchParams(location.search);
  const target = new URLSearchParams(query);
  if (path === '/products') {
    // Query-based navigation links should only highlight for their own filter.
    return [...target.entries()].every(([key, value]) => current.get(key) === value) && current.get('sort') === target.get('sort');
  }
  return true;
}

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const dropdownRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAdmin, initializing, logout } = useAuth();
  const { data: categories = [], isLoading: categoriesLoading } = useCategories();

  useEffect(() => {
    setMobileOpen(false);
    setCategoriesOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!categoriesOpen) return undefined;
    const handlePointer = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) setCategoriesOpen(false);
    };
    const handleKey = (event) => {
      if (event.key === 'Escape') setCategoriesOpen(false);
    };
    document.addEventListener('mousedown', handlePointer);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handlePointer);
      document.removeEventListener('keydown', handleKey);
    };
  }, [categoriesOpen]);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKey = (event) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    document.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener('keydown', handleKey);
    };
  }, [mobileOpen]);

  const handleLogout = async () => {
    setMobileOpen(false);
    await logout();
    navigate('/');
  };

  return (
    <header className="relative z-40">
      {/* Promo strip */}
      <div className="bg-brand-950 text-brand-100">
        <div className="container-page flex items-center justify-center gap-2 py-2 text-center text-[11px] font-medium sm:text-xs">
          <ShieldCheck className="hidden h-4 w-4 shrink-0 text-accent-300 sm:block" aria-hidden="true" />
          <span>
            Discover products here, then buy securely on <span className="font-bold text-white">Makro</span> or{' '}
            <span className="font-bold text-white">Leroy Merlin</span>.
          </span>
        </div>
      </div>

      {/* Main header */}
      <div className="bg-brand-900 text-white">
        <div className="container-page flex items-center gap-3 py-3.5 sm:gap-5 sm:py-4 lg:gap-8">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="-ml-1 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-white transition hover:bg-white/10 lg:hidden"
            aria-label="Open navigation menu"
            aria-expanded={mobileOpen}
          >
            <Menu className="h-6 w-6" aria-hidden="true" />
          </button>

          <Logo onDark className="shrink-0" />

          {/* Public visitors see no account actions. Sign in / Register remain
              reachable via /login, /register and the /admin redirect. */}
          {(initializing || user) && (
            <div className="ml-auto flex shrink-0 items-center gap-2">
              {initializing ? (
                <span className="hidden h-10 w-24 animate-pulse rounded-lg bg-white/10 lg:block" aria-hidden="true" />
              ) : (
                <>
                  <div className="hidden items-center gap-1.5 lg:flex">
                    <span className="inline-flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm font-semibold text-brand-50">
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/10">
                        <User className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="max-w-[9rem] truncate">{user.username}</span>
                    </span>
                    {isAdmin && (
                      <Link
                        to="/admin"
                        className="inline-flex items-center gap-1.5 rounded-lg bg-accent-400 px-3 py-2 text-sm font-bold text-brand-950 transition hover:bg-accent-300"
                      >
                        <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                        Dashboard
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold text-brand-100 transition hover:bg-white/10 hover:text-white"
                    >
                      <LogOut className="h-4 w-4" aria-hidden="true" />
                      Sign out
                    </button>
                  </div>

                  <Link
                    to={isAdmin ? '/admin' : '/'}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-white transition hover:bg-white/10 lg:hidden"
                    aria-label={isAdmin ? 'Open admin dashboard' : 'Your account'}
                  >
                    {isAdmin ? <LayoutDashboard className="h-5 w-5" aria-hidden="true" /> : <User className="h-5 w-5" aria-hidden="true" />}
                  </Link>
                </>
              )}
            </div>
          )}
        </div>

      </div>

      {/* Category & quick navigation */}
      <div className="border-b border-slate-200 bg-white">
        <div className="container-page flex items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-1 sm:gap-2">
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setCategoriesOpen((open) => !open)}
                className="inline-flex items-center gap-2 rounded-lg px-2.5 py-3 text-sm font-bold text-brand-900 transition hover:bg-brand-50"
                aria-expanded={categoriesOpen}
                aria-haspopup="true"
              >
                <LayoutGrid className="h-4 w-4" aria-hidden="true" />
                <span className="whitespace-nowrap">All Categories</span>
                <ChevronDown className={cn('h-4 w-4 transition', categoriesOpen && 'rotate-180')} aria-hidden="true" />
              </button>

              {categoriesOpen && (
                <div className="absolute left-0 top-full z-50 mt-1 w-[min(34rem,calc(100vw-2rem))] animate-fade-up rounded-2xl border border-slate-200 bg-white p-2 shadow-soft">
                  {categoriesLoading ? (
                    <div className="grid gap-1 p-2 sm:grid-cols-2">
                      {Array.from({ length: 6 }).map((_, index) => (
                        <div key={index} className="h-11 animate-pulse rounded-xl bg-slate-100" />
                      ))}
                    </div>
                  ) : (
                    <div className="grid gap-1 sm:grid-cols-2">
                      {categories.map((category) => (
                        <Link
                          key={category.id}
                          to={`/products?category=${category.slug}`}
                          className="group flex items-center gap-3 rounded-xl px-3 py-2.5 transition hover:bg-brand-50"
                        >
                          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-700 transition group-hover:bg-brand-600 group-hover:text-white">
                            <CategoryIcon name={category.icon} className="h-[18px] w-[18px]" />
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate text-sm font-bold text-slate-800">{category.name}</span>
                            <span className="block text-xs text-slate-500">{category.productCount} products</span>
                          </span>
                          <ChevronRight className="ml-auto h-4 w-4 shrink-0 text-slate-300 transition group-hover:text-brand-600" aria-hidden="true" />
                        </Link>
                      ))}
                      <Link
                        to="/products"
                        className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2.5 text-sm font-bold text-brand-800 transition hover:bg-brand-50 sm:col-span-2"
                      >
                        Browse all products
                        <ChevronRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </div>
                  )}
                </div>
              )}
            </div>

            <nav aria-label="Primary" className="hide-scrollbar flex min-w-0 items-center gap-0.5 overflow-x-auto">
              {PRIMARY_LINKS.map((link) => {
                const active = isPrimaryActive(link, location);
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'rounded-lg px-3 py-2 text-sm font-semibold transition hover:bg-brand-50 hover:text-brand-800',
                      active ? 'bg-brand-50 text-brand-800' : 'text-slate-600',
                    )}
                  >
                    <span className="whitespace-nowrap">{link.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          <Link
            to="/products?store=both"
            className="hidden shrink-0 items-center gap-1.5 text-xs font-bold text-brand-800 transition hover:text-brand-600 xl:inline-flex"
          >
            <span className="inline-flex h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />
            Compare both stores
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[80] lg:hidden">
          <button
            type="button"
            className="absolute inset-0 h-full w-full cursor-default bg-slate-950/60 backdrop-blur-sm animate-fade-in"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation menu"
            tabIndex={-1}
          />
          <aside className="absolute inset-y-0 left-0 flex w-[min(22rem,88vw)] animate-slide-in-left flex-col bg-white shadow-2xl" aria-label="Mobile navigation">
            <div className="flex items-center justify-between bg-brand-900 px-4 py-3.5">
              <Logo onDark showTagline={false} />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-white transition hover:bg-white/10"
                aria-label="Close navigation menu"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-5">
              <p className="mb-2 px-1 text-[11px] font-bold uppercase tracking-[0.18em] text-slate-400">Shop by category</p>
              <div className="space-y-1">
                {categories.map((category) => (
                  <Link
                    key={category.id}
                    to={`/products?category=${category.slug}`}
                    className="flex items-center gap-3 rounded-xl px-2.5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-brand-50 hover:text-brand-800"
                  >
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                      <CategoryIcon name={category.icon} className="h-[18px] w-[18px]" />
                    </span>
                    <span className="flex-1">{category.name}</span>
                    <span className="text-xs font-medium text-slate-400">{category.productCount}</span>
                    <ChevronRight className="h-4 w-4 text-slate-300" aria-hidden="true" />
                  </Link>
                ))}
              </div>

              <p className="mb-2 mt-6 px-1 text-[11px] font-bold uppercase tracking-[0.18em] text-slate-400">Explore</p>
              <div className="space-y-1">
                {[
                  { to: '/products', label: 'All products' },
                  { to: '/products?featured=true', label: 'Featured products' },
                  { to: '/products?sort=newest', label: 'Latest products' },
                  { to: '/products?sort=popular', label: 'Popular products' },
                  { to: '/about', label: 'About ShopScout' },
                  { to: '/contact', label: 'Contact us' },
                ].map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    className="block rounded-xl px-2.5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>

            {user && (
              <div className="border-t border-slate-200 p-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2.5 rounded-xl bg-slate-50 px-3 py-2.5">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-brand-700">
                      <User className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-slate-900">{user.username}</p>
                      <p className="truncate text-xs text-slate-500">{user.email}</p>
                    </div>
                  </div>
                  {isAdmin && (
                    <Link to="/admin" className="btn btn-primary w-full">
                      <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                      Admin dashboard
                    </Link>
                  )}
                  <button type="button" onClick={handleLogout} className="btn btn-secondary w-full">
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    Sign out
                  </button>
                </div>
              </div>
            )}
          </aside>
        </div>
      )}
    </header>
  );
}
