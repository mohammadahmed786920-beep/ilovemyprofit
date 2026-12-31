const STORAGE_KEY = 'ilmp_brand_profile';
const MAX_FILE_BYTES = 5 * 1024 * 1024;
const FIT_W = 320;
const FIT_H = 100;
const SCALE = 2; // 2x DPI for crisp PDF rendering

export interface BrandProfile {
  logoDataUrl: string | null;
  businessName: string;
  email: string;
}

const EMPTY_PROFILE: BrandProfile = {
  logoDataUrl: null,
  businessName: '',
  email: '',
};

export function loadBrandProfile(): BrandProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...EMPTY_PROFILE };
    const parsed = JSON.parse(raw) as Partial<BrandProfile>;
    return {
      logoDataUrl: typeof parsed.logoDataUrl === 'string' ? parsed.logoDataUrl : null,
      businessName: typeof parsed.businessName === 'string' ? parsed.businessName : '',
      email: typeof parsed.email === 'string' ? parsed.email : '',
    };
  } catch {
    return { ...EMPTY_PROFILE };
  }
}

export function saveBrandProfile(profile: BrandProfile): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  } catch {
    /* storage full or unavailable — branding simply won't persist */
  }
}

export function clearBrandLogo(profile: BrandProfile): BrandProfile {
  return { ...profile, logoDataUrl: null };
}

export function validateLogoFile(file: File): void {
  if (file.size > MAX_FILE_BYTES) {
    throw new Error('Logo must be 5 MB or smaller.');
  }
  if (!/^image\/(png|jpe?g|webp)$/i.test(file.type)) {
    throw new Error('Please upload a PNG, JPG, or WebP image.');
  }
}

/** Processes the uploaded data URL into the PDF-ready PNG: trimmed to content
 *  and fitted within 320×100 at 2x DPI, preserving transparency and aspect
 *  ratio. No background removal — the image is kept exactly as uploaded. */
export async function processLogoImage(rawDataUrl: string): Promise<string> {
  const img = await loadImage(rawDataUrl);
  return renderFitted(img);
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not decode the selected image.'));
    img.src = src;
  });
}

function renderFitted(img: HTMLImageElement): string {
  const w = img.naturalWidth;
  const h = img.naturalHeight;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('Your browser could not process this image.');
  ctx.drawImage(img, 0, 0);

  const imageData = ctx.getImageData(0, 0, w, h);
  return scaleToFitted(canvas, trimBox(imageData.data, w, h));
}

function trimBox(data: Uint8ClampedArray, w: number, h: number) {
  let minX = w;
  let minY = h;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > 8) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < 0) return { x: 0, y: 0, w, h };
  return { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 };
}

function scaleToFitted(source: HTMLCanvasElement, box: { x: number; y: number; w: number; h: number }): string {
  const out = document.createElement('canvas');
  const ratio = Math.min(FIT_W / box.w, FIT_H / box.h, 1);
  out.width = Math.max(1, Math.round(box.w * ratio * SCALE));
  out.height = Math.max(1, Math.round(box.h * ratio * SCALE));
  const ctx = out.getContext('2d');
  if (!ctx) throw new Error('Your browser could not process this image.');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(source, box.x, box.y, box.w, box.h, 0, 0, out.width, out.height);
  return out.toDataURL('image/png');
}
