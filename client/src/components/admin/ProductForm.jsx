import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, CircleAlert, Link2, Loader2, Plus, Save, Sparkles, Trash2 } from 'lucide-react';
import { productsApi } from '../../api/services';
import { getErrorMessage, getFieldErrors } from '../../api/client';
import { useCategories } from '../../api/queries';
import { useToast } from '../../context/ToastContext';
import { cn } from '../../lib/utils';
import ImageUploader from './ImageUploader';

const MAX_GALLERY_IMAGES = 6;
const MAX_SPECS = 20;

function isAllowedStoreUrl(value, domain) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && (url.hostname === domain || url.hostname.endsWith(`.${domain}`));
  } catch {
    return false;
  }
}

function buildInitialState(product) {
  return {
    name: product?.name || '',
    shortDescription: product?.shortDescription || '',
    description: product?.description || '',
    price: product ? String(product.price) : '',
    categoryId: product?.categoryId ? String(product.categoryId) : '',
    rating: product && Number(product.rating) > 0 ? String(product.rating) : '',
    featured: product?.featured ?? false,
    makroUrl: product?.makroUrl || '',
    leroyMerlinUrl: product?.leroyMerlinUrl || '',
    image: product?.image || '',
    specs: Array.isArray(product?.specs) && product.specs.length > 0 ? product.specs.map((spec) => ({ label: spec.label || '', value: spec.value || '' })) : [{ label: '', value: '' }],
  };
}

function FormSectionHeading({ step, title, description }) {
  return (
    <div className="flex items-start gap-3">
      <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-brand-900 text-xs font-extrabold text-accent-300">{step}</span>
      <div>
        <h2 className="text-base font-extrabold text-slate-900">{title}</h2>
        {description && <p className="mt-0.5 text-sm leading-6 text-slate-500">{description}</p>}
      </div>
    </div>
  );
}

function FieldError({ id, message }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1.5 text-xs font-medium text-red-600" role="alert">
      {message}
    </p>
  );
}

export default function ProductForm({ mode = 'create', initialProduct = null }) {
  const isEdit = mode === 'edit' && Boolean(initialProduct);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const toast = useToast();
  const { data: categories = [], isLoading: categoriesLoading, isError: categoriesError, refetch: refetchCategories } = useCategories();

  const [form, setForm] = useState(() => buildInitialState(initialProduct));
  const [galleryImages, setGalleryImages] = useState(() => initialProduct?.galleryImages || []);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');

  const categoryOptions = useMemo(() => categories, [categories]);

  const mutation = useMutation({
    mutationFn: (payload) => (isEdit ? productsApi.update(initialProduct.id, payload) : productsApi.create(payload)),
    onSuccess: (product) => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['product', String(product.id)] });
      queryClient.invalidateQueries({ queryKey: ['product', product.slug] });
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      queryClient.invalidateQueries({ queryKey: ['analytics'] });
      toast.success(isEdit ? `“${product.name}” has been updated.` : `“${product.name}” has been added to the catalogue.`, {
        title: isEdit ? 'Product updated' : 'Product created',
      });
      navigate('/admin/products');
    },
    onError: (error) => {
      setErrors(getFieldErrors(error));
      setFormError(getErrorMessage(error, 'We could not save this product. Please check the details and try again.'));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
  });

  const setField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setFormError('');
  };

  const updateSpec = (index, key, value) => {
    setForm((current) => ({
      ...current,
      specs: current.specs.map((spec, specIndex) => (specIndex === index ? { ...spec, [key]: value } : spec)),
    }));
    setErrors((current) => ({ ...current, specs: undefined }));
  };

  const addSpec = () => {
    if (form.specs.length >= MAX_SPECS) return;
    setForm((current) => ({ ...current, specs: [...current.specs, { label: '', value: '' }] }));
  };

  const removeSpec = (index) => {
    setForm((current) => {
      const next = current.specs.filter((_, specIndex) => specIndex !== index);
      return { ...current, specs: next.length > 0 ? next : [{ label: '', value: '' }] };
    });
    setErrors((current) => ({ ...current, specs: undefined }));
  };

  const validate = () => {
    const next = {};
    if (form.name.trim().length < 2) next.name = 'Product name must be at least 2 characters.';
    if (form.name.trim().length > 160) next.name = 'Product name must be at most 160 characters.';
    if (!form.categoryId) next.categoryId = 'Choose a category.';
    if (form.shortDescription.trim().length > 220) next.shortDescription = 'Short description must be at most 220 characters.';
    if (form.description.trim().length < 20) next.description = 'Description must be at least 20 characters.';

    const priceValue = form.price.trim();
    if (!priceValue) next.price = 'Price is required.';
    else if (!/^\d+(\.\d{1,2})?$/.test(priceValue) || Number(priceValue) <= 0) next.price = 'Enter a price greater than 0 with up to two decimal places.';

    const ratingValue = form.rating.trim();
    if (ratingValue !== '') {
      if (!/^\d(\.\d)?$/.test(ratingValue) || Number(ratingValue) < 0 || Number(ratingValue) > 5) {
        next.rating = 'Enter a rating between 0 and 5 with at most one decimal place.';
      }
    }

    const makroUrl = form.makroUrl.trim();
    const leroyUrl = form.leroyMerlinUrl.trim();
    if (makroUrl && !isAllowedStoreUrl(makroUrl, 'makro.co.za')) next.makroUrl = 'Enter a full makro.co.za product URL (https://…).';
    if (leroyUrl && !isAllowedStoreUrl(leroyUrl, 'leroymerlin.co.za')) next.leroyMerlinUrl = 'Enter a full leroymerlin.co.za product URL (https://…).';
    if (!makroUrl && !leroyUrl) next.makroUrl = 'Add at least one store link — Makro, Leroy Merlin, or both.';

    if (!form.image) next.image = 'Upload a main product image.';
    if (galleryImages.length > MAX_GALLERY_IMAGES) next.galleryImages = `Use at most ${MAX_GALLERY_IMAGES} gallery images.`;

    const incompleteSpec = form.specs.some((spec) => (spec.label.trim() && !spec.value.trim()) || (!spec.label.trim() && spec.value.trim()));
    if (incompleteSpec) next.specs = 'Complete both the label and value for each specification, or remove the empty row.';

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (mutation.isPending) return;
    setFormError('');
    if (!validate()) {
      setFormError('Please fix the highlighted fields before saving.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const payload = {
      name: form.name.trim(),
      shortDescription: form.shortDescription.trim(),
      description: form.description.trim(),
      price: Number(form.price),
      categoryId: Number(form.categoryId),
      image: form.image,
      galleryImages,
      makroUrl: form.makroUrl.trim() || null,
      leroyMerlinUrl: form.leroyMerlinUrl.trim() || null,
      featured: form.featured,
      rating: form.rating.trim() === '' ? 0 : Number(form.rating),
      specs: form.specs.map((spec) => ({ label: spec.label.trim(), value: spec.value.trim() })).filter((spec) => spec.label && spec.value),
    };

    mutation.mutate(payload);
  };

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link to="/admin/products" className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-700 transition hover:text-brand-900">
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to products
          </Link>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">{isEdit ? 'Edit product' : 'Add product'}</h1>
          <p className="mt-1.5 text-sm text-slate-500">
            {isEdit ? 'Update the listing, store links, images and specifications.' : 'Create a new listing for the public catalogue.'}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Link to="/admin/products" className="btn btn-secondary py-2.5 text-sm">
            Cancel
          </Link>
          <button type="submit" form="product-form" className="btn btn-primary py-2.5 text-sm" disabled={mutation.isPending}>
            {mutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Save className="h-4 w-4" aria-hidden="true" />}
            {mutation.isPending ? 'Saving…' : isEdit ? 'Save changes' : 'Create product'}
          </button>
        </div>
      </div>

      {formError && (
        <div className="mb-5 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3.5 text-sm text-red-700" role="alert">
          <CircleAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-bold">We could not save the product yet</p>
            <p className="mt-0.5">{formError}</p>
          </div>
        </div>
      )}

      <form id="product-form" onSubmit={handleSubmit} noValidate className="space-y-5">
        {/* 1. Basic information */}
        <section className="card p-5 sm:p-6">
          <FormSectionHeading step="1" title="Basic information" description="The name and description shoppers see on product cards and detail pages." />
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="product-name" className="label">
                Product name <span className="text-red-500">*</span>
              </label>
              <input
                id="product-name"
                type="text"
                value={form.name}
                onChange={(event) => setField('name', event.target.value)}
                maxLength={160}
                placeholder="e.g. Samsung 55&quot; Smart TV"
                className={cn('input', errors.name && 'input-error')}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? 'product-name-error' : undefined}
              />
              <FieldError id="product-name-error" message={errors.name} />
            </div>

            <div>
              <label htmlFor="product-category" className="label">
                Category <span className="text-red-500">*</span>
              </label>
              <select
                id="product-category"
                value={form.categoryId}
                onChange={(event) => setField('categoryId', event.target.value)}
                disabled={categoriesLoading}
                className={cn('input', errors.categoryId && 'input-error')}
                aria-invalid={Boolean(errors.categoryId)}
                aria-describedby={errors.categoryId ? 'product-category-error' : undefined}
              >
                <option value="">{categoriesLoading ? 'Loading categories…' : 'Select a category'}</option>
                {categoryOptions.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
              {categoriesError && (
                <p className="mt-1.5 text-xs text-amber-700">
                  Categories could not be loaded.{' '}
                  <button type="button" onClick={() => refetchCategories()} className="font-bold underline">
                    Try again
                  </button>
                </p>
              )}
              {!categoriesLoading && !categoriesError && categoryOptions.length === 0 && (
                <p className="mt-1.5 text-xs text-amber-700">
                  No categories exist yet.{' '}
                  <Link to="/admin/categories" className="font-bold underline">
                    Add a category first
                  </Link>
                  .
                </p>
              )}
              <FieldError id="product-category-error" message={errors.categoryId} />
            </div>

            <div className="sm:col-span-2">
              <div className="flex items-center justify-between gap-3">
                <label htmlFor="product-short-description" className="label">
                  Short description
                </label>
                <span className="mb-1.5 text-xs font-medium text-slate-400">{form.shortDescription.length} / 220</span>
              </div>
              <textarea
                id="product-short-description"
                value={form.shortDescription}
                onChange={(event) => setField('shortDescription', event.target.value)}
                maxLength={220}
                rows={2}
                placeholder="A one or two sentence summary shown on product cards and in search results."
                className={cn('input resize-y', errors.shortDescription && 'input-error')}
                aria-invalid={Boolean(errors.shortDescription)}
              />
              <p className="mt-1.5 text-xs leading-5 text-slate-500">Optional — leave blank and we’ll generate a short summary from the description.</p>
              <FieldError id="product-short-description-error" message={errors.shortDescription} />
            </div>

            <div className="sm:col-span-2">
              <div className="flex items-center justify-between gap-3">
                <label htmlFor="product-description" className="label">
                  Full description <span className="text-red-500">*</span>
                </label>
                <span className="mb-1.5 text-xs font-medium text-slate-400">{form.description.trim().length} characters</span>
              </div>
              <textarea
                id="product-description"
                value={form.description}
                onChange={(event) => setField('description', event.target.value)}
                rows={9}
                placeholder="Describe the product, its key features and who it is best for. Leave a blank line between paragraphs."
                className={cn('input resize-y leading-6', errors.description && 'input-error')}
                aria-invalid={Boolean(errors.description)}
                aria-describedby="product-description-help"
              />
              <p id="product-description-help" className="mt-1.5 text-xs leading-5 text-slate-500">
                Minimum 20 characters. Separate paragraphs with a blank line.
              </p>
              <FieldError id="product-description-error" message={errors.description} />
            </div>
          </div>
        </section>

        {/* 2. Pricing & visibility */}
        <section className="card p-5 sm:p-6">
          <FormSectionHeading step="2" title="Pricing & visibility" description="Indicative price in South African Rand and how the product appears on the site." />
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label htmlFor="product-price" className="label">
                Price (ZAR) <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">R</span>
                <input
                  id="product-price"
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="0.01"
                  value={form.price}
                  onChange={(event) => setField('price', event.target.value)}
                  placeholder="0.00"
                  className={cn('input pl-8', errors.price && 'input-error')}
                  aria-invalid={Boolean(errors.price)}
                  aria-describedby={errors.price ? 'product-price-error' : undefined}
                />
              </div>
              <FieldError id="product-price-error" message={errors.price} />
            </div>

            <div>
              <label htmlFor="product-rating" className="label">
                Rating (0–5)
              </label>
              <input
                id="product-rating"
                type="number"
                inputMode="decimal"
                min="0"
                max="5"
                step="0.1"
                value={form.rating}
                onChange={(event) => setField('rating', event.target.value)}
                placeholder="e.g. 4.5"
                className={cn('input', errors.rating && 'input-error')}
                aria-invalid={Boolean(errors.rating)}
                aria-describedby="product-rating-help"
              />
              <p id="product-rating-help" className="mt-1.5 text-xs leading-5 text-slate-500">
                Optional. Leave blank to show “New” on the card.
              </p>
              <FieldError id="product-rating-error" message={errors.rating} />
            </div>

            <div className="sm:col-span-2">
              <span className="label">Visibility</span>
              <label
                className={cn(
                  'flex h-[46px] cursor-pointer items-center gap-3 rounded-lg border px-3.5 transition',
                  form.featured ? 'border-accent-400 bg-accent-50' : 'border-slate-300 bg-white hover:border-slate-400',
                )}
              >
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(event) => setField('featured', event.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                />
                <span className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-800">
                  <Sparkles className={cn('h-4 w-4', form.featured ? 'text-accent-500' : 'text-slate-400')} aria-hidden="true" />
                  Featured product
                </span>
                <span className="ml-auto hidden text-xs text-slate-500 sm:block">Show on the home page</span>
              </label>
              <p className="mt-1.5 text-xs leading-5 text-slate-500">Featured products appear in the “Featured products” section on the home page.</p>
            </div>
          </div>
        </section>

        {/* 3. Store links */}
        <section className="card p-5 sm:p-6">
          <FormSectionHeading
            step="3"
            title="Store links"
            description="Manage each store independently. At least one link is required."
          />
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="product-makro-url" className="label">
                <span className="inline-flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-makro" aria-hidden="true" />
                  Makro product URL
                </span>
              </label>
              <div className="relative">
                <Link2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                <input
                  id="product-makro-url"
                  type="url"
                  value={form.makroUrl}
                  onChange={(event) => setField('makroUrl', event.target.value)}
                  placeholder="https://www.makro.co.za/…"
                  inputMode="url"
                  className={cn('input pl-10', errors.makroUrl && 'input-error')}
                  aria-invalid={Boolean(errors.makroUrl)}
                  aria-describedby={errors.makroUrl ? 'product-makro-url-error' : 'product-makro-url-help'}
                />
              </div>
              <p id="product-makro-url-help" className="mt-1.5 text-xs leading-5 text-slate-500">
                Must be a full makro.co.za link. Leave blank if the product is not sold on Makro.
              </p>
              <FieldError id="product-makro-url-error" message={errors.makroUrl} />
            </div>

            <div>
              <label htmlFor="product-leroy-url" className="label">
                <span className="inline-flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-leroy" aria-hidden="true" />
                  Leroy Merlin product URL
                </span>
              </label>
              <div className="relative">
                <Link2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                <input
                  id="product-leroy-url"
                  type="url"
                  value={form.leroyMerlinUrl}
                  onChange={(event) => setField('leroyMerlinUrl', event.target.value)}
                  placeholder="https://www.leroymerlin.co.za/…"
                  inputMode="url"
                  className={cn('input pl-10', errors.leroyMerlinUrl && 'input-error')}
                  aria-invalid={Boolean(errors.leroyMerlinUrl)}
                  aria-describedby={errors.leroyMerlinUrl ? 'product-leroy-url-error' : 'product-leroy-url-help'}
                />
              </div>
              <p id="product-leroy-url-help" className="mt-1.5 text-xs leading-5 text-slate-500">
                Must be a full leroymerlin.co.za link. Leave blank if the product is not sold at Leroy Merlin.
              </p>
              <FieldError id="product-leroy-url-error" message={errors.leroyMerlinUrl} />
            </div>
          </div>

          <div className="mt-5 rounded-xl border border-brand-100 bg-brand-50/70 px-4 py-3 text-xs leading-5 text-slate-600">
            <span className="font-bold text-brand-900">How the buttons behave:</span> working links open in a new browser tab with{' '}
            <code className="rounded bg-white px-1 py-0.5 text-[11px] text-brand-800">rel=&quot;noopener noreferrer&quot;</code>. If a store link is blank, that
            store’s button is disabled on the product card and detail page.
          </div>
        </section>

        {/* 4. Images */}
        <section className="card p-5 sm:p-6">
          <FormSectionHeading
            step="4"
            title="Product images"
            description="Upload a main image and up to six optional gallery images (JPEG, PNG or WebP, max 5 MB each)."
          />
          <div className="mt-5 grid gap-6 lg:grid-cols-2">
            <ImageUploader
              id="main-image-upload"
              label="Main product image *"
              description="Shown on product cards, search results and at the top of the gallery."
              mode="single"
              value={form.image}
              onChange={(value) => setField('image', value)}
              error={errors.image}
            />
            <ImageUploader
              id="gallery-image-upload"
              label="Gallery images"
              description="Optional extra views shown as thumbnails on the product detail page."
              mode="multiple"
              value={galleryImages}
              onChange={(value) => {
                setGalleryImages(value);
                setErrors((current) => ({ ...current, galleryImages: undefined }));
              }}
              maxFiles={MAX_GALLERY_IMAGES}
              error={errors.galleryImages}
            />
          </div>
        </section>

        {/* 5. Specifications */}
        <section className="card p-5 sm:p-6">
          <FormSectionHeading
            step="5"
            title="Specifications"
            description="Optional key-value details displayed in the Specifications table on the product page."
          />
          <div className="mt-5 space-y-2.5">
            {form.specs.map((spec, index) => (
              <div key={index} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_auto] items-center gap-2.5">
                <div>
                  <label htmlFor={`spec-label-${index}`} className="sr-only">
                    Specification {index + 1} label
                  </label>
                  <input
                    id={`spec-label-${index}`}
                    type="text"
                    value={spec.label}
                    onChange={(event) => updateSpec(index, 'label', event.target.value)}
                    placeholder="Label (e.g. Capacity)"
                    maxLength={80}
                    className="input py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor={`spec-value-${index}`} className="sr-only">
                    Specification {index + 1} value
                  </label>
                  <input
                    id={`spec-value-${index}`}
                    type="text"
                    value={spec.value}
                    onChange={(event) => updateSpec(index, 'value', event.target.value)}
                    placeholder="Value (e.g. 5.5 litres)"
                    maxLength={250}
                    className="input py-2.5 text-sm"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => removeSpec(index)}
                  disabled={form.specs.length === 1}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-400 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label={`Remove specification ${index + 1}`}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>

          {errors.specs && (
            <p className="mt-2.5 text-xs font-medium text-red-600" role="alert">
              {errors.specs}
            </p>
          )}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <button type="button" onClick={addSpec} disabled={form.specs.length >= MAX_SPECS} className="btn btn-secondary py-2 text-xs">
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add specification
            </button>
            <span className="text-xs font-medium text-slate-400">
              {form.specs.length} / {MAX_SPECS} rows · empty rows are ignored
            </span>
          </div>
        </section>

        <div className="flex flex-col-reverse gap-3 pb-4 sm:flex-row sm:items-center sm:justify-end">
          <Link to="/admin/products" className="btn btn-secondary">
            Cancel
          </Link>
          <button type="submit" className="btn btn-primary" disabled={mutation.isPending}>
            {mutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Save className="h-4 w-4" aria-hidden="true" />}
            {mutation.isPending ? 'Saving…' : isEdit ? 'Save changes' : 'Create product'}
          </button>
        </div>
      </form>
    </div>
  );
}
