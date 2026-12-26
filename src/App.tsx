import React, { useEffect, useMemo, useState } from 'react';
import { HeaderHero } from './components/HeaderHero';
import { TeamSection } from './components/TeamSection';
import { TreatmentsSection } from './components/TreatmentsSection';
import { NadiParikshanSection } from './components/NadiParikshanSection';
import { WellnessToolsSection } from './components/WellnessToolsSection';
import { BookingSection } from './components/BookingSection';
import { ReviewsShowcaseSection } from './components/ReviewsShowcaseSection';
import { GalleryFaqFooter } from './components/GalleryFaqFooter';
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
import { getTodayISO, loadFromStorage, saveToStorage } from './utils/clinicHelpers';

const STORAGE_KEYS = {
  lang: 'sunshine_ayurveda_lang_v1',
  config: 'sunshine_ayurveda_config_v1',
  reviews: 'sunshine_ayurveda_reviews_v1',
  appointments: 'sunshine_ayurveda_appointments_v1',
  activeBooking: 'sunshine_ayurveda_active_booking_v1',
  gallery: 'sunshine_ayurveda_gallery_v1',
};

export default function App() {
  const [lang, setLang] = useState<Lang>(() =>
    loadFromStorage<Lang>(STORAGE_KEYS.lang, 'gu')
  );
  const [config] = useState<ClinicConfig>(DEFAULT_CLINIC_CONFIG);
  const [reviews, setReviews] = useState<PatientReview[]>(() =>
    loadFromStorage<PatientReview[]>(STORAGE_KEYS.reviews, INITIAL_REVIEWS)
  );
  const [appointments, setAppointments] = useState<AppointmentRecord[]>(() =>
    loadFromStorage<AppointmentRecord[]>(STORAGE_KEYS.appointments, [])
  );
  const [activeBookingId, setActiveBookingId] = useState<string | null>(() =>
    loadFromStorage<string | null>(STORAGE_KEYS.activeBooking, null)
  );
  const [gallery] = useState<GalleryPhoto[]>(() =>
    loadFromStorage<GalleryPhoto[]>(STORAGE_KEYS.gallery, INITIAL_GALLERY)
  );

  const [wellnessTab, setWellnessTab] = useState<'dosha' | 'bmi'>('dosha');
  const [selectedDoctorId, setSelectedDoctorId] = useState('');
  const [selectedTopic, setSelectedTopic] = useState('');
  const [attachedDosha, setAttachedDosha] = useState('');

  useEffect(() => {
    document.documentElement.lang = lang;
    saveToStorage(STORAGE_KEYS.lang, lang);
  }, [lang]);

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

  const handleSubmitReview = (review: PatientReview) => {
    setReviews((prev) => [review, ...prev]);
  };

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[#fffcf6] text-[#143f34]">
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
        onSelectDoctorToBook={handleSelectDoctorToBook}
      />

      <TreatmentsSection lang={lang} onBookTopic={handleBookTopic} />

      <NadiParikshanSection lang={lang} />

      <WellnessToolsSection
        lang={lang}
        activeTab={wellnessTab}
        onTabChange={setWellnessTab}
        onAttachDoshaToBooking={handleAttachDoshaToBooking}
        onBookWeightConsult={handleBookWeightConsult}
      />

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

      <ReviewsShowcaseSection
        lang={lang}
        reviews={reviews}
        onSubmitReview={handleSubmitReview}
      />

      <GalleryFaqFooter
        lang={lang}
        config={config}
        gallery={gallery}
      />
    </div>
  );
}
