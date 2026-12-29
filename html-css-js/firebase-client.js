// Sunshine Ayurveda Clinic — Firebase CDN ESM Bridge for Static GitHub Pages Edition
import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-app.js';
import {
  getAuth,
  GoogleAuthProvider,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
} from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-auth.js';
import {
  getFirestore,
  initializeFirestore,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  writeBatch,
  serverTimestamp,
  Timestamp,
} from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-firestore.js';

const PRIMARY_ADMIN_EMAIL = 'sunshineayurveda04@gmail.com';

const OperationType = {
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
  GET: 'get',
  WRITE: 'write',
};

let app = null;
let auth = null;
let db = null;
let googleProvider = null;

function buildSlotKey(date, slot) {
  return `${date}_${String(slot || '').replace(/:/g, '-')}`;
}

function toMillis(val) {
  if (val instanceof Timestamp) return val.toMillis();
  if (typeof val === 'number') return val;
  if (val && typeof val === 'object' && typeof val.toMillis === 'function') {
    return val.toMillis();
  }
  return Date.now();
}

function handleFirestoreError(error, operationType, path) {
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth?.currentUser?.uid,
      email: auth?.currentUser?.email,
      emailVerified: auth?.currentUser?.emailVerified,
      isAnonymous: auth?.currentUser?.isAnonymous,
      tenantId: auth?.currentUser?.tenantId,
      providerInfo:
        auth?.currentUser?.providerData.map((provider) => ({
          providerId: provider.providerId,
          displayName: provider.displayName,
          email: provider.email,
          photoUrl: provider.photoURL,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function initFirebase() {
  const resp = await fetch('./firebase-applet-config.json', { cache: 'no-store' });
  if (!resp.ok) {
    throw new Error(`Unable to load Firebase configuration (${resp.status})`);
  }
  const firebaseConfig = await resp.json();
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  googleProvider = new GoogleAuthProvider();
  googleProvider.setCustomParameters({ prompt: 'select_account' });
  try {
    db = initializeFirestore(
      app,
      {
        experimentalForceLongPolling: true,
        useFetchStreams: false,
        experimentalLongPollingOptions: { timeoutSeconds: 25 },
      },
      firebaseConfig.firestoreDatabaseId
    );
  } catch {
    db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
  }

  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
  return { app, auth, db, googleProvider };
}

const readyPromise = initFirebase().catch((err) => {
  console.error('Firebase initialization failed:', err);
  throw err;
});

async function ensureReady() {
  await readyPromise;
  return { app, auth, db, googleProvider };
}

async function checkIsAuthorizedAdmin(email, emailVerified) {
  await ensureReady();
  if (!email || !emailVerified) return false;
  const normalized = email.trim().toLowerCase();
  if (normalized === PRIMARY_ADMIN_EMAIL) return true;
  const path = `adminEmails/${normalized}`;
  try {
    const snap = await getDoc(doc(db, 'adminEmails', normalized));
    return snap.exists();
  } catch {
    console.warn(`Admin email check rejected for ${path}`);
    return false;
  }
}

async function submitBookingToFirestore(record) {
  await ensureReady();
  const appointmentRef = doc(db, 'appointments', record.id);

  const payload = {
    refCode: String(record.refCode || '').slice(0, 20),
    name: String(record.name || '').trim().slice(0, 80),
    phone: String(record.phone || '').replace(/\D/g, '').slice(0, 10),
    doctorId: String(record.doctorId || '').slice(0, 40),
    doctorName: String(record.doctorName || '').slice(0, 80),
    topic: String(record.topic || '').slice(0, 100),
    mode: record.mode || 'clinic',
    date: record.date,
    whatsappTarget: record.whatsappTarget === '9429621753' ? '9429621753' : '9537531791',
    hasReports: Boolean(record.hasReports),
    notes: String(record.notes || '').trim().slice(0, 300),
    status: 'confirmed',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (record.doshaResult && String(record.doshaResult).trim()) {
    payload.doshaResult = String(record.doshaResult).trim().slice(0, 120);
  }

  try {
    await setDoc(appointmentRef, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `appointments/${record.id}`);
  }
}

async function fetchPublicClinicConfig(baseConfig) {
  await ensureReady();
  try {
    const snap = await getDoc(doc(db, 'clinicConfig', 'main'));
    if (!snap.exists()) return baseConfig;
    const data = snap.data();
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
    const cleanCustom =
      data.customTheme && typeof data.customTheme === 'object' && typeof sanitizeCustomTheme === 'function'
        ? sanitizeCustomTheme(data.customTheme)
        : baseConfig.customTheme;
    return {
      ...baseConfig,
      fee: typeof data.fee === 'number' ? data.fee : baseConfig.fee,
      announcementEnabled:
        typeof data.announcementEnabled === 'boolean'
          ? data.announcementEnabled
          : baseConfig.announcementEnabled,
      festivalTheme:
        typeof data.festivalTheme === 'string' && validThemes.includes(data.festivalTheme)
          ? data.festivalTheme
          : baseConfig.festivalTheme || 'default',
      festivalElements:
        typeof data.festivalElements === 'boolean'
          ? data.festivalElements
          : baseConfig.festivalElements !== undefined
            ? baseConfig.festivalElements
            : true,
      ...(cleanCustom ? { customTheme: cleanCustom } : {}),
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
    return baseConfig;
  }
}

async function fetchApprovedReviews() {
  await ensureReady();
  try {
    const q = query(collection(db, 'reviews'), where('approved', '==', true), limit(40));
    const snap = await getDocs(q);
    const items = [];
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

function subscribeApprovedReviews(onData) {
  let active = true;
  let unsub = null;
  ensureReady()
    .then(() => {
      if (!active) return;
      const q = query(collection(db, 'reviews'), where('approved', '==', true), limit(40));
      unsub = onSnapshot(
        q,
        (snap) => {
          const items = [];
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
    })
    .catch(() => {});

  return () => {
    active = false;
    if (unsub) unsub();
  };
}

async function createReviewAdmin(input) {
  await ensureReady();
  const reviewId = `rev-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const path = `reviews/${reviewId}`;
  const cleanAuthor = String(input?.author || '').trim().slice(0, 50);
  const cleanBody = String(input?.body || '').trim().slice(0, 700);
  const cleanStars = Math.min(5, Math.max(1, Math.round(Number(input?.stars) || 5)));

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

// --- AUTH & ADMIN-ONLY OPERATIONS ---

function onAuthChange(cb) {
  let active = true;
  let unsub = null;
  ensureReady()
    .then(() => {
      if (!active) return;
      unsub = onAuthStateChanged(auth, async (nextUser) => {
        if (!nextUser) {
          cb({ user: null, isAdmin: false, isOwner: false });
          return;
        }
        const allowed = await checkIsAuthorizedAdmin(nextUser.email, nextUser.emailVerified);
        const owner = Boolean(
          nextUser.emailVerified && nextUser.email?.toLowerCase() === PRIMARY_ADMIN_EMAIL
        );
        cb({ user: nextUser, isAdmin: allowed, isOwner: owner });
      });
    })
    .catch(() => {
      if (active) cb({ user: null, isAdmin: false, isOwner: false, error: true });
    });

  return () => {
    active = false;
    if (unsub) unsub();
  };
}

async function signInWithGoogle() {
  await ensureReady();
  return signInWithPopup(auth, googleProvider);
}

async function signInWithEmailPassword(email, password) {
  await ensureReady();
  return signInWithEmailAndPassword(auth, email, password);
}

async function sendVerificationEmail() {
  await ensureReady();
  if (!auth.currentUser) throw new Error('Not signed in');
  return sendEmailVerification(auth.currentUser);
}

async function refreshCurrentUser() {
  await ensureReady();
  if (!auth.currentUser) return { user: null, isAdmin: false, isOwner: false };
  await auth.currentUser.reload();
  const refreshed = auth.currentUser;
  if (refreshed.emailVerified) {
    await refreshed.getIdToken(true);
  }
  const allowed = await checkIsAuthorizedAdmin(refreshed.email, refreshed.emailVerified);
  const owner = Boolean(
    refreshed.emailVerified &&
      refreshed.email &&
      refreshed.email.toLowerCase() === PRIMARY_ADMIN_EMAIL
  );
  return { user: refreshed, isAdmin: allowed, isOwner: owner };
}

async function signOutUser() {
  await ensureReady();
  return signOut(auth);
}

function subscribeAllAppointmentsAdmin(onData, onError) {
  let active = true;
  let unsub = null;
  ensureReady()
    .then(() => {
      if (!active) return;
      const path = 'appointments';
      const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(200));
      unsub = onSnapshot(
        q,
        (snapshot) => {
          const list = [];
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
              mode: d.mode || 'clinic',
              date: String(d.date || ''),
              slot: typeof d.slot === 'string' && d.slot ? d.slot : undefined,
              whatsappTarget: d.whatsappTarget === '9429621753' ? '9429621753' : '9537531791',
              hasReports: Boolean(d.hasReports),
              doshaResult: typeof d.doshaResult === 'string' ? d.doshaResult : undefined,
              notes: String(d.notes || ''),
              createdAt: toMillis(d.createdAt),
              status: d.status || 'confirmed',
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
    })
    .catch((err) => onError(err));

  return () => {
    active = false;
    if (unsub) unsub();
  };
}

async function updateAppointmentAdmin(apt, nextStatus, nextNotes) {
  await ensureReady();
  const path = `appointments/${apt.id}`;
  const aptRef = doc(db, 'appointments', apt.id);

  const batch = writeBatch(db);
  batch.update(aptRef, {
    status: nextStatus,
    notes: String(nextNotes !== undefined ? nextNotes : apt.notes || '').trim().slice(0, 300),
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

async function deleteAppointmentAdmin(apt) {
  await ensureReady();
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

function subscribeAllReviewsAdmin(onData, onError) {
  let active = true;
  let unsub = null;
  ensureReady()
    .then(() => {
      if (!active) return;
      const path = 'reviews';
      const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));
      unsub = onSnapshot(
        q,
        (snapshot) => {
          const list = [];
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
    })
    .catch((err) => onError(err));

  return () => {
    active = false;
    if (unsub) unsub();
  };
}

async function updateReviewAdmin(id, approved, verifiedByClinic) {
  await ensureReady();
  const path = `reviews/${id}`;
  try {
    await updateDoc(doc(db, 'reviews', id), { approved, verifiedByClinic });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

async function deleteReviewAdmin(id) {
  await ensureReady();
  const path = `reviews/${id}`;
  try {
    await deleteDoc(doc(db, 'reviews', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

async function saveClinicConfigAdmin(config) {
  await ensureReady();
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
  const festivalTheme = validThemes.includes(config.festivalTheme) ? config.festivalTheme : 'default';
  const payload = {
    fee: Math.max(0, Math.min(50000, Number(config.fee) || 0)),
    announcementEnabled: Boolean(config.announcementEnabled),
    announcementGu: String(config.announcement?.gu || '').slice(0, 300),
    announcementEn: String(config.announcement?.en || '').slice(0, 300),
    announcementHi: String(config.announcement?.hi || '').slice(0, 300),
    festivalTheme,
    festivalElements: config.festivalElements !== undefined ? Boolean(config.festivalElements) : true,
    updatedAt: serverTimestamp(),
  };
  if (config.customTheme || festivalTheme === 'custom') {
    payload.customTheme =
      typeof sanitizeCustomTheme === 'function'
        ? sanitizeCustomTheme(config.customTheme)
        : config.customTheme;
  }
  try {
    await setDoc(doc(db, 'clinicConfig', 'main'), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

function subscribeAdminEmails(onData, onError) {
  let active = true;
  let unsub = null;
  ensureReady()
    .then(() => {
      if (!active) return;
      const path = 'adminEmails';
      const q = query(collection(db, path), limit(30));
      unsub = onSnapshot(
        q,
        (snapshot) => {
          const list = [];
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
    })
    .catch((err) => onError(err));

  return () => {
    active = false;
    if (unsub) unsub();
  };
}

async function addAdminEmail(email, addedBy) {
  await ensureReady();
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

async function removeAdminEmail(email) {
  await ensureReady();
  const normalized = email.trim().toLowerCase();
  const path = `adminEmails/${normalized}`;
  try {
    await deleteDoc(doc(db, 'adminEmails', normalized));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

async function fetchPublicSiteContent() {
  await ensureReady();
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

async function fetchSiteContentBackup() {
  await ensureReady();
  try {
    const snap = await getDoc(doc(db, 'clinicConfig', 'siteContentBackup'));
    if (!snap.exists()) return null;
    return sanitizeSiteContent(snap.data());
  } catch {
    return null;
  }
}

async function saveSiteContentAdmin(content) {
  await ensureReady();
  const clean = sanitizeSiteContent(content);
  const path = 'clinicConfig/siteContent';
  try {
    await setDoc(doc(db, 'clinicConfig', 'siteContent'), {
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

async function saveSiteContentBackupAdmin(content) {
  await ensureReady();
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

async function resetSiteContentToDefaultAdmin(currentCustom) {
  await ensureReady();
  const path = 'clinicConfig/siteContent';
  try {
    if (currentCustom) {
      await saveSiteContentBackupAdmin(currentCustom);
    }
    await deleteDoc(doc(db, 'clinicConfig', 'siteContent'));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
    throw error;
  }
}

// Phase 2: Doctors & Founders, FAQs, Gallery Settings & Gallery Items
async function fetchPublicTeamContent() {
  await ensureReady();
  try {
    const snap = await getDoc(doc(db, 'clinicConfig', 'doctors'));
    if (!snap.exists()) return { team: cloneDefaultTeamContent(), hasCustomOverride: false };
    return { team: sanitizeTeamContent(snap.data(), false), hasCustomOverride: true };
  } catch {
    return { team: cloneDefaultTeamContent(), hasCustomOverride: false };
  }
}

async function fetchTeamBackup() {
  await ensureReady();
  try {
    const snap = await getDoc(doc(db, 'clinicConfig', 'doctorsBackup'));
    if (!snap.exists()) return null;
    return sanitizeTeamContent(snap.data(), false);
  } catch { return null; }
}

async function saveTeamContentAdmin(team) {
  await ensureReady();
  const cleanSave = sanitizeTeamContent(team, true);
  await setDoc(doc(db, 'clinicConfig', 'doctors'), {
    founders: cleanSave.founders,
    doctors: cleanSave.doctors,
    updatedAt: serverTimestamp(),
  });
  return sanitizeTeamContent(cleanSave, false);
}

async function saveTeamBackupAdmin(team) {
  await ensureReady();
  const cleanSave = sanitizeTeamContent(team, true);
  await setDoc(doc(db, 'clinicConfig', 'doctorsBackup'), {
    founders: cleanSave.founders,
    doctors: cleanSave.doctors,
    updatedAt: serverTimestamp(),
  });
}

async function resetTeamToDefaultAdmin(currentCustom) {
  await ensureReady();
  if (currentCustom) await saveTeamBackupAdmin(currentCustom);
  await deleteDoc(doc(db, 'clinicConfig', 'doctors'));
}

async function fetchPublicFaqs() {
  await ensureReady();
  try {
    const snap = await getDoc(doc(db, 'clinicConfig', 'faqs'));
    if (!snap.exists()) return { faqs: cloneDefaultFaqs(), hasCustomOverride: false };
    return { faqs: sanitizeFaqs(snap.data()), hasCustomOverride: true };
  } catch {
    return { faqs: cloneDefaultFaqs(), hasCustomOverride: false };
  }
}

async function fetchFaqsBackup() {
  await ensureReady();
  try {
    const snap = await getDoc(doc(db, 'clinicConfig', 'faqsBackup'));
    if (!snap.exists()) return null;
    return sanitizeFaqs(snap.data());
  } catch { return null; }
}

async function saveFaqsAdmin(items) {
  await ensureReady();
  const clean = sanitizeFaqs(items);
  await setDoc(doc(db, 'clinicConfig', 'faqs'), { items: clean, updatedAt: serverTimestamp() });
  return clean;
}

async function saveFaqsBackupAdmin(items) {
  await ensureReady();
  const clean = sanitizeFaqs(items);
  await setDoc(doc(db, 'clinicConfig', 'faqsBackup'), { items: clean, updatedAt: serverTimestamp() });
}

async function resetFaqsToDefaultAdmin(currentCustom) {
  await ensureReady();
  if (currentCustom) await saveFaqsBackupAdmin(currentCustom);
  await deleteDoc(doc(db, 'clinicConfig', 'faqs'));
}

async function fetchPublicGalleryData() {
  await ensureReady();
  let settings = cloneDefaultGallerySettings();
  let hasCustomOverride = false;
  let customItems = [];
  try {
    const snap = await getDoc(doc(db, 'clinicConfig', 'gallerySettings'));
    if (snap.exists()) {
      settings = sanitizeGallerySettings(snap.data());
      hasCustomOverride = true;
    }
  } catch {}
  try {
    const q = query(collection(db, 'galleryItems'), orderBy('addedAt', 'desc'), limit(60));
    const snap = await getDocs(q);
    snap.forEach((docSnap) => {
      const d = docSnap.data();
      if (typeof d.src !== 'string' || !d.src) return;
      customItems.push({
        id: docSnap.id,
        title: String(d.title || 'Clinic Photo'),
        caption: String(d.caption || ''),
        src: d.src,
        addedAt: typeof d.addedAt === 'number' ? d.addedAt : toMillis(d.addedAt),
        aspectClass: typeof d.aspectClass === 'string' && d.aspectClass ? d.aspectClass : 'aspect-[4/5]',
        objectPositionClass: typeof d.objectPositionClass === 'string' && d.objectPositionClass ? d.objectPositionClass : 'object-center',
      });
    });
  } catch { customItems = []; }
  return { settings, customItems, hasCustomOverride };
}

async function fetchGallerySettingsBackup() {
  await ensureReady();
  try {
    const snap = await getDoc(doc(db, 'clinicConfig', 'gallerySettingsBackup'));
    if (!snap.exists()) return null;
    return sanitizeGallerySettings(snap.data());
  } catch { return null; }
}

async function saveGallerySettingsAdmin(settings) {
  await ensureReady();
  const clean = sanitizeGallerySettings(settings);
  await setDoc(doc(db, 'clinicConfig', 'gallerySettings'), {
    hiddenDefaultIds: clean.hiddenDefaultIds,
    order: clean.order,
    overrides: clean.overrides,
    updatedAt: serverTimestamp(),
  });
  return clean;
}

async function saveGallerySettingsBackupAdmin(settings) {
  await ensureReady();
  const clean = sanitizeGallerySettings(settings);
  await setDoc(doc(db, 'clinicConfig', 'gallerySettingsBackup'), {
    hiddenDefaultIds: clean.hiddenDefaultIds,
    order: clean.order,
    overrides: clean.overrides,
    updatedAt: serverTimestamp(),
  });
}

async function resetGallerySettingsToDefaultAdmin(currentCustom) {
  await ensureReady();
  if (currentCustom) await saveGallerySettingsBackupAdmin(currentCustom);
  await deleteDoc(doc(db, 'clinicConfig', 'gallerySettings'));
}

async function saveGalleryItemAdmin(item) {
  await ensureReady();
  const id = String(item.id || `g_${Date.now()}`).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
  const payload = {
    title: String(item.title || 'Clinic Photo').trim().slice(0, 120) || 'Clinic Photo',
    caption: String(item.caption || '').trim().slice(0, 240),
    src: String(item.src || '').trim(),
    addedAt: typeof item.addedAt === 'number' ? item.addedAt : Date.now(),
    aspectClass: String(item.aspectClass || 'aspect-[4/5]').slice(0, 40),
    objectPositionClass: String(item.objectPositionClass || 'object-center').slice(0, 40),
    updatedAt: serverTimestamp(),
  };
  await setDoc(doc(db, 'galleryItems', id), payload);
  return { ...item, id, title: payload.title, caption: payload.caption, addedAt: payload.addedAt };
}

async function deleteGalleryItemAdmin(id) {
  await ensureReady();
  await deleteDoc(doc(db, 'galleryItems', id));
}

// Phase 3: Treatments & Guide Videos
async function fetchPublicTreatments() {
  await ensureReady();
  try {
    const snap = await getDoc(doc(db, 'clinicConfig', 'treatments'));
    if (!snap.exists()) return { treatments: cloneDefaultTreatments(), hasCustomOverride: false };
    return { treatments: sanitizeTreatments(snap.data(), false), hasCustomOverride: true };
  } catch {
    return { treatments: cloneDefaultTreatments(), hasCustomOverride: false };
  }
}

async function fetchTreatmentsBackup() {
  await ensureReady();
  try {
    const snap = await getDoc(doc(db, 'clinicConfig', 'treatmentsBackup'));
    if (!snap.exists()) return null;
    return sanitizeTreatments(snap.data(), false);
  } catch { return null; }
}

async function saveTreatmentsAdmin(items) {
  await ensureReady();
  const cleanSave = sanitizeTreatments(items, true);
  await setDoc(doc(db, 'clinicConfig', 'treatments'), {
    items: cleanSave,
    updatedAt: serverTimestamp(),
  });
  return sanitizeTreatments(cleanSave, false);
}

async function saveTreatmentsBackupAdmin(items) {
  await ensureReady();
  const cleanSave = sanitizeTreatments(items, true);
  await setDoc(doc(db, 'clinicConfig', 'treatmentsBackup'), {
    items: cleanSave,
    updatedAt: serverTimestamp(),
  });
}

async function resetTreatmentsToDefaultAdmin(currentCustom) {
  await ensureReady();
  if (currentCustom) await saveTreatmentsBackupAdmin(currentCustom);
  await deleteDoc(doc(db, 'clinicConfig', 'treatments'));
}

async function fetchPublicGuideVideos() {
  await ensureReady();
  try {
    const snap = await getDoc(doc(db, 'clinicConfig', 'guideVideos'));
    if (!snap.exists()) return { guideVideos: cloneDefaultGuideVideos(), hasCustomOverride: false };
    return { guideVideos: sanitizeGuideVideos(snap.data(), false), hasCustomOverride: true };
  } catch {
    return { guideVideos: cloneDefaultGuideVideos(), hasCustomOverride: false };
  }
}

async function fetchGuideVideosBackup() {
  await ensureReady();
  try {
    const snap = await getDoc(doc(db, 'clinicConfig', 'guideVideosBackup'));
    if (!snap.exists()) return null;
    return sanitizeGuideVideos(snap.data(), false);
  } catch { return null; }
}

async function saveGuideVideosAdmin(items) {
  await ensureReady();
  const cleanSave = sanitizeGuideVideos(items, true);
  await setDoc(doc(db, 'clinicConfig', 'guideVideos'), {
    items: cleanSave,
    updatedAt: serverTimestamp(),
  });
  return sanitizeGuideVideos(cleanSave, false);
}

async function saveGuideVideosBackupAdmin(items) {
  await ensureReady();
  const cleanSave = sanitizeGuideVideos(items, true);
  await setDoc(doc(db, 'clinicConfig', 'guideVideosBackup'), {
    items: cleanSave,
    updatedAt: serverTimestamp(),
  });
}

async function resetGuideVideosToDefaultAdmin(currentCustom) {
  await ensureReady();
  if (currentCustom) await saveGuideVideosBackupAdmin(currentCustom);
  await deleteDoc(doc(db, 'clinicConfig', 'guideVideos'));
}

window.SunshineFirebase = {
  PRIMARY_ADMIN_EMAIL,
  ready: () => readyPromise,
  checkIsAuthorizedAdmin,
  submitBookingToFirestore,
  fetchPublicClinicConfig,
  fetchPublicSiteContent,
  fetchSiteContentBackup,
  saveSiteContentAdmin,
  saveSiteContentBackupAdmin,
  resetSiteContentToDefaultAdmin,
  fetchPublicTeamContent,
  fetchTeamBackup,
  saveTeamContentAdmin,
  saveTeamBackupAdmin,
  resetTeamToDefaultAdmin,
  fetchPublicFaqs,
  fetchFaqsBackup,
  saveFaqsAdmin,
  saveFaqsBackupAdmin,
  resetFaqsToDefaultAdmin,
  fetchPublicGalleryData,
  fetchGallerySettingsBackup,
  saveGallerySettingsAdmin,
  saveGallerySettingsBackupAdmin,
  resetGallerySettingsToDefaultAdmin,
  saveGalleryItemAdmin,
  deleteGalleryItemAdmin,
  fetchPublicTreatments,
  fetchTreatmentsBackup,
  saveTreatmentsAdmin,
  saveTreatmentsBackupAdmin,
  resetTreatmentsToDefaultAdmin,
  fetchPublicGuideVideos,
  fetchGuideVideosBackup,
  saveGuideVideosAdmin,
  saveGuideVideosBackupAdmin,
  resetGuideVideosToDefaultAdmin,
  fetchApprovedReviews,
  subscribeApprovedReviews,
  createReviewAdmin,
  onAuthChange,
  signInWithGoogle,
  signInWithEmailPassword,
  sendVerificationEmail,
  refreshCurrentUser,
  signOutUser,
  subscribeAllAppointmentsAdmin,
  updateAppointmentAdmin,
  deleteAppointmentAdmin,
  subscribeAllReviewsAdmin,
  updateReviewAdmin,
  deleteReviewAdmin,
  saveClinicConfigAdmin,
  subscribeAdminEmails,
  addAdminEmail,
  removeAdminEmail,
};

readyPromise.then(() => {
  window.dispatchEvent(new CustomEvent('sunshine-firebase-ready'));
}).catch(() => {});
