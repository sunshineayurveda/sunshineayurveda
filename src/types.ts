export type Lang = 'gu' | 'en' | 'hi';

export type LocalizedText = {
  gu: string;
  en: string;
  hi: string;
};

export type ConsultationMode = 'clinic' | 'online' | 'call';

export type DoshaKey = 'vata' | 'pitta' | 'kapha';

export interface DoctorProfile {
  id: string;
  name: LocalizedText;
  displayName: string;
  firstName: string;
  lastName: string;
  degree: string;
  registration: string;
  specialty: LocalizedText;
  experience: LocalizedText;
  languages: LocalizedText;
  teamPhoto: string;
  cardPhoto: string;
  bio: LocalizedText;
  focusAreas: LocalizedText[];
}

export interface TreatmentGuide {
  id: string;
  title: LocalizedText;
  shortDesc: LocalizedText;
  category: 'core' | 'digestive' | 'lifestyle' | 'women' | 'pain';
  spriteIndex?: number; // 0..5 for the real care.webp 3x2 sprite sheet
  image?: string;
  isCoreCard: boolean;
  doshaNote: LocalizedText;
  symptoms: LocalizedText[];
  careApproach: LocalizedText[];
  dietTips: {
    prefer: LocalizedText[];
    avoid: LocalizedText[];
  };
  durationNote: LocalizedText;
}

export interface GuideVideo {
  id: string;
  title: LocalizedText;
  summary: LocalizedText;
  duration: string;
  poster: string;
  videoUrl: string;
  relatedTopicId: string;
  thumbPosition?: 'top' | 'center';
}

export interface PatientReview {
  id: string;
  author: string;
  stars: number;
  body: string;
  topic?: string;
  picture?: string;
  createdAt: number;
  approved: boolean;
  verifiedByClinic?: boolean;
  isSeeded?: boolean;
}

export interface AppointmentRecord {
  id: string;
  refCode: string;
  name: string;
  phone: string;
  doctorId: string;
  doctorName: string;
  topic: string;
  mode: ConsultationMode;
  date: string;
  slot?: string;
  whatsappTarget: '9537531791' | '9429621753';
  hasReports: boolean;
  doshaResult?: string;
  notes: string;
  staffNotes?: string;
  createdAt: number;
  whatsappSharedAt?: number;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
}

export interface GalleryPhoto {
  id: string;
  title: string;
  caption: string;
  src: string;
  addedAt: number;
  featured?: boolean;
  aspectClass?: string;
  objectPositionClass?: string;
  column?: 0 | 1 | 2 | 3;
}

export interface DoshaQuestion {
  id: string;
  question: LocalizedText;
  options: {
    dosha: DoshaKey;
    label: LocalizedText;
  }[];
}

export interface FaqItem {
  id: string;
  question: LocalizedText;
  answer: LocalizedText;
}

export type FestivalMotifId =
  | 'christmas'
  | 'new-year'
  | 'uttarayan'
  | 'holi'
  | 'rakshabandhan'
  | 'janmashtami'
  | 'navratri'
  | 'diwali';

export type FestivalThemeId = 'default' | FestivalMotifId | 'custom';

export interface CustomFestivalTheme {
  label: string;
  greeting: string;
  primaryColor: string;
  accentColor: string;
  bgPage: string;
  motifStyle: FestivalMotifId;
  useHeroImage: boolean;
  heroImageDataUrl?: string;
}

export interface FestivalThemeMeta {
  id: FestivalThemeId;
  label: LocalizedText;
  greeting: LocalizedText;
  bannerBg: string;
  bannerText: string;
  accentColor: string;
  headerBorder: string;
  heroBackground: string;
  orbBorder: string;
  swatchTop: string;
  swatchBottom: string;
  heroImage?: string;
}

export type SectionKey =
  | 'team'
  | 'treatments'
  | 'bodymap'
  | 'booking'
  | 'nadi'
  | 'wellness'
  | 'reviews'
  | 'gallery'
  | 'faq';

export interface SectionSetting {
  id: SectionKey;
  visible: boolean;
}

export interface SiteInfoContent {
  clinicName: string;
  primaryPhone: string;
  secondaryPhone: string;
  addressEn: string;
  mapsUrl: string;
  morningStart: string;
  morningEnd: string;
  eveningStart: string;
  eveningEnd: string;
  instagramUrl: string;
  youtubeUrl: string;
}

export interface HeroContent {
  titleLine1: LocalizedText;
  titleLine2: LocalizedText;
  subtitle: LocalizedText;
  bookBtn: LocalizedText;
  doshaBtn: LocalizedText;
  hoursTitle: LocalizedText;
  morning: LocalizedText;
  evening: LocalizedText;
  feeLine: LocalizedText;
}

export interface SiteContent {
  clinicInfo: SiteInfoContent;
  hero: HeroContent;
  sections: SectionSetting[];
}

export interface TeamContent {
  founders: [string, string];
  doctors: DoctorProfile[];
}

export interface GalleryOverride {
  title: string;
  caption: string;
}

export interface GallerySettings {
  hiddenDefaultIds: string[];
  order: string[];
  overrides: Record<string, GalleryOverride>;
}

export interface FestivalScheduleRule {
  id: string;
  label: string;
  themeId: Exclude<FestivalThemeId, 'default'>;
  startDate: string; // YYYY-MM-DDTHH:mm (IST) or legacy YYYY-MM-DD
  endDate: string; // YYYY-MM-DDTHH:mm (IST) or legacy YYYY-MM-DD
  enabled: boolean;
  showElements: boolean;
  bannerText: string;
}

export type BlockedDateSession = 'full' | 'morning' | 'evening';

export interface BlockedDateRule {
  id: string;
  date: string; // YYYY-MM-DD
  session: BlockedDateSession;
  reason: string;
}

export interface ClinicConfig {
  clinicName: string;
  fee: number;
  morningStart: string;
  morningEnd: string;
  eveningStart: string;
  eveningEnd: string;
  primaryPhone: string;
  secondaryPhone: string;
  addressEn: string;
  mapsUrl: string;
  instagramUrl?: string;
  youtubeUrl?: string;
  announcement: LocalizedText;
  announcementEnabled: boolean;
  festivalTheme?: FestivalThemeId;
  festivalElements?: boolean;
  customTheme?: CustomFestivalTheme;
  festivalSchedulerEnabled?: boolean;
  festivalSchedules?: FestivalScheduleRule[];
  blockedDates?: BlockedDateRule[];
  metaPixelId?: string;
  metaDomainVerification?: string;
  onesignalAppId?: string;
  pushPromptEnabled?: boolean;
  pushRelayUrl?: string;
}

export type ActivityLogCategory = 'bookings' | 'reviews' | 'content' | 'settings' | 'security';

export interface ActivityLogEntry {
  id: string;
  actorEmail: string;
  action: string;
  category: ActivityLogCategory;
  targetLabel: string;
  summary: string;
  createdAt: number;
}

export type NotificationCategory = 'opd' | 'health' | 'camp' | 'festival';

export interface ClinicNotification {
  id: string;
  title: string;
  message: string;
  category: NotificationCategory;
  actionUrl: string;
  active: boolean;
  pinned: boolean;
  createdBy: string;
  createdAt: number;
  updatedAt: number;
}
