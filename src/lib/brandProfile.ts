const STORAGE_KEY = 'ilmp_brand_profile';
const MAX_FILE_BYTES = 5 * 1024 * 1024;
const FIT_W = 320;
const FIT_H = 100;
const SCALE = 2; // 2x DPI for crisp PDF rendering

export interface BrandProfile {
  logoDataUrl: string | null;
  rawLogoDataUrl: string | null;
  removeBg: boolean;
  businessName: string;
  email: string;
}

const EMPTY_PROFILE: BrandProfile = {
  logoDataUrl: null,
  rawLogoDataUrl: null,
  removeBg: false,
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
      rawLogoDataUrl: typeof parsed.rawLogoDataUrl === 'string' ? parsed.rawLogoDataUrl : null,
      removeBg: typeof parsed.removeBg === 'boolean' ? parsed.removeBg : false,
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
  return { ...profile, logoDataUrl: null, rawLogoDataUrl: null };
}

export function validateLogoFile(file: File): void {
  if (file.size > MAX_FILE_BYTES) {
    throw new Error('Logo must be 5 MB or smaller.');
  }
  if (!/^image\/(png|jpe?g|webp)$/i.test(file.type)) {
    throw new Error('Please upload a PNG, JPG, or WebP image.');
  }
}

/** Processes the untouched raw data URL already stored in the brand profile.
 *  Returns the PDF-ready PNG data URL (background optionally removed, trimmed,
 *  fitted within 320×100 at 2x DPI). */
export async function processLogoImage(rawDataUrl: string, removeBg: boolean): Promise<string> {
  const img = await loadImage(rawDataUrl);
  return renderProcessed(img, removeBg);
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not decode the selected image.'));
    img.src = src;
  });
}

/** Two-pass background removal: pass 1 strips the outer transparent-or-white
 *  margin; pass 2 — only when the newly exposed outer box is a low-saturation
 *  dark square — flood-fills that dark backdrop away while leaving vibrant
 *  icons and inner white shapes untouched. */
function renderProcessed(img: HTMLImageElement, removeBg: boolean): string {
  const w = img.naturalWidth;
  const h = img.naturalHeight;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('Your browser could not process this image.');
  ctx.drawImage(img, 0, 0);

  const imageData = ctx.getImageData(0, 0, w, h);
  const data = imageData.data;

  if (removeBg) {
    if (clearOuterMargin(data, w, h)) {
      const box = exposedEdgeColor(data, w, h);
      if (box && isDarkLowSat(box)) {
        borderFloodFill(data, w, h, box);
        featherBand(data, w, h, box);
      }
    }
  }

  return scaleToFitted(canvas, trimBox(data, w, h));
}

function dist2(r: number, g: number, b: number, bg: [number, number, number]): number {
  const dr = r - bg[0];
  const dg = g - bg[1];
  const db = b - bg[2];
  return dr * dr + dg * dg + db * db;
}

/** Pass 1: BFS inward from every border pixel, clearing pixels that are
 *  already transparent or near-white so a dark backdrop becomes the new
 *  outer edge. Returns true when anything was cleared. */
function clearOuterMargin(data: Uint8ClampedArray, w: number, h: number): boolean {
  const visited = new Uint8Array(w * h);
  const queue: number[] = [];
  const push = (i: number) => {
    if (!visited[i]) {
      visited[i] = 1;
      queue.push(i);
    }
  };

  for (let x = 0; x < w; x++) {
    push(x);
    push((h - 1) * w + x);
  }
  for (let y = 0; y < h; y++) {
    push(y * w);
    push(y * w + w - 1);
  }

  let cleared = false;
  while (queue.length > 0) {
    const i = queue.pop()!;
    const p = i * 4;
    const isWhite = data[p] > 225 && data[p + 1] > 225 && data[p + 2] > 225;
    if (data[p + 3] >= 20 && !isWhite) continue;
    if (data[p + 3] !== 0) {
      data[p + 3] = 0;
      cleared = true;
    }
    const x = i % w;
    const y = (i - x) / w;
    if (x > 0) push(i - 1);
    if (x < w - 1) push(i + 1);
    if (y > 0) push(i - w);
    if (y < h - 1) push(i + w);
  }
  return cleared;
}

/** Average color of the opaque pixels newly exposed at the outer edge after
 *  pass 1 — the candidate "dark square" backdrop color. */
function exposedEdgeColor(data: Uint8ClampedArray, w: number, h: number): [number, number, number] | null {
  let r = 0;
  let g = 0;
  let b = 0;
  let n = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const p = i * 4;
      if (data[p + 3] < 8) continue;
      const touchesClear =
        x === 0 || y === 0 || x === w - 1 || y === h - 1 ||
        data[(i - 1) * 4 + 3] === 0 ||
        data[(i + 1) * 4 + 3] === 0 ||
        data[(i - w) * 4 + 3] === 0 ||
        data[(i + w) * 4 + 3] === 0;
      if (!touchesClear) continue;
      r += data[p];
      g += data[p + 1];
      b += data[p + 2];
      n++;
    }
  }
  if (n === 0) return null;
  return [Math.round(r / n), Math.round(g / n), Math.round(b / n)];
}

function isDarkLowSat([r, g, b]: [number, number, number]): boolean {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const sat = max === 0 ? 0 : (max - min) / max;
  return sat < 0.35 && r < 60 && g < 70 && b < 85;
}

/** Pass 2: multi-seed BFS from the border (through transparent corridors) that
 *  clears pixels within RGB distance 65 of the dark box color. Only
 *  border-connected pixels are cleared, so inner white shapes and vibrant
 *  colored icons stay intact. */
function borderFloodFill(data: Uint8ClampedArray, w: number, h: number, bg: [number, number, number]): void {
  const CLEAR_DIST2 = 65 * 65;
  const visited = new Uint8Array(w * h);
  const queue: number[] = [];
  const push = (i: number) => {
    if (!visited[i]) {
      visited[i] = 1;
      queue.push(i);
    }
  };

  for (let x = 0; x < w; x++) {
    push(x);
    push((h - 1) * w + x);
  }
  for (let y = 0; y < h; y++) {
    push(y * w);
    push(y * w + w - 1);
  }

  while (queue.length > 0) {
    const i = queue.pop()!;
    const p = i * 4;
    if (data[p + 3] !== 0) {
      if (dist2(data[p], data[p + 1], data[p + 2], bg) >= CLEAR_DIST2) continue;
      data[p + 3] = 0;
    }
    const x = i % w;
    const y = (i - x) / w;
    if (x > 0) push(i - 1);
    if (x < w - 1) push(i + 1);
    if (y > 0) push(i - w);
    if (y < h - 1) push(i + w);
  }
}

/** Pixels in the 65–82 distance band that touch cleared area get a graded
 *  alpha (65 → fully transparent, 82 → fully opaque) so edges look smooth.
 *  Runs after pass 2 against the same dark box color. */
function featherBand(data: Uint8ClampedArray, w: number, h: number, bg: [number, number, number]): void {
  const NEAR = 65;
  const FAR = 82;
  const alphas: number[] = new Array(w * h).fill(-1);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const p = i * 4;
      if (data[p + 3] === 0) continue;
      const touchesCleared =
        (x > 0 && data[(i - 1) * 4 + 3] === 0) ||
        (x < w - 1 && data[(i + 1) * 4 + 3] === 0) ||
        (y > 0 && data[(i - w) * 4 + 3] === 0) ||
        (y < h - 1 && data[(i + w) * 4 + 3] === 0);
      if (!touchesCleared) continue;
      const d = Math.sqrt(dist2(data[p], data[p + 1], data[p + 2], bg));
      if (d >= NEAR && d < FAR) {
        alphas[i] = Math.round(255 * ((FAR - d) / (FAR - NEAR)));
      }
    }
  }
  alphas.forEach((a, i) => {
    if (a >= 0) data[i * 4 + 3] = a;
  });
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
