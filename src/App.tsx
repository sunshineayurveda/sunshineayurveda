import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { BodyMapSection } from './components/BodyMapSection';
import { BookingSection } from './components/BookingSection';
import { ClinicLiveNotifToast } from './components/ClinicNotificationsBell';
import { ErrorBoundary } from './components/ErrorBoundary';
import {
  FestivalAmbientLayer,
  FestivalSectionDivider,
} from './components/FestivalElements';
import { GalleryFaqFooter } from './components/GalleryFaqFooter';
import { HeaderHero } from './components/HeaderHero';
import { NadiParikshanSection } from './components/NadiParikshanSection';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PatientVideoReviewsSection } from './components/PatientVideoReviewsSection';
import { ReviewsShowcaseSection } from './components/ReviewsShowcaseSection';
import { TeamSection } from './components/TeamSection';
import { TreatmentsSection } from './components/TreatmentsSection';
import { WellnessToolsSection } from './components/WellnessToolsSection';
import {
  DEFAULT_CLINIC_CONFIG,
  INITIAL_GALLERY,
  INITIAL_REVIEWS,
  pickText,
} from './data/clinicData';
import {
  cloneDefaultSiteContent,
  mergeConfigWithSiteContent,
} from './data/defaultSiteContent';
import {
  buildEffectiveGallery,
  cloneDefaultFaqs,
  cloneDefaultGallerySettings,
  cloneDefaultTeamContent,
} from './data/defaultDirectoryData';
import {
  cloneDefaultGuideVideos,
  cloneDefaultTreatments,
} from './data/defaultPhase3Data';
import type {
  AppointmentRecord,
  ClinicConfig,
  ClinicNotification,
  DoctorProfile,
  FaqItem,
  GalleryPhoto,
  GallerySettings,
  GuideVideo,
  Lang,
  PatientReview,
  SectionKey,
  SiteContent,
  TeamContent,
  TreatmentGuide,
} from './types';
import {
  fetchApprovedReviews,
  fetchPublicClinicConfig,
  fetchPublicFaqs,
  fetchPublicGalleryData,
  fetchPublicGuideVideos,
  fetchPublicSiteContent,
  fetchPublicTeamContent,
  fetchPublicTreatments,
  subscribePublicNotifications,
} from './utils/clinicFirestore';
import { getTodayISO, loadFromStorage, saveToStorage } from './utils/clinicHelpers';
import {
  DEFAULT_CUSTOM_THEME,
  applyCustomFestivalCssVars,
} from './utils/customThemeHelper';
import { getNowDateTimeIST, resolveActiveFestival } from './utils/festivalScheduler';
import { initMetaPixel, syncMetaDomainVerificationTag } from './utils/metaPixel';
import {
  initOneSignalWebPush,
  loadDismissedPinnedNotifIds,
  loadSeenClinicNotifIds,
  saveDismissedPinnedNotifIds,
  saveSeenClinicNotifIds,
  showAdminBookingNotification,
} from './utils/notificationsHelper';
import { cachedFetch, readPublicCacheStale } from './utils/publicCache';

const AdminPanel = lazy(() =>
  import('./components/AdminPanel').then((mod) => ({ default: mod.AdminPanel }))
);
const DhanvantariChatbot = lazy(() =>
  import('./components/DhanvantariChatbot').then((mod) => ({
    default: mod.DhanvantariChatbot,
  }))
);

const STORAGE_KEYS = {
  lang: 'sunshine_ayurveda_lang_v1',
  reviews: 'sunshine_ayurveda_reviews_v1',
  appointments: 'sunshine_ayurveda_appointments_v1',
  activeBooking: 'sunshine_ayurveda_active_booking_v1',
};

function checkIsAdminRoute(): boolean {
  if (typeof window === 'undefined') return false;
  const path = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  const hash = window.location.hash.toLowerCase();
  return path === '/admin' || path.endsWith('/admin') || hash === '#/admin' || hash === '#admin';
}

export default function App() {
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(checkIsAdminRoute);
  const [lang, setLang] = useState<Lang>(() =>
    loadFromStorage<Lang>(STORAGE_KEYS.lang, 'gu')
  );
  const [config, setConfig] = useState<ClinicConfig>(() => {
    const cached = readPublicCacheStale<ClinicConfig>('config');
    if (!cached) return DEFAULT_CLINIC_CONFIG;
    return {
      ...DEFAULT_CLINIC_CONFIG,
      ...cached,
      metaPixelId: cached.metaPixelId || DEFAULT_CLINIC_CONFIG.metaPixelId,
      onesignalAppId: cached.onesignalAppId || DEFAULT_CLINIC_CONFIG.onesignalAppId,
    };
  });
  const [siteContent, setSiteContent] = useState<SiteContent>(
    () =>
      readPublicCacheStale<{ content: SiteContent; hasCustomOverride: boolean }>('siteContent')
        ?.content ?? cloneDefaultSiteContent()
  );
  const [hasCustomSiteOverride, setHasCustomSiteOverride] = useState<boolean>(
    () =>
      readPublicCacheStale<{ content: SiteContent; hasCustomOverride: boolean }>('siteContent')
        ?.hasCustomOverride ?? false
  );
  const [teamContent, setTeamContent] = useState<TeamContent>(
    () =>
      readPublicCacheStale<{ team: TeamContent; hasCustomOverride: boolean }>('team')?.team ??
      cloneDefaultTeamContent()
  );
  const [hasCustomTeamOverride, setHasCustomTeamOverride] = useState<boolean>(
    () =>
      readPublicCacheStale<{ team: TeamContent; hasCustomOverride: boolean }>('team')
        ?.hasCustomOverride ?? false
  );
  const [customGalleryItems, setCustomGalleryItems] = useState<GalleryPhoto[]>(
    () =>
      readPublicCacheStale<{
        settings: GallerySettings;
        customItems: GalleryPhoto[];
        hasCustomOverride: boolean;
      }>('gallery')?.customItems ?? []
  );
  const [gallerySettings, setGallerySettings] = useState<GallerySettings>(
    () =>
      readPublicCacheStale<{
        settings: GallerySettings;
        customItems: GalleryPhoto[];
        hasCustomOverride: boolean;
      }>('gallery')?.settings ?? cloneDefaultGallerySettings()
  );
  const [hasCustomGalleryOverride, setHasCustomGalleryOverride] = useState<boolean>(
    () =>
      readPublicCacheStale<{
        settings: GallerySettings;
        customItems: GalleryPhoto[];
        hasCustomOverride: boolean;
      }>('gallery')?.hasCustomOverride ?? false
  );
  const [faqs, setFaqs] = useState<FaqItem[]>(
    () =>
      readPublicCacheStale<{ faqs: FaqItem[]; hasCustomOverride: boolean }>('faqs')?.faqs ??
      cloneDefaultFaqs()
  );
  const [hasCustomFaqsOverride, setHasCustomFaqsOverride] = useState<boolean>(
    () =>
      readPublicCacheStale<{ faqs: FaqItem[]; hasCustomOverride: boolean }>('faqs')
        ?.hasCustomOverride ?? false
  );
  const [treatments, setTreatments] = useState<TreatmentGuide[]>(
    () =>
      readPublicCacheStale<{ treatments: TreatmentGuide[]; hasCustomOverride: boolean }>(
        'treatments'
      )?.treatments ?? cloneDefaultTreatments()
  );
  const [hasCustomTreatmentsOverride, setHasCustomTreatmentsOverride] = useState<boolean>(
    () =>
      readPublicCacheStale<{ treatments: TreatmentGuide[]; hasCustomOverride: boolean }>(
        'treatments'
      )?.hasCustomOverride ?? false
  );
  const [guideVideos, setGuideVideos] = useState<GuideVideo[]>(
    () =>
      readPublicCacheStale<{ guideVideos: GuideVideo[]; hasCustomOverride: boolean }>(
        'guideVideos'
      )?.guideVideos ?? cloneDefaultGuideVideos()
  );
  const [hasCustomGuideVideosOverride, setHasCustomGuideVideosOverride] = useState<boolean>(
    () =>
      readPublicCacheStale<{ guideVideos: GuideVideo[]; hasCustomOverride: boolean }>(
        'guideVideos'
      )?.hasCustomOverride ?? false
  );
  const [reviews, setReviews] = useState<PatientReview[]>(() =>
    loadFromStorage<PatientReview[]>(STORAGE_KEYS.reviews, INITIAL_REVIEWS)
  );
  const [appointments, setAppointments] = useState<AppointmentRecord[]>(() =>
    loadFromStorage<AppointmentRecord[]>(STORAGE_KEYS.appointments, [])
  );
  const [activeBookingId, setActiveBookingId] = useState<string | null>(() =>
    loadFromStorage<string | null>(STORAGE_KEYS.activeBooking, null)
  );
  const gallery = useMemo(
    () => buildEffectiveGallery(INITIAL_GALLERY, customGalleryItems, gallerySettings),
    [customGalleryItems, gallerySettings]
  );

  const [wellnessTab, setWellnessTab] = useState<'dosha' | 'bmi'>('dosha');
  const [selectedDoctorId, setSelectedDoctorId] = useState('');
  const [selectedTopic, setSelectedTopic] = useState('');
  const [attachedDosha, setAttachedDosha] = useState('');
  const [clinicNotifications, setClinicNotifications] = useState<ClinicNotification[]>(
    () => readPublicCacheStale<ClinicNotification[]>('notifications') ?? []
  );
  const [seenNotifIds, setSeenNotifIds] = useState<Set<string>>(() => loadSeenClinicNotifIds());
  const [notifDrawerOpen, setNotifDrawerOpen] = useState(false);
  const [dismissedPinnedNotifIds, setDismissedPinnedNotifIds] = useState<Set<string>>(() =>
    loadDismissedPinnedNotifIds()
  );
  const [liveArrivedNotif, setLiveArrivedNotif] = useState<ClinicNotification | null>(null);
  const knownNotifIdsRef = useRef<Set<string>>(new Set());
  const notifInitialSyncDoneRef = useRef(false);

  useEffect(() => {
    const syncRoute = () => setIsAdminRoute(checkIsAdminRoute());
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  // Load live clinic config with TTL cache & deduplication (zero unnecessary repeat reads or idle sockets)
  useEffect(() => {
    let active = true;
    const ttl = 3 * 60 * 1000;

    cachedFetch('config', () => fetchPublicClinicConfig(DEFAULT_CLINIC_CONFIG), { ttlMs: ttl }).then(
      (nextConfig) => {
        if (active) {
          setConfig({
            ...nextConfig,
            metaPixelId: nextConfig.metaPixelId || DEFAULT_CLINIC_CONFIG.metaPixelId,
            onesignalAppId:
              nextConfig.onesignalAppId || DEFAULT_CLINIC_CONFIG.onesignalAppId,
          });
        }
      }
    );
    cachedFetch('siteContent', fetchPublicSiteContent, { ttlMs: ttl }).then((res) => {
      if (!active) return;
      setSiteContent(res.content);
      setHasCustomSiteOverride(res.hasCustomOverride);
    });
    cachedFetch('team', fetchPublicTeamContent, { ttlMs: ttl }).then((res) => {
      if (!active) return;
      setTeamContent(res.team);
      setHasCustomTeamOverride(res.hasCustomOverride);
    });
    cachedFetch('gallery', fetchPublicGalleryData, { ttlMs: ttl }).then((res) => {
      if (!active) return;
      setGallerySettings(res.settings);
      setCustomGalleryItems(res.customItems);
      setHasCustomGalleryOverride(res.hasCustomOverride);
    });
    cachedFetch('faqs', fetchPublicFaqs, { ttlMs: ttl }).then((res) => {
      if (!active) return;
      setFaqs(res.faqs);
      setHasCustomFaqsOverride(res.hasCustomOverride);
    });
    cachedFetch('treatments', fetchPublicTreatments, { ttlMs: ttl }).then((res) => {
      if (!active) return;
      setTreatments(res.treatments);
      setHasCustomTreatmentsOverride(res.hasCustomOverride);
    });
    cachedFetch('guideVideos', fetchPublicGuideVideos, { ttlMs: ttl }).then((res) => {
      if (!active) return;
      setGuideVideos(res.guideVideos);
      setHasCustomGuideVideosOverride(res.hasCustomOverride);
    });

    // Public reviews use cached one-time fetch instead of persistent WebSocket listener
    if (!isAdminRoute) {
      cachedFetch('reviews', fetchApprovedReviews, { ttlMs: 2 * 60 * 1000 }).then(
        (remoteReviews) => {
          if (!active) return;
          const seen = new Set(remoteReviews.map((r) => r.id));
          const seededOnly = INITIAL_REVIEWS.filter((r) => !seen.has(r.id));
          setReviews([...remoteReviews, ...seededOnly]);
        }
      );
    }

    return () => {
      active = false;
    };
  }, [isAdminRoute]);

  useEffect(() => {
    document.documentElement.lang = lang;
    saveToStorage(STORAGE_KEYS.lang, lang);
  }, [lang]);

  const [istMinuteKey, setIstMinuteKey] = useState<string>(() => getNowDateTimeIST());

  useEffect(() => {
    if (
      config.festivalSchedulerEnabled === false ||
      !config.festivalSchedules ||
      config.festivalSchedules.length === 0
    ) {
      return;
    }
    const checkMinute = () => {
      const next = getNowDateTimeIST();
      setIstMinuteKey((prev) => (prev === next ? prev : next));
    };
    checkMinute();
    const timer = window.setInterval(checkMinute, 15000);
    return () => window.clearInterval(timer);
  }, [config.festivalSchedulerEnabled, config.festivalSchedules]);

  const resolvedFestival = useMemo(
    () => resolveActiveFestival(config, istMinuteKey),
    [config, istMinuteKey]
  );

  useEffect(() => {
    const activeTheme = isAdminRoute
      ? 'default'
      : resolvedFestival.themeId;
    document.documentElement.dataset.festival = activeTheme;
    applyCustomFestivalCssVars(
      !isAdminRoute && activeTheme === 'custom'
        ? config.customTheme || DEFAULT_CUSTOM_THEME
        : null
    );
  }, [resolvedFestival.themeId, config.customTheme, isAdminRoute]);

  useEffect(() => {
    syncMetaDomainVerificationTag(config.metaDomainVerification);
    if (!isAdminRoute && config.metaPixelId) {
      initMetaPixel(config.metaPixelId);
    }
  }, [isAdminRoute, config.metaPixelId, config.metaDomainVerification]);

  useEffect(() => {
    if (!isAdminRoute && config.onesignalAppId && config.pushRelayUrl) {
      initOneSignalWebPush(config.onesignalAppId, config.pushPromptEnabled ?? true);
    }
  }, [isAdminRoute, config.onesignalAppId, config.pushPromptEnabled, config.pushRelayUrl]);

  // Real-time Firebase clinic notifications listener for visitors
  useEffect(() => {
    if (isAdminRoute) return;
    knownNotifIdsRef.current.clear();
    notifInitialSyncDoneRef.current = false;

    const unsub = subscribePublicNotifications((items) => {
      setClinicNotifications(items);
      if (!notifInitialSyncDoneRef.current) {
        items.forEach((n) => knownNotifIdsRef.current.add(n.id));
        notifInitialSyncDoneRef.current = true;
        return;
      }
      const brandNew = items.filter((n) => !knownNotifIdsRef.current.has(n.id));
      if (brandNew.length > 0) {
        brandNew.forEach((n) => knownNotifIdsRef.current.add(n.id));
        const newest = brandNew[0];
        setLiveArrivedNotif(newest);
        void showAdminBookingNotification(newest.title, newest.message, newest.id);
      }
    });
    return unsub;
  }, [isAdminRoute]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.reviews, reviews);
  }, [reviews]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.appointments, appointments);
  }, [appointments]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.activeBooking, activeBookingId);
  }, [activeBookingId]);

  const activeBooking = useMemo(
    () =>
      appointments.find((a) => a.id === activeBookingId && a.status !== 'cancelled') ?? null,
    [appointments, activeBookingId]
  );

  const upcomingBooking = useMemo(() => {
    const today = getTodayISO();
    return (
      appointments.find((a) => a.status !== 'cancelled' && a.date >= today) ?? null
    );
  }, [appointments]);

  const mergedConfig = useMemo(
    () => mergeConfigWithSiteContent(config, siteContent),
    [config, siteContent]
  );

  const publicConfig = useMemo(() => {
    if (!resolvedFestival.bannerOverride) {
      return {
        ...mergedConfig,
        festivalTheme: resolvedFestival.themeId,
        festivalElements: resolvedFestival.festivalElements,
      };
    }
    return {
      ...mergedConfig,
      festivalTheme: resolvedFestival.themeId,
      festivalElements: resolvedFestival.festivalElements,
      announcementEnabled: true,
      announcement: {
        gu: resolvedFestival.bannerOverride,
        en: resolvedFestival.bannerOverride,
        hi: resolvedFestival.bannerOverride,
      },
    };
  }, [mergedConfig, resolvedFestival]);

  const handleSiteContentSaved = (next: SiteContent, hasOverride: boolean) => {
    setSiteContent(next);
    setHasCustomSiteOverride(hasOverride);
  };

  const handleExitAdmin = () => {
    const baseUrl = import.meta.env.BASE_URL || '/';
    const path = window.location.pathname.replace(/\/+$/, '').toLowerCase();
    if (path === '/admin' || path.endsWith('/admin')) {
      window.history.pushState({}, '', baseUrl);
    } else if (window.location.hash) {
      window.history.pushState({}, '', window.location.pathname || baseUrl);
    }
    setIsAdminRoute(false);
  };

  if (isAdminRoute) {
    return (
      <ErrorBoundary>
        <Suspense
          fallback={
            <div className="flex min-h-screen items-center justify-center bg-[#f4f7f5] text-sm font-semibold text-[#143f34]">
              Loading Admin Panel...
            </div>
          }
        >
          <AdminPanel
            config={mergedConfig}
            siteContent={siteContent}
            hasCustomSiteOverride={hasCustomSiteOverride}
            teamContent={teamContent}
            hasCustomTeamOverride={hasCustomTeamOverride}
            customGalleryItems={customGalleryItems}
            gallerySettings={gallerySettings}
            hasCustomGalleryOverride={hasCustomGalleryOverride}
            faqs={faqs}
            hasCustomFaqsOverride={hasCustomFaqsOverride}
            treatments={treatments}
            hasCustomTreatmentsOverride={hasCustomTreatmentsOverride}
            guideVideos={guideVideos}
            hasCustomGuideVideosOverride={hasCustomGuideVideosOverride}
            lang={lang}
            onConfigSaved={setConfig}
            onSiteContentSaved={handleSiteContentSaved}
            onTeamSaved={(next, hasOv) => {
              setTeamContent(next);
              setHasCustomTeamOverride(hasOv);
            }}
            onGalleryUpdated={(nextCustom, nextSettings, hasOv) => {
              setCustomGalleryItems(nextCustom);
              setGallerySettings(nextSettings);
              setHasCustomGalleryOverride(hasOv);
            }}
            onFaqsSaved={(next, hasOv) => {
              setFaqs(next);
              setHasCustomFaqsOverride(hasOv);
            }}
            onTreatmentsSaved={(next, hasOv) => {
              setTreatments(next);
              setHasCustomTreatmentsOverride(hasOv);
            }}
            onGuideVideosSaved={(next, hasOv) => {
              setGuideVideos(next);
              setHasCustomGuideVideosOverride(hasOv);
            }}
            onExitAdmin={handleExitAdmin}
          />
        </Suspense>
      </ErrorBoundary>
    );
  }

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSelectDoctorToBook = (doctor: DoctorProfile) => {
    setSelectedDoctorId(doctor.id);
    setActiveBookingId(null);
    scrollToSection('book');
  };

  const handleBookTopic = (topicTitle: string) => {
    setSelectedTopic(topicTitle);
    setActiveBookingId(null);
    scrollToSection('book');
  };

  const handleAttachDoshaToBooking = (summaryText: string) => {
    setAttachedDosha(summaryText);
    setActiveBookingId(null);
    scrollToSection('book');
  };

  const handleBookWeightConsult = () => {
    setSelectedTopic(
      pickText(
        { gu: 'વજન નિયંત્રણ', en: 'Weight Management', hi: 'वजन नियंत्रण' },
        lang
      )
    );
    setActiveBookingId(null);
    scrollToSection('book');
  };

  const handleOpenDosha = () => {
    setWellnessTab('dosha');
    scrollToSection('wellness');
  };

  const handleAddAppointment = (record: AppointmentRecord) => {
    setAppointments((prev) => [record, ...prev]);
    setActiveBookingId(record.id);
  };

  const handleUpdateAppointmentStatus = (
    id: string,
    status: AppointmentRecord['status']
  ) => {
    setAppointments((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status } : a))
    );
    if (status === 'cancelled' && activeBookingId === id) {
      setActiveBookingId(null);
    }
  };

  const handleViewTicket = (id: string) => {
    setActiveBookingId(id);
    scrollToSection('book');
  };

  const activeFestivalTheme = resolvedFestival.themeId;
  const effectiveMotifTheme =
    activeFestivalTheme === 'custom'
      ? config.customTheme?.motifStyle || 'diwali'
      : activeFestivalTheme;
  const showFestElements =
    activeFestivalTheme !== 'default' && resolvedFestival.festivalElements;

  const activePinnedNotice = useMemo(() => {
    const latestPinned = clinicNotifications.find((n) => n.active && n.pinned) ?? null;
    if (!latestPinned || dismissedPinnedNotifIds.has(latestPinned.id)) return null;
    return latestPinned;
  }, [clinicNotifications, dismissedPinnedNotifIds]);

  const handleMarkAllNotifsSeen = () => {
    const next = new Set(seenNotifIds);
    clinicNotifications.forEach((n) => next.add(n.id));
    setSeenNotifIds(next);
    saveSeenClinicNotifIds(next);
  };

  const handleDismissPinnedNotice = (id: string) => {
    const next = new Set(dismissedPinnedNotifIds);
    next.add(id);
    clinicNotifications.forEach((n) => {
      if (n.active && n.pinned) next.add(n.id);
    });
    setDismissedPinnedNotifIds(next);
    saveDismissedPinnedNotifIds(next);
  };

  return (
    <ErrorBoundary>
      <div className="relative min-h-screen w-full overflow-x-clip bg-[#fffcf6] text-[#143f34]">
        {showFestElements && (
          <FestivalAmbientLayer themeId={effectiveMotifTheme} />
        )}

        <HeaderHero
          lang={lang}
          onLangChange={setLang}
          config={publicConfig}
          heroContent={siteContent.hero}
          onOpenDosha={handleOpenDosha}
          upcomingBooking={upcomingBooking}
          onViewTicket={handleViewTicket}
          clinicNotifications={clinicNotifications}
          seenNotifIds={seenNotifIds}
          notifDrawerOpen={notifDrawerOpen}
          onNotifDrawerOpenChange={setNotifDrawerOpen}
          onMarkAllNotifsSeen={handleMarkAllNotifsSeen}
          pinnedNotice={activePinnedNotice}
          onDismissPinnedNotice={handleDismissPinnedNotice}
        />

        {(() => {
          const visibleSections = siteContent.sections.filter((s) => s.visible);
          const dividerAfter = new Set<SectionKey>(['team', 'treatments', 'nadi']);

          const renderSection = (key: SectionKey) => {
            switch (key) {
              case 'team':
                return (
                  <>
                    <TeamSection
                      lang={lang}
                      founders={teamContent.founders}
                      doctors={teamContent.doctors}
                      festivalThemeId={effectiveMotifTheme}
                      showFestElements={showFestElements}
                      onSelectDoctorToBook={handleSelectDoctorToBook}
                    />
                    <PatientVideoReviewsSection
                      lang={lang}
                      guideVideos={guideVideos}
                    />
                  </>
                );
              case 'treatments':
                return (
                  <TreatmentsSection
                    lang={lang}
                    treatments={treatments}
                    festivalThemeId={effectiveMotifTheme}
                    onBookTopic={handleBookTopic}
                  />
                );
              case 'bodymap':
                return (
                  <BodyMapSection
                    lang={lang}
                    festivalThemeId={effectiveMotifTheme}
                    showFestElements={showFestElements}
                    onBookTopic={handleBookTopic}
                  />
                );
              case 'booking':
                return (
                  <BookingSection
                    lang={lang}
                    config={mergedConfig}
                    doctors={teamContent.doctors}
                    treatments={treatments}
                    selectedDoctorId={selectedDoctorId}
                    selectedTopic={selectedTopic}
                    attachedDosha={attachedDosha}
                    onClearDosha={() => setAttachedDosha('')}
                    appointments={appointments}
                    activeBooking={activeBooking}
                    upcomingBooking={upcomingBooking}
                    onAddAppointment={handleAddAppointment}
                    onSelectActiveBooking={setActiveBookingId}
                    onUpdateAppointmentStatus={handleUpdateAppointmentStatus}
                  />
                );
              case 'nadi':
                return (
                  <NadiParikshanSection
                    lang={lang}
                    festivalThemeId={effectiveMotifTheme}
                    showFestElements={showFestElements}
                  />
                );
              case 'wellness':
                return (
                  <WellnessToolsSection
                    lang={lang}
                    festivalThemeId={effectiveMotifTheme}
                    activeTab={wellnessTab}
                    onTabChange={setWellnessTab}
                    onAttachDoshaToBooking={handleAttachDoshaToBooking}
                    onBookWeightConsult={handleBookWeightConsult}
                  />
                );
              case 'reviews':
                return (
                  <ReviewsShowcaseSection
                    lang={lang}
                    reviews={reviews}
                  />
                );
              case 'gallery':
                return (
                  <GalleryFaqFooter
                    lang={lang}
                    config={mergedConfig}
                    gallery={gallery}
                    heroContent={siteContent.hero}
                    showGallery
                    showFaq={false}
                    showFooter={false}
                  />
                );
              case 'faq':
                return (
                  <GalleryFaqFooter
                    lang={lang}
                    config={mergedConfig}
                    gallery={gallery}
                    faqs={faqs}
                    heroContent={siteContent.hero}
                    showGallery={false}
                    showFaq
                    showFooter={false}
                  />
                );
              default:
                return null;
            }
          };

          return visibleSections.map((sec, idx) => (
            <React.Fragment key={sec.id}>
              {renderSection(sec.id)}
              {showFestElements &&
                dividerAfter.has(sec.id) &&
                idx < visibleSections.length - 1 && (
                  <FestivalSectionDivider themeId={effectiveMotifTheme} />
                )}
            </React.Fragment>
          ));
        })()}

        <GalleryFaqFooter
          lang={lang}
          config={mergedConfig}
          gallery={gallery}
          heroContent={siteContent.hero}
          showGallery={false}
          showFaq={false}
          showFooter
        />

        <Suspense fallback={null}>
          <DhanvantariChatbot
            lang={lang}
            config={mergedConfig}
            onBookTopic={handleBookTopic}
          />
        </Suspense>

        {liveArrivedNotif && (
          <ClinicLiveNotifToast
            lang={lang}
            notification={liveArrivedNotif}
            onView={() => {
              setLiveArrivedNotif(null);
              setNotifDrawerOpen(true);
              handleMarkAllNotifsSeen();
            }}
            onDismiss={() => setLiveArrivedNotif(null)}
          />
        )}

        <OfflineIndicator lang={lang} />
      </div>
    </ErrorBoundary>
  );
}
