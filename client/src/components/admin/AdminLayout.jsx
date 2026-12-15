import { useEffect, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Globe, LogOut, Menu } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import AdminSidebar from './AdminSidebar';

function getPageTitle(pathname) {
  if (pathname === '/admin' || pathname === '/admin/') return 'Dashboard';
  if (pathname === '/admin/products') return 'Products';
  if (pathname === '/admin/products/new') return 'Add product';
  if (/^\/admin\/products\/[^/]+\/edit$/.test(pathname)) return 'Edit product';
  if (pathname.startsWith('/admin/categories')) return 'Categories';
  if (pathname.startsWith('/admin/analytics')) return 'Analytics';
  return 'Admin';
}

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!sidebarOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setSidebarOpen(false);
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [sidebarOpen]);

  const handleLogout = async () => {
    try {
      await logout();
      toast.info('You have been signed out.');
      navigate('/login', { replace: true });
    } catch {
      toast.error('We could not sign you out cleanly. Please try again.');
    }
  };

  const initial = (user?.username || 'A').slice(0, 1).toUpperCase();

  return (
    <div className="min-h-screen bg-slate-100">
      <AdminSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex min-h-screen flex-col lg:pl-64">
        <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur">
          <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-50 lg:hidden"
                aria-label="Open admin navigation"
                aria-expanded={sidebarOpen}
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-600">Admin panel</p>
                <p className="truncate text-sm font-extrabold text-slate-900">{getPageTitle(location.pathname)}</p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <Link to="/" className="hidden items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-600 transition hover:border-slate-300 hover:text-brand-700 sm:inline-flex">
                <Globe className="h-4 w-4" aria-hidden="true" />
                View website
              </Link>
              <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white py-1.5 pl-1.5 pr-1 sm:pr-2">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-brand-900 text-xs font-extrabold text-accent-300">{initial}</span>
                <div className="hidden min-w-0 leading-tight md:block">
                  <p className="max-w-[9rem] truncate text-xs font-bold text-slate-900">{user?.username}</p>
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-brand-600">{user?.role}</p>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="ml-1 inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                  aria-label="Sign out"
                  title="Sign out"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>

        <footer className="px-4 pb-6 text-center text-xs text-slate-400 sm:px-6 lg:px-8">
          ShopScout admin · Signed in as {user?.email}
        </footer>
      </div>
    </div>
  );
}
