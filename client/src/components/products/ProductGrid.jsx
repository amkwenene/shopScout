import { cn } from '../../lib/utils';
import ProductCard from './ProductCard';

export default function ProductGrid({ products = [], priorityCount = 0, className }) {
  return (
    <div className={cn('grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4 xl:gap-5', className)}>
      {products.map((product, index) => (
        <ProductCard key={product.id} product={product} priority={index < priorityCount} />
      ))}
    </div>
  );
}
