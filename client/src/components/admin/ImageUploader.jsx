import { useRef, useState } from 'react';
import { ImagePlus, Loader2, Plus, UploadCloud, X } from 'lucide-react';
import { uploadsApi } from '../../api/services';
import { getErrorMessage } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import { cn } from '../../lib/utils';

const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SIZE_MB = 5;

export default function ImageUploader({
  label,
  description,
  mode = 'single',
  value,
  onChange,
  maxFiles = 6,
  error,
  id = 'image-upload',
}) {
  const inputRef = useRef(null);
  const toast = useToast();
  const [uploading, setUploading] = useState(false);

  const isMultiple = mode === 'multiple';
  const images = isMultiple ? value || [] : value ? [value] : [];

  const openPicker = () => {
    if (uploading) return;
    inputRef.current?.click();
  };

  const validateFiles = (files) => {
    if (files.length === 0) return { valid: false, message: 'No image selected.' };
    for (const file of files) {
      if (!ACCEPTED_TYPES.includes(file.type)) {
        return { valid: false, message: `${file.name} is not a supported image. Use JPEG, PNG or WebP.` };
      }
      if (file.size > MAX_SIZE_MB * 1024 * 1024) {
        return { valid: false, message: `${file.name} is larger than ${MAX_SIZE_MB} MB.` };
      }
    }
    return { valid: true };
  };

  const handleFiles = async (event) => {
    const selected = Array.from(event.target.files || []);
    event.target.value = '';
    if (selected.length === 0) return;

    if (isMultiple) {
      const remaining = maxFiles - images.length;
      if (selected.length > remaining) {
        toast.error(`You can add ${remaining} more ${remaining === 1 ? 'image' : 'images'} to the gallery.`);
        return;
      }
    }

    const filesToUpload = isMultiple ? selected : [selected[0]];
    const check = validateFiles(filesToUpload);
    if (!check.valid) {
      toast.error(check.message);
      return;
    }

    setUploading(true);
    try {
      const uploaded = await uploadsApi.images(filesToUpload);
      if (isMultiple) {
        onChange([...images, ...uploaded.map((file) => file.url)]);
        toast.success(`${uploaded.length} ${uploaded.length === 1 ? 'image' : 'images'} uploaded.`);
      } else if (uploaded[0]) {
        onChange(uploaded[0].url);
        toast.success('Image uploaded.');
      }
    } catch (uploadError) {
      toast.error(getErrorMessage(uploadError, 'The image upload failed. Please try again.'));
    } finally {
      setUploading(false);
    }
  };

  const removeSingle = () => onChange('');
  const removeGalleryImage = (url) => onChange(images.filter((image) => image !== url));

  return (
    <div>
      {label && (
        <p className="label" id={`${id}-label`}>
          {label}
        </p>
      )}

      <input
        ref={inputRef}
        id={id}
        type="file"
        accept={ACCEPTED_TYPES.join(',')}
        multiple={isMultiple}
        onChange={handleFiles}
        className="sr-only"
        tabIndex={-1}
      />

      {!isMultiple && images[0] && (
        <div className="space-y-2.5">
          <div className="relative aspect-[4/3] w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
            <img src={images[0]} alt="Main product preview" className="h-full w-full object-cover" />
            {uploading && (
              <div className="absolute inset-0 flex items-center justify-center bg-slate-950/50 text-white">
                <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
              </div>
            )}
            <button
              type="button"
              onClick={removeSingle}
              disabled={uploading}
              className="absolute right-2.5 top-2.5 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-slate-600 shadow-md transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
              aria-label="Remove main image"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={openPicker} disabled={uploading} className="btn btn-secondary py-2 text-xs">
              {uploading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <UploadCloud className="h-4 w-4" aria-hidden="true" />}
              {uploading ? 'Uploading…' : 'Replace image'}
            </button>
            <span className="text-xs text-slate-500">JPEG, PNG or WebP · max {MAX_SIZE_MB} MB</span>
          </div>
        </div>
      )}

      {!isMultiple && !images[0] && (
        <button
          type="button"
          onClick={openPicker}
          disabled={uploading}
          className={cn(
            'flex aspect-[4/3] w-full max-w-md flex-col items-center justify-center gap-2.5 rounded-2xl border-2 border-dashed bg-slate-50 px-5 text-center transition hover:border-brand-400 hover:bg-brand-50/50 disabled:cursor-wait',
            error ? 'border-red-300' : 'border-slate-300',
          )}
          aria-describedby={`${id}-label`}
        >
          {uploading ? (
            <>
              <Loader2 className="h-8 w-8 animate-spin text-brand-600" aria-hidden="true" />
              <span className="text-sm font-bold text-slate-700">Uploading image…</span>
            </>
          ) : (
            <>
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-brand-600 shadow-sm ring-1 ring-slate-200">
                <ImagePlus className="h-6 w-6" aria-hidden="true" />
              </span>
              <span className="text-sm font-bold text-slate-700">Click to upload the main image</span>
              <span className="text-xs text-slate-500">JPEG, PNG or WebP · max {MAX_SIZE_MB} MB</span>
            </>
          )}
        </button>
      )}

      {isMultiple && (
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
          {images.map((url, index) => (
            <div key={url} className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
              <img src={url} alt={`Gallery image ${index + 1}`} className="h-full w-full object-cover" />
              <button
                type="button"
                onClick={() => removeGalleryImage(url)}
                disabled={uploading}
                className="absolute right-1.5 top-1.5 inline-flex h-7 w-7 items-center justify-center rounded-full bg-white/95 text-slate-600 shadow-md transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                aria-label={`Remove gallery image ${index + 1}`}
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          ))}

          {images.length < maxFiles && (
            <button
              type="button"
              onClick={openPicker}
              disabled={uploading}
              className="flex aspect-[4/3] flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 text-slate-500 transition hover:border-brand-400 hover:bg-brand-50/50 hover:text-brand-700 disabled:cursor-wait"
            >
              {uploading ? (
                <Loader2 className="h-5 w-5 animate-spin text-brand-600" aria-hidden="true" />
              ) : (
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white shadow-sm ring-1 ring-slate-200">
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </span>
              )}
              <span className="px-1 text-[11px] font-bold leading-tight">{uploading ? 'Uploading…' : 'Add images'}</span>
            </button>
          )}
        </div>
      )}

      <div className="mt-2 flex flex-wrap items-center justify-between gap-1.5">
        {description && <p className="text-xs leading-5 text-slate-500">{description}</p>}
        {isMultiple && (
          <p className="ml-auto text-xs font-semibold text-slate-400">
            {images.length} / {maxFiles} gallery images
          </p>
        )}
      </div>

      {error && (
        <p className="mt-1.5 text-xs font-medium text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
