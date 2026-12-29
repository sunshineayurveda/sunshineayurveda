import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { BodyMapSection } from './components/BodyMapSection';
import { BookingSection } from './components/BookingSection';
import { DhanvantariChatbot } from './components/DhanvantariChatbot';
import { ErrorBoundary } from './components/ErrorBoundary';
import {
  FestivalAmbientLayer,
  FestivalSectionDivider,
} from './components/FestivalElements';
import { GalleryFaqFooter } from './components/GalleryFaqFooter';
import { HeaderHero } from './components/HeaderHero';
import { NadiParikshanSection } from './components/NadiParikshanSection';
import { OfflineIndicator } from './components/OfflineIndicator';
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
  fetchPublicClinicConfig,
  fetchPublicFaqs,
  fetchPublicGalleryData,
  fetchPublicGuideVideos,
  fetchPublicSiteContent,
  fetchPublicTeamContent,
  fetchPublicTreatments,
  subscribeApprovedReviews,
} from './utils/clinicFirestore';
import { getTodayISO, loadFromStorage, saveToStorage } from './utils/clinicHelpers';
import {
  DEFAULT_CUSTOM_THEME,
  applyCustomFestivalCssVars,
} from './utils/customThemeHelper';
import { resolveActiveFestival } from './utils/festivalScheduler';

const AdminPanel = lazy(() =>
  import('./components/AdminPanel').then((mod) => ({ default: mod.AdminPanel }))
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
  return path === '/admin' || hash === '#/admin' || hash === '#admin';
}

export default function App() {
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(checkIsAdminRoute);
  const [lang, setLang] = useState<Lang>(() =>
    loadFromStorage<Lang>(STORAGE_KEYS.lang, 'gu')
  );
  const [config, setConfig] = useState<ClinicConfig>(DEFAULT_CLINIC_CONFIG);
  const [siteContent, setSiteContent] = useState<SiteContent>(() =>
    cloneDefaultSiteContent()
  );
  const [hasCustomSiteOverride, setHasCustomSiteOverride] = useState(false);
  const [teamContent, setTeamContent] = useState<TeamContent>(() =>
    cloneDefaultTeamContent()
  );
  const [hasCustomTeamOverride, setHasCustomTeamOverride] = useState(false);
  const [customGalleryItems, setCustomGalleryItems] = useState<GalleryPhoto[]>([]);
  const [gallerySettings, setGallerySettings] = useState<GallerySettings>(() =>
    cloneDefaultGallerySettings()
  );
  const [hasCustomGalleryOverride, setHasCustomGalleryOverride] = useState(false);
  const [faqs, setFaqs] = useState<FaqItem[]>(() => cloneDefaultFaqs());
  const [hasCustomFaqsOverride, setHasCustomFaqsOverride] = useState(false);
  const [treatments, setTreatments] = useState<TreatmentGuide[]>(() =>
    cloneDefaultTreatments()
  );
  const [hasCustomTreatmentsOverride, setHasCustomTreatmentsOverride] = useState(false);
  const [guideVideos, setGuideVideos] = useState<GuideVideo[]>(() =>
    cloneDefaultGuideVideos()
  );
  const [hasCustomGuideVideosOverride, setHasCustomGuideVideosOverride] = useState(false);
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

  useEffect(() => {
    const syncRoute = () => setIsAdminRoute(checkIsAdminRoute());
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  // Load live clinic config & subscribe to approved reviews from Firestore
  useEffect(() => {
    let active = true;
    fetchPublicClinicConfig(DEFAULT_CLINIC_CONFIG).then((nextConfig) => {
      if (active) setConfig(nextConfig);
    });
    fetchPublicSiteContent().then((res) => {
      if (!active) return;
      setSiteContent(res.content);
      setHasCustomSiteOverride(res.hasCustomOverride);
    });
    fetchPublicTeamContent().then((res) => {
      if (!active) return;
      setTeamContent(res.team);
      setHasCustomTeamOverride(res.hasCustomOverride);
    });
    fetchPublicGalleryData().then((res) => {
      if (!active) return;
      setGallerySettings(res.settings);
      setCustomGalleryItems(res.customItems);
      setHasCustomGalleryOverride(res.hasCustomOverride);
    });
    fetchPublicFaqs().then((res) => {
      if (!active) return;
      setFaqs(res.faqs);
      setHasCustomFaqsOverride(res.hasCustomOverride);
    });
    fetchPublicTreatments().then((res) => {
      if (!active) return;
      setTreatments(res.treatments);
      setHasCustomTreatmentsOverride(res.hasCustomOverride);
    });
    fetchPublicGuideVideos().then((res) => {
      if (!active) return;
      setGuideVideos(res.guideVideos);
      setHasCustomGuideVideosOverride(res.hasCustomOverride);
    });
    const unsubReviews = subscribeApprovedReviews((remoteReviews) => {
      if (!active) return;
      const seen = new Set(remoteReviews.map((r) => r.id));
      const seededOnly = INITIAL_REVIEWS.filter((r) => !seen.has(r.id));
      setReviews([...remoteReviews, ...seededOnly]);
    });
    return () => {
      active = false;
      unsubReviews();
    };
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    saveToStorage(STORAGE_KEYS.lang, lang);
  }, [lang]);

  const resolvedFestival = useMemo(
    () => resolveActiveFestival(config),
    [config]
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
    if (window.location.pathname.replace(/\/+$/, '').toLowerCase() === '/admin') {
      window.history.pushState({}, '', '/');
    } else if (window.location.hash) {
      window.history.pushState({}, '', window.location.pathname || '/');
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
        />

        {(() => {
          const visibleSections = siteContent.sections.filter((s) => s.visible);
          const dividerAfter = new Set<SectionKey>(['team', 'treatments', 'nadi']);

          const renderSection = (key: SectionKey) => {
            switch (key) {
              case 'team':
                return (
                  <TeamSection
                    lang={lang}
                    founders={teamContent.founders}
                    doctors={teamContent.doctors}
                    festivalThemeId={effectiveMotifTheme}
                    showFestElements={showFestElements}
                    onSelectDoctorToBook={handleSelectDoctorToBook}
                  />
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
                    guideVideos={guideVideos}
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

        <DhanvantariChatbot
          lang={lang}
          config={mergedConfig}
          onBookTopic={handleBookTopic}
        />

        <OfflineIndicator lang={lang} />
      </div>
    </ErrorBoundary>
  );
}
