import React, { useEffect, useState } from 'react';
import { HeaderHero } from './components/HeaderHero';
import { TeamSection } from './components/TeamSection';
import { TreatmentsSection } from './components/TreatmentsSection';
import { NadiParikshanSection } from './components/NadiParikshanSection';
import { WellnessToolsSection } from './components/WellnessToolsSection';
import { BookingSection } from './components/BookingSection';
import { ReviewsShowcaseSection } from './components/ReviewsShowcaseSection';
import { GalleryFaqFooter } from './components/GalleryFaqFooter';
import { ClinicStudioModal } from './components/ClinicStudioModal';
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
import { loadFromStorage, saveToStorage } from './utils/clinicHelpers';

const STORAGE_KEYS = {
  lang: 'sunshine_ayurveda_lang_v1',
  config: 'sunshine_ayurveda_config_v1',
  reviews: 'sunshine_ayurveda_reviews_v1',
  appointments: 'sunshine_ayurveda_appointments_v1',
  gallery: 'sunshine_ayurveda_gallery_v1',
};

export default function App() {
  const [lang, setLang] = useState<Lang>(() =>
    loadFromStorage<Lang>(STORAGE_KEYS.lang, 'gu')
  );
  const [config, setConfig] = useState<ClinicConfig>(() =>
    loadFromStorage<ClinicConfig>(STORAGE_KEYS.config, DEFAULT_CLINIC_CONFIG)
  );
  const [reviews, setReviews] = useState<PatientReview[]>(() =>
    loadFromStorage<PatientReview[]>(STORAGE_KEYS.reviews, INITIAL_REVIEWS)
  );
  const [appointments, setAppointments] = useState<AppointmentRecord[]>(() =>
    loadFromStorage<AppointmentRecord[]>(STORAGE_KEYS.appointments, [])
  );
  const [gallery, setGallery] = useState<GalleryPhoto[]>(() =>
    loadFromStorage<GalleryPhoto[]>(STORAGE_KEYS.gallery, INITIAL_GALLERY)
  );

  const [wellnessTab, setWellnessTab] = useState<'dosha' | 'bmi'>('dosha');
  const [selectedDoctorId, setSelectedDoctorId] = useState('');
  const [selectedTopic, setSelectedTopic] = useState('');
  const [attachedDosha, setAttachedDosha] = useState('');
  const [studioOpen, setStudioOpen] = useState(false);

  useEffect(() => {
    document.documentElement.lang = lang;
    saveToStorage(STORAGE_KEYS.lang, lang);
  }, [lang]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.config, config);
  }, [config]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.reviews, reviews);
  }, [reviews]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.appointments, appointments);
  }, [appointments]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.gallery, gallery);
  }, [gallery]);

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSelectDoctorToBook = (doctor: DoctorProfile) => {
    setSelectedDoctorId(doctor.id);
    scrollToSection('book');
  };

  const handleBookTopic = (topicTitle: string) => {
    setSelectedTopic(topicTitle);
    scrollToSection('book');
  };

  const handleAttachDoshaToBooking = (summaryText: string) => {
    setAttachedDosha(summaryText);
    scrollToSection('book');
  };

  const handleBookWeightConsult = () => {
    setSelectedTopic(
      pickText(
        { gu: 'વજન નિયંત્રણ', en: 'Weight Management', hi: 'वजन नियंत्रण' },
        lang
      )
    );
    scrollToSection('book');
  };

  const handleOpenDosha = () => {
    setWellnessTab('dosha');
    scrollToSection('wellness');
  };

  const handleAddAppointment = (record: AppointmentRecord) => {
    setAppointments((prev) => [record, ...prev]);
  };

  const handleUpdateAppointmentStatus = (
    id: string,
    status: AppointmentRecord['status']
  ) => {
    setAppointments((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status } : a))
    );
  };

  const handleSubmitReview = (review: PatientReview) => {
    setReviews((prev) => [review, ...prev]);
  };

  const handleToggleReviewApproval = (id: string) => {
    setReviews((prev) =>
      prev.map((r) => (r.id === id ? { ...r, approved: !r.approved } : r))
    );
  };

  const handleDeleteReview = (id: string) => {
    setReviews((prev) => prev.filter((r) => r.id !== id));
  };

  const handleAddGalleryPhoto = (photo: GalleryPhoto) => {
    setGallery((prev) => [photo, ...prev]);
  };

  const handleDeleteGalleryPhoto = (id: string) => {
    setGallery((prev) => prev.filter((g) => g.id !== id));
  };

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[#fffcf6] text-[#143f34]">
      <HeaderHero
        lang={lang}
        onLangChange={setLang}
        config={config}
        onOpenDosha={handleOpenDosha}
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
        onAddAppointment={handleAddAppointment}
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
        onOpenStudio={() => setStudioOpen(true)}
      />

      <ClinicStudioModal
        open={studioOpen}
        onClose={() => setStudioOpen(false)}
        lang={lang}
        config={config}
        onUpdateConfig={setConfig}
        reviews={reviews}
        onToggleReviewApproval={handleToggleReviewApproval}
        onDeleteReview={handleDeleteReview}
        appointments={appointments}
        onUpdateAppointmentStatus={handleUpdateAppointmentStatus}
        gallery={gallery}
        onAddGalleryPhoto={handleAddGalleryPhoto}
        onDeleteGalleryPhoto={handleDeleteGalleryPhoto}
      />
    </div>
  );
}
