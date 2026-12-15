import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, PackageSearch } from 'lucide-react';
import { useProduct } from '../../api/queries';
import ProductForm from '../../components/admin/ProductForm';
import EmptyState from '../../components/ui/EmptyState';
import ErrorState from '../../components/ui/ErrorState';
import { PageSpinner } from '../../components/ui/Skeletons';

export default function AdminProductEditPage() {
  const { id } = useParams();
  const { data: product, isLoading, isError, error, refetch } = useProduct(id);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-5xl">
        <div className="rounded-2xl border border-slate-200/80 bg-white shadow-card">
          <PageSpinner label="Loading product…" />
        </div>
      </div>
    );
  }

  if (isError) {
    const notFound = error?.response?.status === 404;
    return (
      <div className="mx-auto max-w-5xl">
        <Link to="/admin/products" className="mb-5 inline-flex items-center gap-1.5 text-xs font-bold text-brand-700 transition hover:text-brand-900">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to products
        </Link>
        {notFound ? (
          <EmptyState
            icon={PackageSearch}
            title="Product not found"
            description="This product may have been deleted already. Return to the product list to manage the rest of your catalogue."
            action={
              <Link to="/admin/products" className="btn btn-primary">
                Back to products
              </Link>
            }
          />
        ) : (
          <ErrorState title="We could not load this product" message={error?.response?.data?.message || 'Please try again in a moment.'} onRetry={refetch} />
        )}
      </div>
    );
  }

  return <ProductForm key={product.id} mode="edit" initialProduct={product} />;
}
