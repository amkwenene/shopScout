import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import CategoryIcon from '../ui/CategoryIcon';

const ACCENTS = [
  'from-blue-500 to-brand-700',
  'from-amber-500 to-orange-600',
  'from-violet-500 to-purple-700',
  'from-rose-500 to-pink-600',
  'from-emerald-500 to-green-700',
  'from-cyan-500 to-sky-700',
];

export default function CategoryCard({ category, index = 0 }) {
  return (
    <Link
      to={`/products?category=${category.slug}`}
      className="group relative flex flex-col items-center overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 text-center shadow-card transition duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-cardHover sm:p-6"
    >
      <span
        className={`inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-md transition duration-300 group-hover:scale-110 ${ACCENTS[index % ACCENTS.length]}`}
      >
        <CategoryIcon name={category.icon} className="h-7 w-7" />
      </span>
      <h3 className="mt-4 text-sm font-bold text-slate-900 transition group-hover:text-brand-700 sm:text-base">{category.name}</h3>
      <p className="mt-1 text-xs font-medium text-slate-500">
        {category.productCount} {category.productCount === 1 ? 'product' : 'products'}
      </p>
      <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-brand-700 opacity-0 transition group-hover:opacity-100">
        Explore <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
      </span>
    </Link>
  );
}
