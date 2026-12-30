import React, { Suspense, lazy, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import {
  onAuthStateChanged,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  ArrowLeft,
  Bell,
  Calendar,
  CalendarClock,
  CalendarOff,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Copy,
  Download,
  Eye,
  EyeOff,
  FileDown,
  FileText,
  HelpCircle,
  History,
  Image as ImageIcon,
  LayoutDashboard,
  LayoutGrid,
  Leaf,
  Lock,
  LogOut,
  Mail,
  Megaphone,
  Menu,
  MessageCircle,
  Minimize2,
  Palette,
  PanelLeftClose,
  PanelLeftOpen,
  Phone,
  Pin,
  Plus,
  Printer,
  RefreshCw,
  Save,
  Search,
  Send,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Star,
  Stethoscope,
  StickyNote,
  Trash2,
  Upload,
  Users,
  Video,
  X,
} from 'lucide-react';
import {
  CLINIC_ASSETS,
  DEFAULT_CLINIC_CONFIG,
  FESTIVAL_THEMES,
  getFestivalTheme,
} from '../data/clinicData';
import { PRIMARY_ADMIN_EMAIL, auth, googleProvider } from '../firebase';
import type {
  ActivityLogEntry,
  AppointmentRecord,
  BlockedDateRule,
  ClinicConfig,
  ClinicNotification,
  CustomFestivalTheme,
  FaqItem,
  FestivalMotifId,
  FestivalThemeId,
  GalleryPhoto,
  GallerySettings,
  GuideVideo,
  Lang,
  NotificationCategory,
  PatientReview,
  SiteContent,
  TeamContent,
  TreatmentGuide,
} from '../types';
import {
  VALID_FESTIVAL_MOTIFS,
  extractPaletteFromImageFile,
  parsePaletteInput,
  sanitizeCustomTheme,
} from '../utils/customThemeHelper';
import { FestivalMotif } from './FestivalMotif';
import { AdminLivePreview } from './AdminLivePreview';
import { formatSavingsLabel, getDataUrlByteSize } from '../utils/mediaCompressor';
import { exportBookingsToCsv } from '../utils/adminExport';
import {
  type MetaScriptStatus,
  isValidMetaPixelId,
  normalizeMetaDomainVerification,
  normalizeMetaPixelId,
  sendMetaTestPageView,
  subscribeMetaScriptStatus,
} from '../utils/metaPixel';
import {
  type AdminNotificationPrefs,
  CLOUDFLARE_PUSH_WORKER_CODE,
  getBrowserNotificationPermission,
  isValidNotificationActionUrl,
  isValidOneSignalAppId,
  isValidPushRelayUrl,
  loadAdminNotifPrefs,
  normalizeOneSignalAppId,
  normalizePushRelayUrl,
  playBookingAlertChime,
  requestBrowserNotificationPermission,
  saveAdminNotifPrefs,
  sendPushBroadcastViaRelay,
  showAdminBookingNotification,
  triggerOneSignalSubscribePrompt,
} from '../utils/notificationsHelper';
import {
  type AdminEmailEntry,
  addAdminEmail,
  checkIsAuthorizedAdmin,
  createClinicNotificationAdmin,
  createReviewAdmin,
  deleteAppointmentAdmin,
  deleteClinicNotificationAdmin,
  deleteReviewAdmin,
  fetchActivityLogsAdmin,
  fetchAllReviewsAdmin,
  logAdminActivity,
  removeAdminEmail,
  saveClinicConfigAdmin,
  subscribeAdminEmails,
  subscribeAllAppointmentsAdmin,
  subscribeAllNotificationsAdmin,
  subscribeAllReviewsAdmin,
  updateAppointmentAdmin,
  updateAppointmentStaffNotesAdmin,
  updateClinicNotificationAdmin,
  updateReviewAdmin,
} from '../utils/clinicFirestore';

const SiteContentAdminTab = lazy(() =>
  import('./SiteContentAdminTab').then((m) => ({ default: m.SiteContentAdminTab }))
);
const AdminOverviewTab = lazy(() =>
  import('./AdminOverviewTab').then((m) => ({ default: m.AdminOverviewTab }))
);
const AdminActivityLogTab = lazy(() =>
  import('./AdminActivityLogTab').then((m) => ({ default: m.AdminActivityLogTab }))
);
const PrintOpdSheet = lazy(() =>
  import('./PrintOpdSheet').then((m) => ({ default: m.PrintOpdSheet }))
);
const FestivalSchedulerTab = lazy(() =>
  import('./FestivalSchedulerTab').then((m) => ({ default: m.FestivalSchedulerTab }))
);
const OpdHolidaysTab = lazy(() =>
  import('./OpdHolidaysTab').then((m) => ({ default: m.OpdHolidaysTab }))
);
const PathyaApathyaModal = lazy(() =>
  import('./PathyaApathyaModal').then((m) => ({ default: m.PathyaApathyaModal }))
);
const DoctorsAdminEditor = lazy(() =>
  import('./Phase2AdminEditors').then((m) => ({ default: m.DoctorsAdminEditor }))
);
const FaqsAdminEditor = lazy(() =>
  import('./Phase2AdminEditors').then((m) => ({ default: m.FaqsAdminEditor }))
);
const GalleryAdminEditor = lazy(() =>
  import('./Phase2AdminEditors').then((m) => ({ default: m.GalleryAdminEditor }))
);
const GuideVideosAdminEditor = lazy(() =>
  import('./Phase3AdminEditors').then((m) => ({ default: m.GuideVideosAdminEditor }))
);
const TreatmentsAdminEditor = lazy(() =>
  import('./Phase3AdminEditors').then((m) => ({ default: m.TreatmentsAdminEditor }))
);
const MediaCompressorTab = lazy(() =>
  import('./MediaCompressorTab').then((m) => ({ default: m.MediaCompressorTab }))
);

const AdminTabFallback = () => (
  <div className="flex min-h-[240px] items-center justify-center rounded-2xl border border-[#e3d9c3] bg-white text-sm font-medium text-[#52685a]">
    Loading section...
  </div>
);
import {
  WHATSAPP_TEMPLATE_LABELS,
  buildAdminWhatsAppTemplateUrl,
  type WhatsAppTemplateKey,
} from '../utils/opdWorkflowHelpers';
import {
  format12Hour,
  formatDisplayDate,
  getModeLabel,
  getTodayISO,
} from '../utils/clinicHelpers';
import { downloadTicketPdf } from '../utils/ticketPdf';

interface AdminPanelProps {
  config: ClinicConfig;
  siteContent: SiteContent;
  hasCustomSiteOverride: boolean;
  teamContent: TeamContent;
  hasCustomTeamOverride: boolean;
  customGalleryItems: GalleryPhoto[];
  gallerySettings: GallerySettings;
  hasCustomGalleryOverride: boolean;
  faqs: FaqItem[];
  hasCustomFaqsOverride: boolean;
  treatments: TreatmentGuide[];
  hasCustomTreatmentsOverride: boolean;
  guideVideos: GuideVideo[];
  hasCustomGuideVideosOverride: boolean;
  lang: Lang;
  onConfigSaved: (next: ClinicConfig) => void;
  onSiteContentSaved: (next: SiteContent, hasCustomOverride: boolean) => void;
  onTeamSaved: (next: TeamContent, hasCustomOverride: boolean) => void;
  onGalleryUpdated: (nextCustom: GalleryPhoto[], nextSettings: GallerySettings, hasCustomOverride: boolean) => void;
  onFaqsSaved: (next: FaqItem[], hasCustomOverride: boolean) => void;
  onTreatmentsSaved: (next: TreatmentGuide[], hasCustomOverride: boolean) => void;
  onGuideVideosSaved: (next: GuideVideo[], hasCustomOverride: boolean) => void;
  onExitAdmin: () => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  config,
  siteContent,
  hasCustomSiteOverride,
  teamContent,
  hasCustomTeamOverride,
  customGalleryItems,
  gallerySettings,
  hasCustomGalleryOverride,
  faqs,
  hasCustomFaqsOverride,
  treatments,
  hasCustomTreatmentsOverride,
  guideVideos,
  hasCustomGuideVideosOverride,
  lang,
  onConfigSaved,
  onSiteContentSaved,
  onTeamSaved,
  onGalleryUpdated,
  onFaqsSaved,
  onTreatmentsSaved,
  onGuideVideosSaved,
  onExitAdmin,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authError, setAuthError] = useState('');
  const [signingIn, setSigningIn] = useState(false);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [emailSigningIn, setEmailSigningIn] = useState(false);
  const [verifyMsg, setVerifyMsg] = useState('');
  const [verifyBusy, setVerifyBusy] = useState(false);

  type AdminGroupId = 'operations' | 'content' | 'appearance' | 'tools' | 'security';
  type AdminNavId =
    | 'overview'
    | 'bookings'
    | 'opd-holidays'
    | 'reviews'
    | 'layout'
    | 'doctors'
    | 'treatments'
    | 'videos'
    | 'gallery'
    | 'faqs'
    | 'fees-banner'
    | 'meta-ads'
    | 'notifications'
    | 'themes'
    | 'theme-scheduler'
    | 'compressor'
    | 'activity-log'
    | 'admins';

  const [activeNav, setActiveNav] = useState<AdminNavId>('overview');
  const [openGroups, setOpenGroups] = useState<Record<AdminGroupId, boolean>>({
    operations: true,
    content: true,
    appearance: true,
    tools: true,
    security: true,
  });
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [reviews, setReviews] = useState<PatientReview[]>([]);
  const [adminEmails, setAdminEmails] = useState<AdminEmailEntry[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLogEntry[]>([]);
  const [printOpdOpen, setPrintOpdOpen] = useState(false);
  const [dataError, setDataError] = useState('');

  // Filters for bookings
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | AppointmentRecord['status']>('all');
  const [dateFilterMode, setDateFilterMode] = useState<'all' | 'today' | 'upcoming' | 'custom'>('all');
  const [customDate, setCustomDate] = useState(getTodayISO());
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [busyAptId, setBusyAptId] = useState<string | null>(null);
  const [pdfDownloadingId, setPdfDownloadingId] = useState<string | null>(null);
  const [dietSlipApt, setDietSlipApt] = useState<AppointmentRecord | null>(null);
  const [waQuickLang, setWaQuickLang] = useState<Lang>(lang);
  const [expandedStaffNoteId, setExpandedStaffNoteId] = useState<string | null>(null);
  const [staffNoteDrafts, setStaffNoteDrafts] = useState<Record<string, string>>({});
  const [savingStaffNoteId, setSavingStaffNoteId] = useState<string | null>(null);
  const [staffNoteMsg, setStaffNoteMsg] = useState<Record<string, string>>({});
  const [holidaysSaving, setHolidaysSaving] = useState(false);

  // Settings form state
  const [fee, setFee] = useState(String(config.fee));
  const [bannerOn, setBannerOn] = useState(config.announcementEnabled);
  const [bannerGu, setBannerGu] = useState(config.announcement.gu);
  const [bannerEn, setBannerEn] = useState(config.announcement.en);
  const [bannerHi, setBannerHi] = useState(config.announcement.hi);
  const [festivalTheme, setFestivalTheme] = useState<FestivalThemeId>(
    config.festivalTheme || 'default'
  );
  const [festivalElements, setFestivalElements] = useState<boolean>(
    config.festivalElements ?? true
  );
  const [customTheme, setCustomTheme] = useState<CustomFestivalTheme>(() =>
    sanitizeCustomTheme(config.customTheme)
  );
  const [paletteInput, setPaletteInput] = useState('');
  const [refImgBusy, setRefImgBusy] = useState(false);
  const [refImgMsg, setRefImgMsg] = useState('');
  const [metaPixelInput, setMetaPixelInput] = useState(
    config.metaPixelId || DEFAULT_CLINIC_CONFIG.metaPixelId || ''
  );
  const [metaDomainInput, setMetaDomainInput] = useState(config.metaDomainVerification || '');
  const [metaTestMsg, setMetaTestMsg] = useState('');
  const [metaScriptStatus, setMetaScriptStatus] = useState<MetaScriptStatus>('idle');
  const [onesignalAppIdInput, setOnesignalAppIdInput] = useState(
    config.onesignalAppId || DEFAULT_CLINIC_CONFIG.onesignalAppId || ''
  );
  const [pushPromptEnabled, setPushPromptEnabled] = useState<boolean>(
    config.pushPromptEnabled ?? true
  );
  const [pushRelayUrlInput, setPushRelayUrlInput] = useState(
    config.pushRelayUrl || DEFAULT_CLINIC_CONFIG.pushRelayUrl || ''
  );
  const [pushTitle, setPushTitle] = useState('');
  const [pushMessage, setPushMessage] = useState('');
  const [pushLaunchUrl, setPushLaunchUrl] = useState(
    'https://sunshineayurveda.github.io/sunshineayurveda/'
  );
  const [pushSending, setPushSending] = useState(false);
  const [pushSendResult, setPushSendResult] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);
  const [workerCopied, setWorkerCopied] = useState(false);
  const [notifPrefs, setNotifPrefs] = useState<AdminNotificationPrefs>(() => loadAdminNotifPrefs());
  const [browserNotifPerm, setBrowserNotifPerm] = useState<NotificationPermission | 'unsupported'>(() =>
    getBrowserNotificationPermission()
  );
  const [notifTestMsg, setNotifTestMsg] = useState('');
  const [unreadBookingAlerts, setUnreadBookingAlerts] = useState(0);
  const [latestBookingAlertText, setLatestBookingAlertText] = useState('');
  const seenAptIdsRef = useRef<Set<string>>(new Set());
  const aptInitialSyncDoneRef = useRef(false);
  const notifPrefsRef = useRef(notifPrefs);
  const [clinicNotifications, setClinicNotifications] = useState<ClinicNotification[]>([]);
  const [fbNotifTitle, setFbNotifTitle] = useState('');
  const [fbNotifMessage, setFbNotifMessage] = useState('');
  const [fbNotifCategory, setFbNotifCategory] = useState<NotificationCategory>('opd');
  const [fbNotifActionUrl, setFbNotifActionUrl] = useState('#book');
  const [fbNotifPinned, setFbNotifPinned] = useState(true);
  const [fbNotifBusy, setFbNotifBusy] = useState(false);
  const [fbNotifActionId, setFbNotifActionId] = useState<string | null>(null);
  const [fbNotifResult, setFbNotifResult] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);
  const [settingsSavedMsg, setSettingsSavedMsg] = useState('');

  // Admin access email input
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [adminMsg, setAdminMsg] = useState('');

  // Admin add-review form state
  const [reviewAuthor, setReviewAuthor] = useState('');
  const [reviewStars, setReviewStars] = useState(5);
  const [reviewBody, setReviewBody] = useState('');
  const [reviewSaving, setReviewSaving] = useState(false);
  const [reviewMsg, setReviewMsg] = useState('');
  const [reviewError, setReviewError] = useState('');

  useEffect(() => {
    setFee(String(config.fee));
    setBannerOn(config.announcementEnabled);
    setBannerGu(config.announcement.gu);
    setBannerEn(config.announcement.en);
    setBannerHi(config.announcement.hi);
    setFestivalTheme(config.festivalTheme || 'default');
    setFestivalElements(config.festivalElements ?? true);
    setCustomTheme(sanitizeCustomTheme(config.customTheme));
    setMetaPixelInput(config.metaPixelId || DEFAULT_CLINIC_CONFIG.metaPixelId || '');
    setMetaDomainInput(config.metaDomainVerification || '');
    setOnesignalAppIdInput(config.onesignalAppId || DEFAULT_CLINIC_CONFIG.onesignalAppId || '');
    setPushPromptEnabled(config.pushPromptEnabled ?? true);
    setPushRelayUrlInput(config.pushRelayUrl || DEFAULT_CLINIC_CONFIG.pushRelayUrl || '');
  }, [config]);

  useEffect(() => {
    notifPrefsRef.current = notifPrefs;
    saveAdminNotifPrefs(notifPrefs);
  }, [notifPrefs]);

  useEffect(() => {
    return subscribeMetaScriptStatus(setMetaScriptStatus);
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (!nextUser) {
        setIsAdmin(false);
        setAuthReady(true);
        return;
      }
      const allowed = await checkIsAuthorizedAdmin(nextUser.email, nextUser.emailVerified);
      setIsAdmin(allowed);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const isOwner = Boolean(
    user?.emailVerified && user.email?.toLowerCase() === PRIMARY_ADMIN_EMAIL
  );

  // Keep ONLY appointments live globally for reception workflow; fetch reviews once for badge counts
  useEffect(() => {
    if (!authReady || !user || !isAdmin) {
      setAppointments([]);
      setReviews([]);
      setAdminEmails([]);
      setActivityLogs([]);
      seenAptIdsRef.current.clear();
      aptInitialSyncDoneRef.current = false;
      return;
    }

    setDataError('');
    const unsubApts = subscribeAllAppointmentsAdmin(
      (items) => {
        setAppointments(items);
        if (!aptInitialSyncDoneRef.current) {
          items.forEach((item) => seenAptIdsRef.current.add(item.id));
          aptInitialSyncDoneRef.current = true;
          return;
        }
        const brandNew = items.filter((item) => !seenAptIdsRef.current.has(item.id));
        if (brandNew.length > 0) {
          brandNew.forEach((item) => seenAptIdsRef.current.add(item.id));
          const first = brandNew[0];
          setUnreadBookingAlerts((prev) => prev + brandNew.length);
          setLatestBookingAlertText(`${first.name} (${first.phone}) · ${first.date}`);
          if (notifPrefsRef.current.soundEnabled) {
            playBookingAlertChime();
          }
          if (notifPrefsRef.current.desktopEnabled) {
            void showAdminBookingNotification(
              brandNew.length > 1
                ? `${brandNew.length} New Appointments — Sunshine Ayurveda`
                : `New Appointment: ${first.name}`,
              `${first.date} · ${first.phone}${first.topic ? ` · ${first.topic}` : ''}`
            );
          }
        }
      },
      (err) => {
        console.error(err);
        setDataError('Could not load bookings from Firestore.');
      }
    );

    fetchAllReviewsAdmin()
      .then((items) => setReviews(items))
      .catch((err) => console.error(err));

    const unsubAdmins = isOwner
      ? subscribeAdminEmails(
          (items) => setAdminEmails(items),
          (err) => {
            console.error(err);
          }
        )
      : () => {};

    return () => {
      unsubApts();
      unsubAdmins();
    };
  }, [authReady, user, isAdmin, isOwner]);

  // Attach live reviews listener ONLY while actively managing the Reviews tab
  useEffect(() => {
    if (!authReady || !user || !isAdmin || activeNav !== 'reviews') return;
    const unsubReviews = subscribeAllReviewsAdmin(
      (items) => setReviews(items),
      (err) => console.error(err)
    );
    return () => unsubReviews();
  }, [authReady, user, isAdmin, activeNav]);

  // Attach live Firebase clinic notifications listener ONLY while viewing Notifications tab
  useEffect(() => {
    if (!authReady || !user || !isAdmin || activeNav !== 'notifications') return;
    const unsubNotifs = subscribeAllNotificationsAdmin(
      (items) => setClinicNotifications(items),
      (err) => console.error(err)
    );
    return () => unsubNotifs();
  }, [authReady, user, isAdmin, activeNav]);

  // Load Activity Logs on demand (one-time bounded fetch) only when viewing Overview or Activity Log
  useEffect(() => {
    if (
      !authReady ||
      !user ||
      !isAdmin ||
      (activeNav !== 'overview' && activeNav !== 'activity-log')
    ) {
      return;
    }
    let active = true;
    fetchActivityLogsAdmin()
      .then((items) => {
        if (active) setActivityLogs(items);
      })
      .catch((err) => console.error(err));
    return () => {
      active = false;
    };
  }, [authReady, user, isAdmin, activeNav]);

  const mapEmailAuthError = (err: unknown): string => {
    const code =
      err && typeof err === 'object' && 'code' in err ? String((err as { code?: unknown }).code) : '';
    switch (code) {
      case 'auth/invalid-credential':
      case 'auth/wrong-password':
      case 'auth/user-not-found':
        return 'Incorrect email or password. Please check your credentials and try again.';
      case 'auth/invalid-email':
        return 'Please enter a valid email address.';
      case 'auth/operation-not-allowed':
        return 'Email/Password sign-in is not enabled in Firebase Console yet. Enable it under Authentication → Sign-in method.';
      case 'auth/too-many-requests':
        return 'Too many failed attempts. Please wait a moment and try again.';
      case 'auth/network-request-failed':
        return 'Network error. Please check your internet connection and try again.';
      case 'auth/user-disabled':
        return 'This account has been disabled in Firebase Console.';
      default:
        return 'Email sign-in failed. Please try again.';
    }
  };

  const handleGoogleSignIn = async () => {
    setAuthError('');
    setVerifyMsg('');
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
      setLoginPassword('');
    } catch (err) {
      setAuthError(
        err instanceof Error && err.message.includes('popup-closed-by-user')
          ? 'Sign-in window was closed. Please try again.'
          : 'Google sign-in failed. Please check popup permissions and try again.'
      );
    } finally {
      setSigningIn(false);
    }
  };

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    const email = loginEmail.trim();
    if (!email || !loginPassword) {
      setAuthError('Please enter both your email address and password.');
      return;
    }
    setAuthError('');
    setVerifyMsg('');
    setEmailSigningIn(true);
    try {
      await signInWithEmailAndPassword(auth, email, loginPassword);
      setLoginPassword('');
    } catch (err) {
      setAuthError(mapEmailAuthError(err));
    } finally {
      setEmailSigningIn(false);
    }
  };

  const handleSendVerification = async () => {
    if (!user || verifyBusy) return;
    setVerifyBusy(true);
    setVerifyMsg('');
    try {
      await sendEmailVerification(user);
      setVerifyMsg(`Verification link sent to ${user.email}. Open your inbox, verify it, then click Refresh below.`);
    } catch (err) {
      const code =
        err && typeof err === 'object' && 'code' in err ? String((err as { code?: unknown }).code) : '';
      setVerifyMsg(
        code === 'auth/too-many-requests'
          ? 'Verification email was already sent recently. Please check your inbox or spam folder.'
          : 'Could not send verification email right now. Please try again shortly.'
      );
    } finally {
      setVerifyBusy(false);
    }
  };

  const handleRefreshVerification = async () => {
    if (!user || verifyBusy) return;
    setVerifyBusy(true);
    setVerifyMsg('');
    try {
      await user.reload();
      const refreshed = auth.currentUser;
      if (refreshed?.emailVerified) {
        await refreshed.getIdToken(true);
        const allowed = await checkIsAuthorizedAdmin(refreshed.email, refreshed.emailVerified);
        setUser(refreshed);
        setIsAdmin(allowed);
        if (!allowed) {
          setVerifyMsg('Your email is verified, but this account is not authorized as a clinic administrator.');
        }
      } else {
        setVerifyMsg('Email is not verified yet. Please click the verification link in your inbox and try again.');
      }
    } catch {
      setVerifyMsg('Could not refresh verification status. Please check your connection and try again.');
    } finally {
      setVerifyBusy(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setLoginPassword('');
    setVerifyMsg('');
    setAuthError('');
    setAppointments([]);
    setReviews([]);
    setAdminEmails([]);
    setActivityLogs([]);
  };

  const today = getTodayISO();

  const kpiStats = useMemo(() => {
    return {
      total: appointments.length,
      today: appointments.filter((a) => a.date === today && a.status !== 'cancelled').length,
      confirmed: appointments.filter((a) => a.status === 'confirmed' || a.status === 'pending').length,
      completed: appointments.filter((a) => a.status === 'completed').length,
    };
  }, [appointments, today]);

  const deferredSearchQuery = useDeferredValue(searchQuery);

  const filteredAppointments = useMemo(() => {
    const q = deferredSearchQuery.trim().toLowerCase();
    return appointments.filter((apt) => {
      if (statusFilter !== 'all' && apt.status !== statusFilter) return false;
      if (dateFilterMode === 'today' && apt.date !== today) return false;
      if (dateFilterMode === 'upcoming' && apt.date < today) return false;
      if (dateFilterMode === 'custom' && apt.date !== customDate) return false;
      if (!q) return true;
      return [apt.refCode, apt.name, apt.phone, apt.doctorName, apt.topic, apt.notes]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [appointments, deferredSearchQuery, statusFilter, dateFilterMode, customDate, today]);

  const handleStatusChange = async (
    apt: AppointmentRecord,
    nextStatus: AppointmentRecord['status']
  ) => {
    setBusyAptId(apt.id);
    try {
      await updateAppointmentAdmin(apt, nextStatus);
    } catch (err) {
      console.error(err);
      setDataError('Failed to update appointment status.');
    } finally {
      setBusyAptId(null);
    }
  };

  const handleDeleteApt = async (apt: AppointmentRecord) => {
    setBusyAptId(apt.id);
    try {
      await deleteAppointmentAdmin(apt);
      setConfirmDeleteId(null);
    } catch (err) {
      console.error(err);
      setDataError('Failed to delete appointment.');
    } finally {
      setBusyAptId(null);
    }
  };

  const handleDownloadPdf = async (apt: AppointmentRecord) => {
    if (pdfDownloadingId) return;
    setPdfDownloadingId(apt.id);
    try {
      await downloadTicketPdf(apt, config, lang);
    } finally {
      setPdfDownloadingId(null);
    }
  };

  const handleToggleStaffNote = (apt: AppointmentRecord) => {
    setExpandedStaffNoteId((prev) => {
      if (prev === apt.id) return null;
      setStaffNoteDrafts((drafts) => ({
        ...drafts,
        [apt.id]: drafts[apt.id] !== undefined ? drafts[apt.id] : apt.staffNotes || '',
      }));
      return apt.id;
    });
  };

  const handleSaveStaffNote = async (apt: AppointmentRecord) => {
    const text = (staffNoteDrafts[apt.id] ?? apt.staffNotes ?? '').trim().slice(0, 500);
    setSavingStaffNoteId(apt.id);
    setStaffNoteMsg((prev) => ({ ...prev, [apt.id]: '' }));
    try {
      await updateAppointmentStaffNotesAdmin(apt, text);
      setStaffNoteMsg((prev) => ({ ...prev, [apt.id]: 'Saved privately.' }));
      window.setTimeout(() => {
        setStaffNoteMsg((prev) => ({ ...prev, [apt.id]: '' }));
      }, 2500);
    } catch (err) {
      console.error(err);
      setStaffNoteMsg((prev) => ({ ...prev, [apt.id]: 'Failed to save note.' }));
    } finally {
      setSavingStaffNoteId(null);
    }
  };

  const handleSaveHolidays = async (nextBlockedDates: BlockedDateRule[]) => {
    setHolidaysSaving(true);
    try {
      const nextConfig: ClinicConfig = {
        ...config,
        blockedDates: nextBlockedDates,
      };
      await saveClinicConfigAdmin(nextConfig);
      onConfigSaved(nextConfig);
    } finally {
      setHolidaysSaving(false);
    }
  };

  const handleRefImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!/^image\/(jpeg|jpg|png|webp)$/i.test(file.type)) {
      setRefImgMsg('Please choose a JPG, PNG, or WebP image.');
      return;
    }
    setRefImgBusy(true);
    setRefImgMsg('Extracting colors from reference image...');
    try {
      const extracted = await extractPaletteFromImageFile(file);
      setCustomTheme((prev) => ({
        ...prev,
        primaryColor: extracted.primaryColor,
        accentColor: extracted.accentColor,
        bgPage: extracted.bgPage,
        heroImageDataUrl: extracted.heroImageDataUrl,
        useHeroImage: true,
      }));
      const compBytes = getDataUrlByteSize(extracted.heroImageDataUrl);
      setRefImgMsg(
        `Colors extracted & image compressed: ${formatSavingsLabel(file.size, compBytes)}. Click "Save Changes" to publish.`
      );
    } catch {
      setRefImgMsg('Could not process this image. Please try another photo or screenshot.');
    } finally {
      setRefImgBusy(false);
    }
  };

  const handleApplyPaletteInput = () => {
    const parsed = parsePaletteInput(paletteInput);
    if (!parsed) {
      setRefImgMsg('Paste a Coolors link or at least 2 hex colors (e.g. #1a4d2e #d97706 #fff8e7).');
      return;
    }
    setCustomTheme((prev) => ({
      ...prev,
      primaryColor: parsed.primaryColor,
      accentColor: parsed.accentColor,
      bgPage: parsed.bgPage,
    }));
    setRefImgMsg('Palette colors applied! Adjust if needed and click "Save Changes".');
  };

  const handleClearRefImage = () => {
    setCustomTheme((prev) => {
      const next = { ...prev };
      delete next.heroImageDataUrl;
      return next;
    });
    setRefImgMsg('Reference background image removed.');
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericFee = Math.max(0, Number(fee) || 0);
    const sanitizedCustom = sanitizeCustomTheme(customTheme);
    const cleanPixel = normalizeMetaPixelId(metaPixelInput);
    if (metaPixelInput.trim() && !isValidMetaPixelId(cleanPixel)) {
      setSettingsSavedMsg('Meta Pixel / Dataset ID must be 10–22 digits (e.g. 1234567890123456).');
      return;
    }
    const cleanDomainVerif = normalizeMetaDomainVerification(metaDomainInput);
    const rawOneSignal = onesignalAppIdInput.trim();
    const cleanOneSignal = normalizeOneSignalAppId(rawOneSignal);
    if (rawOneSignal && !isValidOneSignalAppId(cleanOneSignal)) {
      setSettingsSavedMsg(
        'OneSignal App ID must be a valid UUID (e.g. xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx).'
      );
      return;
    }
    const rawRelay = pushRelayUrlInput.trim();
    const cleanRelay = normalizePushRelayUrl(rawRelay);
    if (rawRelay && !isValidPushRelayUrl(cleanRelay)) {
      setSettingsSavedMsg(
        'Push Relay URL must be a public HTTPS URL (e.g. https://sunshine-push.workers.dev).'
      );
      return;
    }
    const nextConfig: ClinicConfig = {
      ...config,
      fee: numericFee,
      announcementEnabled: bannerOn,
      festivalTheme,
      festivalElements,
      customTheme: sanitizedCustom,
      metaPixelId: cleanPixel,
      metaDomainVerification: cleanDomainVerif,
      onesignalAppId: cleanOneSignal,
      pushPromptEnabled,
      pushRelayUrl: cleanRelay,
      announcement: {
        gu: bannerGu.trim(),
        en: bannerEn.trim(),
        hi: bannerHi.trim(),
      },
    };
    try {
      await saveClinicConfigAdmin(nextConfig);
      onConfigSaved(nextConfig);
      setMetaPixelInput(cleanPixel);
      setMetaDomainInput(cleanDomainVerif);
      setOnesignalAppIdInput(cleanOneSignal);
      setPushRelayUrlInput(cleanRelay);
      setSettingsSavedMsg('Clinic settings saved to Firebase.');
      window.setTimeout(() => setSettingsSavedMsg(''), 3000);
    } catch (err) {
      console.error(err);
      setSettingsSavedMsg('Could not save settings.');
    }
  };

  const handlePublishFirebaseNotif = async (e: React.FormEvent) => {
    e.preventDefault();
    if (fbNotifBusy) return;
    const title = fbNotifTitle.trim();
    const message = fbNotifMessage.trim();
    if (!title || !message) {
      setFbNotifResult({
        ok: false,
        text: 'Please enter both Notification Title and Message.',
      });
      return;
    }
    if (fbNotifActionUrl.trim() && !isValidNotificationActionUrl(fbNotifActionUrl)) {
      setFbNotifResult({
        ok: false,
        text: 'Action Link must be a section anchor (like #book) or an HTTPS link (https://...).',
      });
      return;
    }
    setFbNotifBusy(true);
    setFbNotifResult(null);
    try {
      await createClinicNotificationAdmin({
        title,
        message,
        category: fbNotifCategory,
        actionUrl: fbNotifActionUrl,
        pinned: fbNotifPinned,
      });
      setFbNotifTitle('');
      setFbNotifMessage('');
      setFbNotifResult({
        ok: true,
        text: 'Published live! Visitors on the clinic website can see this notification immediately.',
      });
    } catch (err) {
      console.error(err);
      setFbNotifResult({
        ok: false,
        text: 'Could not publish notification to Firebase. Please check your connection and try again.',
      });
    } finally {
      setFbNotifBusy(false);
    }
  };

  const handleToggleFirebaseNotif = async (
    notif: ClinicNotification,
    field: 'active' | 'pinned'
  ) => {
    if (fbNotifActionId) return;
    setFbNotifActionId(notif.id);
    try {
      await updateClinicNotificationAdmin(notif, {
        [field]: !notif[field],
      });
    } catch (err) {
      console.error(err);
      setFbNotifResult({ ok: false, text: 'Could not update notification.' });
    } finally {
      setFbNotifActionId(null);
    }
  };

  const handleDeleteFirebaseNotif = async (notif: ClinicNotification) => {
    if (fbNotifActionId) return;
    setFbNotifActionId(notif.id);
    try {
      await deleteClinicNotificationAdmin(notif);
    } catch (err) {
      console.error(err);
      setFbNotifResult({ ok: false, text: 'Could not delete notification.' });
    } finally {
      setFbNotifActionId(null);
    }
  };

  const handleSendPushBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pushSending) return;
    const activeRelay = normalizePushRelayUrl(pushRelayUrlInput || config.pushRelayUrl);
    if (!isValidPushRelayUrl(activeRelay)) {
      setPushSendResult({
        ok: false,
        text: 'Please deploy the free Cloudflare Worker below, paste its https://...workers.dev URL, and save settings first.',
      });
      return;
    }
    if (!pushTitle.trim() || !pushMessage.trim()) {
      setPushSendResult({ ok: false, text: 'Enter both Notification Title and Message.' });
      return;
    }
    if (!user) {
      setPushSendResult({ ok: false, text: 'Please sign in as clinic admin first.' });
      return;
    }

    setPushSending(true);
    setPushSendResult(null);
    try {
      const idToken = await user.getIdToken();
      const res = await sendPushBroadcastViaRelay({
        relayUrl: activeRelay,
        idToken,
        title: pushTitle,
        message: pushMessage,
        url: pushLaunchUrl,
      });
      if (!res.ok) {
        setPushSendResult({
          ok: false,
          text: res.error || 'Could not send notification.',
        });
        return;
      }
      const sentTitle = pushTitle.trim();
      const sentBody = pushMessage.trim();
      void logAdminActivity({
        action: 'push.send',
        category: 'settings',
        targetLabel: sentTitle.slice(0, 120),
        summary: sentBody.slice(0, 260),
      });
      setPushTitle('');
      setPushMessage('');
      setPushSendResult({
        ok: true,
        text: `Push notification sent to all subscribed users${
          typeof res.recipients === 'number' ? ` (${res.recipients} recipients)` : ''
        }!`,
      });
    } catch {
      setPushSendResult({
        ok: false,
        text: 'Failed to contact Push Relay Worker. Verify the Worker URL and Cloudflare Secrets.',
      });
    } finally {
      setPushSending(false);
    }
  };

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = newAdminEmail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
      setAdminMsg('Please enter a valid Google email address.');
      return;
    }
    if (normalized === PRIMARY_ADMIN_EMAIL) {
      setAdminMsg('Primary owner email is already authorized.');
      return;
    }
    try {
      await addAdminEmail(normalized, user?.email || PRIMARY_ADMIN_EMAIL);
      setNewAdminEmail('');
      setAdminMsg(`Authorized ${normalized} for Admin Panel access.`);
      window.setTimeout(() => setAdminMsg(''), 3000);
    } catch (err) {
      console.error(err);
      setAdminMsg('Could not add admin email.');
    }
  };

  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setReviewMsg('');
    setReviewError('');
    const name = reviewAuthor.trim();
    const text = reviewBody.trim();
    if (!name) {
      setReviewError('Please enter the patient name.');
      return;
    }
    if (!text) {
      setReviewError('Please write the review message.');
      return;
    }
    setReviewSaving(true);
    try {
      await createReviewAdmin({ author: name, stars: reviewStars, body: text });
      setReviewAuthor('');
      setReviewStars(5);
      setReviewBody('');
      setReviewMsg('Review published directly to the website!');
      window.setTimeout(() => setReviewMsg(''), 3500);
    } catch (err) {
      console.error(err);
      setReviewError('Could not publish review. Please try again.');
    } finally {
      setReviewSaving(false);
    }
  };

  // --- LOADING STATE ---
  if (!authReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f4efe2] text-[#143f34]">
        <div className="text-center">
          <img src={CLINIC_ASSETS.logoLight} alt="Sunshine Ayurveda" className="mx-auto h-16 w-16 object-contain" />
          <p className="mt-3 text-sm font-medium text-[#4f675b]">Verifying secure clinic session...</p>
        </div>
      </div>
    );
  }

  // --- SIGN-IN GATE ---
  if (!user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#f4efe2] px-4 py-10 text-[#143f34]">
        <div className="w-full max-w-md rounded-2xl border border-[#dfd5be] bg-white p-6 text-center sm:p-8">
          <img
            src={CLINIC_ASSETS.logoLight}
            alt="Sunshine Ayurveda Clinic"
            className="mx-auto h-20 w-20 object-contain"
          />
          <div className="mt-4 inline-flex items-center gap-1.5 rounded-md bg-[#eef4eb] px-2.5 py-1 text-xs font-semibold text-[#155340]">
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            Private Clinic Portal
          </div>
          <h1 className="mt-3 font-display text-2xl font-bold text-[#143f34]">
            Sunshine Ayurveda Admin
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#4f675b]">
            Sign in with your authorized clinic Google account or email and password to manage patient bookings, reviews, and clinic settings.
          </p>

          {authError && (
            <p role="alert" className="mt-4 rounded-lg bg-[#fbece7] px-3.5 py-2.5 text-xs font-medium text-[#8f2d14]">
              {authError}
            </p>
          )}

          <button
            type="button"
            disabled={signingIn || emailSigningIn}
            onClick={handleGoogleSignIn}
            className="mt-6 inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-xl bg-[#155340] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#103e32] disabled:opacity-60"
          >
            <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
            {signingIn ? 'Opening Google Sign-In...' : 'Sign in with Google'}
          </button>

          <div className="my-5 flex items-center gap-3 text-xs font-semibold tracking-wider text-[#7a8f84]">
            <span className="h-px flex-1 bg-[#e3d9c3]" aria-hidden="true" />
            <span>OR</span>
            <span className="h-px flex-1 bg-[#e3d9c3]" aria-hidden="true" />
          </div>

          <form onSubmit={handleEmailSignIn} className="space-y-3.5 text-left">
            <div>
              <label htmlFor="admin-login-email" className="mb-1 block text-xs font-semibold text-[#143f34]">
                Admin Email
              </label>
              <input
                id="admin-login-email"
                type="email"
                autoComplete="username"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="name@example.com"
                className="min-h-[44px] w-full rounded-xl border border-[#d6ccb4] bg-[#fbfaf6] px-3.5 text-sm text-[#143f34] placeholder:text-[#8ea096] focus:border-[#155340] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#155340]/20"
              />
            </div>

            <div>
              <label htmlFor="admin-login-password" className="mb-1 block text-xs font-semibold text-[#143f34]">
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="min-h-[44px] w-full rounded-xl border border-[#d6ccb4] bg-[#fbfaf6] pl-3.5 pr-11 text-sm text-[#143f34] placeholder:text-[#8ea096] focus:border-[#155340] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#155340]/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-[#5a7165] hover:text-[#143f34]"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={signingIn || emailSigningIn}
              className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-[#155340] bg-white px-5 py-2.5 text-sm font-semibold text-[#155340] transition-colors hover:bg-[#eef4eb] disabled:opacity-60"
            >
              <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
              {emailSigningIn ? 'Signing in...' : 'Sign in with Email'}
            </button>
          </form>

          <button
            type="button"
            onClick={onExitAdmin}
            className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#8c440e] underline underline-offset-4 hover:text-[#663109]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to Public Clinic Website
          </button>
        </div>
      </div>
    );
  }

  // --- ACCESS DENIED FOR UNAUTHORIZED OR UNVERIFIED ACCOUNTS ---
  if (!isAdmin) {
    const needsVerification = !user.emailVerified;
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#f4efe2] px-4 py-10 text-[#143f34]">
        <div className="w-full max-w-md rounded-2xl border border-[#e5c2b9] bg-white p-6 text-center sm:p-8">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-[#fbece7] text-[#8f2d14]">
            {needsVerification ? (
              <Mail className="h-7 w-7" aria-hidden="true" />
            ) : (
              <ShieldAlert className="h-7 w-7" aria-hidden="true" />
            )}
          </div>
          <h1 className="mt-4 font-display text-2xl font-bold text-[#143f34]">
            {needsVerification ? 'Verify Your Email' : 'Access Restricted'}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#4f675b]">
            Signed in as <strong className="text-[#143f34]">{user.email}</strong>.{' '}
            {needsVerification
              ? 'For patient privacy and clinic security, please verify your email address before accessing the admin portal.'
              : 'This portal and patient booking records are strictly restricted to authorized Sunshine Ayurveda Clinic administrators.'}
          </p>

          {verifyMsg && (
            <p role="status" className="mt-4 rounded-lg bg-[#eef4eb] px-3.5 py-2.5 text-xs font-medium text-[#155340]">
              {verifyMsg}
            </p>
          )}

          {needsVerification && (
            <div className="mt-5 flex flex-col gap-2.5">
              <button
                type="button"
                disabled={verifyBusy}
                onClick={handleSendVerification}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#155340] px-4 py-2 text-sm font-semibold text-white hover:bg-[#103e32] disabled:opacity-60"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                {verifyBusy ? 'Please wait...' : 'Send Verification Email'}
              </button>
              <button
                type="button"
                disabled={verifyBusy}
                onClick={handleRefreshVerification}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#155340] bg-white px-4 py-2 text-sm font-semibold text-[#155340] hover:bg-[#eef4eb] disabled:opacity-60"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                I&apos;ve Verified — Refresh
              </button>
            </div>
          )}

          <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#8f2d14] px-4 py-2 text-sm font-semibold text-white hover:bg-[#70220e]"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Switch Account
            </button>
            <button
              type="button"
              onClick={onExitAdmin}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border border-[#c9d4cb] bg-white px-4 py-2 text-sm font-semibold text-[#143f34] hover:bg-[#f4efe2]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Clinic Website
            </button>
          </div>
        </div>
      </div>
    );
  }

  // --- AUTHORIZED ADMIN DASHBOARD (SIDE TOOLBAR WORKSPACE) ---
  const navGroups: {
    id: AdminGroupId;
    title: string;
    subtitle: string;
    items: {
      id: AdminNavId;
      label: string;
      badge?: number | string;
      icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>;
    }[];
  }[] = [
    {
      id: 'operations',
      title: 'Clinic Operations',
      subtitle: 'Overview, bookings & feedback',
      items: [
        { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
        { id: 'bookings', label: 'Patient Bookings', badge: appointments.length, icon: Calendar },
        {
          id: 'opd-holidays',
          label: 'OPD Holidays',
          badge: config.blockedDates?.length || undefined,
          icon: CalendarOff,
        },
        { id: 'reviews', label: 'Patient Reviews', badge: reviews.length, icon: Star },
      ],
    },
    {
      id: 'content',
      title: 'Website Content',
      subtitle: 'Sections, doctors & media',
      items: [
        { id: 'layout', label: 'Clinic Info & Layout', icon: LayoutGrid },
        { id: 'doctors', label: 'Doctors & Founders', badge: teamContent.doctors.length, icon: Stethoscope },
        { id: 'treatments', label: 'Treatments', badge: treatments.length, icon: Leaf },
        { id: 'videos', label: 'Guide Videos', badge: guideVideos.length, icon: Video },
        { id: 'gallery', label: 'Photo Gallery', icon: ImageIcon },
        { id: 'faqs', label: 'FAQs', badge: faqs.length, icon: HelpCircle },
      ],
    },
    {
      id: 'appearance',
      title: 'Settings & Theme',
      subtitle: 'Fees, banner & festivals',
      items: [
        { id: 'fees-banner', label: 'Fees & Banner', icon: SlidersHorizontal },
        {
          id: 'meta-ads',
          label: 'Meta Pixel & Ads',
          badge: isValidMetaPixelId(config.metaPixelId) ? 'ON' : undefined,
          icon: Megaphone,
        },
        {
          id: 'notifications',
          label: 'Clinic Notifications',
          badge: unreadBookingAlerts > 0 ? unreadBookingAlerts : 'ON',
          icon: Bell,
        },
        { id: 'themes', label: 'Festival & Custom Theme', icon: Palette },
        {
          id: 'theme-scheduler',
          label: 'Theme Scheduler',
          badge: config.festivalSchedules?.length || undefined,
          icon: CalendarClock,
        },
      ],
    },
    {
      id: 'tools',
      title: 'Media Tools',
      subtitle: 'Optimize images & videos',
      items: [{ id: 'compressor', label: 'Compress Media', icon: Minimize2 }],
    },
    {
      id: 'security',
      title: 'Access & Security',
      subtitle: 'Audit history & controls',
      items: [
        { id: 'activity-log', label: 'Activity Log', badge: activityLogs.length || undefined, icon: History },
        ...(isOwner
          ? [{ id: 'admins' as AdminNavId, label: 'Admin Access', badge: adminEmails.length, icon: Users }]
          : []),
      ],
    },
  ];

  const activeGroupObj =
    navGroups.find((g) => g.items.some((it) => it.id === activeNav)) ?? navGroups[0];
  const activeItemObj =
    activeGroupObj?.items.find((it) => it.id === activeNav) ?? activeGroupObj?.items[0];

  const selectNavItem = (groupId: AdminGroupId, navId: AdminNavId) => {
    setActiveNav(navId);
    setOpenGroups((prev) => ({ ...prev, [groupId]: true }));
    setMobileSidebarOpen(false);
  };

  const toggleGroup = (groupId: AdminGroupId) => {
    setOpenGroups((prev) => ({ ...prev, [groupId]: !prev[groupId] }));
  };

  const renderSidebarLinks = (isCollapsedDesktop: boolean) => (
    <nav aria-label="Admin sections" className="flex-1 space-y-3 overflow-y-auto px-2.5 py-3">
      {navGroups.map((group) => {
        const isGroupOpen = openGroups[group.id] !== false;
        const hasActiveChild = group.items.some((it) => it.id === activeNav);

        return (
          <div key={group.id} className="space-y-1">
            {!isCollapsedDesktop ? (
              <button
                type="button"
                onClick={() => toggleGroup(group.id)}
                aria-expanded={isGroupOpen}
                className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left transition-colors ${
                  hasActiveChild
                    ? 'text-[#103e32]'
                    : 'text-[#556d61] hover:bg-[#efe9da]/70 hover:text-[#143f34]'
                }`}
              >
                <span className="min-w-0">
                  <span className="block truncate text-[12px] font-bold tracking-tight">
                    {group.title}
                  </span>
                </span>
                {isGroupOpen ? (
                  <ChevronDown className="h-3.5 w-3.5 shrink-0 opacity-70" aria-hidden="true" />
                ) : (
                  <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-70" aria-hidden="true" />
                )}
              </button>
            ) : (
              <div className="mx-2 my-1 h-px bg-[#e3d9c3]" aria-hidden="true" />
            )}

            {(isGroupOpen || isCollapsedDesktop) && (
              <div className={isCollapsedDesktop ? 'space-y-1' : 'space-y-0.5 pl-1.5'}>
                {group.items.map((item) => {
                  const IconComp = item.icon;
                  const isActive = activeNav === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => selectNavItem(group.id, item.id)}
                      title={isCollapsedDesktop ? item.label : undefined}
                      aria-current={isActive ? 'page' : undefined}
                      className={`group flex min-h-[38px] w-full items-center ${
                        isCollapsedDesktop ? 'justify-center px-2' : 'justify-between gap-2 px-2.5'
                      } rounded-xl py-2 text-left text-[13px] transition-colors ${
                        isActive
                          ? 'bg-[#155340] font-semibold text-white shadow-xs'
                          : 'font-medium text-[#355348] hover:bg-[#efe9da] hover:text-[#103e32]'
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <IconComp
                          className={`h-4 w-4 shrink-0 ${
                            isActive ? 'text-[#ffedc8]' : 'text-[#5a7165] group-hover:text-[#155340]'
                          }`}
                          aria-hidden="true"
                        />
                        {!isCollapsedDesktop && (
                          <span className="truncate">{item.label}</span>
                        )}
                      </span>
                      {!isCollapsedDesktop && item.badge !== undefined && (
                        <span
                          className={`shrink-0 rounded-md px-1.5 py-0.5 text-[11px] font-bold tabular-nums ${
                            isActive
                              ? 'bg-white/20 text-white'
                              : item.badge === 'ON'
                                ? 'bg-[#e3f3e8] text-[#155340]'
                                : 'bg-[#ebe3cf] text-[#455e53]'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-[#f6f3ea] text-[#143f34] flex flex-col">
      {/* Top Contextual Admin Header */}
      <header className="sticky top-0 z-30 border-b border-[#0d3128] bg-[#103e32] px-3.5 py-2.5 text-white md:px-6">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              aria-label="Open admin menu"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/20 bg-white/10 text-white hover:bg-white/20 lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white p-1">
              <img src={CLINIC_ASSETS.logoLight} alt="Sunshine Ayurveda" className="h-full w-full object-contain" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-xs text-[#e5cfa0]">
                <span className="hidden truncate sm:inline">{activeGroupObj?.title}</span>
                <span className="hidden sm:inline" aria-hidden="true">›</span>
                <span className="truncate font-semibold text-white">{activeItemObj?.label}</span>
              </div>
              <p className="truncate text-[11px] text-[#cfe0d5]">
                Sunshine Ayurveda · {user.email}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={onExitAdmin}
              className="inline-flex min-h-[38px] whitespace-nowrap shrink-0 items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Website</span>
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex min-h-[38px] whitespace-nowrap shrink-0 items-center gap-1.5 rounded-lg bg-[#a95512] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#8c440e]"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Slide-Out Sidebar Drawer */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true" aria-label="Admin navigation drawer">
          <div
            className="fixed inset-0 bg-black/45 backdrop-blur-[1px]"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <aside className="relative z-10 flex h-full w-[280px] max-w-[85vw] flex-col border-r border-[#dcd0b6] bg-[#faf7ef] shadow-xl">
            <div className="flex items-center justify-between border-b border-[#e5dac2] px-4 py-3">
              <div className="flex items-center gap-2">
                <img src={CLINIC_ASSETS.logoLight} alt="" className="h-7 w-7 object-contain" />
                <span className="font-display text-sm font-bold text-[#143f34]">Admin Menu</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(false)}
                aria-label="Close admin menu"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-[#4f675b] hover:bg-[#ebe3cf]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            {renderSidebarLinks(false)}
            <div className="border-t border-[#e5dac2] px-4 py-3 text-[11px] text-[#5a7165]">
              Signed in: <strong className="text-[#143f34]">{user.email}</strong>
            </div>
          </aside>
        </div>
      )}

      {/* Main Split Workspace: Side Toolbar + Content Canvas */}
      <div className="flex flex-1 items-stretch">
        {/* Desktop Persistent Side Toolbar */}
        <aside
          className={`hidden shrink-0 flex-col border-r border-[#e2d6bc] bg-[#faf7ef] transition-[width] duration-200 lg:flex ${
            sidebarCollapsed ? 'w-[72px]' : 'w-[272px]'
          }`}
        >
          <div className="sticky top-[59px] flex max-h-[calc(100vh-59px)] flex-1 flex-col">
            <div
              className={`flex items-center ${
                sidebarCollapsed ? 'justify-center px-2' : 'justify-between px-4'
              } border-b border-[#eae0ca] py-2.5`}
            >
              {!sidebarCollapsed && (
                <span className="text-[11px] font-bold tracking-wide text-[#5a7165]">
                  Navigation
                </span>
              )}
              <button
                type="button"
                onClick={() => setSidebarCollapsed((c) => !c)}
                aria-label={sidebarCollapsed ? 'Expand side toolbar' : 'Collapse side toolbar'}
                title={sidebarCollapsed ? 'Expand side toolbar' : 'Collapse side toolbar'}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#4f675b] hover:bg-[#ebe3cf] hover:text-[#143f34]"
              >
                {sidebarCollapsed ? (
                  <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>

            {renderSidebarLinks(sidebarCollapsed)}
          </div>
        </aside>

        {/* Right Main Content Area */}
        <main className="min-w-0 flex-1 px-4 py-5 sm:px-6 lg:px-7">
          <div className="w-full">
            {dataError && (
              <div role="alert" className="mb-4 rounded-xl border border-[#e5c2b9] bg-[#fbece7] px-4 py-3 text-sm font-medium text-[#8f2d14]">
                {dataError}
              </div>
            )}

            {unreadBookingAlerts > 0 && (
              <div
                role="status"
                className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#b8dac3] bg-[#edf8f0] px-4 py-3 text-sm text-[#143f34]"
              >
                <div className="flex items-center gap-2.5">
                  <Bell className="h-4 w-4 shrink-0 text-[#155340]" aria-hidden="true" />
                  <span>
                    <strong className="font-bold">
                      {unreadBookingAlerts} New Booking{unreadBookingAlerts > 1 ? 's' : ''}:
                    </strong>{' '}
                    {latestBookingAlertText}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setUnreadBookingAlerts(0);
                      selectNavItem('operations', 'bookings');
                    }}
                    className="rounded-lg bg-[#155340] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#103e32]"
                  >
                    View Bookings
                  </button>
                  <button
                    type="button"
                    onClick={() => setUnreadBookingAlerts(0)}
                    className="rounded-lg border border-[#bdcec3] bg-white px-2.5 py-1.5 text-xs font-medium text-[#355348] hover:bg-[#f4efe2]"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            )}

            {/* DASHBOARD OVERVIEW SECTION */}
            {activeNav === 'overview' && (
              <Suspense fallback={<AdminTabFallback />}>
                <AdminOverviewTab
                  appointments={appointments}
                  reviews={reviews}
                  activityLogs={activityLogs}
                  onNavigate={(groupId, navId) => selectNavItem(groupId, navId)}
                  onOpenPrintOpd={() => setPrintOpdOpen(true)}
                  onQuickComplete={(apt) => handleStatusChange(apt, 'completed')}
                  busyAptId={busyAptId}
                />
              </Suspense>
            )}

            {/* BOOKINGS SECTION */}
            {activeNav === 'bookings' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
                  <div className="rounded-xl border border-[#e3d9c3] bg-white p-4">
                    <p className="text-xs font-medium text-[#5a7165]">Total Bookings</p>
                    <p className="mt-1 font-display text-2xl font-bold text-[#143f34] tabular-nums">{kpiStats.total}</p>
                  </div>
                  <div className="rounded-xl border border-[#b8dac3] bg-[#edf8f0] p-4">
                    <p className="text-xs font-medium text-[#155340]">Today&apos;s Appointments</p>
                    <p className="mt-1 font-display text-2xl font-bold text-[#155340] tabular-nums">{kpiStats.today}</p>
                  </div>
                  <div className="rounded-xl border border-[#e3d9c3] bg-white p-4">
                    <p className="text-xs font-medium text-[#a95512]">Active / Confirmed</p>
                    <p className="mt-1 font-display text-2xl font-bold text-[#a95512] tabular-nums">{kpiStats.confirmed}</p>
                  </div>
                  <div className="rounded-xl border border-[#e3d9c3] bg-white p-4">
                    <p className="text-xs font-medium text-[#5a7165]">Completed Visits</p>
                    <p className="mt-1 font-display text-2xl font-bold text-[#143f34] tabular-nums">{kpiStats.completed}</p>
                  </div>
                </div>
            <div className="flex flex-col gap-3 rounded-2xl border border-[#e3d9c3] bg-white p-4 xl:flex-row xl:items-center xl:justify-between">
              <div className="relative w-full xl:max-w-sm">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64786c]" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search ticket ref, patient name, phone..."
                  className="min-h-[42px] w-full rounded-xl border border-[#d2ddd5] bg-[#fbfdf9] pl-10 pr-4 text-sm text-[#143f34] focus:border-[#155340] focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {(['all', 'today', 'upcoming', 'custom'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setDateFilterMode(m)}
                    className={`min-h-[38px] rounded-lg border px-3 text-xs font-semibold capitalize transition-colors ${
                      dateFilterMode === m
                        ? 'border-[#155340] bg-[#155340] text-white'
                        : 'border-[#d2ddd5] bg-[#fbfdf9] text-[#355348] hover:border-[#155340]'
                    }`}
                  >
                    {m === 'custom' ? 'Pick Date' : m}
                  </button>
                ))}
                {dateFilterMode === 'custom' && (
                  <input
                    type="date"
                    value={customDate}
                    onChange={(e) => setCustomDate(e.target.value)}
                    className="min-h-[38px] rounded-lg border border-[#d2ddd5] bg-white px-2.5 text-xs font-medium text-[#143f34]"
                  />
                )}
                <select
                  value={statusFilter}
                  onChange={(e) =>
                    setStatusFilter(e.target.value as 'all' | AppointmentRecord['status'])
                  }
                  aria-label="Filter by status"
                  className="min-h-[38px] rounded-lg border border-[#d2ddd5] bg-[#fbfdf9] px-3 text-xs font-semibold text-[#143f34]"
                >
                  <option value="all">All Statuses</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="pending">Pending</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
                <button
                  type="button"
                  disabled={filteredAppointments.length === 0}
                  onClick={() =>
                    exportBookingsToCsv(
                      filteredAppointments,
                      dateFilterMode === 'custom'
                        ? `bookings-${customDate}`
                        : `bookings-${dateFilterMode}`
                    )
                  }
                  className="inline-flex min-h-[38px] whitespace-nowrap items-center gap-1.5 rounded-lg border border-[#cfc6b2] bg-white px-3 text-xs font-semibold text-[#143f34] hover:bg-[#f4efe2] disabled:opacity-50"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  Export CSV
                </button>
                <button
                  type="button"
                  onClick={() => setPrintOpdOpen(true)}
                  className="inline-flex min-h-[38px] whitespace-nowrap items-center gap-1.5 rounded-lg bg-[#155340] px-3 text-xs font-semibold text-white hover:bg-[#103e32]"
                >
                  <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                  Print OPD Sheet
                </button>
              </div>
            </div>

            {filteredAppointments.length === 0 ? (
              <div className="rounded-2xl border border-[#e3d9c3] bg-white p-10 text-center">
                <Calendar className="mx-auto h-9 w-9 text-[#8ca094]" aria-hidden="true" />
                <p className="mt-3 text-sm font-semibold text-[#143f34]">
                  No bookings match the current filter.
                </p>
                <p className="mt-1 text-xs text-[#5a7165]">
                  New patient bookings submitted on the clinic website appear here automatically.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#e3d9c3] bg-[#fbf8f0] px-4 py-2 text-xs text-[#4f675b]">
                  <span>
                    Quick WhatsApp Reply language for booking cards:
                  </span>
                  <div className="inline-flex overflow-hidden rounded-lg border border-[#c9d4cb] bg-white">
                    {(
                      [
                        { id: 'gu', label: 'ગુજરાતી' },
                        { id: 'en', label: 'EN' },
                        { id: 'hi', label: 'हिंदी' },
                      ] as { id: Lang; label: string }[]
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setWaQuickLang(opt.id)}
                        className={`px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                          waQuickLang === opt.id
                            ? 'bg-[#155340] text-white'
                            : 'text-[#143f34] hover:bg-[#edf6f0]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {filteredAppointments.map((apt) => {
                  const isStaffNoteOpen = expandedStaffNoteId === apt.id;
                  const noteDraft =
                    staffNoteDrafts[apt.id] !== undefined
                      ? staffNoteDrafts[apt.id]
                      : apt.staffNotes || '';
                  const savedStaffNote = apt.staffNotes?.trim() || '';
                  return (
                    <article
                      key={apt.id}
                      className="rounded-2xl border border-[#e3d9c3] bg-white p-4 sm:p-5"
                    >
                      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                        <div className="min-w-0 flex-1 space-y-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-md border border-[#e5dac2] bg-[#fbf8f0] px-2.5 py-1 text-xs font-bold text-[#a95512] tabular-nums">
                              {apt.refCode}
                            </span>
                            <span
                              className={`rounded-md px-2.5 py-1 text-xs font-semibold capitalize ${
                                apt.status === 'cancelled'
                                  ? 'bg-[#fbece7] text-[#8f2d14]'
                                  : apt.status === 'completed'
                                    ? 'bg-[#edf2f7] text-[#2d4a3f]'
                                    : 'bg-[#edf8f0] text-[#155340]'
                              }`}
                            >
                              {apt.status}
                            </span>
                            <span className="text-xs font-semibold text-[#155340] tabular-nums">
                              {formatDisplayDate(apt.date)}
                            </span>
                            <span className="text-xs text-[#64786c]">
                              ({getModeLabel(apt.mode, 'en')})
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
                            <p className="font-bold text-[#143f34]">{apt.name}</p>
                            <a
                              href={`tel:+91${apt.phone}`}
                              className="inline-flex items-center gap-1 font-semibold text-[#155340] tabular-nums hover:underline"
                            >
                              <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                              +91 {apt.phone}
                            </a>
                          </div>

                          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#4f675b]">
                            {apt.doctorName && <span>Doctor: <strong className="text-[#143f34]">{apt.doctorName}</strong></span>}
                            {apt.topic && <span>Topic: <strong className="text-[#143f34]">{apt.topic}</strong></span>}
                            <span>Reports: <strong className="text-[#143f34]">{apt.hasReports ? 'Yes' : 'No'}</strong></span>
                            {apt.doshaResult && <span>Dosha: <strong className="text-[#143f34]">{apt.doshaResult}</strong></span>}
                          </div>

                          {apt.notes && (
                            <p className="rounded-lg bg-[#fbf8f0] px-3 py-2 text-xs text-[#355348]">
                              <strong className="text-[#143f34]">Patient Note:</strong> {apt.notes}
                            </p>
                          )}

                          {/* Quick WhatsApp Templates */}
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 pt-1 text-xs">
                            <span className="inline-flex items-center gap-1 font-semibold text-[#355348]">
                              <MessageCircle className="h-3.5 w-3.5 text-[#155340]" aria-hidden="true" />
                              WhatsApp:
                            </span>
                            {(['confirm', 'reminder', 'followup', 'timing'] as WhatsAppTemplateKey[]).map((tpl) => (
                              <a
                                key={tpl}
                                href={buildAdminWhatsAppTemplateUrl(apt, config, tpl, waQuickLang)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="rounded-md border border-[#cfe0d4] bg-[#f4faf5] px-2.5 py-1 text-[11px] font-semibold text-[#155340] transition-colors hover:bg-[#155340] hover:text-white"
                              >
                                {WHATSAPP_TEMPLATE_LABELS[tpl][waQuickLang]}
                              </a>
                            ))}
                          </div>

                          {/* Private Staff-Only Notes (isolated from patient tickets) */}
                          <div className="pt-1">
                            {!isStaffNoteOpen ? (
                              <div className="flex flex-wrap items-center gap-2 text-xs">
                                <button
                                  type="button"
                                  onClick={() => handleToggleStaffNote(apt)}
                                  className="inline-flex items-center gap-1.5 font-semibold text-[#6b4d1b] hover:underline"
                                >
                                  <StickyNote className="h-3.5 w-3.5" aria-hidden="true" />
                                  {savedStaffNote ? 'Edit Staff Note' : 'Add Private Staff Note'}
                                </button>
                                {savedStaffNote && (
                                  <span className="max-w-xl truncate rounded bg-[#fdf6e7] px-2 py-0.5 text-[11px] text-[#5c4318]">
                                    Staff Only: {savedStaffNote}
                                  </span>
                                )}
                              </div>
                            ) : (
                              <div className="mt-1 space-y-2 rounded-xl border border-[#e6d5b2] bg-[#fffaf0] p-3">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#7a5010]">
                                    <Lock className="h-3 w-3" aria-hidden="true" />
                                    Private Staff Note (Never shown on patient ticket PDF)
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => setExpandedStaffNoteId(null)}
                                    className="text-[11px] font-semibold text-[#5a7165] hover:underline"
                                  >
                                    Close
                                  </button>
                                </div>
                                <textarea
                                  rows={2}
                                  maxLength={500}
                                  value={noteDraft}
                                  onChange={(e) =>
                                    setStaffNoteDrafts((prev) => ({
                                      ...prev,
                                      [apt.id]: e.target.value,
                                    }))
                                  }
                                  placeholder="Internal remarks (e.g., pending balance, special follow-up preference, medicine batch)..."
                                  className="w-full rounded-lg border border-[#dfd0ae] bg-white px-3 py-2 text-xs text-[#143f34] focus:border-[#8c440e] focus:outline-none"
                                />
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <span className="text-[11px] text-[#6d7c73] tabular-nums">
                                    {noteDraft.length}/500
                                    {staffNoteMsg[apt.id] ? ` · ${staffNoteMsg[apt.id]}` : ''}
                                  </span>
                                  <button
                                    type="button"
                                    disabled={savingStaffNoteId === apt.id}
                                    onClick={() => handleSaveStaffNote(apt)}
                                    className="inline-flex min-h-[32px] items-center gap-1.5 rounded-lg bg-[#8c440e] px-3 py-1 text-[11px] font-semibold text-white hover:bg-[#6e350a] disabled:opacity-60"
                                  >
                                    <Save className="h-3 w-3" aria-hidden="true" />
                                    {savingStaffNoteId === apt.id ? 'Saving...' : 'Save Private Note'}
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 lg:shrink-0">
                          <select
                            disabled={busyAptId === apt.id}
                            value={apt.status}
                            onChange={(e) =>
                              handleStatusChange(apt, e.target.value as AppointmentRecord['status'])
                            }
                            aria-label={`Update status for ${apt.refCode}`}
                            className="min-h-[38px] rounded-lg border border-[#c9d4cb] bg-[#fbfdf9] px-3 text-xs font-semibold text-[#143f34]"
                          >
                            <option value="pending">Pending</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="completed">Completed</option>
                            <option value="cancelled">Cancelled</option>
                          </select>

                          <button
                            type="button"
                            onClick={() => setDietSlipApt(apt)}
                            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#155340] bg-[#edf6f0] px-3 text-xs font-semibold text-[#143f34] hover:bg-[#155340] hover:text-white"
                          >
                            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                            Diet Slip
                          </button>

                          <button
                            type="button"
                            disabled={pdfDownloadingId === apt.id}
                            onClick={() => handleDownloadPdf(apt)}
                            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#d6ccb4] bg-white px-3 text-xs font-semibold text-[#143f34] hover:bg-[#f4efe2]"
                          >
                            <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
                            PDF
                          </button>

                          {confirmDeleteId === apt.id ? (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                disabled={busyAptId === apt.id}
                                onClick={() => handleDeleteApt(apt)}
                                className="min-h-[38px] rounded-lg bg-[#8f2d14] px-3 text-xs font-semibold text-white hover:bg-[#70220e]"
                              >
                                Confirm Delete
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="min-h-[38px] rounded-lg border border-[#d2ddd5] px-2.5 text-xs font-semibold text-[#4f675b]"
                              >
                                Keep
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(apt.id)}
                              aria-label="Delete booking"
                              className="inline-flex min-h-[38px] items-center rounded-lg border border-[#e5c2b9] px-2.5 text-xs text-[#8f2d14] hover:bg-[#fbece7]"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* REVIEWS SECTION */}
        {activeNav === 'reviews' && (
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-[400px_minmax(0,1fr)] xl:items-start">
            <form
              onSubmit={handleAddReview}
              className="space-y-4 rounded-2xl border border-[#d7cbb1] bg-white p-5 sm:p-6 xl:sticky xl:top-[76px]"
            >
              <div>
                <h2 className="font-display text-xl font-bold text-[#143f34]">
                  Add Patient Review
                </h2>
                <p className="mt-1 text-xs text-[#5a7165]">
                  Published reviews appear immediately on the public clinic website. Only admins can add reviews.
                </p>
              </div>

              <div className="space-y-3.5">
                <label className="block text-sm font-medium text-[#143f34]">
                  Patient Name
                  <input
                    type="text"
                    required
                    maxLength={50}
                    value={reviewAuthor}
                    onChange={(e) => setReviewAuthor(e.target.value)}
                    placeholder="e.g. Rameshbhai Patel"
                    className="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#bdcec3] bg-white px-3.5 text-sm text-[#143f34] focus:border-[#155340] focus:outline-none"
                  />
                </label>

                <div className="text-sm font-medium text-[#143f34]">
                  <span>Star Rating</span>
                  <div
                    role="radiogroup"
                    aria-label="Star rating"
                    className="mt-1.5 flex min-h-[42px] w-fit items-center gap-1 rounded-xl border border-[#bdcec3] bg-[#fbfdf9] px-2.5"
                  >
                    {[1, 2, 3, 4, 5].map((value) => (
                      <button
                        key={value}
                        type="button"
                        role="radio"
                        aria-checked={reviewStars === value}
                        aria-label={`${value} star${value > 1 ? 's' : ''}`}
                        onClick={() => setReviewStars(value)}
                        className="rounded-md p-1 transition-transform hover:scale-110"
                      >
                        <Star
                          className={`h-5 w-5 ${
                            value <= reviewStars
                              ? 'fill-[#cb8d36] text-[#cb8d36]'
                              : 'text-[#d8d0be]'
                          }`}
                        />
                      </button>
                    ))}
                    <span className="ml-1 text-xs font-bold text-[#a95512] tabular-nums">
                      {reviewStars}/5
                    </span>
                  </div>
                </div>
              </div>

              <label className="block text-sm font-medium text-[#143f34]">
                Review
                <textarea
                  required
                  rows={4}
                  maxLength={700}
                  value={reviewBody}
                  onChange={(e) => setReviewBody(e.target.value)}
                  placeholder="Write patient feedback here..."
                  className="mt-1.5 w-full rounded-xl border border-[#bdcec3] bg-white px-3.5 py-2.5 text-sm text-[#143f34] focus:border-[#155340] focus:outline-none"
                />
              </label>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={reviewSaving}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#155340] px-5 text-sm font-semibold text-white hover:bg-[#103e32] disabled:opacity-60"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  {reviewSaving ? 'Publishing...' : 'Publish Review'}
                </button>
                {reviewMsg && (
                  <span role="status" className="text-sm font-medium text-[#155340]">
                    {reviewMsg}
                  </span>
                )}
                {reviewError && (
                  <span role="alert" className="text-sm font-medium text-[#8f2d14]">
                    {reviewError}
                  </span>
                )}
              </div>
            </form>

            <div className="space-y-3">
              {reviews.length === 0 ? (
                <div className="rounded-2xl border border-[#e3d9c3] bg-white p-8 text-center text-sm text-[#5a7165]">
                  No reviews added yet. Use the form above to publish a patient review.
                </div>
              ) : (
              reviews.map((r) => (
                <div
                  key={r.id}
                  className="rounded-2xl border border-[#e3d9c3] bg-white p-4 text-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-[#143f34]">
                      {r.author} · {'★'.repeat(r.stars)}
                      {r.verifiedByClinic && (
                        <span className="ml-2 inline-flex items-center gap-1 rounded bg-[#edf8f0] px-2 py-0.5 text-[11px] font-semibold text-[#155340]">
                          <CheckCircle2 className="h-3 w-3" /> Verified
                        </span>
                      )}
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => updateReviewAdmin(r.id, !r.approved, Boolean(r.verifiedByClinic))}
                        className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#cfc6b2] px-3 text-xs font-semibold hover:bg-[#f4efe2]"
                      >
                        {r.approved ? (
                          <>
                            <EyeOff className="h-3.5 w-3.5" /> Hide
                          </>
                        ) : (
                          <>
                            <Eye className="h-3.5 w-3.5" /> Publish
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => updateReviewAdmin(r.id, r.approved, !r.verifiedByClinic)}
                        className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#cfc6b2] px-3 text-xs font-semibold hover:bg-[#f4efe2]"
                      >
                        {r.verifiedByClinic ? 'Unverify' : 'Verify'}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteReviewAdmin(r.id)}
                        aria-label="Delete review"
                        className="inline-flex min-h-[34px] items-center rounded-lg border border-[#e5c2b9] px-2.5 text-xs text-[#8f2d14] hover:bg-[#fbece7]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="mt-2 text-[#435b50]">{r.body}</p>
                </div>
              ))
            )}
            </div>
          </div>
        )}

        {/* SETTINGS & THEME SECTIONS WITH LIVE PREVIEW */}
        {(activeNav === 'fees-banner' || activeNav === 'themes') && (
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-12 xl:items-start">
          <form
            onSubmit={handleSaveSettings}
            className="w-full space-y-5 rounded-2xl border border-[#e3d9c3] bg-white p-5 sm:p-6 xl:col-span-7"
          >
            {activeNav === 'fees-banner' && (
              <div className="space-y-4">
                <div className="border-b border-[#ece5d5] pb-3">
                  <h2 className="font-display text-xl font-bold text-[#143f34]">
                    Consultation Fee &amp; Top Banner
                  </h2>
                  <p className="mt-0.5 text-xs text-[#5a7165]">
                    Set live OPD consultation fees and manage the multi-language announcement strip at the top of the clinic page.
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 rounded-xl border border-[#ebe3cf] bg-[#fbf9f2] p-4 sm:grid-cols-[200px_minmax(0,1fr)] sm:items-end">
                    <label className="block text-sm font-medium text-[#143f34]">
                      Consultation Fee (₹)
                      <input
                        type="number"
                        min={0}
                        max={50000}
                        value={fee}
                        onChange={(e) => setFee(e.target.value)}
                        className="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#bdcec3] bg-white px-3.5 text-sm tabular-nums"
                      />
                    </label>

                    <label className="flex min-h-[42px] cursor-pointer items-center gap-2.5 text-sm font-medium text-[#143f34]">
                      <input
                        type="checkbox"
                        checked={bannerOn}
                        onChange={(e) => setBannerOn(e.target.checked)}
                        className="h-4 w-4 accent-[#155340]"
                      />
                      <span>Show clinic announcement banner on public website</span>
                    </label>
                  </div>

                  <div className="space-y-3.5">
                    <label className="block text-sm font-medium text-[#143f34]">
                      Announcement (Gujarati)
                      <input
                        type="text"
                        maxLength={300}
                        value={bannerGu}
                        onChange={(e) => setBannerGu(e.target.value)}
                        className="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#bdcec3] bg-white px-3.5 text-sm"
                      />
                    </label>

                    <label className="block text-sm font-medium text-[#143f34]">
                      Announcement (English)
                      <input
                        type="text"
                        maxLength={300}
                        value={bannerEn}
                        onChange={(e) => setBannerEn(e.target.value)}
                        className="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#bdcec3] bg-white px-3.5 text-sm"
                      />
                    </label>

                    <label className="block text-sm font-medium text-[#143f34]">
                      Announcement (Hindi)
                      <input
                        type="text"
                        maxLength={300}
                        value={bannerHi}
                        onChange={(e) => setBannerHi(e.target.value)}
                        className="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#bdcec3] bg-white px-3.5 text-sm"
                      />
                    </label>
                  </div>
                </div>
              </div>
            )}

            {activeNav === 'themes' && (
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-display text-xl font-bold text-[#143f34]">
                      Festival &amp; Custom Reference Theme
                    </h2>
                    <p className="mt-0.5 text-xs text-[#5a7165]">
                      Choose a fallback preset or upload a reference image/palette. To switch automatically by date, use Theme Scheduler.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => selectNavItem('appearance', 'theme-scheduler')}
                    className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-lg border border-[#155340] bg-[#eef7f1] px-3 text-xs font-semibold text-[#155340] hover:bg-[#e1f1e6]"
                  >
                    <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
                    Auto-Schedule ({config.festivalSchedules?.length || 0})
                  </button>
                </div>

              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 2xl:grid-cols-3">
                {FESTIVAL_THEMES.map((themeOption) => {
                  const selected = festivalTheme === themeOption.id;
                  return (
                    <button
                      key={themeOption.id}
                      type="button"
                      onClick={() => setFestivalTheme(themeOption.id)}
                      aria-pressed={selected}
                      className={`flex items-center gap-3 rounded-xl border p-3 text-left transition-all ${
                        selected
                          ? 'border-[#155340] bg-[#eef7f1] ring-2 ring-[#155340]/20'
                          : 'border-[#dfd5be] bg-[#fffdf8] hover:border-[#b7c8bc] hover:bg-white'
                      }`}
                    >
                      <span
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-black/10 text-white shadow-xs"
                        style={{
                          background: `linear-gradient(135deg, ${themeOption.swatchTop} 55%, ${themeOption.swatchBottom} 100%)`,
                        }}
                      >
                        <FestivalMotif themeId={themeOption.id} className="h-4 w-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-xs font-bold text-[#143f34]">
                          {themeOption.label.en}
                        </span>
                        <span className="block truncate text-[11px] text-[#5a7165]">
                          {themeOption.label.gu}
                        </span>
                      </span>
                      {selected && (
                        <Check className="h-4 w-4 shrink-0 text-[#155340]" aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>

              {festivalTheme === 'custom' && (
                <div className="mt-3 space-y-4 rounded-2xl border border-[#cfc4aa] bg-[#fcf9f2] p-4">
                  <div>
                    <h4 className="text-sm font-bold text-[#143f34]">
                      Reference Theme Builder (રેફરન્સ થીમ બિલ્ડર)
                    </h4>
                    <p className="mt-0.5 text-xs text-[#5a7165]">
                      Upload any poster, photo, or screenshot to auto-extract its theme colors (and optionally use it as the hero backdrop), or paste a Coolors link / hex codes.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="rounded-xl border border-[#dfd5be] bg-white p-3">
                      <p className="text-xs font-bold text-[#143f34]">1. Upload Reference Image / Screenshot</p>
                      <label className="mt-2 inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-lg border border-[#155340] bg-[#eef7f1] px-3 text-xs font-semibold text-[#155340] hover:bg-[#e1f1e6]">
                        <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                        {refImgBusy ? 'Extracting...' : 'Choose Image'}
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={handleRefImageUpload}
                          disabled={refImgBusy}
                          className="sr-only"
                        />
                      </label>
                      {customTheme.heroImageDataUrl && (
                        <div className="mt-2.5 flex items-center gap-2.5">
                          <img
                            src={customTheme.heroImageDataUrl}
                            alt="Uploaded reference preview"
                            className="h-12 w-20 rounded-lg border border-[#dfd5be] object-cover"
                          />
                          <button
                            type="button"
                            onClick={handleClearRefImage}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#e3c8c2] bg-[#fff5f2] px-2.5 py-1.5 text-[11px] font-semibold text-[#8f2d14] hover:bg-[#fcebe6]"
                          >
                            <X className="h-3 w-3" aria-hidden="true" /> Remove
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="rounded-xl border border-[#dfd5be] bg-white p-3">
                      <p className="text-xs font-bold text-[#143f34]">2. Or Paste Coolors Link / Hex Colors</p>
                      <div className="mt-2 flex gap-2">
                        <input
                          type="text"
                          value={paletteInput}
                          onChange={(e) => setPaletteInput(e.target.value)}
                          placeholder="coolors.co/... or #1a4d2e #d97706"
                          className="min-h-[38px] min-w-0 flex-1 rounded-lg border border-[#bdcec3] bg-white px-2.5 text-xs"
                        />
                        <button
                          type="button"
                          onClick={handleApplyPaletteInput}
                          className="min-h-[38px] shrink-0 rounded-lg bg-[#155340] px-3 text-xs font-semibold text-white hover:bg-[#103e32]"
                        >
                          Apply
                        </button>
                      </div>
                    </div>
                  </div>

                  {refImgMsg && (
                    <p className="text-xs font-medium text-[#155340]">{refImgMsg}</p>
                  )}

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label className="block text-xs font-semibold text-[#143f34]">
                      Theme Label
                      <input
                        type="text"
                        maxLength={60}
                        value={customTheme.label}
                        onChange={(e) =>
                          setCustomTheme((prev) => ({ ...prev, label: e.target.value }))
                        }
                        className="mt-1 min-h-[38px] w-full rounded-lg border border-[#bdcec3] bg-white px-3 text-xs font-normal"
                      />
                    </label>
                    <label className="block text-xs font-semibold text-[#143f34]">
                      Decorative Element Style
                      <select
                        value={customTheme.motifStyle}
                        onChange={(e) =>
                          setCustomTheme((prev) => ({
                            ...prev,
                            motifStyle: e.target.value as FestivalMotifId,
                          }))
                        }
                        className="mt-1 min-h-[38px] w-full rounded-lg border border-[#bdcec3] bg-white px-3 text-xs font-normal"
                      >
                        {VALID_FESTIVAL_MOTIFS.map((motifId) => {
                          const meta = getFestivalTheme(motifId);
                          return (
                            <option key={motifId} value={motifId}>
                              {meta.label.en} ({meta.label.gu})
                            </option>
                          );
                        })}
                      </select>
                    </label>
                  </div>

                  <label className="block text-xs font-semibold text-[#143f34]">
                    Greeting Banner Message
                    <input
                      type="text"
                      maxLength={260}
                      value={customTheme.greeting}
                      onChange={(e) =>
                        setCustomTheme((prev) => ({ ...prev, greeting: e.target.value }))
                      }
                      className="mt-1 min-h-[38px] w-full rounded-lg border border-[#bdcec3] bg-white px-3 text-xs font-normal"
                    />
                  </label>

                  <div className="grid grid-cols-3 gap-2.5">
                    <label className="flex items-center gap-2 rounded-lg border border-[#dfd5be] bg-white px-2.5 py-2 text-[11px] font-semibold text-[#143f34]">
                      <input
                        type="color"
                        value={customTheme.primaryColor}
                        onChange={(e) =>
                          setCustomTheme((prev) => ({ ...prev, primaryColor: e.target.value }))
                        }
                        className="h-7 w-8 cursor-pointer rounded border border-[#dfd5be] bg-transparent p-0"
                      />
                      <span className="truncate">Primary</span>
                    </label>
                    <label className="flex items-center gap-2 rounded-lg border border-[#dfd5be] bg-white px-2.5 py-2 text-[11px] font-semibold text-[#143f34]">
                      <input
                        type="color"
                        value={customTheme.accentColor}
                        onChange={(e) =>
                          setCustomTheme((prev) => ({ ...prev, accentColor: e.target.value }))
                        }
                        className="h-7 w-8 cursor-pointer rounded border border-[#dfd5be] bg-transparent p-0"
                      />
                      <span className="truncate">Accent</span>
                    </label>
                    <label className="flex items-center gap-2 rounded-lg border border-[#dfd5be] bg-white px-2.5 py-2 text-[11px] font-semibold text-[#143f34]">
                      <input
                        type="color"
                        value={customTheme.bgPage}
                        onChange={(e) =>
                          setCustomTheme((prev) => ({ ...prev, bgPage: e.target.value }))
                        }
                        className="h-7 w-8 cursor-pointer rounded border border-[#dfd5be] bg-transparent p-0"
                      />
                      <span className="truncate">Background</span>
                    </label>
                  </div>

                  <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-[#143f34]">
                    <input
                      type="checkbox"
                      checked={customTheme.useHeroImage}
                      onChange={(e) =>
                        setCustomTheme((prev) => ({ ...prev, useHeroImage: e.target.checked }))
                      }
                      className="h-4 w-4 accent-[#155340]"
                    />
                    Use uploaded reference image as Hero background
                  </label>
                </div>
              )}

              <label className="mt-3 flex cursor-pointer items-center gap-2.5 rounded-xl border border-[#dfd5be] bg-[#fffdf8] px-3.5 py-2.5 text-xs font-semibold text-[#143f34] sm:text-sm">
                <input
                  type="checkbox"
                  checked={festivalElements}
                  onChange={(e) => setFestivalElements(e.target.checked)}
                  className="h-4 w-4 accent-[#155340]"
                />
                Show festive decorative elements (garlands, motifs &amp; floating accents)
              </label>

              {festivalTheme !== 'default' && (
                <div
                  className="mt-3 flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-medium"
                  style={{
                    backgroundColor: getFestivalTheme(festivalTheme, customTheme).bannerBg,
                    color: getFestivalTheme(festivalTheme, customTheme).bannerText,
                  }}
                >
                  <FestivalMotif
                    themeId={festivalTheme === 'custom' ? customTheme.motifStyle : festivalTheme}
                    className="h-4 w-4 shrink-0"
                  />
                  <span>{getFestivalTheme(festivalTheme, customTheme).greeting.gu}</span>
                </div>
              )}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-4 border-t border-[#ece5d5] pt-4">
              <button
                type="submit"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#155340] px-5 text-sm font-semibold text-white hover:bg-[#103e32]"
              >
                <Check className="h-4 w-4" /> Save Changes
              </button>
              {settingsSavedMsg && (
                <span className="text-sm font-medium text-[#155340]">{settingsSavedMsg}</span>
              )}
            </div>
          </form>

          <div className="xl:col-span-5 xl:sticky xl:top-[76px]">
            <AdminLivePreview
              siteContent={siteContent}
              fee={Math.max(0, Number(fee) || 0)}
              announcementEnabled={bannerOn}
              announcement={{ gu: bannerGu, en: bannerEn, hi: bannerHi }}
              festivalTheme={festivalTheme}
              festivalElements={festivalElements}
              customTheme={customTheme}
              defaultLang={lang}
              mode="theme"
            />
          </div>
          </div>
        )}

        {/* META PIXEL & DATASET SETTINGS */}
        {activeNav === 'meta-ads' && (
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-12 xl:items-start">
            <form
              onSubmit={handleSaveSettings}
              className="w-full space-y-5 rounded-2xl border border-[#e3d9c3] bg-white p-5 sm:p-6 xl:col-span-7"
            >
              <div className="border-b border-[#ece5d5] pb-3">
                <h2 className="font-display text-xl font-bold text-[#143f34]">
                  Meta Ads — Pixel &amp; Dataset Setup
                </h2>
                <p className="mt-0.5 text-xs text-[#5a7165]">
                  Connect your Meta Events Manager Dataset ID (same as Pixel ID) so Instagram &amp; Facebook ads automatically track PageView, Treatment Views, WhatsApp/Calls, and Appointment Leads.
                </p>
              </div>

              <div className="space-y-4">
                <label className="block text-sm font-medium text-[#143f34]">
                  Meta Pixel / Dataset ID (10–22 digits)
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder="e.g. 1234567890123456 (or paste full fbq script — auto-extracted)"
                    value={metaPixelInput}
                    onChange={(e) => {
                      setMetaTestMsg('');
                      const raw = e.target.value;
                      if (/fbq\(|id=/i.test(raw)) {
                        setMetaPixelInput(normalizeMetaPixelId(raw));
                      } else {
                        setMetaPixelInput(raw.replace(/\D/g, '').slice(0, 22));
                      }
                    }}
                    className="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#bdcec3] bg-white px-3.5 text-sm font-mono tabular-nums"
                  />
                  <span className="mt-1 block text-xs text-[#5a7165]">
                    Pre-filled with this website&apos;s active Meta Pixel / Dataset ID (<code>{DEFAULT_CLINIC_CONFIG.metaPixelId}</code>). You can update it anytime and click Save Pixel Settings.
                  </span>
                </label>

                <label className="block text-sm font-medium text-[#143f34]">
                  Meta Domain Verification Code (Optional — Custom Domains Only)
                  <input
                    type="text"
                    maxLength={100}
                    placeholder="Optional — only if Meta Business Manager asks to verify a custom domain"
                    value={metaDomainInput}
                    onChange={(e) => {
                      const raw = e.target.value;
                      if (/content=/i.test(raw)) {
                        setMetaDomainInput(normalizeMetaDomainVerification(raw));
                      } else {
                        setMetaDomainInput(raw.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 100));
                      }
                    }}
                    className="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#bdcec3] bg-white px-3.5 text-sm font-mono"
                  />
                  <span className="mt-1 block text-xs text-[#5a7165]">
                    Not required for GitHub Pages (<code>sunshineayurveda.github.io</code>). Only needed if you connect your own domain and copy the <code>facebook-domain-verification</code> code from Meta Business Settings → Brand Safety → Domains.
                  </span>
                </label>
              </div>

              <div className="flex flex-wrap items-center gap-3 border-t border-[#ece5d5] pt-4">
                <button
                  type="submit"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#155340] px-5 text-sm font-semibold text-white hover:bg-[#103e32]"
                >
                  <Check className="h-4 w-4" /> Save Pixel Settings
                </button>
                <button
                  type="button"
                  disabled={!isValidMetaPixelId(metaPixelInput)}
                  onClick={() => {
                    const res = sendMetaTestPageView(metaPixelInput);
                    const id = normalizeMetaPixelId(metaPixelInput);
                    if (!res.ok) {
                      setMetaTestMsg('Enter a valid 10–22 digit Dataset ID first.');
                      return;
                    }
                    if (res.scriptStatus === 'blocked') {
                      setMetaTestMsg(
                        `fbevents.js was blocked in this browser (Ad Blocker or Brave/Privacy Shield). Disable ad blockers for your site, then re-test Dataset ${id}.`
                      );
                    } else {
                      setMetaTestMsg(
                        `Test PageView queued/sent for Dataset ${id}. Verify in Meta Pixel Helper or Events Manager → Test Events on your live website URL.`
                      );
                    }
                  }}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#155340] bg-[#eef7f1] px-4 text-sm font-semibold text-[#155340] disabled:opacity-45 hover:bg-[#e1f1e6]"
                >
                  Send Test PageView
                </button>
                {settingsSavedMsg && (
                  <span className="text-sm font-medium text-[#155340]">{settingsSavedMsg}</span>
                )}
              </div>

              {metaScriptStatus === 'blocked' && (
                <div className="rounded-xl border border-[#e5c2b8] bg-[#fbece7] px-4 py-3 text-xs leading-relaxed text-[#8f2d14]">
                  Browser blocked <code>connect.facebook.net/en_US/fbevents.js</code> (Ad Blocker / Privacy Extension). Disable blocking while verifying in Meta Events Manager.
                </div>
              )}

              {metaTestMsg && (
                <div className="rounded-xl border border-[#cde0d4] bg-[#eef7f1] px-4 py-3 text-xs leading-relaxed text-[#143f34]">
                  {metaTestMsg}
                </div>
              )}
            </form>

            <div className="space-y-4 rounded-2xl border border-[#e3d9c3] bg-white p-5 sm:p-6 xl:col-span-5">
              <div className="flex items-center justify-between gap-2 border-b border-[#ece5d5] pb-3">
                <h3 className="font-display text-lg font-bold text-[#143f34]">
                  Dataset Events &amp; Checklist
                </h3>
                <span
                  className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                    metaScriptStatus === 'blocked'
                      ? 'bg-[#fbece7] text-[#8f2d14]'
                      : isValidMetaPixelId(config.metaPixelId)
                        ? 'bg-[#e6f4ea] text-[#155340]'
                        : 'bg-[#fcf0e6] text-[#8c440e]'
                  }`}
                >
                  {metaScriptStatus === 'blocked'
                    ? 'Ad Blocker Active'
                    : isValidMetaPixelId(config.metaPixelId)
                      ? `Active: ${config.metaPixelId}`
                      : 'Not Configured'}
                </span>
              </div>

              <div className="space-y-2.5 text-xs text-[#435b50]">
                <p className="font-semibold text-[#143f34]">Automatic Standard Events Enabled:</p>
                <ul className="space-y-1.5">
                  <li><strong>PageView</strong> — fires once per visit on public site (staff `/admin` excluded)</li>
                  <li><strong>ViewContent</strong> — fires when a visitor opens any Treatment care guide</li>
                  <li><strong>Contact</strong> — fires on Call or direct WhatsApp inquiry clicks</li>
                  <li><strong>Schedule</strong> &amp; <strong>Lead</strong> — fires with clinic fee value (₹{config.fee}) &amp; unique <code>eventID</code> when an appointment is booked</li>
                </ul>
              </div>

              <div className="rounded-xl border border-[#e6decb] bg-[#fbf9f2] p-3.5 text-xs leading-relaxed text-[#435b50]">
                <p className="font-bold text-[#143f34]">Common Meta Ads Issues Solved:</p>
                <ul className="mt-1.5 list-disc space-y-1 pl-4">
                  <li>
                    <strong>Dataset vs Pixel:</strong> Both use the exact same numeric ID in Meta Events Manager.
                  </li>
                  <li>
                    <strong>Health Privacy Safe:</strong> No patient phone, name, or medical diagnosis text is sent in Pixel events, preventing Meta Health data restrictions.
                  </li>
                  <li>
                    <strong>GitHub Domain Allow List:</strong> In Meta Events Manager → Settings → Traffic Permissions, add your live domain (e.g. <code>sunshineayurveda.github.io</code>).
                  </li>
                </ul>
              </div>

              <a
                href="https://business.facebook.com/events_manager2"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-xl border border-[#cfc6b2] bg-[#fffdf8] px-4 text-xs font-semibold text-[#143f34] hover:bg-[#f4efe2]"
              >
                Open Meta Events Manager ↗
              </a>
            </div>
          </div>
        )}

        {/* CLINIC NOTIFICATIONS (100% FIREBASE LIVE + LIVE ADMIN ALERTS) */}
        {activeNav === 'notifications' && (
          <div className="space-y-5">
            {/* PRIMARY FIREBASE LIVE NOTIFICATION COMPOSER (ZERO EXTERNAL ACCOUNTS) */}
            <form
              onSubmit={handlePublishFirebaseNotif}
              className="w-full space-y-4 rounded-2xl border border-[#c9decb] bg-white p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#ece5d5] pb-3">
                <div>
                  <h2 className="font-display text-xl font-bold text-[#143f34]">
                    Publish Live Clinic Notification (Firebase)
                  </h2>
                  <p className="mt-0.5 text-xs text-[#5a7165]">
                    Send OPD updates, holiday alerts, health tips, or camp notices straight to all website visitors&apos; notification bell &amp; top alert strip—powered 100% by Firebase with zero extra accounts.
                  </p>
                </div>
                <span className="rounded-full bg-[#e6f4ea] px-2.5 py-1 text-[11px] font-bold text-[#155340]">
                  Firebase Connected · Ready
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-semibold text-[#5a7165]">Quick Templates:</span>
                <button
                  type="button"
                  onClick={() => {
                    setFbNotifCategory('opd');
                    setFbNotifTitle('સનશાઇન આયુર્વેદા — OPD સમય સૂચના');
                    setFbNotifMessage('આજે ક્લિનિક OPD નિયમિત સમયે ચાલુ છે. એપોઇન્ટમેન્ટ બુક કરવા નીચે ક્લિક કરો.');
                    setFbNotifActionUrl('#book');
                    setFbNotifPinned(true);
                  }}
                  className="rounded-lg border border-[#d6ccb4] bg-[#fbf9f2] px-2.5 py-1 font-medium text-[#143f34] hover:bg-[#efe9da]"
                >
                  OPD Notice
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFbNotifCategory('health');
                    setFbNotifTitle('આયુર્વેદિક સ્વાસ્થ્ય ટીપ — સનશાઇન આયુર્વેદા');
                    setFbNotifMessage('મોસમી રોગોથી બચવા માટે તમારી પ્રકૃતિ (દોષ) મુજબ સલાહ અને નાડી પરીક્ષણ માટે આજે જ મુલાકાત બુક કરો.');
                    setFbNotifActionUrl('#wellness');
                    setFbNotifPinned(false);
                  }}
                  className="rounded-lg border border-[#d6ccb4] bg-[#fbf9f2] px-2.5 py-1 font-medium text-[#143f34] hover:bg-[#efe9da]"
                >
                  Health Tip
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFbNotifCategory('camp');
                    setFbNotifTitle('ખાસ આયુર્વેદ નિદાન કેમ્પ — સનશાઇન આયુર્વેદા');
                    setFbNotifMessage('આ રવિવારે સવારે ૧૦ થી ૧ વાગ્યા સુધી નાડી પરીક્ષણ અને પ્રકૃતિ તપાસ કેમ્પ રાખેલ છે. વહેલા તે પહેલા ધોરણે નામ નોંધાવો.');
                    setFbNotifActionUrl('#book');
                    setFbNotifPinned(true);
                  }}
                  className="rounded-lg border border-[#d6ccb4] bg-[#fbf9f2] px-2.5 py-1 font-medium text-[#143f34] hover:bg-[#efe9da]"
                >
                  Health Camp
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFbNotifCategory('festival');
                    setFbNotifTitle('સનશાઇન આયુર્વેદા તરફથી હાર્દિક શુભેચ્છાઓ');
                    setFbNotifMessage('તહેવાર નિમિત્તે આપ સૌને નિરોગી અને સ્વસ્થ જીવનની શુભકામનાઓ! OPD સમય જોવા માટે ક્લિક કરો.');
                    setFbNotifActionUrl('#book');
                    setFbNotifPinned(true);
                  }}
                  className="rounded-lg border border-[#d6ccb4] bg-[#fbf9f2] px-2.5 py-1 font-medium text-[#143f34] hover:bg-[#efe9da]"
                >
                  Festival Wishes
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <label className="block text-sm font-medium text-[#143f34] md:col-span-2">
                  Notification Title *
                  <input
                    type="text"
                    maxLength={100}
                    placeholder="e.g. સનશાઇન આયુર્વેદા — ખાસ OPD સૂચના"
                    value={fbNotifTitle}
                    onChange={(e) => setFbNotifTitle(e.target.value)}
                    className="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#bdcec3] bg-white px-3.5 text-sm"
                  />
                </label>

                <label className="block text-sm font-medium text-[#143f34]">
                  Category
                  <select
                    value={fbNotifCategory}
                    onChange={(e) => setFbNotifCategory(e.target.value as NotificationCategory)}
                    className="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#bdcec3] bg-white px-3.5 text-sm"
                  >
                    <option value="opd">OPD Notice</option>
                    <option value="health">Health Tip</option>
                    <option value="camp">Health Camp</option>
                    <option value="festival">Festival &amp; Wishes</option>
                  </select>
                </label>
              </div>

              <label className="block text-sm font-medium text-[#143f34]">
                Notification Message * (Gujarati, Hindi, or English)
                <textarea
                  rows={2}
                  maxLength={400}
                  placeholder="દર્દીઓ અને મુલાકાતીઓને બતાવવાનો મેસેજ અહીં લખો..."
                  value={fbNotifMessage}
                  onChange={(e) => setFbNotifMessage(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#bdcec3] bg-white px-3.5 py-2.5 text-sm"
                />
              </label>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:items-end">
                <label className="block text-sm font-medium text-[#143f34]">
                  Action Link (Optional — `#book`, `#wellness`, or `https://...`)
                  <input
                    type="text"
                    maxLength={220}
                    placeholder="#book"
                    value={fbNotifActionUrl}
                    onChange={(e) => setFbNotifActionUrl(e.target.value)}
                    className="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#bdcec3] bg-white px-3.5 text-sm font-mono"
                  />
                </label>

                <label className="flex min-h-[42px] cursor-pointer items-center gap-2.5 rounded-xl border border-[#e3d9c3] bg-[#fbf9f2] px-3.5 text-sm font-medium text-[#143f34]">
                  <input
                    type="checkbox"
                    checked={fbNotifPinned}
                    onChange={(e) => setFbNotifPinned(e.target.checked)}
                    className="h-4 w-4 accent-[#155340]"
                  />
                  <span>Pin as top notice strip on website</span>
                </label>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={fbNotifBusy}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#155340] px-5 text-sm font-semibold text-white hover:bg-[#103e32] disabled:opacity-55"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  {fbNotifBusy ? 'Publishing Live...' : 'Publish Notification to Website'}
                </button>
              </div>

              {fbNotifResult && (
                <div
                  role={fbNotifResult.ok ? 'status' : 'alert'}
                  className={`rounded-xl border px-4 py-3 text-xs leading-relaxed ${
                    fbNotifResult.ok
                      ? 'border-[#b8dac3] bg-[#edf8f0] text-[#143f34]'
                      : 'border-[#e5c2b8] bg-[#fbece7] text-[#8f2d14]'
                  }`}
                >
                  {fbNotifResult.text}
                </div>
              )}
            </form>

            {/* PUBLISHED NOTIFICATIONS LIST + LIVE ADMIN BOOKING ALERTS */}
            <div className="grid grid-cols-1 gap-5 xl:grid-cols-12 xl:items-start">
              <div className="w-full space-y-4 rounded-2xl border border-[#e3d9c3] bg-white p-5 sm:p-6 xl:col-span-7">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ece5d5] pb-3">
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#143f34]">
                      Published Website Notifications ({clinicNotifications.length})
                    </h3>
                    <p className="mt-0.5 text-xs text-[#5a7165]">
                      Visitors see all &ldquo;Visible&rdquo; notices inside the header Bell drawer, and &ldquo;Pinned&rdquo; notices at the top of the page.
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-[#155340] tabular-nums">
                    {clinicNotifications.filter((n) => n.active).length} Active
                  </span>
                </div>

                {clinicNotifications.length === 0 ? (
                  <div className="rounded-xl border border-[#e6decb] bg-[#fbf9f2] p-5 text-center text-xs text-[#5a7165]">
                    No notifications published yet. Use the form above to send your first update live via Firebase!
                  </div>
                ) : (
                  <div className="space-y-3">
                    {clinicNotifications.map((item) => {
                      const busy = fbNotifActionId === item.id;
                      return (
                        <div
                          key={item.id}
                          className={`rounded-xl border p-4 ${
                            item.active
                              ? 'border-[#d6ccb4] bg-[#fffdf8]'
                              : 'border-[#e8e3d6] bg-[#f7f5ef] opacity-75'
                          }`}
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#5a7165] tabular-nums">
                                <span className="font-semibold uppercase text-[#8c440e]">
                                  {item.category}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span>
                                  {new Date(item.createdAt).toLocaleString('en-IN', {
                                    day: 'numeric',
                                    month: 'short',
                                    hour: 'numeric',
                                    minute: '2-digit',
                                  })}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span className={item.active ? 'font-semibold text-[#155340]' : 'text-[#8f2d14]'}>
                                  {item.active ? 'Visible on Site' : 'Hidden'}
                                </span>
                                {item.pinned && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="font-semibold text-[#155340]">Pinned</span>
                                  </>
                                )}
                              </div>
                              <p className="mt-1 text-sm font-bold text-[#143f34]">{item.title}</p>
                              <p className="mt-0.5 text-xs leading-relaxed text-[#435b50]">
                                {item.message}
                              </p>
                            </div>
                          </div>

                          <div className="mt-3 flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => void handleToggleFirebaseNotif(item, 'active')}
                              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[#d6ccb4] bg-white px-2.5 text-xs font-semibold text-[#143f34] hover:bg-[#f4efe2] disabled:opacity-50"
                            >
                              {item.active ? (
                                <>
                                  <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                                  Hide
                                </>
                              ) : (
                                <>
                                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                                  Show Live
                                </>
                              )}
                            </button>

                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => void handleToggleFirebaseNotif(item, 'pinned')}
                              className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold disabled:opacity-50 ${
                                item.pinned
                                  ? 'border-[#155340] bg-[#eef7f1] text-[#155340]'
                                  : 'border-[#d6ccb4] bg-white text-[#143f34] hover:bg-[#f4efe2]'
                              }`}
                            >
                              <Pin className="h-3.5 w-3.5" aria-hidden="true" />
                              {item.pinned ? 'Unpin Top Bar' : 'Pin Top Bar'}
                            </button>

                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => void handleDeleteFirebaseNotif(item)}
                              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[#e5c2b8] bg-[#fbece7] px-2.5 text-xs font-semibold text-[#8f2d14] hover:bg-[#f6ddd5] disabled:opacity-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              Delete
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="space-y-4 rounded-2xl border border-[#e3d9c3] bg-white p-5 sm:p-6 xl:col-span-5">
                <div className="flex items-center justify-between gap-2 border-b border-[#ece5d5] pb-3">
                  <h3 className="font-display text-lg font-bold text-[#143f34]">
                    Live Admin Booking Alerts
                  </h3>
                  <span
                    className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                      browserNotifPerm === 'granted'
                        ? 'bg-[#e6f4ea] text-[#155340]'
                        : browserNotifPerm === 'denied'
                          ? 'bg-[#fbece7] text-[#8f2d14]'
                          : 'bg-[#fcf0e6] text-[#8c440e]'
                    }`}
                  >
                    {browserNotifPerm === 'granted'
                      ? 'Browser Allowed'
                      : browserNotifPerm === 'denied'
                        ? 'Blocked in Browser'
                        : browserNotifPerm === 'unsupported'
                          ? 'Not Supported'
                          : 'Permission Needed'}
                  </span>
                </div>

                <div className="space-y-2.5 text-sm text-[#143f34]">
                  <label className="flex cursor-pointer items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={notifPrefs.desktopEnabled}
                      onChange={(e) =>
                        setNotifPrefs((prev) => ({ ...prev, desktopEnabled: e.target.checked }))
                      }
                      className="h-4 w-4 accent-[#155340]"
                    />
                    <span>Pop-up notification when a patient books</span>
                  </label>
                  <label className="flex cursor-pointer items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={notifPrefs.soundEnabled}
                      onChange={(e) =>
                        setNotifPrefs((prev) => ({ ...prev, soundEnabled: e.target.checked }))
                      }
                      className="h-4 w-4 accent-[#155340]"
                    />
                    <span>Play chime alert sound for new bookings</span>
                  </label>
                </div>

                <button
                  type="button"
                  onClick={async () => {
                    const perm = await requestBrowserNotificationPermission();
                    setBrowserNotifPerm(perm);
                    if (notifPrefs.soundEnabled) playBookingAlertChime();
                    if (perm === 'granted') {
                      await showAdminBookingNotification(
                        'Sunshine Ayurveda — Alerts Active',
                        'You will receive instant alerts here whenever a new appointment is booked.',
                        'sunshine-booking-test'
                      );
                      setNotifTestMsg('Live booking alert test notification sent & chime played.');
                    } else {
                      setNotifTestMsg(
                        'Browser notification permission was not granted. Please allow notifications in your browser address bar lock icon.'
                      );
                    }
                  }}
                  className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-[#155340] bg-[#eef7f1] px-4 text-xs font-semibold text-[#155340] hover:bg-[#e1f1e6]"
                >
                  <Bell className="h-4 w-4" aria-hidden="true" />
                  Enable &amp; Test Admin Alert Sound/Popup
                </button>

                {notifTestMsg && (
                  <div className="rounded-xl border border-[#cde0d4] bg-[#eef7f1] px-4 py-3 text-xs leading-relaxed text-[#143f34]">
                    {notifTestMsg}
                  </div>
                )}
              </div>
            </div>

            {/* OPTIONAL ADVANCED EXTERNAL PUSH RELAY (COLLAPSED BY DEFAULT) */}
            <details className="rounded-2xl border border-[#e3d9c3] bg-white p-5">
              <summary className="cursor-pointer select-none font-display text-base font-bold text-[#143f34]">
                Optional Advanced: External Mobile Push (OneSignal + Cloudflare Worker)
              </summary>
              <div className="mt-4 space-y-5 border-t border-[#ece5d5] pt-4">
                <form onSubmit={handleSendPushBroadcast} className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs text-[#5a7165]">
                      Only needed if you later want background push notifications even when users close the website completely.
                    </p>
                    <span
                      className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                        isValidPushRelayUrl(pushRelayUrlInput || config.pushRelayUrl)
                          ? 'bg-[#e6f4ea] text-[#155340]'
                          : 'bg-[#fcf0e6] text-[#8c440e]'
                      }`}
                    >
                      {isValidPushRelayUrl(pushRelayUrlInput || config.pushRelayUrl)
                        ? 'Relay Connected'
                        : 'Optional Setup'}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <label className="block text-sm font-medium text-[#143f34]">
                      Push Title
                      <input
                        type="text"
                        maxLength={100}
                        placeholder="Title"
                        value={pushTitle}
                        onChange={(e) => setPushTitle(e.target.value)}
                        className="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#bdcec3] bg-white px-3.5 text-sm"
                      />
                    </label>
                    <label className="block text-sm font-medium text-[#143f34]">
                      Click Link URL
                      <input
                        type="url"
                        maxLength={220}
                        placeholder="https://sunshineayurveda.github.io/sunshineayurveda/"
                        value={pushLaunchUrl}
                        onChange={(e) => setPushLaunchUrl(e.target.value)}
                        className="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#bdcec3] bg-white px-3.5 text-sm font-mono"
                      />
                    </label>
                  </div>
                  <label className="block text-sm font-medium text-[#143f34]">
                    Push Message
                    <textarea
                      rows={2}
                      maxLength={300}
                      value={pushMessage}
                      onChange={(e) => setPushMessage(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-[#bdcec3] bg-white px-3.5 py-2.5 text-sm"
                    />
                  </label>
                  <button
                    type="submit"
                    disabled={pushSending}
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[#155340] bg-[#eef7f1] px-4 text-xs font-semibold text-[#155340] hover:bg-[#e1f1e6] disabled:opacity-55"
                  >
                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
                    {pushSending ? 'Sending Push...' : 'Send via Cloudflare Relay'}
                  </button>
                  {pushSendResult && (
                    <div
                      role={pushSendResult.ok ? 'status' : 'alert'}
                      className={`rounded-xl border px-4 py-3 text-xs ${
                        pushSendResult.ok
                          ? 'border-[#b8dac3] bg-[#edf8f0] text-[#143f34]'
                          : 'border-[#e5c2b8] bg-[#fbece7] text-[#8f2d14]'
                      }`}
                    >
                      {pushSendResult.text}
                    </div>
                  )}
                </form>

                <form onSubmit={handleSaveSettings} className="space-y-4 border-t border-[#ece5d5] pt-4">
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <label className="block text-sm font-medium text-[#143f34]">
                      Cloudflare Push Relay Worker URL (HTTPS)
                      <input
                        type="url"
                        maxLength={220}
                        placeholder="https://sunshine-push-relay.yourname.workers.dev"
                        value={pushRelayUrlInput}
                        onChange={(e) => setPushRelayUrlInput(e.target.value)}
                        className="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#bdcec3] bg-white px-3.5 text-sm font-mono"
                      />
                    </label>
                    <label className="block text-sm font-medium text-[#143f34]">
                      OneSignal App ID (UUID)
                      <input
                        type="text"
                        placeholder="e.g. 9a40e950-a739-4312-a828-4ef440887bd3"
                        value={onesignalAppIdInput}
                        onChange={(e) => {
                          const raw = e.target.value;
                          const extracted = normalizeOneSignalAppId(raw);
                          setOnesignalAppIdInput(extracted || raw.trim());
                        }}
                        className="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#bdcec3] bg-white px-3.5 text-sm font-mono"
                      />
                    </label>
                  </div>
                  <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-[#143f34]">
                    <input
                      type="checkbox"
                      checked={pushPromptEnabled}
                      onChange={(e) => setPushPromptEnabled(e.target.checked)}
                      className="h-4 w-4 accent-[#155340]"
                    />
                    <span>Show OneSignal Subscribe Bell when Cloudflare Relay is configured</span>
                  </label>
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="submit"
                      className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-[#155340] px-4 text-xs font-semibold text-white hover:bg-[#103e32]"
                    >
                      <Check className="h-3.5 w-3.5" /> Save Relay Settings
                    </button>
                    <button
                      type="button"
                      disabled={!isValidOneSignalAppId(onesignalAppIdInput)}
                      onClick={() => triggerOneSignalSubscribePrompt(onesignalAppIdInput)}
                      className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[#d6ccb4] bg-white px-3.5 text-xs font-semibold text-[#143f34] disabled:opacity-45"
                    >
                      Test OneSignal Prompt
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(CLOUDFLARE_PUSH_WORKER_CODE);
                          setWorkerCopied(true);
                          window.setTimeout(() => setWorkerCopied(false), 3000);
                        } catch {
                          setWorkerCopied(false);
                        }
                      }}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#d6ccb4] bg-[#fbf9f2] px-3.5 text-xs font-semibold text-[#143f34]"
                    >
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      {workerCopied ? 'Worker Code Copied!' : 'Copy Worker Code'}
                    </button>
                    {settingsSavedMsg && (
                      <span className="text-xs font-medium text-[#155340]">{settingsSavedMsg}</span>
                    )}
                  </div>
                </form>
              </div>
            </details>
          </div>
        )}

        {/* WEBSITE CONTENT & MEDIA TOOLS SECTIONS (LAZY-LOADED) */}
        <Suspense fallback={<AdminTabFallback />}>
          {activeNav === 'layout' && (
            <SiteContentAdminTab
              config={config}
              siteContent={siteContent}
              hasCustomOverride={hasCustomSiteOverride}
              onSiteContentSaved={onSiteContentSaved}
            />
          )}
          {activeNav === 'doctors' && (
            <DoctorsAdminEditor
              teamContent={teamContent}
              hasCustomOverride={hasCustomTeamOverride}
              onTeamSaved={onTeamSaved}
            />
          )}
          {activeNav === 'gallery' && (
            <GalleryAdminEditor
              customItems={customGalleryItems}
              settings={gallerySettings}
              hasCustomOverride={hasCustomGalleryOverride}
              onGalleryUpdated={onGalleryUpdated}
            />
          )}
          {activeNav === 'faqs' && (
            <FaqsAdminEditor
              faqs={faqs}
              hasCustomOverride={hasCustomFaqsOverride}
              onFaqsSaved={onFaqsSaved}
            />
          )}
          {activeNav === 'treatments' && (
            <TreatmentsAdminEditor
              treatments={treatments}
              hasCustomOverride={hasCustomTreatmentsOverride}
              onTreatmentsSaved={onTreatmentsSaved}
            />
          )}
          {activeNav === 'videos' && (
            <GuideVideosAdminEditor
              guideVideos={guideVideos}
              treatments={treatments}
              hasCustomOverride={hasCustomGuideVideosOverride}
              onGuideVideosSaved={onGuideVideosSaved}
            />
          )}
          {activeNav === 'theme-scheduler' && (
            <FestivalSchedulerTab
              config={config}
              siteContent={siteContent}
              lang={lang}
              onConfigSaved={onConfigSaved}
            />
          )}
          {activeNav === 'opd-holidays' && (
            <OpdHolidaysTab
              config={config}
              saving={holidaysSaving}
              onSaveHolidays={handleSaveHolidays}
            />
          )}
          {activeNav === 'compressor' && <MediaCompressorTab />}
          {activeNav === 'activity-log' && (
            <AdminActivityLogTab logs={activityLogs} />
          )}
        </Suspense>

        {/* ADMIN ACCESS SECTION (OWNER ONLY) */}
        {activeNav === 'admins' && isOwner && (
          <div className="w-full space-y-5 rounded-2xl border border-[#e3d9c3] bg-white p-5 sm:p-6">
            <div className="flex items-center gap-2 border-b border-[#ece5d5] pb-3">
              <Users className="h-5 w-5 text-[#155340]" aria-hidden="true" />
              <div>
                <h2 className="font-display text-xl font-bold text-[#143f34]">
                  Authorized Admin Accounts
                </h2>
                <p className="text-xs text-[#5a7165]">
                  Manage clinic staff emails who are allowed to access this portal.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 xl:grid-cols-2 xl:items-start">
              <div className="space-y-4">
                <div className="rounded-xl border border-[#b8dac3] bg-[#edf8f0] p-3.5 text-sm">
                  <p className="font-bold text-[#143f34]">{PRIMARY_ADMIN_EMAIL}</p>
                  <p className="text-xs text-[#2c5243]">Primary Clinic Owner (Permanent Access)</p>
                </div>

                <form onSubmit={handleAddAdmin} className="flex flex-col gap-2.5 sm:flex-row">
                  <input
                    type="email"
                    required
                    maxLength={120}
                    value={newAdminEmail}
                    onChange={(e) => setNewAdminEmail(e.target.value)}
                    placeholder="Add staff Gmail (e.g. doctor@gmail.com)"
                    className="min-h-[42px] flex-1 rounded-xl border border-[#bdcec3] bg-white px-3.5 text-sm"
                  />
                  <button
                    type="submit"
                    className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#155340] px-4 text-sm font-semibold text-white hover:bg-[#103e32]"
                  >
                    <Plus className="h-4 w-4" /> Authorize Email
                  </button>
                </form>

                {adminMsg && (
                  <p className="text-xs font-medium text-[#155340]">{adminMsg}</p>
                )}
              </div>

              <div className="space-y-2 rounded-xl border border-[#ece5d5] bg-[#fcfaf4] p-4">
                <p className="text-xs font-bold text-[#143f34]">
                  Authorized Staff Accounts ({adminEmails.length})
                </p>
                {adminEmails.length > 0 ? (
                  <div className="space-y-2">
                    {adminEmails.map((entry) => (
                      <div
                        key={entry.email}
                        className="flex items-center justify-between gap-3 rounded-xl border border-[#e3d9c3] bg-white px-4 py-2.5 text-sm"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-[#143f34]">{entry.email}</p>
                          <p className="truncate text-xs text-[#5a7165]">Added by {entry.addedBy}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeAdminEmail(entry.email)}
                          className="shrink-0 text-xs font-semibold text-[#8f2d14] hover:underline"
                        >
                          Revoke
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-[#5a7165]">
                    No additional staff emails added yet. Add a Gmail address to grant access.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
          </div>
        </main>
      </div>

      {/* Printable Daily OPD Sheet Modal */}
      {printOpdOpen && (
        <Suspense fallback={null}>
          <PrintOpdSheet
            appointments={appointments}
            config={config}
            initialDate={dateFilterMode === 'custom' ? customDate : today}
            onClose={() => setPrintOpdOpen(false)}
          />
        </Suspense>
      )}

      {/* Printable & WhatsApp Pathya-Apathya Diet Slip Modal */}
      {dietSlipApt && (
        <Suspense fallback={null}>
          <PathyaApathyaModal
            apt={dietSlipApt}
            config={config}
            defaultLang={waQuickLang}
            onClose={() => setDietSlipApt(null)}
          />
        </Suspense>
      )}
    </div>
  );
};
