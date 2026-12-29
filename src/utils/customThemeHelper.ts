import type { CustomFestivalTheme, FestivalMotifId } from '../types';

export const VALID_FESTIVAL_MOTIFS: FestivalMotifId[] = [
  'christmas',
  'new-year',
  'uttarayan',
  'holi',
  'rakshabandhan',
  'janmashtami',
  'navratri',
  'diwali',
];

export const DEFAULT_CUSTOM_THEME: CustomFestivalTheme = {
  label: 'Custom Theme',
  greeting: 'સનશાઇન આયુર્વેદા ક્લિનિક તરફથી આપ સૌને સુખ, શાંતિ અને ઉત્તમ સ્વાસ્થ્યની હાર્દિક શુભેચ્છાઓ.',
  primaryColor: '#1f4e5f',
  accentColor: '#b45309',
  bgPage: '#fbf8f2',
  motifStyle: 'diwali',
  useHeroImage: true,
};

const FEST_CSS_VARS = [
  '--fest-bg-page',
  '--fest-bg-soft',
  '--fest-bg-tint',
  '--fest-surface',
  '--fest-primary',
  '--fest-primary-dark',
  '--fest-primary-hover',
  '--fest-heading',
  '--fest-accent',
  '--fest-border',
  '--fest-team-bg',
  '--fest-team-gold',
  '--fest-reviews-bg',
  '--fest-badge-bg',
  '--fest-btn-grad',
  '--fest-btn-grad-hover',
  '--fest-btn-border',
  '--fest-btn-glow',
  '--fest-pattern-bg',
];

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

export function normalizeHex(raw: unknown, fallback: string): string {
  if (typeof raw !== 'string') return fallback;
  const cleaned = raw.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    return (
      '#' +
      cleaned
        .split('')
        .map((c) => c + c)
        .join('')
        .toLowerCase()
    );
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return '#' + cleaned.toLowerCase();
  }
  return fallback;
}

function hexToRgb(hex: string): [number, number, number] {
  const safe = normalizeHex(hex, '#155340').slice(1);
  return [
    parseInt(safe.slice(0, 2), 16),
    parseInt(safe.slice(2, 4), 16),
    parseInt(safe.slice(4, 6), 16),
  ];
}

function rgbToHex(r: number, g: number, b: number): string {
  const toH = (v: number) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0');
  return `#${toH(r)}${toH(g)}${toH(b)}`;
}

function mixHex(a: string, b: string, ratioB: number): string {
  const [r1, g1, b1] = hexToRgb(a);
  const [r2, g2, b2] = hexToRgb(b);
  const t = clamp(ratioB, 0, 1);
  return rgbToHex(r1 + (r2 - r1) * t, g1 + (g2 - g1) * t, b1 + (b2 - b1) * t);
}

function relativeLuminance(r: number, g: number, b: number): number {
  const lin = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

function ensureDarkReadable(hex: string, maxLum = 0.2): string {
  let current = normalizeHex(hex, '#155340');
  for (let i = 0; i < 10; i++) {
    const [r, g, b] = hexToRgb(current);
    if (relativeLuminance(r, g, b) <= maxLum) return current;
    current = mixHex(current, '#0b0b0c', 0.22);
  }
  return current;
}

function ensureLightPage(hex: string): string {
  const safe = normalizeHex(hex, '#fbf8f2');
  const [r, g, b] = hexToRgb(safe);
  const lum = relativeLuminance(r, g, b);
  if (lum >= 0.9) return safe;
  return mixHex(safe, '#ffffff', 0.92);
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
  else if (max === gn) h = (bn - rn) / d + 2;
  else h = (rn - gn) / d + 4;
  return [h * 60, s, l];
}

function hueDistance(h1: number, h2: number): number {
  const diff = Math.abs(h1 - h2) % 360;
  return Math.min(diff, 360 - diff);
}

export function sanitizeCustomTheme(raw: unknown): CustomFestivalTheme {
  const src = (raw && typeof raw === 'object' ? raw : {}) as Partial<CustomFestivalTheme>;
  const motifStyle = VALID_FESTIVAL_MOTIFS.includes(src.motifStyle as FestivalMotifId)
    ? (src.motifStyle as FestivalMotifId)
    : DEFAULT_CUSTOM_THEME.motifStyle;

  const dataUrl =
    typeof src.heroImageDataUrl === 'string' &&
    src.heroImageDataUrl.length <= 350000 &&
    /^data:image\/(jpeg|jpg|png|webp);base64,/i.test(src.heroImageDataUrl)
      ? src.heroImageDataUrl
      : undefined;

  return {
    label: (typeof src.label === 'string' ? src.label.trim() : DEFAULT_CUSTOM_THEME.label).slice(0, 60) || 'Custom Theme',
    greeting: (typeof src.greeting === 'string' ? src.greeting.trim() : DEFAULT_CUSTOM_THEME.greeting).slice(0, 260),
    primaryColor: normalizeHex(src.primaryColor, DEFAULT_CUSTOM_THEME.primaryColor),
    accentColor: normalizeHex(src.accentColor, DEFAULT_CUSTOM_THEME.accentColor),
    bgPage: normalizeHex(src.bgPage, DEFAULT_CUSTOM_THEME.bgPage),
    motifStyle,
    useHeroImage: typeof src.useHeroImage === 'boolean' ? src.useHeroImage : true,
    ...(dataUrl ? { heroImageDataUrl: dataUrl } : {}),
  };
}

export function buildCustomFestivalCssVars(
  rawCustom?: CustomFestivalTheme
): Record<string, string> {
  const custom = sanitizeCustomTheme(rawCustom);
  const primary = ensureDarkReadable(custom.primaryColor, 0.22);
  const primaryDark = mixHex(primary, '#070a0d', 0.32);
  const heading = mixHex(primary, '#08100d', 0.24);
  const accent = ensureDarkReadable(custom.accentColor, 0.28);
  const bgPage = ensureLightPage(custom.bgPage);
  const bgSoft = mixHex(bgPage, primary, 0.06);
  const bgTint = mixHex(bgPage, primary, 0.12);
  const border = mixHex(bgPage, primary, 0.24);
  const goldTrim = mixHex(accent, '#f5d98a', 0.45);
  const [pr, pg, pb] = hexToRgb(primary);
  const patternStroke = encodeURIComponent(accent);
  const patternDot = encodeURIComponent(primary);

  return {
    '--fest-bg-page': bgPage,
    '--fest-bg-soft': bgSoft,
    '--fest-bg-tint': bgTint,
    '--fest-surface': '#ffffff',
    '--fest-primary': primary,
    '--fest-primary-dark': primaryDark,
    '--fest-primary-hover': primaryDark,
    '--fest-heading': heading,
    '--fest-accent': accent,
    '--fest-border': border,
    '--fest-team-bg': `radial-gradient(ellipse at 50% 0%, ${mixHex(primary, '#ffffff', 0.1)} 0%, ${mixHex(primaryDark, '#05080b', 0.35)} 74%)`,
    '--fest-team-gold': mixHex(accent, '#fef0c7', 0.68),
    '--fest-reviews-bg': `linear-gradient(115deg, ${mixHex(bgPage, accent, 0.1)} 0%, ${mixHex(bgPage, primary, 0.09)} 100%)`,
    '--fest-badge-bg': mixHex(bgPage, accent, 0.18),
    '--fest-btn-grad': `linear-gradient(135deg, ${mixHex(primary, '#ffffff', 0.08)} 0%, ${primary} 56%, ${mixHex(accent, primaryDark, 0.25)} 100%)`,
    '--fest-btn-grad-hover': `linear-gradient(135deg, ${primary} 0%, ${primaryDark} 58%, ${accent} 100%)`,
    '--fest-btn-border': goldTrim,
    '--fest-btn-glow': `rgba(${pr}, ${pg}, ${pb}, 0.28)`,
    '--fest-pattern-bg': `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='68' height='68' viewBox='0 0 68 68'%3E%3Cg fill='none' stroke='${patternStroke}' stroke-opacity='0.075' stroke-width='1.3'%3E%3Cpath d='M34 14l4 16 16 4-16 4-4 16-4-16-16-4 16-4z'/%3E%3Ccircle cx='12' cy='12' r='2.5' fill='${patternDot}' fill-opacity='0.065' stroke='none'/%3E%3C/g%3E%3C/svg%3E")`,
  };
}

export function applyCustomFestivalCssVars(custom: CustomFestivalTheme | null): void {
  if (typeof document === 'undefined') return;
  const rootStyle = document.documentElement.style;
  if (!custom) {
    FEST_CSS_VARS.forEach((key) => rootStyle.removeProperty(key));
    return;
  }
  const vars = buildCustomFestivalCssVars(custom);
  Object.entries(vars).forEach(([key, value]) => {
    rootStyle.setProperty(key, value);
  });
}

/**
 * Parse a Coolors palette link (coolors.co/1a4d2e-d97706-fff8e7), Color Hunt link, or comma/space-separated hex codes.
 */
export function parsePaletteInput(input: string): {
  primaryColor: string;
  accentColor: string;
  bgPage: string;
} | null {
  const text = input.trim();
  if (!text) return null;

  let hexes: string[] = [];

  const coolorsMatch = text.match(/coolors\.co\/(?:palette\/)?([0-9a-fA-F]{6}(?:-[0-9a-fA-F]{6}){1,9})/);
  if (coolorsMatch) {
    hexes = coolorsMatch[1].split('-').map((c) => `#${c.toLowerCase()}`);
  } else {
    const matches = text.match(/#?[0-9a-fA-F]{6}\b/g);
    if (matches && matches.length >= 2) {
      hexes = matches.map((c) => normalizeHex(c, '#155340'));
    }
  }

  if (hexes.length < 2) return null;

  // Pick darkest rich color for primary, brightest saturated color for accent, lightest for page background
  const scored = hexes.map((hex) => {
    const [r, g, b] = hexToRgb(hex);
    const [, s, l] = rgbToHsl(r, g, b);
    const lum = relativeLuminance(r, g, b);
    return { hex, s, l, lum };
  });

  const sortedByDark = [...scored].sort((a, b) => a.lum - b.lum);
  const primaryColor = ensureDarkReadable(sortedByDark[0].hex, 0.22);

  const accentCandidates = scored.filter((c) => c.hex !== sortedByDark[0].hex);
  const bestAccent = accentCandidates.sort((a, b) => b.s - a.s || a.lum - b.lum)[0] || sortedByDark[1];
  const accentColor = ensureDarkReadable(bestAccent.hex, 0.3);

  const lightest = [...scored].sort((a, b) => b.lum - a.lum)[0];
  const bgPage =
    lightest.lum > 0.65
      ? ensureLightPage(lightest.hex)
      : mixHex(primaryColor, '#ffffff', 0.94);

  return { primaryColor, accentColor, bgPage };
}

/**
 * Extract dominant theme palette + compressed JPEG hero backdrop from an uploaded reference image entirely in the browser.
 */
export function extractPaletteFromImageFile(file: File): Promise<{
  primaryColor: string;
  accentColor: string;
  bgPage: string;
  heroImageDataUrl: string;
}> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image.'));
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        reject(new Error('Invalid image file.'));
        return;
      }
      const img = new Image();
      img.onerror = () => reject(new Error('Could not decode this image format.'));
      img.onload = () => {
        try {
          // 1. Sample 64x64 pixels for fast dominant hue extraction
          const sampleSize = 64;
          const sampleCanvas = document.createElement('canvas');
          sampleCanvas.width = sampleSize;
          sampleCanvas.height = sampleSize;
          const sCtx = sampleCanvas.getContext('2d');
          if (!sCtx) throw new Error('Canvas unavailable.');
          sCtx.drawImage(img, 0, 0, sampleSize, sampleSize);
          const pixels = sCtx.getImageData(0, 0, sampleSize, sampleSize).data;

          interface Bucket {
            count: number;
            r: number;
            g: number;
            b: number;
            satSum: number;
            lumSum: number;
          }
          const buckets = new Map<string, Bucket>();

          for (let i = 0; i < pixels.length; i += 4) {
            const a = pixels[i + 3];
            if (a < 180) continue;
            const r = pixels[i];
            const g = pixels[i + 1];
            const b = pixels[i + 2];
            const [, s, l] = rgbToHsl(r, g, b);
            // Skip near-pure white/black noise when finding color personality
            if (l > 0.94 || l < 0.06) continue;
            const qR = Math.round(r / 32) * 32;
            const qG = Math.round(g / 32) * 32;
            const qB = Math.round(b / 32) * 32;
            const key = `${qR},${qG},${qB}`;
            const cur = buckets.get(key) || { count: 0, r: 0, g: 0, b: 0, satSum: 0, lumSum: 0 };
            cur.count += 1;
            cur.r += r;
            cur.g += g;
            cur.b += b;
            cur.satSum += s;
            cur.lumSum += l;
            buckets.set(key, cur);
          }

          const ranked = Array.from(buckets.values())
            .map((bk) => {
              const r = bk.r / bk.count;
              const g = bk.g / bk.count;
              const b = bk.b / bk.count;
              const [h, s, l] = rgbToHsl(r, g, b);
              const score = bk.count * (0.4 + s * 1.4);
              return { hex: rgbToHex(r, g, b), h, s, l, score, count: bk.count };
            })
            .sort((a, b) => b.score - a.score);

          const primaryCandidate =
            ranked.find((c) => c.l >= 0.14 && c.l <= 0.65 && c.s >= 0.18) ||
            ranked[0] ||
            { hex: '#1f4e5f', h: 196, s: 0.5, l: 0.25 };

          const accentCandidate =
            ranked.find((c) => hueDistance(c.h, primaryCandidate.h) >= 28 && c.s >= 0.24) ||
            ranked.find((c) => c.hex !== primaryCandidate.hex && c.s >= 0.2) ||
            { hex: mixHex(primaryCandidate.hex, '#d97706', 0.65) };

          const primaryColor = ensureDarkReadable(primaryCandidate.hex, 0.22);
          const accentColor = ensureDarkReadable(accentCandidate.hex, 0.28);
          const bgPage = mixHex(primaryColor, '#fffdf9', 0.94);

          // 2. Compress image to JPEG data URL safely under Firestore 1 MiB limit
          const maxWidth = 960;
          const scale = Math.min(1, maxWidth / Math.max(1, img.width));
          const outW = Math.max(1, Math.round(img.width * scale));
          const outH = Math.max(1, Math.round(img.height * scale));
          const outCanvas = document.createElement('canvas');
          outCanvas.width = outW;
          outCanvas.height = outH;
          const oCtx = outCanvas.getContext('2d');
          if (!oCtx) throw new Error('Canvas unavailable.');
          oCtx.fillStyle = '#fffdf9';
          oCtx.fillRect(0, 0, outW, outH);
          oCtx.drawImage(img, 0, 0, outW, outH);

          const encodeBest = (c: HTMLCanvasElement, q: number): string => {
            const webp = c.toDataURL('image/webp', q);
            const jpg = c.toDataURL('image/jpeg', q);
            return webp.startsWith('data:image/webp') && webp.length < jpg.length ? webp : jpg;
          };

          let heroImageDataUrl = encodeBest(outCanvas, 0.72);
          if (heroImageDataUrl.length > 260000) {
            heroImageDataUrl = encodeBest(outCanvas, 0.56);
          }
          if (heroImageDataUrl.length > 300000) {
            const smallScale = 0.72;
            const sCanvas = document.createElement('canvas');
            sCanvas.width = Math.max(1, Math.round(outW * smallScale));
            sCanvas.height = Math.max(1, Math.round(outH * smallScale));
            const ctx2 = sCanvas.getContext('2d');
            if (ctx2) {
              ctx2.fillStyle = '#fffdf9';
              ctx2.fillRect(0, 0, sCanvas.width, sCanvas.height);
              ctx2.drawImage(outCanvas, 0, 0, sCanvas.width, sCanvas.height);
              heroImageDataUrl = encodeBest(sCanvas, 0.58);
            }
          }

          resolve({ primaryColor, accentColor, bgPage, heroImageDataUrl });
        } catch (err) {
          reject(err instanceof Error ? err : new Error('Failed to extract colors.'));
        }
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}
