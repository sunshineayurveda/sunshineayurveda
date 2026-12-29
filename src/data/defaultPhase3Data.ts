import { GUIDE_VIDEOS, TREATMENTS } from './clinicData';
import type { GuideVideo, LocalizedText, TreatmentGuide } from '../types';

/**
 * IMMUTABLE ORIGINAL DEFAULT PHASE 3 DATA SNAPSHOT
 * Kept strictly separate from live Firebase overrides (`clinicConfig/treatments`,
 * `clinicConfig/guideVideos`). Original TREATMENTS and GUIDE_VIDEOS in clinicData.ts
 * are never mutated and can always be restored safely with one click.
 */

const TREATMENT_CATEGORIES: TreatmentGuide['category'][] = [
  'core',
  'digestive',
  'lifestyle',
  'women',
  'pain',
];

const DEFAULT_TREATMENT_IMAGE_BY_ID: Record<string, string> = Object.fromEntries(
  TREATMENTS.filter((item) => Boolean(item.image)).map((item) => [item.id, item.image as string])
);

const DEFAULT_POSTER_BY_ID: Record<string, string> = Object.fromEntries(
  GUIDE_VIDEOS.map((item) => [item.id, item.poster])
);

const DEFAULT_VIDEO_BY_ID: Record<string, string> = Object.fromEntries(
  GUIDE_VIDEOS.map((item) => [item.id, item.videoUrl])
);

function cloneLoc(src: LocalizedText): LocalizedText {
  return { gu: src.gu, en: src.en, hi: src.hi };
}

function cleanLoc(raw: unknown, fallback: LocalizedText, maxLen: number): LocalizedText {
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Partial<LocalizedText>;
  return {
    gu: (typeof obj.gu === 'string' ? obj.gu.trim() : fallback.gu).slice(0, maxLen) || fallback.gu,
    en: (typeof obj.en === 'string' ? obj.en.trim() : fallback.en).slice(0, maxLen) || fallback.en,
    hi: (typeof obj.hi === 'string' ? obj.hi.trim() : fallback.hi).slice(0, maxLen) || fallback.hi,
  };
}

function cleanLocArray(raw: unknown, maxItems: number, maxLen: number): LocalizedText[] {
  if (!Array.isArray(raw)) return [];
  const out: LocalizedText[] = [];
  for (let i = 0; i < raw.length && out.length < maxItems; i++) {
    const obj = (raw[i] && typeof raw[i] === 'object' ? raw[i] : {}) as Partial<LocalizedText>;
    const gu = typeof obj.gu === 'string' ? obj.gu.trim().slice(0, maxLen) : '';
    const en = typeof obj.en === 'string' ? obj.en.trim().slice(0, maxLen) : '';
    const hi = typeof obj.hi === 'string' ? obj.hi.trim().slice(0, maxLen) : '';
    if (gu || en || hi) {
      out.push({ gu: gu || en || hi, en: en || gu || hi, hi: hi || gu || en });
    }
  }
  return out;
}

export function resolveTreatmentImage(raw: string | undefined, fallbackId?: string): string {
  const val = (raw || '').trim();
  if (!val) return '';
  if (val.startsWith('asset:treatment:')) {
    const id = val.slice('asset:treatment:'.length);
    return DEFAULT_TREATMENT_IMAGE_BY_ID[id] || '';
  }
  if (/^https:\/\//i.test(val) || /^data:image\/(jpeg|jpg|png|webp);base64,/i.test(val)) {
    return val;
  }
  if (fallbackId && DEFAULT_TREATMENT_IMAGE_BY_ID[fallbackId] && val === DEFAULT_TREATMENT_IMAGE_BY_ID[fallbackId]) {
    return val;
  }
  return '';
}

export function serializeTreatmentImage(raw: string | undefined, fallbackId?: string): string {
  const val = (raw || '').trim();
  if (!val) return '';
  if (val.startsWith('asset:treatment:')) return val;
  for (const [id, assetUrl] of Object.entries(DEFAULT_TREATMENT_IMAGE_BY_ID)) {
    if (val === assetUrl) return `asset:treatment:${id}`;
  }
  if (fallbackId && DEFAULT_TREATMENT_IMAGE_BY_ID[fallbackId] && val === DEFAULT_TREATMENT_IMAGE_BY_ID[fallbackId]) {
    return `asset:treatment:${fallbackId}`;
  }
  if (/^https:\/\//i.test(val) || /^data:image\/(jpeg|jpg|png|webp);base64,/i.test(val)) {
    return val;
  }
  return '';
}

function cloneTreatment(item: TreatmentGuide): TreatmentGuide {
  return {
    id: item.id,
    title: cloneLoc(item.title),
    shortDesc: cloneLoc(item.shortDesc),
    category: item.category,
    ...(typeof item.spriteIndex === 'number' ? { spriteIndex: item.spriteIndex } : {}),
    ...(item.image ? { image: item.image } : {}),
    isCoreCard: Boolean(item.isCoreCard),
    doshaNote: cloneLoc(item.doshaNote),
    symptoms: item.symptoms.map(cloneLoc),
    careApproach: item.careApproach.map(cloneLoc),
    dietTips: {
      prefer: item.dietTips.prefer.map(cloneLoc),
      avoid: item.dietTips.avoid.map(cloneLoc),
    },
    durationNote: cloneLoc(item.durationNote),
  };
}

export function cloneDefaultTreatments(): TreatmentGuide[] {
  return TREATMENTS.map(cloneTreatment);
}

export function sanitizeTreatments(raw: unknown, forFirestore = false): TreatmentGuide[] {
  const arr = Array.isArray(raw)
    ? raw
    : raw && typeof raw === 'object' && Array.isArray((raw as { items?: unknown }).items)
      ? (raw as { items: unknown[] }).items
      : [];

  const items: TreatmentGuide[] = [];
  const seen = new Set<string>();

  for (let i = 0; i < arr.length && items.length < 24; i++) {
    const row = arr[i] as Partial<TreatmentGuide> | null;
    if (!row || typeof row !== 'object') continue;
    const rawId = typeof row.id === 'string' ? row.id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40) : '';
    const id = rawId && !seen.has(rawId) ? rawId : `tr_${Date.now()}_${i}`;
    seen.add(id);

    const category = TREATMENT_CATEGORIES.includes(row.category as TreatmentGuide['category'])
      ? (row.category as TreatmentGuide['category'])
      : 'core';

    const img = forFirestore
      ? serializeTreatmentImage(row.image, id)
      : resolveTreatmentImage(row.image, id);

    const spriteIndex =
      typeof row.spriteIndex === 'number' && row.spriteIndex >= 0 && row.spriteIndex <= 5
        ? Math.floor(row.spriteIndex)
        : undefined;

    const dietSrc = (row.dietTips && typeof row.dietTips === 'object' ? row.dietTips : {}) as Partial<TreatmentGuide['dietTips']>;

    items.push({
      id,
      title: cleanLoc(row.title, { gu: 'નવી સારવાર', en: 'New Treatment', hi: 'नया उपचार' }, 90),
      shortDesc: cleanLoc(row.shortDesc, { gu: 'ટૂંકી માહિતી અહીં લખો.', en: 'Add short description here.', hi: 'संक्षिप्त विवरण यहाँ लिखें।' }, 260),
      category,
      ...(spriteIndex !== undefined ? { spriteIndex } : {}),
      ...(img ? { image: img } : {}),
      isCoreCard: row.isCoreCard !== false,
      doshaNote: cleanLoc(row.doshaNote, { gu: 'પ્રકૃતિ અનુસાર વ્યક્તિગત માર્ગદર્શન.', en: 'Personalized Prakriti-aligned guidance.', hi: 'प्रकृति अनुसार व्यक्तिगत मार्गदर्शन।' }, 240),
      symptoms: cleanLocArray(row.symptoms, 8, 160),
      careApproach: cleanLocArray(row.careApproach, 8, 180),
      dietTips: {
        prefer: cleanLocArray(dietSrc.prefer, 6, 160),
        avoid: cleanLocArray(dietSrc.avoid, 6, 160),
      },
      durationNote: cleanLoc(row.durationNote, { gu: 'ડૉક્ટરની સલાહ મુજબ સમયગાળો.', en: 'Duration guided by physician review.', hi: 'चिकित्सक परामर्श के अनुसार अवधि।' }, 200),
    });
  }

  if (items.length === 0) {
    const def = cloneDefaultTreatments();
    return forFirestore
      ? def.map((t) => (t.image ? { ...t, image: serializeTreatmentImage(t.image, t.id) } : t))
      : def;
  }

  return items;
}

// ============================================================
// GUIDE VIDEOS & YOUTUBE SUPPORT
// ============================================================

export function getYouTubeId(rawUrl: string | undefined): string | null {
  const url = (rawUrl || '').trim();
  if (!url) return null;
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  return match ? match[1] : null;
}

export function getYouTubeEmbedUrl(rawUrl: string | undefined): string | null {
  const id = getYouTubeId(rawUrl);
  return id ? `https://www.youtube.com/embed/${id}?autoplay=1&rel=0` : null;
}

export function getYouTubeThumbUrl(rawUrl: string | undefined): string | null {
  const id = getYouTubeId(rawUrl);
  return id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : null;
}

export function resolveVideoPoster(raw: string | undefined, fallbackId?: string, videoUrl?: string): string {
  const val = (raw || '').trim();
  if (val.startsWith('asset:poster:')) {
    const id = val.slice('asset:poster:'.length);
    return DEFAULT_POSTER_BY_ID[id] || '';
  }
  if (/^https:\/\//i.test(val) || /^data:image\/(jpeg|jpg|png|webp);base64,/i.test(val)) {
    return val;
  }
  if (fallbackId && DEFAULT_POSTER_BY_ID[fallbackId] && (!val || val.startsWith('/assets/') || val.startsWith('./assets/'))) {
    return DEFAULT_POSTER_BY_ID[fallbackId];
  }
  return getYouTubeThumbUrl(videoUrl) || '';
}

export function serializeVideoPoster(raw: string | undefined, fallbackId?: string): string {
  const val = (raw || '').trim();
  if (!val) {
    return fallbackId && DEFAULT_POSTER_BY_ID[fallbackId] ? `asset:poster:${fallbackId}` : '';
  }
  if (val.startsWith('asset:poster:')) return val;
  for (const [id, url] of Object.entries(DEFAULT_POSTER_BY_ID)) {
    if (val === url) return `asset:poster:${id}`;
  }
  if (/^https:\/\//i.test(val) || /^data:image\/(jpeg|jpg|png|webp);base64,/i.test(val)) {
    return val;
  }
  return fallbackId && DEFAULT_POSTER_BY_ID[fallbackId] ? `asset:poster:${fallbackId}` : '';
}

export function resolveVideoUrl(raw: string | undefined, fallbackId?: string): string {
  const val = (raw || '').trim();
  if (val.startsWith('asset:video:')) {
    const id = val.slice('asset:video:'.length);
    return DEFAULT_VIDEO_BY_ID[id] || '';
  }
  if (/^https:\/\//i.test(val)) return val;
  if (fallbackId && DEFAULT_VIDEO_BY_ID[fallbackId] && (!val || val.startsWith('/assets/') || val.startsWith('./assets/'))) {
    return DEFAULT_VIDEO_BY_ID[fallbackId];
  }
  return '';
}

export function serializeVideoUrl(raw: string | undefined, fallbackId?: string): string {
  const val = (raw || '').trim();
  if (!val) {
    return fallbackId && DEFAULT_VIDEO_BY_ID[fallbackId] ? `asset:video:${fallbackId}` : '';
  }
  if (val.startsWith('asset:video:')) return val;
  for (const [id, url] of Object.entries(DEFAULT_VIDEO_BY_ID)) {
    if (val === url) return `asset:video:${id}`;
  }
  if (/^https:\/\//i.test(val)) return val;
  return fallbackId && DEFAULT_VIDEO_BY_ID[fallbackId] ? `asset:video:${fallbackId}` : '';
}

export function cloneDefaultGuideVideos(): GuideVideo[] {
  return GUIDE_VIDEOS.map((item) => ({
    id: item.id,
    title: cloneLoc(item.title),
    summary: cloneLoc(item.summary),
    duration: item.duration,
    poster: item.poster,
    videoUrl: item.videoUrl,
    relatedTopicId: item.relatedTopicId,
    ...(item.thumbPosition ? { thumbPosition: item.thumbPosition } : {}),
  }));
}

export function sanitizeGuideVideos(raw: unknown, forFirestore = false): GuideVideo[] {
  const arr = Array.isArray(raw)
    ? raw
    : raw && typeof raw === 'object' && Array.isArray((raw as { items?: unknown }).items)
      ? (raw as { items: unknown[] }).items
      : [];

  const items: GuideVideo[] = [];
  const seen = new Set<string>();

  for (let i = 0; i < arr.length && items.length < 30; i++) {
    const row = arr[i] as Partial<GuideVideo> | null;
    if (!row || typeof row !== 'object') continue;
    const rawId = typeof row.id === 'string' ? row.id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40) : '';
    const id = rawId && !seen.has(rawId) ? rawId : `vid_${Date.now()}_${i}`;
    seen.add(id);

    const videoUrl = forFirestore
      ? serializeVideoUrl(row.videoUrl, id)
      : resolveVideoUrl(row.videoUrl, id);
    const poster = forFirestore
      ? serializeVideoPoster(row.poster, id)
      : resolveVideoPoster(row.poster, id, videoUrl);

    items.push({
      id,
      title: cleanLoc(row.title, { gu: 'નવો વિડિયો', en: 'New Video', hi: 'नया वीडियो' }, 120),
      summary: cleanLoc(row.summary, { gu: 'દર્દીનો અનુભવ વિડિયો.', en: 'Patient experience video.', hi: 'मरीज़ का अनुभव वीडियो।' }, 280),
      duration: typeof row.duration === 'string' ? row.duration.trim().slice(0, 16) || '0:30' : '0:30',
      poster,
      videoUrl,
      relatedTopicId: typeof row.relatedTopicId === 'string' ? row.relatedTopicId.trim().slice(0, 40) : '',
      thumbPosition: row.thumbPosition === 'center' ? 'center' : 'top',
    });
  }

  return items;
}
