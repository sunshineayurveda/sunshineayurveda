import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import {
  OperationType,
  PRIMARY_ADMIN_EMAIL,
  auth,
  buildSlotKey,
  db,
  handleFirestoreError,
} from '../firebase';
import type {
  ActivityLogCategory,
  ActivityLogEntry,
  AppointmentRecord,
  ClinicConfig,
  ClinicNotification,
  FaqItem,
  GalleryPhoto,
  GallerySettings,
  GuideVideo,
  NotificationCategory,
  PatientReview,
  SiteContent,
  TeamContent,
  TreatmentGuide,
} from '../types';
import { cloneDefaultSiteContent, sanitizeSiteContent } from '../data/defaultSiteContent';
import {
  cloneDefaultFaqs,
  cloneDefaultGallerySettings,
  cloneDefaultTeamContent,
  sanitizeFaqs,
  sanitizeGallerySettings,
  sanitizeTeamContent,
} from '../data/defaultDirectoryData';
import {
  cloneDefaultGuideVideos,
  cloneDefaultTreatments,
  sanitizeGuideVideos,
  sanitizeTreatments,
} from '../data/defaultPhase3Data';
import { sanitizeCustomTheme } from './customThemeHelper';
import { sanitizeFestivalSchedules } from './festivalScheduler';
import {
  isValidMetaPixelId,
  normalizeMetaDomainVerification,
  normalizeMetaPixelId,
} from './metaPixel';
import {
  isValidOneSignalAppId,
  isValidPushRelayUrl,
  normalizeNotificationActionUrl,
  normalizeOneSignalAppId,
  normalizePushRelayUrl,
} from './notificationsHelper';
import { sanitizeBlockedDates } from './opdWorkflowHelpers';
import { invalidatePublicCache, writePublicCache } from './publicCache';

export interface AdminEmailEntry {
  email: string;
  addedBy: string;
  createdAt: number;
}

function toMillis(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  if (typeof val === 'number') return val;
  if (val && typeof val === 'object' && 'toMillis' in val && typeof (val as { toMillis: () => number }).toMillis === 'function') {
    return (val as { toMillis: () => number }).toMillis();
  }
  return Date.now();
}

export async function checkIsAuthorizedAdmin(
  email: string | null | undefined,
  emailVerified: boolean | undefined
): Promise<boolean> {
  if (!email || !emailVerified) return false;
  const normalized = email.trim().toLowerCase();
  if (normalized === PRIMARY_ADMIN_EMAIL) return true;
  const path = `adminEmails/${normalized}`;
  try {
    const snap = await getDoc(doc(db, 'adminEmails', normalized));
    return snap.exists();
  } catch {
    // Non-admins get permission-denied if they aren't listed
    console.warn(`Admin email check rejected for ${path}`);
    return false;
  }
}

export async function submitBookingToFirestore(record: AppointmentRecord): Promise<void> {
  const appointmentRef = doc(db, 'appointments', record.id);

  const payload: Record<string, unknown> = {
    refCode: record.refCode.slice(0, 20),
    name: record.name.trim().slice(0, 80),
    phone: record.phone.replace(/\D/g, '').slice(0, 10),
    doctorId: (record.doctorId || '').slice(0, 40),
    doctorName: (record.doctorName || '').slice(0, 80),
    topic: (record.topic || '').slice(0, 100),
    mode: record.mode,
    date: record.date,
    whatsappTarget: record.whatsappTarget,
    hasReports: Boolean(record.hasReports),
    notes: (record.notes || '').trim().slice(0, 300),
    status: 'confirmed',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (record.doshaResult && record.doshaResult.trim()) {
    payload.doshaResult = record.doshaResult.trim().slice(0, 120);
  }

  try {
    await setDoc(appointmentRef, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `appointments/${record.id}`);
  }
}

export async function fetchPublicClinicConfig(
  baseConfig: ClinicConfig
): Promise<ClinicConfig> {
  const path = 'clinicConfig/main';
  try {
    const snap = await getDoc(doc(db, 'clinicConfig', 'main'));
    if (!snap.exists()) return baseConfig;
    const data = snap.data();
    return {
      ...baseConfig,
      fee: typeof data.fee === 'number' ? data.fee : baseConfig.fee,
      announcementEnabled:
        typeof data.announcementEnabled === 'boolean'
          ? data.announcementEnabled
          : baseConfig.announcementEnabled,
      festivalTheme:
        typeof data.festivalTheme === 'string' &&
        [
          'default',
          'christmas',
          'new-year',
          'uttarayan',
          'holi',
          'rakshabandhan',
          'janmashtami',
          'navratri',
          'diwali',
          'custom',
        ].includes(data.festivalTheme)
          ? (data.festivalTheme as ClinicConfig['festivalTheme'])
          : baseConfig.festivalTheme ?? 'default',
      festivalElements:
        typeof data.festivalElements === 'boolean'
          ? data.festivalElements
          : baseConfig.festivalElements ?? true,
      festivalSchedulerEnabled:
        typeof data.festivalSchedulerEnabled === 'boolean'
          ? data.festivalSchedulerEnabled
          : baseConfig.festivalSchedulerEnabled ?? true,
      festivalSchedules: Array.isArray(data.festivalSchedules)
        ? sanitizeFestivalSchedules(data.festivalSchedules)
        : sanitizeFestivalSchedules(baseConfig.festivalSchedules),
      blockedDates: Array.isArray(data.blockedDates)
        ? sanitizeBlockedDates(data.blockedDates)
        : sanitizeBlockedDates(baseConfig.blockedDates),
      metaPixelId:
        typeof data.metaPixelId === 'string' && isValidMetaPixelId(data.metaPixelId)
          ? normalizeMetaPixelId(data.metaPixelId)
          : baseConfig.metaPixelId || '',
      metaDomainVerification:
        typeof data.metaDomainVerification === 'string'
          ? normalizeMetaDomainVerification(data.metaDomainVerification)
          : baseConfig.metaDomainVerification || '',
      onesignalAppId:
        typeof data.onesignalAppId === 'string' && isValidOneSignalAppId(data.onesignalAppId)
          ? normalizeOneSignalAppId(data.onesignalAppId)
          : baseConfig.onesignalAppId || '',
      pushPromptEnabled:
        typeof data.pushPromptEnabled === 'boolean'
          ? data.pushPromptEnabled
          : baseConfig.pushPromptEnabled ?? true,
      pushRelayUrl:
        typeof data.pushRelayUrl === 'string' && isValidPushRelayUrl(data.pushRelayUrl)
          ? normalizePushRelayUrl(data.pushRelayUrl)
          : baseConfig.pushRelayUrl || '',
      ...(data.customTheme && typeof data.customTheme === 'object'
        ? { customTheme: sanitizeCustomTheme(data.customTheme) }
        : baseConfig.customTheme
          ? { customTheme: sanitizeCustomTheme(baseConfig.customTheme) }
          : {}),
      announcement: {
        gu:
          typeof data.announcementGu === 'string' && data.announcementGu
            ? data.announcementGu
            : baseConfig.announcement.gu,
        en:
          typeof data.announcementEn === 'string' && data.announcementEn
            ? data.announcementEn
            : baseConfig.announcement.en,
        hi:
          typeof data.announcementHi === 'string' && data.announcementHi
            ? data.announcementHi
            : baseConfig.announcement.hi,
      },
    };
  } catch {
    // Public config may not be initialized yet
    return baseConfig;
  }
}

export async function fetchApprovedReviews(): Promise<PatientReview[]> {
  try {
    const q = query(
      collection(db, 'reviews'),
      where('approved', '==', true),
      limit(40)
    );
    const snap = await getDocs(q);
    const items: PatientReview[] = [];
    snap.forEach((docSnap) => {
      const d = docSnap.data();
      items.push({
        id: docSnap.id,
        author: String(d.author || 'Patient'),
        stars: typeof d.stars === 'number' ? d.stars : 5,
        body: String(d.body || ''),
        topic: typeof d.topic === 'string' ? d.topic : undefined,
        createdAt: toMillis(d.createdAt),
        approved: Boolean(d.approved),
        verifiedByClinic: Boolean(d.verifiedByClinic),
      });
    });
    return items.sort((a, b) => b.createdAt - a.createdAt);
  } catch {
    return [];
  }
}

export function subscribeApprovedReviews(
  onData: (items: PatientReview[]) => void
): Unsubscribe {
  const q = query(
    collection(db, 'reviews'),
    where('approved', '==', true),
    limit(40)
  );
  return onSnapshot(
    q,
    (snap) => {
      const items: PatientReview[] = [];
      snap.forEach((docSnap) => {
        const d = docSnap.data();
        items.push({
          id: docSnap.id,
          author: String(d.author || 'Patient'),
          stars: typeof d.stars === 'number' ? d.stars : 5,
          body: String(d.body || ''),
          topic: typeof d.topic === 'string' ? d.topic : undefined,
          createdAt: toMillis(d.createdAt),
          approved: Boolean(d.approved),
          verifiedByClinic: Boolean(d.verifiedByClinic),
        });
      });
      onData(items.sort((a, b) => b.createdAt - a.createdAt));
    },
    (error) => {
      console.warn('Approved reviews listener error:', error);
    }
  );
}

export async function createReviewAdmin(input: {
  author: string;
  stars: number;
  body: string;
}): Promise<void> {
  const reviewId = `rev-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const path = `reviews/${reviewId}`;
  const cleanAuthor = input.author.trim().slice(0, 50);
  const cleanBody = input.body.trim().slice(0, 700);
  const cleanStars = Math.min(5, Math.max(1, Math.round(input.stars || 5)));

  try {
    await setDoc(doc(db, 'reviews', reviewId), {
      author: cleanAuthor,
      stars: cleanStars,
      body: cleanBody,
      approved: true,
      verifiedByClinic: true,
      createdAt: serverTimestamp(),
    });
    invalidatePublicCache('reviews');
    void logAdminActivity({
      action: 'review.create',
      category: 'reviews',
      targetLabel: cleanAuthor,
      summary: `Published ${cleanStars}-star patient review`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchAllReviewsAdmin(): Promise<PatientReview[]> {
  const path = 'reviews';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));
    const snapshot = await getDocs(q);
    const list: PatientReview[] = [];
    snapshot.forEach((docSnap) => {
      const d = docSnap.data();
      list.push({
        id: docSnap.id,
        author: String(d.author || 'Patient'),
        stars: typeof d.stars === 'number' ? d.stars : 5,
        body: String(d.body || ''),
        topic: typeof d.topic === 'string' ? d.topic : undefined,
        createdAt: toMillis(d.createdAt),
        approved: Boolean(d.approved),
        verifiedByClinic: Boolean(d.verifiedByClinic),
      });
    });
    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
    return [];
  }
}

// --- ADMIN-ONLY OPERATIONS ---

export function subscribeAllAppointmentsAdmin(
  onData: (items: AppointmentRecord[]) => void,
  onError: (err: unknown) => void
): Unsubscribe {
  const path = 'appointments';
  const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(200));
  return onSnapshot(
    q,
    (snapshot) => {
      const list: AppointmentRecord[] = [];
      snapshot.forEach((docSnap) => {
        const d = docSnap.data();
        list.push({
          id: docSnap.id,
          refCode: String(d.refCode || ''),
          name: String(d.name || ''),
          phone: String(d.phone || ''),
          doctorId: String(d.doctorId || ''),
          doctorName: String(d.doctorName || ''),
          topic: String(d.topic || ''),
          mode: (d.mode as AppointmentRecord['mode']) || 'clinic',
          date: String(d.date || ''),
          slot: typeof d.slot === 'string' && d.slot ? d.slot : undefined,
          whatsappTarget:
            d.whatsappTarget === '9429621753' ? '9429621753' : '9537531791',
          hasReports: Boolean(d.hasReports),
          doshaResult: typeof d.doshaResult === 'string' ? d.doshaResult : undefined,
          notes: String(d.notes || ''),
          staffNotes: typeof d.staffNotes === 'string' ? d.staffNotes : '',
          createdAt: toMillis(d.createdAt),
          status: (d.status as AppointmentRecord['status']) || 'confirmed',
        });
      });
      onData(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped);
      }
    }
  );
}

export async function updateAppointmentAdmin(
  apt: AppointmentRecord,
  nextStatus: AppointmentRecord['status'],
  nextNotes?: string
): Promise<void> {
  const path = `appointments/${apt.id}`;
  const aptRef = doc(db, 'appointments', apt.id);

  const batch = writeBatch(db);
  batch.update(aptRef, {
    status: nextStatus,
    notes: (nextNotes !== undefined ? nextNotes : apt.notes).trim().slice(0, 300),
    updatedAt: serverTimestamp(),
  });

  if (apt.slot && /^[0-9]{2}:[0-9]{2}$/.test(apt.slot)) {
    const slotKey = buildSlotKey(apt.date, apt.slot);
    const slotRef = doc(db, 'bookedSlots', slotKey);
    if (nextStatus === 'cancelled') {
      batch.delete(slotRef);
    } else if (apt.status === 'cancelled') {
      batch.set(slotRef, {
        date: apt.date,
        slot: apt.slot,
        appointmentId: apt.id,
        createdAt: serverTimestamp(),
      });
    }
  }

  try {
    await batch.commit();
    void logAdminActivity({
      action: 'booking.status',
      category: 'bookings',
      targetLabel: `${apt.refCode} · ${apt.name}`,
      summary: `Changed status from ${apt.status} to ${nextStatus}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateAppointmentStaffNotesAdmin(
  apt: AppointmentRecord,
  staffNotes: string
): Promise<void> {
  const path = `appointments/${apt.id}`;
  const cleanStaffNotes = staffNotes.trim().slice(0, 500);
  try {
    await updateDoc(doc(db, 'appointments', apt.id), {
      staffNotes: cleanStaffNotes,
      updatedAt: serverTimestamp(),
    });
    void logAdminActivity({
      action: 'booking.staffNotes',
      category: 'bookings',
      targetLabel: `${apt.refCode} · ${apt.name}`,
      summary: cleanStaffNotes
        ? 'Updated private staff note on booking'
        : 'Cleared private staff note on booking',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteAppointmentAdmin(apt: AppointmentRecord): Promise<void> {
  const path = `appointments/${apt.id}`;
  const batch = writeBatch(db);
  batch.delete(doc(db, 'appointments', apt.id));
  if (apt.slot && /^[0-9]{2}:[0-9]{2}$/.test(apt.slot)) {
    const slotKey = buildSlotKey(apt.date, apt.slot);
    batch.delete(doc(db, 'bookedSlots', slotKey));
  }
  try {
    await batch.commit();
    void logAdminActivity({
      action: 'booking.delete',
      category: 'bookings',
      targetLabel: `${apt.refCode} · ${apt.name}`,
      summary: `Deleted appointment scheduled for ${apt.date}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeAllReviewsAdmin(
  onData: (items: PatientReview[]) => void,
  onError: (err: unknown) => void
): Unsubscribe {
  const path = 'reviews';
  const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));
  return onSnapshot(
    q,
    (snapshot) => {
      const list: PatientReview[] = [];
      snapshot.forEach((docSnap) => {
        const d = docSnap.data();
        list.push({
          id: docSnap.id,
          author: String(d.author || 'Patient'),
          stars: typeof d.stars === 'number' ? d.stars : 5,
          body: String(d.body || ''),
          topic: typeof d.topic === 'string' ? d.topic : undefined,
          createdAt: toMillis(d.createdAt),
          approved: Boolean(d.approved),
          verifiedByClinic: Boolean(d.verifiedByClinic),
        });
      });
      onData(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped);
      }
    }
  );
}

export async function updateReviewAdmin(
  id: string,
  approved: boolean,
  verifiedByClinic: boolean
): Promise<void> {
  const path = `reviews/${id}`;
  try {
    await updateDoc(doc(db, 'reviews', id), { approved, verifiedByClinic });
    invalidatePublicCache('reviews');
    void logAdminActivity({
      action: 'review.update',
      category: 'reviews',
      targetLabel: `Review ${id.slice(0, 12)}`,
      summary: `Visibility: ${approved ? 'Published' : 'Hidden'} · Verified: ${verifiedByClinic ? 'Yes' : 'No'}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteReviewAdmin(id: string): Promise<void> {
  const path = `reviews/${id}`;
  try {
    await deleteDoc(doc(db, 'reviews', id));
    invalidatePublicCache('reviews');
    void logAdminActivity({
      action: 'review.delete',
      category: 'reviews',
      targetLabel: `Review ${id.slice(0, 12)}`,
      summary: 'Deleted patient review from clinic portal',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveClinicConfigAdmin(config: ClinicConfig): Promise<void> {
  const path = 'clinicConfig/main';
  const validThemes = [
    'default',
    'christmas',
    'new-year',
    'uttarayan',
    'holi',
    'rakshabandhan',
    'janmashtami',
    'navratri',
    'diwali',
    'custom',
  ];
  const festivalTheme = validThemes.includes(config.festivalTheme || '')
    ? config.festivalTheme
    : 'default';
  const cleanSchedules = sanitizeFestivalSchedules(config.festivalSchedules);
  const cleanBlockedDates = sanitizeBlockedDates(config.blockedDates);
  const schedulerEnabled = config.festivalSchedulerEnabled ?? true;
  const rawPixel = normalizeMetaPixelId(config.metaPixelId);
  const cleanPixelId = isValidMetaPixelId(rawPixel) ? rawPixel : '';
  const cleanDomainVerification = normalizeMetaDomainVerification(config.metaDomainVerification);
  const rawOneSignal = normalizeOneSignalAppId(config.onesignalAppId);
  const cleanOneSignalId = isValidOneSignalAppId(rawOneSignal) ? rawOneSignal : '';
  const pushPromptEnabled = config.pushPromptEnabled ?? true;
  const rawRelay = normalizePushRelayUrl(config.pushRelayUrl);
  const cleanRelayUrl = isValidPushRelayUrl(rawRelay) ? rawRelay : '';
  const payload: Record<string, unknown> = {
    fee: Math.max(0, Math.min(50000, Number(config.fee) || 0)),
    announcementEnabled: Boolean(config.announcementEnabled),
    announcementGu: config.announcement.gu.slice(0, 300),
    announcementEn: config.announcement.en.slice(0, 300),
    announcementHi: config.announcement.hi.slice(0, 300),
    festivalTheme,
    festivalElements: config.festivalElements ?? true,
    festivalSchedulerEnabled: schedulerEnabled,
    festivalSchedules: cleanSchedules,
    blockedDates: cleanBlockedDates,
    metaPixelId: cleanPixelId,
    metaDomainVerification: cleanDomainVerification,
    onesignalAppId: cleanOneSignalId,
    pushPromptEnabled,
    pushRelayUrl: cleanRelayUrl,
    updatedAt: serverTimestamp(),
  };
  if (config.customTheme || festivalTheme === 'custom') {
    payload.customTheme = sanitizeCustomTheme(config.customTheme);
  }
  try {
    await setDoc(doc(db, 'clinicConfig', 'main'), payload);
    invalidatePublicCache('config');
    void logAdminActivity({
      action: 'settings.save',
      category: 'settings',
      targetLabel: 'Clinic Settings & Holidays',
      summary: `Fee ₹${payload.fee} · Banner ${payload.announcementEnabled ? 'ON' : 'OFF'} · Theme: ${festivalTheme} · Holidays: ${cleanBlockedDates.length} · Pixel: ${cleanPixelId || 'OFF'}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribeAdminEmails(
  onData: (items: AdminEmailEntry[]) => void,
  onError: (err: unknown) => void
): Unsubscribe {
  const path = 'adminEmails';
  const q = query(collection(db, path), limit(30));
  return onSnapshot(
    q,
    (snapshot) => {
      const list: AdminEmailEntry[] = [];
      snapshot.forEach((docSnap) => {
        const d = docSnap.data();
        list.push({
          email: String(d.email || docSnap.id),
          addedBy: String(d.addedBy || PRIMARY_ADMIN_EMAIL),
          createdAt: toMillis(d.createdAt),
        });
      });
      onData(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped);
      }
    }
  );
}

export async function addAdminEmail(email: string, addedBy: string): Promise<void> {
  const normalized = email.trim().toLowerCase().slice(0, 120);
  const path = `adminEmails/${normalized}`;
  try {
    await setDoc(doc(db, 'adminEmails', normalized), {
      email: normalized,
      addedBy: addedBy.trim().toLowerCase(),
      createdAt: serverTimestamp(),
    });
    void logAdminActivity({
      action: 'admin.add',
      category: 'security',
      targetLabel: normalized,
      summary: 'Granted staff Admin Panel access',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeAdminEmail(email: string): Promise<void> {
  const normalized = email.trim().toLowerCase();
  const path = `adminEmails/${normalized}`;
  try {
    await deleteDoc(doc(db, 'adminEmails', normalized));
    void logAdminActivity({
      action: 'admin.remove',
      category: 'security',
      targetLabel: normalized,
      summary: 'Revoked staff Admin Panel access',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchPublicSiteContent(): Promise<{
  content: SiteContent;
  hasCustomOverride: boolean;
}> {
  try {
    const snap = await getDoc(doc(db, 'clinicConfig', 'siteContent'));
    if (!snap.exists()) {
      return { content: cloneDefaultSiteContent(), hasCustomOverride: false };
    }
    return {
      content: sanitizeSiteContent(snap.data()),
      hasCustomOverride: true,
    };
  } catch {
    return { content: cloneDefaultSiteContent(), hasCustomOverride: false };
  }
}

export async function fetchSiteContentBackup(): Promise<SiteContent | null> {
  try {
    const snap = await getDoc(doc(db, 'clinicConfig', 'siteContentBackup'));
    if (!snap.exists()) return null;
    return sanitizeSiteContent(snap.data());
  } catch {
    return null;
  }
}

export async function saveSiteContentAdmin(content: SiteContent): Promise<SiteContent> {
  const clean = sanitizeSiteContent(content);
  const path = 'clinicConfig/siteContent';
  try {
    await setDoc(doc(db, 'clinicConfig', 'siteContent'), {
      clinicInfo: clean.clinicInfo,
      hero: clean.hero,
      sections: clean.sections.map((s) => ({ id: s.id, visible: s.visible })),
      updatedAt: serverTimestamp(),
    });
    invalidatePublicCache('siteContent');
    void logAdminActivity({
      action: 'site.save',
      category: 'content',
      targetLabel: 'Clinic Info & Layout',
      summary: `Saved clinic details, hero text, and ${clean.sections.filter((s) => s.visible).length} visible sections`,
    });
    return clean;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
    throw error;
  }
}

export async function saveSiteContentBackupAdmin(content: SiteContent): Promise<SiteContent> {
  const clean = sanitizeSiteContent(content);
  const path = 'clinicConfig/siteContentBackup';
  try {
    await setDoc(doc(db, 'clinicConfig', 'siteContentBackup'), {
      clinicInfo: clean.clinicInfo,
      hero: clean.hero,
      sections: clean.sections.map((s) => ({ id: s.id, visible: s.visible })),
      updatedAt: serverTimestamp(),
    });
    return clean;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
    throw error;
  }
}

export async function resetSiteContentToDefaultAdmin(
  currentCustom?: SiteContent | null
): Promise<void> {
  const path = 'clinicConfig/siteContent';
  try {
    if (currentCustom) {
      await saveSiteContentBackupAdmin(currentCustom);
    }
    await deleteDoc(doc(db, 'clinicConfig', 'siteContent'));
    invalidatePublicCache('siteContent');
    void logAdminActivity({
      action: 'site.reset',
      category: 'content',
      targetLabel: 'Clinic Info & Layout',
      summary: 'Restored clinic info and layout to original defaults',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
    throw error;
  }
}

// ============================================================
// PHASE 2: DOCTORS & FOUNDERS, FAQs, AND PHOTO GALLERY
// Strictly separate from immutable default snapshots.
// ============================================================

export async function fetchPublicTeamContent(): Promise<{
  team: TeamContent;
  hasCustomOverride: boolean;
}> {
  try {
    const snap = await getDoc(doc(db, 'clinicConfig', 'doctors'));
    if (!snap.exists()) {
      return { team: cloneDefaultTeamContent(), hasCustomOverride: false };
    }
    return {
      team: sanitizeTeamContent(snap.data(), false),
      hasCustomOverride: true,
    };
  } catch {
    return { team: cloneDefaultTeamContent(), hasCustomOverride: false };
  }
}

export async function fetchTeamBackup(): Promise<TeamContent | null> {
  try {
    const snap = await getDoc(doc(db, 'clinicConfig', 'doctorsBackup'));
    if (!snap.exists()) return null;
    return sanitizeTeamContent(snap.data(), false);
  } catch {
    return null;
  }
}

export async function saveTeamContentAdmin(team: TeamContent): Promise<TeamContent> {
  const cleanSave = sanitizeTeamContent(team, true);
  const path = 'clinicConfig/doctors';
  try {
    await setDoc(doc(db, 'clinicConfig', 'doctors'), {
      founders: cleanSave.founders,
      doctors: cleanSave.doctors,
      updatedAt: serverTimestamp(),
    });
    invalidatePublicCache('team');
    void logAdminActivity({
      action: 'doctors.save',
      category: 'content',
      targetLabel: 'Doctors & Founders',
      summary: `Saved ${cleanSave.doctors.length} doctor profile${cleanSave.doctors.length === 1 ? '' : 's'}`,
    });
    return sanitizeTeamContent(cleanSave, false);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
    throw error;
  }
}

export async function saveTeamBackupAdmin(team: TeamContent): Promise<void> {
  const cleanSave = sanitizeTeamContent(team, true);
  const path = 'clinicConfig/doctorsBackup';
  try {
    await setDoc(doc(db, 'clinicConfig', 'doctorsBackup'), {
      founders: cleanSave.founders,
      doctors: cleanSave.doctors,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
    throw error;
  }
}

export async function resetTeamToDefaultAdmin(
  currentCustom?: TeamContent | null
): Promise<void> {
  const path = 'clinicConfig/doctors';
  try {
    if (currentCustom) {
      await saveTeamBackupAdmin(currentCustom);
    }
    await deleteDoc(doc(db, 'clinicConfig', 'doctors'));
    invalidatePublicCache('team');
    void logAdminActivity({
      action: 'doctors.reset',
      category: 'content',
      targetLabel: 'Doctors & Founders',
      summary: 'Restored doctors & founders to original defaults',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
    throw error;
  }
}

export async function fetchPublicFaqs(): Promise<{
  faqs: FaqItem[];
  hasCustomOverride: boolean;
}> {
  try {
    const snap = await getDoc(doc(db, 'clinicConfig', 'faqs'));
    if (!snap.exists()) {
      return { faqs: cloneDefaultFaqs(), hasCustomOverride: false };
    }
    return {
      faqs: sanitizeFaqs(snap.data()),
      hasCustomOverride: true,
    };
  } catch {
    return { faqs: cloneDefaultFaqs(), hasCustomOverride: false };
  }
}

export async function fetchFaqsBackup(): Promise<FaqItem[] | null> {
  try {
    const snap = await getDoc(doc(db, 'clinicConfig', 'faqsBackup'));
    if (!snap.exists()) return null;
    return sanitizeFaqs(snap.data());
  } catch {
    return null;
  }
}

export async function saveFaqsAdmin(items: FaqItem[]): Promise<FaqItem[]> {
  const clean = sanitizeFaqs(items);
  const path = 'clinicConfig/faqs';
  try {
    await setDoc(doc(db, 'clinicConfig', 'faqs'), {
      items: clean,
      updatedAt: serverTimestamp(),
    });
    invalidatePublicCache('faqs');
    void logAdminActivity({
      action: 'faqs.save',
      category: 'content',
      targetLabel: 'FAQs',
      summary: `Saved ${clean.length} FAQ item${clean.length === 1 ? '' : 's'}`,
    });
    return clean;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
    throw error;
  }
}

export async function saveFaqsBackupAdmin(items: FaqItem[]): Promise<void> {
  const clean = sanitizeFaqs(items);
  const path = 'clinicConfig/faqsBackup';
  try {
    await setDoc(doc(db, 'clinicConfig', 'faqsBackup'), {
      items: clean,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
    throw error;
  }
}

export async function resetFaqsToDefaultAdmin(
  currentCustom?: FaqItem[] | null
): Promise<void> {
  const path = 'clinicConfig/faqs';
  try {
    if (currentCustom) {
      await saveFaqsBackupAdmin(currentCustom);
    }
    await deleteDoc(doc(db, 'clinicConfig', 'faqs'));
    invalidatePublicCache('faqs');
    void logAdminActivity({
      action: 'faqs.reset',
      category: 'content',
      targetLabel: 'FAQs',
      summary: 'Restored FAQs to original defaults',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
    throw error;
  }
}

export async function fetchPublicGalleryData(): Promise<{
  settings: GallerySettings;
  customItems: GalleryPhoto[];
  hasCustomOverride: boolean;
}> {
  let settings = cloneDefaultGallerySettings();
  let hasCustomOverride = false;
  let customItems: GalleryPhoto[] = [];

  try {
    const snap = await getDoc(doc(db, 'clinicConfig', 'gallerySettings'));
    if (snap.exists()) {
      settings = sanitizeGallerySettings(snap.data());
      hasCustomOverride = true;
    }
  } catch {
    // Fallback to untouched default settings
  }

  try {
    const q = query(collection(db, 'galleryItems'), orderBy('addedAt', 'desc'), limit(60));
    const snap = await getDocs(q);
    const list: GalleryPhoto[] = [];
    snap.forEach((docSnap) => {
      const d = docSnap.data();
      if (typeof d.src !== 'string' || !d.src) return;
      list.push({
        id: docSnap.id,
        title: String(d.title || 'Clinic Photo'),
        caption: String(d.caption || ''),
        src: d.src,
        addedAt: typeof d.addedAt === 'number' ? d.addedAt : toMillis(d.addedAt),
        aspectClass: typeof d.aspectClass === 'string' && d.aspectClass ? d.aspectClass : 'aspect-[4/5]',
        objectPositionClass:
          typeof d.objectPositionClass === 'string' && d.objectPositionClass
            ? d.objectPositionClass
            : 'object-center',
      });
    });
    customItems = list;
  } catch {
    customItems = [];
  }

  return { settings, customItems, hasCustomOverride };
}

export async function fetchGallerySettingsBackup(): Promise<GallerySettings | null> {
  try {
    const snap = await getDoc(doc(db, 'clinicConfig', 'gallerySettingsBackup'));
    if (!snap.exists()) return null;
    return sanitizeGallerySettings(snap.data());
  } catch {
    return null;
  }
}

export async function saveGallerySettingsAdmin(
  settings: GallerySettings
): Promise<GallerySettings> {
  const clean = sanitizeGallerySettings(settings);
  const path = 'clinicConfig/gallerySettings';
  try {
    await setDoc(doc(db, 'clinicConfig', 'gallerySettings'), {
      hiddenDefaultIds: clean.hiddenDefaultIds,
      order: clean.order,
      overrides: clean.overrides,
      updatedAt: serverTimestamp(),
    });
    invalidatePublicCache('gallery');
    void logAdminActivity({
      action: 'gallery.settings',
      category: 'content',
      targetLabel: 'Photo Gallery',
      summary: `Updated gallery order and visibility (${clean.hiddenDefaultIds.length} hidden)`,
    });
    return clean;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
    throw error;
  }
}

export async function saveGallerySettingsBackupAdmin(
  settings: GallerySettings
): Promise<void> {
  const clean = sanitizeGallerySettings(settings);
  const path = 'clinicConfig/gallerySettingsBackup';
  try {
    await setDoc(doc(db, 'clinicConfig', 'gallerySettingsBackup'), {
      hiddenDefaultIds: clean.hiddenDefaultIds,
      order: clean.order,
      overrides: clean.overrides,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
    throw error;
  }
}

export async function resetGallerySettingsToDefaultAdmin(
  currentCustom?: GallerySettings | null
): Promise<void> {
  const path = 'clinicConfig/gallerySettings';
  try {
    if (currentCustom) {
      await saveGallerySettingsBackupAdmin(currentCustom);
    }
    await deleteDoc(doc(db, 'clinicConfig', 'gallerySettings'));
    invalidatePublicCache('gallery');
    void logAdminActivity({
      action: 'gallery.reset',
      category: 'content',
      targetLabel: 'Photo Gallery',
      summary: 'Restored gallery layout to original defaults',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
    throw error;
  }
}

export async function saveGalleryItemAdmin(item: GalleryPhoto): Promise<GalleryPhoto> {
  const id = (item.id || `g_${Date.now()}`).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
  const payload = {
    title: item.title.trim().slice(0, 120) || 'Clinic Photo',
    caption: item.caption.trim().slice(0, 240),
    src: item.src.trim(),
    addedAt: typeof item.addedAt === 'number' ? item.addedAt : Date.now(),
    aspectClass: (item.aspectClass || 'aspect-[4/5]').slice(0, 40),
    objectPositionClass: (item.objectPositionClass || 'object-center').slice(0, 40),
    updatedAt: serverTimestamp(),
  };
  const path = `galleryItems/${id}`;
  try {
    await setDoc(doc(db, 'galleryItems', id), payload);
    invalidatePublicCache('gallery');
    void logAdminActivity({
      action: 'gallery.photo.save',
      category: 'content',
      targetLabel: payload.title,
      summary: 'Saved clinic gallery photo',
    });
    return { ...item, id, title: payload.title, caption: payload.caption, addedAt: payload.addedAt };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
    throw error;
  }
}

export async function deleteGalleryItemAdmin(id: string): Promise<void> {
  const path = `galleryItems/${id}`;
  try {
    await deleteDoc(doc(db, 'galleryItems', id));
    invalidatePublicCache('gallery');
    void logAdminActivity({
      action: 'gallery.photo.delete',
      category: 'content',
      targetLabel: `Photo ${id.slice(0, 16)}`,
      summary: 'Deleted custom gallery photo',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
    throw error;
  }
}

// ============================================================
// PHASE 3: TREATMENTS & GUIDE VIDEOS
// Strictly separate from immutable default snapshots.
// ============================================================

export async function fetchPublicTreatments(): Promise<{
  treatments: TreatmentGuide[];
  hasCustomOverride: boolean;
}> {
  try {
    const snap = await getDoc(doc(db, 'clinicConfig', 'treatments'));
    if (!snap.exists()) {
      return { treatments: cloneDefaultTreatments(), hasCustomOverride: false };
    }
    return {
      treatments: sanitizeTreatments(snap.data(), false),
      hasCustomOverride: true,
    };
  } catch {
    return { treatments: cloneDefaultTreatments(), hasCustomOverride: false };
  }
}

export async function fetchTreatmentsBackup(): Promise<TreatmentGuide[] | null> {
  try {
    const snap = await getDoc(doc(db, 'clinicConfig', 'treatmentsBackup'));
    if (!snap.exists()) return null;
    return sanitizeTreatments(snap.data(), false);
  } catch {
    return null;
  }
}

export async function saveTreatmentsAdmin(items: TreatmentGuide[]): Promise<TreatmentGuide[]> {
  const cleanSave = sanitizeTreatments(items, true);
  const path = 'clinicConfig/treatments';
  try {
    await setDoc(doc(db, 'clinicConfig', 'treatments'), {
      items: cleanSave,
      updatedAt: serverTimestamp(),
    });
    invalidatePublicCache('treatments');
    void logAdminActivity({
      action: 'treatments.save',
      category: 'content',
      targetLabel: 'Treatments',
      summary: `Saved ${cleanSave.length} treatment guide${cleanSave.length === 1 ? '' : 's'}`,
    });
    return sanitizeTreatments(cleanSave, false);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
    throw error;
  }
}

export async function saveTreatmentsBackupAdmin(items: TreatmentGuide[]): Promise<void> {
  const cleanSave = sanitizeTreatments(items, true);
  const path = 'clinicConfig/treatmentsBackup';
  try {
    await setDoc(doc(db, 'clinicConfig', 'treatmentsBackup'), {
      items: cleanSave,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
    throw error;
  }
}

export async function resetTreatmentsToDefaultAdmin(
  currentCustom?: TreatmentGuide[] | null
): Promise<void> {
  const path = 'clinicConfig/treatments';
  try {
    if (currentCustom) {
      await saveTreatmentsBackupAdmin(currentCustom);
    }
    await deleteDoc(doc(db, 'clinicConfig', 'treatments'));
    invalidatePublicCache('treatments');
    void logAdminActivity({
      action: 'treatments.reset',
      category: 'content',
      targetLabel: 'Treatments',
      summary: 'Restored treatments to original defaults',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
    throw error;
  }
}

export async function fetchPublicGuideVideos(): Promise<{
  guideVideos: GuideVideo[];
  hasCustomOverride: boolean;
}> {
  try {
    const snap = await getDoc(doc(db, 'clinicConfig', 'guideVideos'));
    if (!snap.exists()) {
      return { guideVideos: cloneDefaultGuideVideos(), hasCustomOverride: false };
    }
    return {
      guideVideos: sanitizeGuideVideos(snap.data(), false),
      hasCustomOverride: true,
    };
  } catch {
    return { guideVideos: cloneDefaultGuideVideos(), hasCustomOverride: false };
  }
}

export async function fetchGuideVideosBackup(): Promise<GuideVideo[] | null> {
  try {
    const snap = await getDoc(doc(db, 'clinicConfig', 'guideVideosBackup'));
    if (!snap.exists()) return null;
    return sanitizeGuideVideos(snap.data(), false);
  } catch {
    return null;
  }
}

export async function saveGuideVideosAdmin(items: GuideVideo[]): Promise<GuideVideo[]> {
  const cleanSave = sanitizeGuideVideos(items, true);
  const path = 'clinicConfig/guideVideos';
  try {
    await setDoc(doc(db, 'clinicConfig', 'guideVideos'), {
      items: cleanSave,
      updatedAt: serverTimestamp(),
    });
    invalidatePublicCache('guideVideos');
    void logAdminActivity({
      action: 'videos.save',
      category: 'content',
      targetLabel: 'Guide Videos',
      summary: `Saved ${cleanSave.length} guide video${cleanSave.length === 1 ? '' : 's'}`,
    });
    return sanitizeGuideVideos(cleanSave, false);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
    throw error;
  }
}

export async function saveGuideVideosBackupAdmin(items: GuideVideo[]): Promise<void> {
  const cleanSave = sanitizeGuideVideos(items, true);
  const path = 'clinicConfig/guideVideosBackup';
  try {
    await setDoc(doc(db, 'clinicConfig', 'guideVideosBackup'), {
      items: cleanSave,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
    throw error;
  }
}

export async function resetGuideVideosToDefaultAdmin(
  currentCustom?: GuideVideo[] | null
): Promise<void> {
  const path = 'clinicConfig/guideVideos';
  try {
    if (currentCustom) {
      await saveGuideVideosBackupAdmin(currentCustom);
    }
    await deleteDoc(doc(db, 'clinicConfig', 'guideVideos'));
    invalidatePublicCache('guideVideos');
    void logAdminActivity({
      action: 'videos.reset',
      category: 'content',
      targetLabel: 'Guide Videos',
      summary: 'Restored guide videos to original defaults',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
    throw error;
  }
}

// ============================================================
// ADMIN ACTIVITY LOG (APPEND-ONLY AUDIT TRAIL)
// ============================================================

export async function logAdminActivity(input: {
  action: string;
  category: ActivityLogCategory;
  targetLabel: string;
  summary: string;
}): Promise<void> {
  const actorEmail = (auth.currentUser?.email || '').trim().slice(0, 120);
  if (!actorEmail || !auth.currentUser?.emailVerified) return;

  const logId = `log-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const path = `activityLogs/${logId}`;
  const cleanAction = input.action.trim().slice(0, 60) || 'admin.update';
  const cleanTarget = input.targetLabel.trim().slice(0, 140) || 'Clinic Portal';
  const cleanSummary = input.summary.trim().slice(0, 280) || 'Updated clinic record';

  try {
    await setDoc(doc(db, 'activityLogs', logId), {
      actorEmail,
      action: cleanAction,
      category: input.category,
      targetLabel: cleanTarget,
      summary: cleanSummary,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    // Non-fatal: never block a successful primary clinic action if audit logging fails
    console.warn(`Activity log write failed at ${path}:`, error);
  }
}

export async function fetchActivityLogsAdmin(): Promise<ActivityLogEntry[]> {
  const path = 'activityLogs';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(120));
    const snapshot = await getDocs(q);
    const list: ActivityLogEntry[] = [];
    snapshot.forEach((docSnap) => {
      const d = docSnap.data();
      const cat = String(d.category || 'content');
      const validCat: ActivityLogCategory = ['bookings', 'reviews', 'content', 'settings', 'security'].includes(cat)
        ? (cat as ActivityLogCategory)
        : 'content';
      list.push({
        id: docSnap.id,
        actorEmail: String(d.actorEmail || ''),
        action: String(d.action || ''),
        category: validCat,
        targetLabel: String(d.targetLabel || ''),
        summary: String(d.summary || ''),
        createdAt: toMillis(d.createdAt),
      });
    });
    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
    return [];
  }
}

export function subscribeActivityLogsAdmin(
  onData: (items: ActivityLogEntry[]) => void,
  onError: (err: unknown) => void
): Unsubscribe {
  const path = 'activityLogs';
  const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(120));
  return onSnapshot(
    q,
    (snapshot) => {
      const list: ActivityLogEntry[] = [];
      snapshot.forEach((docSnap) => {
        const d = docSnap.data();
        const cat = String(d.category || 'content');
        const validCat: ActivityLogCategory = ['bookings', 'reviews', 'content', 'settings', 'security'].includes(cat)
          ? (cat as ActivityLogCategory)
          : 'content';
        list.push({
          id: docSnap.id,
          actorEmail: String(d.actorEmail || ''),
          action: String(d.action || ''),
          category: validCat,
          targetLabel: String(d.targetLabel || ''),
          summary: String(d.summary || ''),
          createdAt: toMillis(d.createdAt),
        });
      });
      onData(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped);
      }
    }
  );
}

// ============================================================
// FIREBASE CLINIC NOTIFICATIONS (LIVE IN-APP NOTICE BOARD)
// ============================================================

function parseNotificationDoc(id: string, d: Record<string, unknown>): ClinicNotification {
  const rawCat = String(d.category || 'opd');
  const category: NotificationCategory = ['opd', 'health', 'camp', 'festival'].includes(rawCat)
    ? (rawCat as NotificationCategory)
    : 'opd';
  return {
    id,
    title: String(d.title || '').slice(0, 100),
    message: String(d.message || '').slice(0, 400),
    category,
    actionUrl: normalizeNotificationActionUrl(typeof d.actionUrl === 'string' ? d.actionUrl : ''),
    active: Boolean(d.active),
    pinned: Boolean(d.pinned),
    createdBy: String(d.createdBy || ''),
    createdAt: toMillis(d.createdAt),
    updatedAt: toMillis(d.updatedAt),
  };
}

export function subscribePublicNotifications(
  onData: (items: ClinicNotification[]) => void
): Unsubscribe {
  const q = query(
    collection(db, 'notifications'),
    where('active', '==', true),
    limit(25)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items: ClinicNotification[] = [];
      snapshot.forEach((docSnap) => {
        const parsed = parseNotificationDoc(docSnap.id, docSnap.data());
        if (parsed.title && parsed.message) {
          items.push(parsed);
        }
      });
      items.sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return b.createdAt - a.createdAt;
      });
      writePublicCache('notifications', items);
      onData(items);
    },
    (error) => {
      console.warn('Public clinic notifications listener note:', error);
    }
  );
}

export function subscribeAllNotificationsAdmin(
  onData: (items: ClinicNotification[]) => void,
  onError: (err: unknown) => void
): Unsubscribe {
  const path = 'notifications';
  const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(50));
  return onSnapshot(
    q,
    (snapshot) => {
      const list: ClinicNotification[] = [];
      snapshot.forEach((docSnap) => {
        list.push(parseNotificationDoc(docSnap.id, docSnap.data()));
      });
      onData(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped);
      }
    }
  );
}

export async function createClinicNotificationAdmin(input: {
  title: string;
  message: string;
  category: NotificationCategory;
  actionUrl?: string;
  pinned?: boolean;
}): Promise<void> {
  const createdBy = (auth.currentUser?.email || PRIMARY_ADMIN_EMAIL).trim().toLowerCase().slice(0, 120);
  const notifId = `notif-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const path = `notifications/${notifId}`;
  const cleanTitle = input.title.trim().slice(0, 100);
  const cleanMessage = input.message.trim().slice(0, 400);
  const cleanCategory: NotificationCategory = ['opd', 'health', 'camp', 'festival'].includes(input.category)
    ? input.category
    : 'opd';
  const cleanActionUrl = normalizeNotificationActionUrl(input.actionUrl);

  try {
    await setDoc(doc(db, 'notifications', notifId), {
      title: cleanTitle,
      message: cleanMessage,
      category: cleanCategory,
      actionUrl: cleanActionUrl,
      active: true,
      pinned: Boolean(input.pinned),
      createdBy,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    invalidatePublicCache('notifications');
    void logAdminActivity({
      action: 'notif.publish',
      category: 'settings',
      targetLabel: cleanTitle,
      summary: `Published live Firebase notification (${cleanCategory})${input.pinned ? ' · Pinned' : ''}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateClinicNotificationAdmin(
  notif: ClinicNotification,
  patch: Partial<Pick<ClinicNotification, 'active' | 'pinned' | 'title' | 'message' | 'category' | 'actionUrl'>>
): Promise<void> {
  const path = `notifications/${notif.id}`;
  const payload: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };
  if (patch.title !== undefined) payload.title = patch.title.trim().slice(0, 100);
  if (patch.message !== undefined) payload.message = patch.message.trim().slice(0, 400);
  if (patch.category !== undefined) {
    payload.category = ['opd', 'health', 'camp', 'festival'].includes(patch.category)
      ? patch.category
      : notif.category;
  }
  if (patch.actionUrl !== undefined) {
    payload.actionUrl = normalizeNotificationActionUrl(patch.actionUrl);
  }
  if (patch.active !== undefined) payload.active = Boolean(patch.active);
  if (patch.pinned !== undefined) payload.pinned = Boolean(patch.pinned);

  try {
    await updateDoc(doc(db, 'notifications', notif.id), payload);
    invalidatePublicCache('notifications');
    void logAdminActivity({
      action: 'notif.update',
      category: 'settings',
      targetLabel: notif.title,
      summary: `Updated live notice (${patch.active !== undefined ? (patch.active ? 'Visible' : 'Hidden') : patch.pinned !== undefined ? (patch.pinned ? 'Pinned' : 'Unpinned') : 'Edited'})`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteClinicNotificationAdmin(notif: ClinicNotification): Promise<void> {
  const path = `notifications/${notif.id}`;
  try {
    await deleteDoc(doc(db, 'notifications', notif.id));
    invalidatePublicCache('notifications');
    void logAdminActivity({
      action: 'notif.delete',
      category: 'settings',
      targetLabel: notif.title,
      summary: 'Removed clinic notification from Firebase',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
