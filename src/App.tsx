import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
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
import type {
  AppointmentRecord,
  ClinicConfig,
  DoctorProfile,
  GalleryPhoto,
  Lang,
  PatientReview,
} from './types';
import {
  fetchPublicClinicConfig,
  subscribeApprovedReviews,
} from './utils/clinicFirestore';
import { getTodayISO, loadFromStorage, saveToStorage } from './utils/clinicHelpers';
import {
  DEFAULT_CUSTOM_THEME,
  applyCustomFestivalCssVars,
} from './utils/customThemeHelper';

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
  const [reviews, setReviews] = useState<PatientReview[]>(() =>
    loadFromStorage<PatientReview[]>(STORAGE_KEYS.reviews, INITIAL_REVIEWS)
  );
  const [appointments, setAppointments] = useState<AppointmentRecord[]>(() =>
    loadFromStorage<AppointmentRecord[]>(STORAGE_KEYS.appointments, [])
  );
  const [activeBookingId, setActiveBookingId] = useState<string | null>(() =>
    loadFromStorage<string | null>(STORAGE_KEYS.activeBooking, null)
  );
  const gallery: GalleryPhoto[] = INITIAL_GALLERY;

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

  useEffect(() => {
    const activeTheme = isAdminRoute
      ? 'default'
      : config.festivalTheme || 'default';
    document.documentElement.dataset.festival = activeTheme;
    applyCustomFestivalCssVars(
      !isAdminRoute && activeTheme === 'custom'
        ? config.customTheme || DEFAULT_CUSTOM_THEME
        : null
    );
  }, [config.festivalTheme, config.customTheme, isAdminRoute]);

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
            config={config}
            lang={lang}
            onConfigSaved={setConfig}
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

  const activeFestivalTheme = config.festivalTheme || 'default';
  const effectiveMotifTheme =
    activeFestivalTheme === 'custom'
      ? config.customTheme?.motifStyle || 'diwali'
      : activeFestivalTheme;
  const showFestElements =
    activeFestivalTheme !== 'default' && config.festivalElements !== false;

  return (
    <ErrorBoundary>
      <div className="relative min-h-screen w-full overflow-x-clip bg-[#fffcf6] text-[#143f34]">
        {showFestElements && (
          <FestivalAmbientLayer themeId={effectiveMotifTheme} />
        )}

        <HeaderHero
          lang={lang}
          onLangChange={setLang}
          config={config}
          onOpenDosha={handleOpenDosha}
          upcomingBooking={upcomingBooking}
          onViewTicket={handleViewTicket}
        />

        <TeamSection
          lang={lang}
          festivalThemeId={effectiveMotifTheme}
          showFestElements={showFestElements}
          onSelectDoctorToBook={handleSelectDoctorToBook}
        />

        {showFestElements && (
          <FestivalSectionDivider themeId={effectiveMotifTheme} />
        )}

        <TreatmentsSection
          lang={lang}
          festivalThemeId={effectiveMotifTheme}
          onBookTopic={handleBookTopic}
        />

        {showFestElements && (
          <FestivalSectionDivider themeId={effectiveMotifTheme} />
        )}

        <BookingSection
          lang={lang}
          config={config}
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

        <NadiParikshanSection
          lang={lang}
          festivalThemeId={effectiveMotifTheme}
          showFestElements={showFestElements}
        />

        {showFestElements && (
          <FestivalSectionDivider themeId={effectiveMotifTheme} />
        )}

        <WellnessToolsSection
          lang={lang}
          festivalThemeId={effectiveMotifTheme}
          activeTab={wellnessTab}
          onTabChange={setWellnessTab}
          onAttachDoshaToBooking={handleAttachDoshaToBooking}
          onBookWeightConsult={handleBookWeightConsult}
        />

        <ReviewsShowcaseSection
          lang={lang}
          reviews={reviews}
        />

        <GalleryFaqFooter
          lang={lang}
          config={config}
          gallery={gallery}
        />

        <DhanvantariChatbot
          lang={lang}
          config={config}
          onBookTopic={handleBookTopic}
        />

        <OfflineIndicator lang={lang} />
      </div>
    </ErrorBoundary>
  );
}
