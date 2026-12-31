import { useRef, useState } from 'react';
import { ImagePlus, X } from 'lucide-react';
import { loadBrandProfile, saveBrandProfile, clearBrandLogo, processLogoImage, validateLogoFile, type BrandProfile } from '@/lib/brandProfile';
import { useToast } from '@/components/Toast';

/**
 * Single-line branding row shared by every tool so branding state, logo
 * processing, and the business-name input exist exactly once app-wide.
 */
export function useBrandProfile() {
  const [brand, setBrand] = useState<BrandProfile>(() => loadBrandProfile());

  const updateBrand = (patch: Partial<BrandProfile>) => {
    setBrand((b) => {
      const next = { ...b, ...patch };
      saveBrandProfile(next);
      return next;
    });
  };

  return { brand, updateBrand };
}

export function BrandBar({ brand, updateBrand }: { brand: BrandProfile; updateBrand: (patch: Partial<BrandProfile>) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [processing, setProcessing] = useState(false);
  const { showToast } = useToast();

  const handleFile = async (file: File) => {
    try {
      validateLogoFile(file);
    } catch (err) {
      showToast((err as Error).message, 'info');
      return;
    }
    setProcessing(true);
    try {
      const raw = await fileToDataUrl(file);
      const processed = await processLogoImage(raw);
      updateBrand({ logoDataUrl: processed });
      showToast('Logo added — it will appear at the top of your PDF.', 'success');
    } catch (err) {
      showToast((err as Error).message || 'Could not process that image.', 'info');
    } finally {
      setProcessing(false);
    }
  };

  const handleRemove = () => {
    updateBrand(clearBrandLogo(brand));
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 rounded-xl border border-line bg-app px-3 py-2">
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void handleFile(file);
        }}
      />
      {brand.logoDataUrl && (
        <span className="shrink-0 rounded bg-white p-0.5">
          <img src={brand.logoDataUrl} alt="Your logo" className="h-7 w-7 object-contain" />
        </span>
      )}
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={processing}
        className="flex shrink-0 items-center gap-1.5 rounded-lg border border-line bg-app px-2.5 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-accent hover:text-accent disabled:opacity-60"
      >
        <ImagePlus size={13} aria-hidden="true" />
        {processing ? 'Processing…' : 'Upload your logo'}
      </button>
      {brand.logoDataUrl && (
        <button
          type="button"
          onClick={handleRemove}
          aria-label="Remove logo"
          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-red-500/10 hover:text-red-500"
        >
          <X size={14} aria-hidden="true" />
        </button>
      )}
      <input
        type="text"
        value={brand.businessName}
        onChange={(e) => updateBrand({ businessName: e.target.value })}
        placeholder="Your Business / Freelancer Name (for PDF)"
        aria-label="Your Business / Freelancer Name (for PDF)"
        className="min-w-0 flex-1 rounded-lg border border-line bg-app px-3 py-1.5 text-xs font-semibold text-ink outline-none transition-colors duration-200 placeholder:font-normal placeholder:text-muted/70 focus:border-accent focus:ring-2 focus:ring-accent/20"
      />
    </div>
  );
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error('Could not read the selected file.'));
    reader.readAsDataURL(file);
  });
}
