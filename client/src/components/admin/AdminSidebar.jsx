import { Link, useLocation } from 'react-router-dom';
import { BarChart3, ExternalLink, LayoutDashboard, Package, PlusCircle, ShieldCheck, Tags, X } from 'lucide-react';
import { cn } from '../../lib/utils';
import Logo from '../ui/Logo';

const NAV_ITEMS = [
  { label: 'Dashboard', to: '/admin', icon: LayoutDashboard, match: (pathname) => pathname === '/admin' || pathname === '/admin/' },
  {
    label: 'Products',
    to: '/admin/products',
    icon: Package,
    match: (pathname) => pathname === '/admin/products' || (pathname.startsWith('/admin/products/') && pathname !== '/admin/products/new'),
  },
  { label: 'Add product', to: '/admin/products/new', icon: PlusCircle, match: (pathname) => pathname === '/admin/products/new' },
  { label: 'Categories', to: '/admin/categories', icon: Tags, match: (pathname) => pathname.startsWith('/admin/categories') },
  { label: 'Analytics', to: '/admin/analytics', icon: BarChart3, match: (pathname) => pathname.startsWith('/admin/analytics') },
];

function SidebarContent({ onNavigate }) {
  const location = useLocation();

  return (
    <>
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
        <Logo onDark to="/admin" showTagline={false} />
        {onNavigate && (
          <button
            type="button"
            onClick={onNavigate}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-brand-100 transition hover:bg-white/10 lg:hidden"
            aria-label="Close admin navigation"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="px-3 pt-6">
        <p className="px-3 text-[11px] font-bold uppercase tracking-[0.18em] text-brand-300/60">Workspace</p>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-3" aria-label="Admin navigation">
        {NAV_ITEMS.map(({ label, to, icon: Icon, match }) => {
          const active = match(location.pathname);
          return (
            <Link
              key={to}
              to={to}
              onClick={onNavigate}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition',
                active ? 'bg-white/10 text-white shadow-sm ring-1 ring-inset ring-white/10' : 'text-brand-100/70 hover:bg-white/5 hover:text-white',
              )}
            >
              <Icon className={cn('h-[18px] w-[18px] shrink-0', active ? 'text-accent-300' : 'text-brand-200/60 group-hover:text-brand-100')} aria-hidden="true" />
              {label}
              {active && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-accent-400" aria-hidden="true" />}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-3 border-t border-white/10 p-4">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
          <div className="flex items-center gap-2 text-xs font-bold text-white">
            <ShieldCheck className="h-4 w-4 text-accent-300" aria-hidden="true" />
            Admin workspace
          </div>
          <p className="mt-1.5 text-xs leading-5 text-brand-200/70">Product and category changes go live on the public site immediately.</p>
        </div>
        <Link
          to="/"
          onClick={onNavigate}
          className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-semibold text-brand-100/80 transition hover:bg-white/5 hover:text-white"
        >
          View public website
          <ExternalLink className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </>
  );
}

export default function AdminSidebar({ open, onClose }) {
  return (
    <>
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-brand-950 lg:flex" aria-label="Admin sidebar">
        <SidebarContent />
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-[85] lg:hidden">
          <button
            type="button"
            className="absolute inset-0 h-full w-full cursor-default bg-slate-950/60 backdrop-blur-sm animate-fade-in"
            onClick={onClose}
            aria-label="Close admin navigation"
            tabIndex={-1}
          />
          <aside className="absolute inset-y-0 left-0 flex w-[min(18rem,86vw)] animate-slide-in-left flex-col bg-brand-950 shadow-2xl" aria-label="Admin sidebar">
            <SidebarContent onNavigate={onClose} />
          </aside>
        </div>
      )}
    </>
  );
}
