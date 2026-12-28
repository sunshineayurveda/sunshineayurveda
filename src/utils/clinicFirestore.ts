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
  buildSlotKey,
  db,
  handleFirestoreError,
} from '../firebase';
import type { AppointmentRecord, ClinicConfig, PatientReview } from '../types';
import { sanitizeCustomTheme } from './customThemeHelper';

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
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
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
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteReviewAdmin(id: string): Promise<void> {
  const path = `reviews/${id}`;
  try {
    await deleteDoc(doc(db, 'reviews', id));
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
  const payload: Record<string, unknown> = {
    fee: Math.max(0, Math.min(50000, Number(config.fee) || 0)),
    announcementEnabled: Boolean(config.announcementEnabled),
    announcementGu: config.announcement.gu.slice(0, 300),
    announcementEn: config.announcement.en.slice(0, 300),
    announcementHi: config.announcement.hi.slice(0, 300),
    festivalTheme,
    festivalElements: config.festivalElements ?? true,
    updatedAt: serverTimestamp(),
  };
  if (config.customTheme || festivalTheme === 'custom') {
    payload.customTheme = sanitizeCustomTheme(config.customTheme);
  }
  try {
    await setDoc(doc(db, 'clinicConfig', 'main'), payload);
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
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeAdminEmail(email: string): Promise<void> {
  const normalized = email.trim().toLowerCase();
  const path = `adminEmails/${normalized}`;
  try {
    await deleteDoc(doc(db, 'adminEmails', normalized));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
