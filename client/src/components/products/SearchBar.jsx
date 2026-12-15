import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { cn } from '../../lib/utils';

export default function SearchBar({
  initialValue = '',
  onSearch,
  size = 'md',
  placeholder = 'Search products, brands or categories…',
  className,
  id = 'product-search',
}) {
  const [value, setValue] = useState(initialValue || '');
  const navigate = useNavigate();
  const inputRef = useRef(null);

  useEffect(() => {
    setValue(initialValue || '');
  }, [initialValue]);

  const submit = (event) => {
    event.preventDefault();
    const query = value.trim();
    if (onSearch) {
      onSearch(query);
      inputRef.current?.blur();
      return;
    }
    navigate(query ? `/products?search=${encodeURIComponent(query)}` : '/products');
    inputRef.current?.blur();
  };

  const clear = () => {
    setValue('');
    if (onSearch) onSearch('');
    inputRef.current?.focus();
  };

  const large = size === 'lg' || size === 'hero';
  const buttonText = large ? 'Search' : 'Search';

  return (
    <form
      role="search"
      onSubmit={submit}
      className={cn(
        'group flex w-full items-center rounded-xl bg-white shadow-soft ring-1 ring-slate-900/10 transition focus-within:ring-2 focus-within:ring-accent-400',
        className,
      )}
    >
      <label htmlFor={id} className="sr-only">
        Search products
      </label>
      <Search className={cn('ml-3.5 shrink-0 text-slate-400 sm:ml-4', large ? 'h-5 w-5' : 'h-4 w-4 sm:h-5 sm:w-5')} aria-hidden="true" />
      <input
        ref={inputRef}
        id={id}
        type="search"
        name="search"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder={placeholder}
        autoComplete="off"
        enterKeyHint="search"
        className={cn(
          'min-w-0 flex-1 bg-transparent px-3 text-slate-900 placeholder:text-slate-400 focus:outline-none focus-visible:ring-0 focus-visible:ring-offset-0 [&::-webkit-search-cancel-button]:hidden',
          large ? 'py-3.5 text-base sm:py-4' : 'py-2.5 text-base sm:py-3 sm:text-sm',
        )}
      />
      {value && (
        <button
          type="button"
          onClick={clear}
          className="mr-1 rounded-full p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          aria-label="Clear search"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
      <button
        type="submit"
        className={cn(
          'm-1 inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-accent-400 font-bold text-brand-950 shadow-sm transition hover:bg-accent-300 active:bg-accent-500',
          large ? 'px-5 py-3 text-sm sm:px-7 sm:py-3.5 sm:text-base' : 'px-3.5 py-2.5 text-sm sm:px-5 sm:py-3',
        )}
      >
        <Search className={cn('h-4 w-4', large ? 'hidden' : 'sm:hidden')} aria-hidden="true" />
        <span className={large ? 'inline' : 'hidden sm:inline'}>{buttonText}</span>
      </button>
    </form>
  );
}
