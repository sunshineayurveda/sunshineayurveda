import type {
  ClinicConfig,
  HeroContent,
  LocalizedText,
  SectionKey,
  SectionSetting,
  SiteContent,
  SiteInfoContent,
} from '../types';

/**
 * IMMUTABLE ORIGINAL DEFAULT DATA SNAPSHOT
 * Kept strictly separate from live Firebase overrides (`clinicConfig/siteContent`).
 * Never mutate these constants — always use `cloneDefaultSiteContent()` when editing.
 */
export const SECTION_LABELS: Readonly<Record<SectionKey, { en: string; gu: string }>> = Object.freeze({
  team: { en: 'Founders & Doctors Team', gu: 'ફાઉન્ડર અને ડૉક્ટર્સ ટીમ' },
  treatments: { en: 'Treatments & Guide Videos', gu: 'સારવાર અને ગાઇડ વીડિયો' },
  bodymap: { en: 'Interactive Panchakarma Body Map', gu: 'પંચકર્મ બોડી મેપ (શરીર નકશો)' },
  booking: { en: 'Appointment Booking Form', gu: 'એપોઇન્ટમેન્ટ બુકિંગ ફોર્મ' },
  nadi: { en: 'Nadi Parikshan Section', gu: 'નાડી પરીક્ષણ વિભાગ' },
  wellness: { en: 'Dosha Quiz & BMI Tools', gu: 'પ્રકૃતિ ટેસ્ટ અને BMI ટૂલ' },
  reviews: { en: 'Patient Reviews Showcase', gu: 'દર્દીઓના રિવ્યૂ' },
  gallery: { en: 'Clinic Photo Gallery', gu: 'ક્લિનિક ફોટો ગેલેરી' },
  faq: { en: 'FAQ (Questions & Answers)', gu: 'સવાલ-જવાબ (FAQ)' },
});

export const DEFAULT_SECTION_KEYS: readonly SectionKey[] = Object.freeze([
  'team',
  'treatments',
  'bodymap',
  'booking',
  'nadi',
  'wellness',
  'reviews',
  'gallery',
  'faq',
]);

export const DEFAULT_SITE_INFO: Readonly<SiteInfoContent> = Object.freeze({
  clinicName: 'Sunshine Ayurveda Clinic',
  primaryPhone: '9537531791',
  secondaryPhone: '9429621753',
  addressEn:
    '3rd Floor, Prime Shoppers, Near Rajpat Party Plot, Opp. Infinity Baug, Sarthana Jakatnaka, Surat - 395013',
  mapsUrl: 'https://maps.app.goo.gl/mN8NNS1zcH54LvQd7',
  morningStart: '10:00',
  morningEnd: '12:30',
  eveningStart: '15:30',
  eveningEnd: '19:00',
  instagramUrl: 'https://www.instagram.com/_sunshine_ayurveda_/?hl=en',
  youtubeUrl: 'https://www.youtube.com/@SunshineAyurveda1',
});

export const DEFAULT_HERO_CONTENT: Readonly<HeroContent> = Object.freeze({
  titleLine1: Object.freeze({
    gu: 'તમારા સ્વાસ્થ્ય માટે',
    en: 'Authentic Ayurvedic Care',
    hi: 'आपके स्वास्थ्य के लिए',
  }),
  titleLine2: Object.freeze({
    gu: 'આયુર્વેદિક સંભાળ',
    en: 'For Your Family',
    hi: 'आयुर्वेदिक संभाल',
  }),
  subtitle: Object.freeze({
    gu: 'તમારી તકલીફ વિશે ડૉક્ટર સાથે ખુલ્લા મને વાત કરો અને તમારા માટે યોગ્ય સલાહ મેળવો.',
    en: 'Speak openly with our qualified BAMS doctors and receive root-cause, natural guidance tailored to your body.',
    hi: 'अपनी स्वास्थ्य समस्या पर डॉक्टर से खुलकर बात करें और प्रकृति अनुसार सही आयुर्वेदिक सलाह पाएं।',
  }),
  bookBtn: Object.freeze({
    gu: 'મુલાકાત બુક કરો',
    en: 'Book Appointment',
    hi: 'अपॉइंटमेंट बुक करें',
  }),
  doshaBtn: Object.freeze({
    gu: 'પ્રકૃતિ ટેસ્ટ',
    en: 'Dosha Check',
    hi: 'प्रकृति जाँच',
  }),
  hoursTitle: Object.freeze({
    gu: 'ડૉક્ટરને મળવાનો સમય',
    en: 'Clinic OPD Hours',
    hi: 'डॉक्टर से मिलने का समय',
  }),
  morning: Object.freeze({
    gu: 'સવારે 10:00 થી 12:30',
    en: 'Morning 10:00 – 12:30',
    hi: 'सुबह 10:00 से 12:30',
  }),
  evening: Object.freeze({
    gu: 'બપોરે 3:30 થી સાંજે 7:00',
    en: 'Evening 3:30 – 7:00',
    hi: 'दोपहर 3:30 से शाम 7:00',
  }),
  feeLine: Object.freeze({
    gu: 'કન્સલ્ટેશન ફી',
    en: 'Consultation fee',
    hi: 'परामर्श शुल्क',
  }),
});

export const DEFAULT_SECTIONS: readonly SectionSetting[] = Object.freeze(
  DEFAULT_SECTION_KEYS.map((id) => Object.freeze({ id, visible: true }))
);

export const DEFAULT_SITE_CONTENT: Readonly<SiteContent> = Object.freeze({
  clinicInfo: DEFAULT_SITE_INFO,
  hero: DEFAULT_HERO_CONTENT,
  sections: DEFAULT_SECTIONS as SectionSetting[],
});

function cloneLocalized(src: LocalizedText): LocalizedText {
  return { gu: src.gu, en: src.en, hi: src.hi };
}

export function cloneDefaultSiteInfo(): SiteInfoContent {
  return { ...DEFAULT_SITE_INFO };
}

export function cloneDefaultHeroContent(): HeroContent {
  return {
    titleLine1: cloneLocalized(DEFAULT_HERO_CONTENT.titleLine1),
    titleLine2: cloneLocalized(DEFAULT_HERO_CONTENT.titleLine2),
    subtitle: cloneLocalized(DEFAULT_HERO_CONTENT.subtitle),
    bookBtn: cloneLocalized(DEFAULT_HERO_CONTENT.bookBtn),
    doshaBtn: cloneLocalized(DEFAULT_HERO_CONTENT.doshaBtn),
    hoursTitle: cloneLocalized(DEFAULT_HERO_CONTENT.hoursTitle),
    morning: cloneLocalized(DEFAULT_HERO_CONTENT.morning),
    evening: cloneLocalized(DEFAULT_HERO_CONTENT.evening),
    feeLine: cloneLocalized(DEFAULT_HERO_CONTENT.feeLine),
  };
}

export function cloneDefaultSections(): SectionSetting[] {
  return DEFAULT_SECTIONS.map((s) => ({ id: s.id, visible: s.visible }));
}

export function cloneDefaultSiteContent(): SiteContent {
  return {
    clinicInfo: cloneDefaultSiteInfo(),
    hero: cloneDefaultHeroContent(),
    sections: cloneDefaultSections(),
  };
}

function cleanPhone(raw: unknown, fallback: string): string {
  const digits = typeof raw === 'string' ? raw.replace(/\D/g, '') : '';
  return digits.length >= 10 && digits.length <= 12 ? digits : fallback;
}

function cleanHttpsUrl(raw: unknown, fallback: string): string {
  if (typeof raw !== 'string') return fallback;
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^https:\/\//i.test(trimmed)) return trimmed.slice(0, 400);
  return fallback;
}

function cleanTime(raw: unknown, fallback: string): string {
  if (typeof raw !== 'string') return fallback;
  const t = raw.trim();
  return /^[0-2]\d:[0-5]\d$/.test(t) ? t : fallback;
}

function sanitizeLocalized(raw: unknown, fallback: LocalizedText, maxLen: number): LocalizedText {
  const src = (raw && typeof raw === 'object' ? raw : {}) as Partial<LocalizedText>;
  return {
    gu: (typeof src.gu === 'string' ? src.gu.trim() : fallback.gu).slice(0, maxLen) || fallback.gu,
    en: (typeof src.en === 'string' ? src.en.trim() : fallback.en).slice(0, maxLen) || fallback.en,
    hi: (typeof src.hi === 'string' ? src.hi.trim() : fallback.hi).slice(0, maxLen) || fallback.hi,
  };
}

export function sanitizeSiteContent(raw: unknown): SiteContent {
  const src = (raw && typeof raw === 'object' ? raw : {}) as Partial<SiteContent>;
  const rawInfo = (src.clinicInfo && typeof src.clinicInfo === 'object'
    ? src.clinicInfo
    : {}) as Partial<SiteInfoContent>;
  const rawHero = (src.hero && typeof src.hero === 'object'
    ? src.hero
    : {}) as Partial<HeroContent>;

  const clinicInfo: SiteInfoContent = {
    clinicName:
      (typeof rawInfo.clinicName === 'string' ? rawInfo.clinicName.trim() : DEFAULT_SITE_INFO.clinicName).slice(0, 100) ||
      DEFAULT_SITE_INFO.clinicName,
    primaryPhone: cleanPhone(rawInfo.primaryPhone, DEFAULT_SITE_INFO.primaryPhone),
    secondaryPhone: cleanPhone(rawInfo.secondaryPhone, DEFAULT_SITE_INFO.secondaryPhone),
    addressEn:
      (typeof rawInfo.addressEn === 'string' ? rawInfo.addressEn.trim() : DEFAULT_SITE_INFO.addressEn).slice(0, 300) ||
      DEFAULT_SITE_INFO.addressEn,
    mapsUrl: cleanHttpsUrl(rawInfo.mapsUrl, DEFAULT_SITE_INFO.mapsUrl),
    morningStart: cleanTime(rawInfo.morningStart, DEFAULT_SITE_INFO.morningStart),
    morningEnd: cleanTime(rawInfo.morningEnd, DEFAULT_SITE_INFO.morningEnd),
    eveningStart: cleanTime(rawInfo.eveningStart, DEFAULT_SITE_INFO.eveningStart),
    eveningEnd: cleanTime(rawInfo.eveningEnd, DEFAULT_SITE_INFO.eveningEnd),
    instagramUrl: cleanHttpsUrl(rawInfo.instagramUrl, DEFAULT_SITE_INFO.instagramUrl),
    youtubeUrl: cleanHttpsUrl(rawInfo.youtubeUrl, DEFAULT_SITE_INFO.youtubeUrl),
  };

  const hero: HeroContent = {
    titleLine1: sanitizeLocalized(rawHero.titleLine1, DEFAULT_HERO_CONTENT.titleLine1, 120),
    titleLine2: sanitizeLocalized(rawHero.titleLine2, DEFAULT_HERO_CONTENT.titleLine2, 120),
    subtitle: sanitizeLocalized(rawHero.subtitle, DEFAULT_HERO_CONTENT.subtitle, 320),
    bookBtn: sanitizeLocalized(rawHero.bookBtn, DEFAULT_HERO_CONTENT.bookBtn, 60),
    doshaBtn: sanitizeLocalized(rawHero.doshaBtn, DEFAULT_HERO_CONTENT.doshaBtn, 60),
    hoursTitle: sanitizeLocalized(rawHero.hoursTitle, DEFAULT_HERO_CONTENT.hoursTitle, 80),
    morning: sanitizeLocalized(rawHero.morning, DEFAULT_HERO_CONTENT.morning, 80),
    evening: sanitizeLocalized(rawHero.evening, DEFAULT_HERO_CONTENT.evening, 80),
    feeLine: sanitizeLocalized(rawHero.feeLine, DEFAULT_HERO_CONTENT.feeLine, 80),
  };

  const seen = new Set<SectionKey>();
  const sections: SectionSetting[] = [];
  if (Array.isArray(src.sections)) {
    for (const item of src.sections) {
      if (!item || typeof item !== 'object') continue;
      const id = (item as SectionSetting).id;
      if (DEFAULT_SECTION_KEYS.includes(id) && !seen.has(id)) {
        seen.add(id);
        sections.push({
          id,
          visible: typeof (item as SectionSetting).visible === 'boolean' ? (item as SectionSetting).visible : true,
        });
      }
    }
  }
  for (const key of DEFAULT_SECTION_KEYS) {
    if (!seen.has(key)) {
      if (key === 'bodymap') {
        const treatIdx = sections.findIndex((s) => s.id === 'treatments');
        if (treatIdx >= 0) {
          sections.splice(treatIdx + 1, 0, { id: key, visible: true });
          continue;
        }
      }
      sections.push({ id: key, visible: true });
    }
  }

  return { clinicInfo, hero, sections };
}

export function mergeConfigWithSiteContent(
  baseConfig: ClinicConfig,
  siteContent: SiteContent
): ClinicConfig {
  const info = siteContent.clinicInfo;
  return {
    ...baseConfig,
    clinicName: info.clinicName,
    primaryPhone: info.primaryPhone,
    secondaryPhone: info.secondaryPhone,
    addressEn: info.addressEn,
    mapsUrl: info.mapsUrl,
    morningStart: info.morningStart,
    morningEnd: info.morningEnd,
    eveningStart: info.eveningStart,
    eveningEnd: info.eveningEnd,
    instagramUrl: info.instagramUrl,
    youtubeUrl: info.youtubeUrl,
  };
}
