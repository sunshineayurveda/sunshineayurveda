import { CLINIC_ASSETS, DOCTORS, FAQS, FOUNDERS, INITIAL_GALLERY } from './clinicData';
import type {
  DoctorProfile,
  FaqItem,
  GalleryOverride,
  GalleryPhoto,
  GallerySettings,
  LocalizedText,
  TeamContent,
} from '../types';

/**
 * IMMUTABLE ORIGINAL DEFAULT PHASE 2 DATA SNAPSHOT
 * Kept strictly separate from live Firebase overrides (`clinicConfig/doctors`,
 * `clinicConfig/faqs`, `clinicConfig/gallerySettings`, `galleryItems/*`).
 */

const DOCTOR_ASSET_MAP: Record<string, string> = {
  'asset:chandrika': CLINIC_ASSETS.chandrikaTeam,
  'asset:feni': CLINIC_ASSETS.feniTeam,
  'asset:chandrikaCard': CLINIC_ASSETS.chandrikaCard,
  'asset:feniCard': CLINIC_ASSETS.feniCard,
};

export function resolveDoctorPhoto(raw: string | undefined, fallbackId?: string): string {
  const val = (raw || '').trim();
  if (val && DOCTOR_ASSET_MAP[val]) return DOCTOR_ASSET_MAP[val];
  if (val && (/^https:\/\//i.test(val) || /^data:image\/(jpeg|jpg|png|webp);base64,/i.test(val))) {
    return val;
  }
  if (fallbackId === 'chandrika') return CLINIC_ASSETS.chandrikaTeam;
  if (fallbackId === 'feni') return CLINIC_ASSETS.feniTeam;
  return CLINIC_ASSETS.logoLight;
}

export function serializeDoctorPhoto(raw: string | undefined, fallbackId?: string): string {
  const val = (raw || '').trim();
  if (!val) {
    if (fallbackId === 'chandrika') return 'asset:chandrika';
    if (fallbackId === 'feni') return 'asset:feni';
    return '';
  }
  if (DOCTOR_ASSET_MAP[val]) return val;
  if (val === CLINIC_ASSETS.chandrikaTeam) return 'asset:chandrika';
  if (val === CLINIC_ASSETS.feniTeam) return 'asset:feni';
  if (val === CLINIC_ASSETS.chandrikaCard) return 'asset:chandrikaCard';
  if (val === CLINIC_ASSETS.feniCard) return 'asset:feniCard';
  if (/^https:\/\//i.test(val) || /^data:image\/(jpeg|jpg|png|webp);base64,/i.test(val)) {
    return val;
  }
  if (fallbackId === 'chandrika') return 'asset:chandrika';
  if (fallbackId === 'feni') return 'asset:feni';
  return '';
}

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

function cleanText(raw: unknown, fallback: string, maxLen: number): string {
  if (typeof raw !== 'string') return fallback;
  const trimmed = raw.trim();
  return trimmed ? trimmed.slice(0, maxLen) : fallback;
}

function cloneDoctor(doc: DoctorProfile): DoctorProfile {
  return {
    id: doc.id,
    displayName: doc.displayName,
    firstName: doc.firstName,
    lastName: doc.lastName,
    name: cloneLoc(doc.name),
    degree: doc.degree,
    registration: doc.registration,
    specialty: cloneLoc(doc.specialty),
    experience: cloneLoc(doc.experience),
    languages: cloneLoc(doc.languages),
    teamPhoto: doc.teamPhoto,
    cardPhoto: doc.cardPhoto,
    bio: cloneLoc(doc.bio),
    focusAreas: doc.focusAreas.map(cloneLoc),
  };
}

export function cloneDefaultTeamContent(): TeamContent {
  return {
    founders: [FOUNDERS[0], FOUNDERS[1]],
    doctors: DOCTORS.map(cloneDoctor),
  };
}

export function sanitizeTeamContent(raw: unknown, forFirestore = false): TeamContent {
  const src = (raw && typeof raw === 'object' ? raw : {}) as Partial<TeamContent>;
  const rawFounders = Array.isArray(src.founders) ? src.founders : [];
  const founders: [string, string] = [
    cleanText(rawFounders[0], FOUNDERS[0], 80),
    cleanText(rawFounders[1], FOUNDERS[1], 80),
  ];

  const rawDocs = Array.isArray(src.doctors) ? src.doctors : [];
  const doctors: DoctorProfile[] = [];
  const seenIds = new Set<string>();

  for (let i = 0; i < rawDocs.length && doctors.length < 12; i++) {
    const item = rawDocs[i] as Partial<DoctorProfile> | null;
    if (!item || typeof item !== 'object') continue;
    const rawId = typeof item.id === 'string' ? item.id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40) : '';
    const id = rawId && !seenIds.has(rawId) ? rawId : `doc_${Date.now()}_${i}`;
    seenIds.add(id);

    const displayName = cleanText(item.displayName, item.name?.en || 'Doctor', 80);
    const parts = displayName.split(/\s+/);
    const fallbackFirst = parts.length > 1 ? parts.slice(0, -1).join(' ') : displayName;
    const fallbackLast = parts.length > 1 ? parts[parts.length - 1] : '';

    const rawTeamPhoto = forFirestore
      ? serializeDoctorPhoto(item.teamPhoto, id)
      : resolveDoctorPhoto(item.teamPhoto, id);
    const rawCardPhoto = forFirestore
      ? serializeDoctorPhoto(item.cardPhoto || item.teamPhoto, id)
      : resolveDoctorPhoto(item.cardPhoto || item.teamPhoto, id);

    const fallbackLoc: LocalizedText = { gu: displayName, en: displayName, hi: displayName };
    const defaultExp: LocalizedText = {
      gu: 'અનુભવી આયુર્વેદ ચિકિત્સક',
      en: 'Experienced Ayurvedic Physician',
      hi: 'अनुभवी आयुर्वेद चिकित्सक',
    };
    const defaultLang: LocalizedText = {
      gu: 'ગુજરાતી · હિન્દી · અંગ્રેજી',
      en: 'Gujarati · Hindi · English',
      hi: 'गुजराती · हिन्दी · अंग्रेज़ी',
    };
    const defaultSpec: LocalizedText = {
      gu: 'આયુર્વેદિક પરામર્શ અને નાડી પરીક્ષણ',
      en: 'Ayurvedic Consultation & Nadi Parikshan',
      hi: 'आयुर्वेदिक परामर्श एवं नाड़ी परीक्षण',
    };
    const defaultBio: LocalizedText = {
      gu: 'દર્દીની પ્રકૃતિ અને મૂળ કારણ સમજીને વ્યક્તિગત આયુર્વેદિક સારવાર આપે છે.',
      en: 'Provides personalized root-cause Ayurvedic consultation tailored to your constitution.',
      hi: 'रोगी की प्रकृति और मूल कारण को समझकर व्यक्तिगत आयुर्वेदिक उपचार प्रदान करते हैं।',
    };

    const focusAreas: LocalizedText[] = Array.isArray(item.focusAreas)
      ? item.focusAreas
          .slice(0, 6)
          .map((fa) => cleanLoc(fa, { gu: '', en: '', hi: '' }, 60))
          .filter((fa) => fa.gu || fa.en || fa.hi)
      : [];

    doctors.push({
      id,
      displayName,
      firstName: cleanText(item.firstName, fallbackFirst, 50),
      lastName: typeof item.lastName === 'string' ? item.lastName.trim().slice(0, 50) : fallbackLast,
      name: cleanLoc(item.name, fallbackLoc, 80),
      degree: cleanText(item.degree, 'BAMS', 60),
      registration: typeof item.registration === 'string' ? item.registration.trim().slice(0, 60) : '',
      specialty: cleanLoc(item.specialty, defaultSpec, 160),
      experience: cleanLoc(item.experience, defaultExp, 120),
      languages: cleanLoc(item.languages, defaultLang, 120),
      teamPhoto: rawTeamPhoto,
      cardPhoto: rawCardPhoto,
      bio: cleanLoc(item.bio, defaultBio, 360),
      focusAreas,
    });
  }

  if (doctors.length === 0) {
    const def = cloneDefaultTeamContent();
    if (forFirestore) {
      return {
        founders,
        doctors: def.doctors.map((d) => ({
          ...d,
          teamPhoto: serializeDoctorPhoto(d.teamPhoto, d.id),
          cardPhoto: serializeDoctorPhoto(d.cardPhoto, d.id),
        })),
      };
    }
    return { founders, doctors: def.doctors };
  }

  return { founders, doctors };
}

export function cloneDefaultFaqs(): FaqItem[] {
  return FAQS.map((item) => ({
    id: item.id,
    question: cloneLoc(item.question),
    answer: cloneLoc(item.answer),
  }));
}

export function sanitizeFaqs(raw: unknown): FaqItem[] {
  const arr = Array.isArray(raw)
    ? raw
    : raw && typeof raw === 'object' && Array.isArray((raw as { items?: unknown }).items)
      ? (raw as { items: unknown[] }).items
      : [];
  const items: FaqItem[] = [];
  const seen = new Set<string>();

  for (let i = 0; i < arr.length && items.length < 40; i++) {
    const row = arr[i] as Partial<FaqItem> | null;
    if (!row || typeof row !== 'object') continue;
    const rawId = typeof row.id === 'string' ? row.id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40) : '';
    const id = rawId && !seen.has(rawId) ? rawId : `faq_${Date.now()}_${i}`;
    seen.add(id);

    const q = cleanLoc(row.question, { gu: 'નવો પ્રશ્ન', en: 'New Question', hi: 'नया प्रश्न' }, 200);
    const a = cleanLoc(row.answer, { gu: 'જવાબ અહીં લખો.', en: 'Enter answer here.', hi: 'यहाँ उत्तर लिखें।' }, 700);
    items.push({ id, question: q, answer: a });
  }

  return items;
}

export function cloneDefaultGallerySettings(): GallerySettings {
  return {
    hiddenDefaultIds: [],
    order: INITIAL_GALLERY.map((p) => p.id),
    overrides: {},
  };
}

export function sanitizeGallerySettings(raw: unknown): GallerySettings {
  const src = (raw && typeof raw === 'object' ? raw : {}) as Partial<GallerySettings>;
  const hiddenDefaultIds = Array.isArray(src.hiddenDefaultIds)
    ? Array.from(
        new Set(
          src.hiddenDefaultIds
            .filter((x): x is string => typeof x === 'string' && x.trim().length > 0)
            .map((x) => x.trim().slice(0, 64))
        )
      ).slice(0, 40)
    : [];

  const order = Array.isArray(src.order)
    ? Array.from(
        new Set(
          src.order
            .filter((x): x is string => typeof x === 'string' && x.trim().length > 0)
            .map((x) => x.trim().slice(0, 64))
        )
      ).slice(0, 100)
    : [];

  const overrides: Record<string, GalleryOverride> = {};
  if (src.overrides && typeof src.overrides === 'object') {
    let count = 0;
    for (const [k, v] of Object.entries(src.overrides)) {
      if (count >= 40) break;
      if (!v || typeof v !== 'object') continue;
      const key = k.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
      if (!key) continue;
      const ov = v as Partial<GalleryOverride>;
      overrides[key] = {
        title: typeof ov.title === 'string' ? ov.title.trim().slice(0, 120) : '',
        caption: typeof ov.caption === 'string' ? ov.caption.trim().slice(0, 240) : '',
      };
      count++;
    }
  }

  return { hiddenDefaultIds, order, overrides };
}

export function buildEffectiveGallery(
  defaultPhotos: readonly GalleryPhoto[],
  customItems: readonly GalleryPhoto[],
  settings: GallerySettings
): GalleryPhoto[] {
  const hiddenSet = new Set(settings.hiddenDefaultIds);
  const byId = new Map<string, GalleryPhoto>();

  for (const p of defaultPhotos) {
    if (hiddenSet.has(p.id)) continue;
    const ov = settings.overrides[p.id];
    byId.set(p.id, {
      ...p,
      title: ov?.title ? ov.title : p.title,
      caption: ov?.caption ? ov.caption : p.caption,
    });
  }

  for (const c of customItems) {
    byId.set(c.id, { ...c });
  }

  const ordered: GalleryPhoto[] = [];
  const used = new Set<string>();
  for (const id of settings.order) {
    const photo = byId.get(id);
    if (photo && !used.has(id)) {
      ordered.push(photo);
      used.add(id);
    }
  }
  for (const [id, photo] of byId.entries()) {
    if (!used.has(id)) {
      ordered.push(photo);
    }
  }
  return ordered;
}

export interface CompressedPhotoStats {
  dataUrl: string;
  originalBytes: number;
  compressedBytes: number;
  savedPct: number;
  width: number;
  height: number;
  mimeType: 'image/webp' | 'image/jpeg';
}

export async function compressPhotoWithStats(
  file: File,
  maxWidth = 900,
  targetMaxBytes = 240000,
  quality = 0.78
): Promise<CompressedPhotoStats> {
  if (!/^image\/(jpeg|jpg|png|webp)$/i.test(file.type)) {
    throw new Error('Unsupported image type');
  }
  const { compressImageAdvanced } = await import('../utils/mediaCompressor');
  const res = await compressImageAdvanced(file, {
    maxWidth,
    quality,
    format: 'image/webp',
    targetMaxBytes,
  });
  if (res.dataUrl.length > 345000) {
    throw new Error('Image is still too large after compression. Please use a smaller photo.');
  }
  return {
    dataUrl: res.dataUrl,
    originalBytes: res.originalBytes,
    compressedBytes: res.compressedBytes,
    savedPct: res.savedPct,
    width: res.width,
    height: res.height,
    mimeType: res.mimeType,
  };
}

export async function compressPhotoToDataUrl(
  file: File,
  maxWidth = 900,
  targetMaxBytes = 240000
): Promise<string> {
  const res = await compressPhotoWithStats(file, maxWidth, targetMaxBytes);
  return res.dataUrl;
}

