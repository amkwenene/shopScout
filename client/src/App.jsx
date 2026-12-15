import { Suspense, lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import ScrollToTop from './components/ui/ScrollToTop';
import { PageSpinner } from './components/ui/Skeletons';
import AdminRoute from './components/admin/AdminRoute';
import AdminLayout from './components/admin/AdminLayout';
import PublicLayout from './components/layout/PublicLayout';
import HomePage from './pages/HomePage';
import ProductsPage from './pages/ProductsPage';
import ProductDetailPage from './pages/ProductDetailPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import TermsPage from './pages/TermsPage';
import PrivacyPage from './pages/PrivacyPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import NotFoundPage from './pages/NotFoundPage';

const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage'));
const AdminProductsPage = lazy(() => import('./pages/admin/AdminProductsPage'));
const AdminProductNewPage = lazy(() => import('./pages/admin/AdminProductNewPage'));
const AdminProductEditPage = lazy(() => import('./pages/admin/AdminProductEditPage'));
const AdminCategoriesPage = lazy(() => import('./pages/admin/AdminCategoriesPage'));
const AdminAnalyticsPage = lazy(() => import('./pages/admin/AdminAnalyticsPage'));

function AdminSuspense({ children }) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl rounded-2xl border border-slate-200/80 bg-white shadow-card">
          <PageSpinner label="Loading admin tools…" />
        </div>
      }
    >
      {children}
    </Suspense>
  );
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<HomePage />} />
          <Route path="products" element={<ProductsPage />} />
          <Route path="product/:slug" element={<ProductDetailPage />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="contact" element={<ContactPage />} />
          <Route path="terms" element={<TermsPage />} />
          <Route path="privacy" element={<PrivacyPage />} />
          <Route path="login" element={<LoginPage />} />
          <Route path="register" element={<RegisterPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminLayout />
            </AdminRoute>
          }
        >
          <Route
            index
            element={
              <AdminSuspense>
                <AdminDashboardPage />
              </AdminSuspense>
            }
          />
          <Route
            path="products"
            element={
              <AdminSuspense>
                <AdminProductsPage />
              </AdminSuspense>
            }
          />
          <Route
            path="products/new"
            element={
              <AdminSuspense>
                <AdminProductNewPage />
              </AdminSuspense>
            }
          />
          <Route
            path="products/:id/edit"
            element={
              <AdminSuspense>
                <AdminProductEditPage />
              </AdminSuspense>
            }
          />
          <Route
            path="categories"
            element={
              <AdminSuspense>
                <AdminCategoriesPage />
              </AdminSuspense>
            }
          />
          <Route
            path="analytics"
            element={
              <AdminSuspense>
                <AdminAnalyticsPage />
              </AdminSuspense>
            }
          />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Route>
      </Routes>
    </>
  );
}
