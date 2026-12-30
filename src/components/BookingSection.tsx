import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CalendarOff,
  CheckCircle2,
  ExternalLink,
  FileDown,
  History,
  MapPin,
  MessageCircle,
  Trash2,
  X,
} from 'lucide-react';
import {
  CLINIC_ASSETS,
  DOCTORS,
  TREATMENTS,
  UI_STRINGS,
  pickText,
} from '../data/clinicData';
import { useBackButtonModal } from '../utils/useBackButtonModal';
import type {
  AppointmentRecord,
  ClinicConfig,
  ConsultationMode,
  DoctorProfile,
  Lang,
  TreatmentGuide,
} from '../types';
import {
  buildWhatsAppBookingUrl,
  formatDisplayDate,
  generateRefCode,
  getModeLabel,
  getTodayISO,
  openWhatsAppUrl,
} from '../utils/clinicHelpers';
import { submitBookingToFirestore } from '../utils/clinicFirestore';
import { trackMetaContact, trackMetaScheduleAndLead } from '../utils/metaPixel';
import {
  formatSessionLabel,
  formatShortDateIN,
  getBlockedDateInfo,
  getUpcomingBlockedDates,
} from '../utils/opdWorkflowHelpers';
import { FestivalMotif } from './FestivalMotif';

interface BookingSectionProps {
  lang: Lang;
  config: ClinicConfig;
  doctors?: DoctorProfile[];
  treatments?: TreatmentGuide[];
  selectedDoctorId: string;
  selectedTopic: string;
  attachedDosha: string;
  onClearDosha: () => void;
  appointments: AppointmentRecord[];
  activeBooking: AppointmentRecord | null;
  upcomingBooking: AppointmentRecord | null;
  onAddAppointment: (record: AppointmentRecord) => void;
  onSelectActiveBooking: (id: string | null) => void;
  onUpdateAppointmentStatus: (id: string, status: AppointmentRecord['status']) => void;
}

export const BookingSection: React.FC<BookingSectionProps> = ({
  lang,
  config,
  doctors,
  treatments,
  selectedDoctorId,
  selectedTopic,
  attachedDosha,
  onClearDosha,
  appointments,
  activeBooking,
  upcomingBooking,
  onAddAppointment,
  onSelectActiveBooking,
  onUpdateAppointmentStatus,
}) => {
  const activeDoctors = doctors && doctors.length > 0 ? doctors : DOCTORS;
  const activeTreatments = treatments && treatments.length > 0 ? treatments : TREATMENTS;
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [doctorId, setDoctorId] = useState(selectedDoctorId || '');
  const [topic, setTopic] = useState(selectedTopic || '');
  const [mode, setMode] = useState<ConsultationMode>('clinic');
  const [date, setDate] = useState(getTodayISO());
  const [whatsappTarget, setWhatsappTarget] = useState<'9537531791' | '9429621753'>('9537531791');
  const [hasReports, setHasReports] = useState(false);
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  useBackButtonModal(historyOpen, () => setHistoryOpen(false));
  const [pdfDownloading, setPdfDownloading] = useState(false);
  const [returnedFromWhatsApp, setReturnedFromWhatsApp] = useState(false);
  const leftForWhatsAppRef = useRef(false);

  const blockedInfo = getBlockedDateInfo(config, date);
  const upcomingClosures = getUpcomingBlockedDates(config, 14);

  const handleDownloadPdf = async (record: AppointmentRecord) => {
    if (pdfDownloading) return;
    setPdfDownloading(true);
    try {
      const { downloadTicketPdf } = await import('../utils/ticketPdf');
      await downloadTicketPdf(record, config, lang);
    } finally {
      setPdfDownloading(false);
    }
  };

  useEffect(() => {
    if (selectedDoctorId) setDoctorId(selectedDoctorId);
  }, [selectedDoctorId]);

  useEffect(() => {
    if (selectedTopic) setTopic(selectedTopic);
  }, [selectedTopic]);

  // Detect when user switches to WhatsApp and returns back to this webpage
  useEffect(() => {
    const handleReturn = () => {
      if (
        document.visibilityState === 'visible' &&
        leftForWhatsAppRef.current &&
        activeBooking
      ) {
        leftForWhatsAppRef.current = false;
        setReturnedFromWhatsApp(true);
      }
    };
    const handleBlur = () => {
      if (activeBooking?.whatsappSharedAt) {
        leftForWhatsAppRef.current = true;
      }
    };

    document.addEventListener('visibilitychange', handleReturn);
    window.addEventListener('focus', handleReturn);
    window.addEventListener('blur', handleBlur);
    return () => {
      document.removeEventListener('visibilitychange', handleReturn);
      window.removeEventListener('focus', handleReturn);
      window.removeEventListener('blur', handleBlur);
    };
  }, [activeBooking]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    if (blockedInfo.isFullDayClosed) {
      setFormError(
        lang === 'en'
          ? 'Clinic OPD is closed on the selected date. Please choose another date.'
          : lang === 'hi'
            ? 'चुनी गई तारीख पर क्लिनिक OPD बंद है। कृपया कोई अन्य तारीख चुनें।'
            : 'પસંદ કરેલ તારીખે ક્લિનિક OPD બંધ છે. કૃપા કરીને બીજી તારીખ પસંદ કરો.'
      );
      return;
    }
    const cleanName = name.trim();
    const cleanPhone = phone.replace(/\D/g, '');

    if (!cleanName) {
      setFormError(
        lang === 'en'
          ? 'Please enter your full name.'
          : lang === 'hi'
            ? 'कृपया अपना नाम दर्ज करें।'
            : 'કૃપા કરીને તમારું નામ લખો.'
      );
      return;
    }
    if (!/^[6-9][0-9]{9}$/.test(cleanPhone)) {
      setFormError(
        lang === 'en'
          ? 'Please enter a valid 10-digit Indian mobile number.'
          : lang === 'hi'
            ? 'कृपया सही 10 अंकों का मोबाइल नंबर दर्ज करें।'
            : 'કૃપા કરીને સાચો 10 અંકનો મોબાઇલ નંબર લખો.'
      );
      return;
    }
    setFormError('');
    setSubmitting(true);
    const matchedDoc = activeDoctors.find((d) => d.id === doctorId);
    const now = Date.now();
    const record: AppointmentRecord = {
      id: `apt_${now}_${Math.floor(1000 + Math.random() * 9000)}`,
      refCode: generateRefCode(),
      name: cleanName,
      phone: cleanPhone,
      doctorId,
      doctorName: matchedDoc ? pickText(matchedDoc.name, lang) : '',
      topic,
      mode,
      date,
      whatsappTarget,
      hasReports,
      doshaResult: attachedDosha || undefined,
      notes: notes.trim(),
      createdAt: now,
      whatsappSharedAt: now,
      status: 'confirmed',
    };

    try {
      await submitBookingToFirestore(record);
      trackMetaScheduleAndLead(record.id, config.fee);
      // Single-click flow: save ticket + open WhatsApp share immediately
      onAddAppointment(record);
      leftForWhatsAppRef.current = true;
      setReturnedFromWhatsApp(false);
      const waUrl = buildWhatsAppBookingUrl(record, lang);
      openWhatsAppUrl(waUrl);
    } catch {
      setFormError(
        lang === 'en'
          ? 'Could not save your booking request. Please check your internet connection and try again.'
          : lang === 'hi'
            ? 'आपकी बुकिंग सेव नहीं हो सकी। कृपया इंटरनेट कनेक्शन जांचकर पुनः प्रयास करें।'
            : 'તમારી બુકિંગ વિનંતી સાચવી શકાઈ નથી. કૃપા કરીને ઇન્ટરનેટ કનેક્શન તપાસીને ફરી પ્રયાસ કરો.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const rawThemeId = config.festivalTheme || 'default';
  const activeThemeId =
    rawThemeId === 'custom'
      ? config.customTheme?.motifStyle || 'diwali'
      : rawThemeId;
  const isFestivalActive = rawThemeId !== 'default';

  return (
    <section
      id="book"
      className="fest-section-pattern border-t border-[#dde6da] bg-[#e9efe7] px-4 py-9 md:px-8 md:py-11"
    >
      <div className="mx-auto grid max-w-[1220px] grid-cols-1 items-start gap-6 lg:grid-cols-[0.95fr_1.15fr] lg:gap-10">
        {/* Left Clinic & Doctor Info */}
        <div className="min-w-0">
          <h2 className="text-[clamp(1.65rem,3vw,2.45rem)] font-bold leading-tight text-[#143f34]">
            {pickText(UI_STRINGS.book.heading, lang)}
          </h2>

          {/* Signature Doctor Paired Emblem Cards */}
          <div className="mt-4 grid max-w-[420px] grid-cols-2 gap-3">
            <div className="fest-photo-frame overflow-hidden rounded-2xl border border-[#d6dfd2] bg-white p-1.5">
              <img
                src={CLINIC_ASSETS.chandrikaCard}
                alt="Dr. Chandrika Ladumor"
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="aspect-square w-full object-contain"
              />
            </div>
            <div className="fest-photo-frame overflow-hidden rounded-2xl border border-[#d6dfd2] bg-white p-1.5">
              <img
                src={CLINIC_ASSETS.feniCard}
                alt="Dr. Feni Mavani"
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="aspect-square w-full object-contain"
              />
            </div>
          </div>

          <p className="mt-3.5 max-w-md text-[15px] leading-relaxed text-[#39554a]">
            {pickText(UI_STRINGS.book.sub, lang)}
          </p>

          <div className="fest-card mt-4 space-y-2.5 rounded-2xl border border-[#d2dccf] bg-white/80 p-4">
            <p className="font-display text-lg font-bold text-[#143f34]">
              {config.clinicName}
            </p>
            <a
              href={config.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-start gap-2.5 text-sm leading-relaxed text-[#2e4c40] break-words hover:text-[#103e32]"
            >
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#a95512]" aria-hidden="true" />
              <span className="min-w-0">
                <span lang="en">{config.addressEn}</span>{' '}
                <span className="font-semibold text-[#8c440e] underline underline-offset-4">
                  {pickText(UI_STRINGS.hero.mapLink, lang)} ↗
                </span>
              </span>
            </a>

            <div className="border-t border-[#e1e7de] pt-3 text-sm text-[#355348]">
              <p className="font-semibold text-[#143f34]">
                {pickText(UI_STRINGS.hero.hoursTitle, lang)}
              </p>
              <p className="mt-1 tabular-nums">
                {pickText(UI_STRINGS.hero.morning, lang)} ·{' '}
                {pickText(UI_STRINGS.hero.evening, lang)}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 border-t border-[#e1e7de] pt-3 text-sm font-semibold tabular-nums">
              <a
                href={`tel:+91${config.primaryPhone}`}
                onClick={() => trackMetaContact('phone_call')}
                className="text-[#155340] underline underline-offset-4"
              >
                {config.primaryPhone}
              </a>
              <a
                href={`tel:+91${config.secondaryPhone}`}
                onClick={() => trackMetaContact('phone_call')}
                className="text-[#155340] underline underline-offset-4"
              >
                {config.secondaryPhone}
              </a>
            </div>
          </div>

          {appointments.length > 0 && (
            <button
              type="button"
              onClick={() => setHistoryOpen(true)}
              className="fest-outline-btn mt-4 inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#b9c7b6] bg-white px-4 py-2 text-sm font-semibold text-[#143f34] hover:border-[#155340]"
            >
              <History className="h-4 w-4" aria-hidden="true" />
              {pickText(UI_STRINGS.book.historyBtn, lang)} ({appointments.length})
            </button>
          )}
        </div>

        {/* Right Smart Booking Form OR Confirmed Digital Ticket */}
        <div className="fest-card min-w-0 rounded-2xl border border-[#d6dfd2] bg-white p-4 sm:p-6">
          {activeBooking && activeBooking.status !== 'cancelled' ? (
            <div className="space-y-4">
              {/* Confirmed Slot Banner */}
              <div className="rounded-xl border border-[#b8dac3] bg-[#edf8f0] p-4">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-7 w-7 shrink-0 text-[#155340]" aria-hidden="true" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-lg font-bold text-[#143f34] sm:text-xl">
                        {lang === 'en'
                          ? 'Your Appointment Is Booked!'
                          : lang === 'hi'
                            ? 'आपका अपॉइंटमेंट बुक हो गया है!'
                            : 'તમારી એપોઇન્ટમેન્ટ બુક થઈ ગઈ છે!'}
                      </h3>
                      <span className="rounded-md bg-[#155340] px-2.5 py-0.5 text-xs font-semibold text-white">
                        {lang === 'en' ? 'Confirmed' : lang === 'hi' ? 'बुक हो गया' : 'બુક થયેલ'}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-[#2c5243]">
                      {returnedFromWhatsApp
                        ? lang === 'en'
                          ? `Welcome back! Ticket ${activeBooking.refCode} for ${formatDisplayDate(activeBooking.date)} is saved. Our clinic team will confirm your exact time on WhatsApp or call.`
                          : lang === 'hi'
                            ? `वापस आने के लिए धन्यवाद! आपका टिकट ${activeBooking.refCode} (${formatDisplayDate(activeBooking.date)}) सेव हो गया है। क्लिनिक टीम WhatsApp या कॉल पर समय की पुष्टि करेगी।`
                            : `પાછા આવવા બદલ આભાર! તમારી ટિકિટ ${activeBooking.refCode} (${formatDisplayDate(activeBooking.date)}) અહીં સુરક્ષિત છે. ક્લિનિક ટીમ WhatsApp અથવા કૉલ દ્વારા સમય કન્ફર્મ કરશે.`
                        : lang === 'en'
                          ? `Ticket ${activeBooking.refCode} is generated and shared to WhatsApp. Our clinic team will confirm your consultation time shortly.`
                          : lang === 'hi'
                            ? `टिकट ${activeBooking.refCode} बन गया है और WhatsApp पर शेयर किया गया है। क्लिनिक टीम जल्द ही आपका समय कन्फर्म करेगी।`
                            : `ટિકિટ ${activeBooking.refCode} બની ગઈ છે અને WhatsApp પર મેસેજ શેર થઈ ગયો છે. ક્લિનિક ટીમ ટૂંક સમયમાં તમારો મુલાકાત સમય કન્ફર્મ કરશે.`}
                    </p>
                  </div>
                </div>
              </div>

              {/* Ticket Slip Details */}
              <div className="rounded-xl border border-dashed border-[#c9b996] bg-[#fbf8f0] p-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#e6decb] pb-2.5 text-xs">
                  <span className="font-semibold uppercase tracking-wide text-[#5a7165]">
                    {lang === 'en' ? 'Appointment Ticket' : lang === 'hi' ? 'अपॉइंटमेंट टिकट' : 'એપોઇન્ટમેન્ટ ટિકિટ'}
                  </span>
                  <span className="font-bold text-[#a95512] tabular-nums">
                    Ref: {activeBooking.refCode}
                  </span>
                </div>

                <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-xs text-[#64786c]">
                      {lang === 'en' ? 'Patient Name' : lang === 'hi' ? 'रोगी का नाम' : 'દર્દીનું નામ'}
                    </dt>
                    <dd className="font-semibold text-[#143f34]">{activeBooking.name}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#64786c]">
                      {lang === 'en' ? 'Mobile Number' : lang === 'hi' ? 'मोबाइल नंबर' : 'મોબાઇલ નંબર'}
                    </dt>
                    <dd className="font-semibold text-[#143f34] tabular-nums">{activeBooking.phone}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#64786c]">
                      {lang === 'en' ? 'Preferred Date' : lang === 'hi' ? 'मुलाकात की तारीख' : 'મુલાકાતની તારીખ'}
                    </dt>
                    <dd className="font-semibold text-[#155340] tabular-nums">
                      {formatDisplayDate(activeBooking.date)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#64786c]">
                      {lang === 'en' ? 'Consultation Mode' : lang === 'hi' ? 'परामर्श प्रकार' : 'મુલાકાતનો પ્રકાર'}
                    </dt>
                    <dd className="font-semibold text-[#143f34]">
                      {getModeLabel(activeBooking.mode, lang)}
                    </dd>
                  </div>
                  {activeBooking.doctorName && (
                    <div>
                      <dt className="text-xs text-[#64786c]">
                        {lang === 'en' ? 'Doctor' : lang === 'hi' ? 'डॉक्टर' : 'ડૉક્ટર'}
                      </dt>
                      <dd className="font-semibold text-[#143f34]">{activeBooking.doctorName}</dd>
                    </div>
                  )}
                  {activeBooking.topic && (
                    <div>
                      <dt className="text-xs text-[#64786c]">
                        {lang === 'en' ? 'Concern' : lang === 'hi' ? 'समस्या' : 'સલાહનો વિષય'}
                      </dt>
                      <dd className="font-semibold text-[#143f34]">{activeBooking.topic}</dd>
                    </div>
                  )}
                  {activeBooking.notes && (
                    <div className="sm:col-span-2">
                      <dt className="text-xs text-[#64786c]">
                        {lang === 'en' ? 'Notes' : lang === 'hi' ? 'विवरण' : 'નોંધ'}
                      </dt>
                      <dd className="text-sm text-[#355348]">{activeBooking.notes}</dd>
                    </div>
                  )}
                </dl>

                <div className="mt-3 border-t border-[#e6decb] pt-2.5 text-xs font-medium text-[#5a7165]">
                  {lang === 'en'
                    ? `Consultation Fee: ₹${config.fee}`
                    : lang === 'hi'
                      ? `परामर्श शुल्क: ₹${config.fee}`
                      : `કન્સલ્ટેશન ફી: ₹${config.fee}`}
                </div>
              </div>

              {/* Ticket Actions */}
              <div className="flex flex-col gap-2.5 sm:flex-row">
                <button
                  type="button"
                  disabled={pdfDownloading}
                  onClick={() => handleDownloadPdf(activeBooking)}
                  className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#a95512] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#8c440e] disabled:opacity-60"
                >
                  <FileDown className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {pdfDownloading
                    ? lang === 'en'
                      ? 'Preparing PDF...'
                      : lang === 'hi'
                        ? 'PDF बन रही है...'
                        : 'PDF બની રહી છે...'
                    : lang === 'en'
                      ? 'Download Ticket PDF'
                      : lang === 'hi'
                        ? 'टिकट PDF डाउनलोड करें'
                        : 'ટિકિટ PDF ડાઉનલોડ કરો'}
                </button>

                <a
                  href={buildWhatsAppBookingUrl(activeBooking, lang)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    leftForWhatsAppRef.current = true;
                    trackMetaContact('booking_whatsapp', `wa_${activeBooking.id}`);
                  }}
                  className="fest-cta-btn inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#155340] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#103e32]"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {lang === 'en'
                    ? 'Resend on WhatsApp'
                    : lang === 'hi'
                      ? 'WhatsApp पर भेजें'
                      : 'WhatsApp પર મોકલો'}
                  <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </a>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e8e3d6] pt-3">
                <button
                  type="button"
                  onClick={() => {
                    onSelectActiveBooking(null);
                    setReturnedFromWhatsApp(false);
                    setNotes('');
                  }}
                  className="text-sm font-semibold text-[#155340] underline underline-offset-4 hover:text-[#103e32]"
                >
                  {lang === 'en'
                    ? '+ Book another appointment'
                    : lang === 'hi'
                      ? '+ दूसरा अपॉइंटमेंट बुक करें'
                      : '+ બીજી એપોઇન્ટમેન્ટ બુક કરો'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onUpdateAppointmentStatus(activeBooking.id, 'cancelled');
                    onSelectActiveBooking(null);
                    setReturnedFromWhatsApp(false);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#8f2d14] hover:underline"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  {lang === 'en' ? 'Cancel this booking' : lang === 'hi' ? 'यह बुकिंग रद्द करें' : 'આ બુકિંગ રદ કરો'}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
              {upcomingBooking && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#b8dac3] bg-[#edf8f0] px-3.5 py-2.5 text-xs text-[#143f34]">
                  <span className="flex items-center gap-1.5 font-medium">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#155340]" aria-hidden="true" />
                    {lang === 'en'
                      ? `Booked date: ${formatDisplayDate(upcomingBooking.date)} (${upcomingBooking.refCode})`
                      : lang === 'hi'
                        ? `बुक तारीख: ${formatDisplayDate(upcomingBooking.date)} (${upcomingBooking.refCode})`
                        : `બુક કરેલ તારીખ: ${formatDisplayDate(upcomingBooking.date)} (${upcomingBooking.refCode})`}
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectActiveBooking(upcomingBooking.id)}
                    className="font-semibold text-[#155340] underline underline-offset-4"
                  >
                    {lang === 'en' ? 'View Ticket' : lang === 'hi' ? 'टिकट देखें' : 'ટિકિટ જુઓ'}
                  </button>
                </div>
              )}

              {attachedDosha && (
                <div className="flex items-center justify-between gap-2 rounded-xl border border-[#d6dfd2] bg-[#f3f7f1] px-3.5 py-2.5 text-xs text-[#143f34]">
                  <span>
                    <strong>Dosha:</strong> {attachedDosha}
                  </span>
                  <button
                    type="button"
                    onClick={onClearDosha}
                    aria-label="Remove dosha note"
                    className="rounded p-1 hover:bg-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block text-sm font-medium text-[#143f34]">
                  {lang === 'en' ? 'Your Name *' : lang === 'hi' ? 'आपका नाम *' : 'તમારું નામ *'}
                  <input
                    type="text"
                    required
                    maxLength={60}
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={
                      lang === 'en' ? 'Full name' : lang === 'hi' ? 'पूरा नाम' : 'પૂરું નામ'
                    }
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#bdcec3] bg-white px-3.5 text-[15px] text-[#143f34] focus:border-[#155340] focus:outline-none"
                  />
                </label>

                <label className="block text-sm font-medium text-[#143f34]">
                  {lang === 'en' ? 'Mobile Number *' : lang === 'hi' ? 'मोबाइल नंबर *' : 'મોબાઇલ નંબર *'}
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    placeholder={
                      lang === 'en' ? '10-digit number' : lang === 'hi' ? '10 अंकों का नंबर' : '10 અંકનો નંબર'
                    }
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#bdcec3] bg-white px-3.5 text-[15px] text-[#143f34] tabular-nums focus:border-[#155340] focus:outline-none"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block text-sm font-medium text-[#143f34]">
                  {lang === 'en'
                    ? 'Preferred Doctor'
                    : lang === 'hi'
                      ? 'डॉक्टर चुनें (वैकल्पिक)'
                      : 'ડૉક્ટર પસંદ કરો (વૈકલ્પિક)'}
                  <select
                    value={doctorId}
                    onChange={(e) => setDoctorId(e.target.value)}
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#bdcec3] bg-white px-3 text-[15px] text-[#143f34] focus:border-[#155340] focus:outline-none"
                  >
                    <option value="">
                      {lang === 'en' ? 'Any Doctor' : lang === 'hi' ? 'कोई भी डॉक्टर' : 'કોઈ પણ ડૉક્ટર'}
                    </option>
                    {activeDoctors.map((d) => (
                      <option key={d.id} value={d.id}>
                        {pickText(d.name, lang)}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block text-sm font-medium text-[#143f34]">
                  {lang === 'en'
                    ? 'Consultation Topic'
                    : lang === 'hi'
                      ? 'सलाह का विषय'
                      : 'સલાહનો વિષય (વૈકલ્પિક)'}
                  <select
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#bdcec3] bg-white px-3 text-[15px] text-[#143f34] focus:border-[#155340] focus:outline-none"
                  >
                    <option value="">
                      {lang === 'en' ? 'Select topic' : lang === 'hi' ? 'विषय चुनें' : 'વિષય પસંદ કરો'}
                    </option>
                    {activeTreatments.map((t) => (
                      <option key={t.id} value={pickText(t.title, lang)}>
                        {pickText(t.title, lang)}
                      </option>
                    ))}
                    <option value={lang === 'en' ? 'Other' : lang === 'hi' ? 'अन्य' : 'અન્ય'}>
                      {lang === 'en' ? 'Other' : lang === 'hi' ? 'अन्य' : 'અન્ય'}
                    </option>
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block text-sm font-medium text-[#143f34]">
                  {lang === 'en' ? 'Consultation Mode' : lang === 'hi' ? 'मुलाकात का प्रकार' : 'મુલાકાતનો પ્રકાર'}
                  <select
                    value={mode}
                    onChange={(e) => setMode(e.target.value as ConsultationMode)}
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#bdcec3] bg-white px-3 text-[15px] text-[#143f34] focus:border-[#155340] focus:outline-none"
                  >
                    <option value="clinic">{getModeLabel('clinic', lang)}</option>
                    <option value="online">{getModeLabel('online', lang)}</option>
                    <option value="call">{getModeLabel('call', lang)}</option>
                  </select>
                </label>

                <label className="block text-sm font-medium text-[#143f34]">
                  {lang === 'en' ? 'Preferred Date' : lang === 'hi' ? 'तारीख चुनें' : 'મુલાકાતની તારીખ'}
                  <input
                    type="date"
                    min={getTodayISO()}
                    value={date}
                    onChange={(e) => {
                      setDate(e.target.value);
                      setFormError('');
                    }}
                    className={`mt-1.5 min-h-[44px] w-full rounded-xl border bg-white px-3 text-[15px] text-[#143f34] tabular-nums focus:outline-none ${
                      blockedInfo.isFullDayClosed
                        ? 'border-[#c45b3e] focus:border-[#8f2d14]'
                        : blockedInfo.rules.length > 0
                          ? 'border-[#d49635] focus:border-[#8c440e]'
                          : 'border-[#bdcec3] focus:border-[#155340]'
                    }`}
                  />
                </label>
              </div>

              {blockedInfo.isFullDayClosed && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-[#e5c2b8] bg-[#fbece7] px-3.5 py-3 text-xs leading-relaxed text-[#8f2d14]"
                >
                  <CalendarOff className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <div>
                    <p className="font-bold">
                      {lang === 'en'
                        ? `OPD Closed on ${formatShortDateIN(date)}`
                        : lang === 'hi'
                          ? `${formatShortDateIN(date)} को OPD बंद है`
                          : `${formatShortDateIN(date)} ના રોજ OPD બંધ છે`}
                    </p>
                    <p className="mt-0.5">
                      {blockedInfo.primaryReason
                        ? `${blockedInfo.primaryReason}. `
                        : ''}
                      {lang === 'en'
                        ? 'Please select another date to book your appointment.'
                        : lang === 'hi'
                          ? 'कृपया अपॉइंटमेंट बुक करने के लिए दूसरी तारीख चुनें।'
                          : 'કૃપા કરીને એપોઇન્ટમેન્ટ બુક કરવા માટે બીજી તારીખ પસંદ કરો.'}
                    </p>
                  </div>
                </div>
              )}

              {!blockedInfo.isFullDayClosed && blockedInfo.rules.length > 0 && (
                <div
                  role="status"
                  className="flex items-start gap-2.5 rounded-xl border border-[#ead29d] bg-[#fff8e7] px-3.5 py-3 text-xs leading-relaxed text-[#7c450d]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <div>
                    <p className="font-bold">
                      {blockedInfo.isMorningClosed && blockedInfo.isEveningClosed
                        ? lang === 'en'
                          ? 'Both Morning & Evening OPD closed'
                          : lang === 'hi'
                            ? 'सुबह और शाम दोनों OPD बंद'
                            : 'સવાર અને સાંજ બંને OPD બંધ'
                        : blockedInfo.isMorningClosed
                          ? lang === 'en'
                            ? `Morning OPD closed (${config.morningStart}–${config.morningEnd}) · Evening OPD open`
                            : lang === 'hi'
                              ? `सुबह की OPD बंद (${config.morningStart}–${config.morningEnd}) · शाम की OPD खुली`
                              : `સવારની OPD બંધ (${config.morningStart}–${config.morningEnd}) · સાંજની OPD ચાલુ`
                          : lang === 'en'
                            ? `Evening OPD closed (${config.eveningStart}–${config.eveningEnd}) · Morning OPD open`
                            : lang === 'hi'
                              ? `शाम की OPD बंद (${config.eveningStart}–${config.eveningEnd}) · सुबह की OPD खुली`
                              : `સાંજની OPD બંધ (${config.eveningStart}–${config.eveningEnd}) · સવારની OPD ચાલુ`}
                    </p>
                    {blockedInfo.primaryReason && (
                      <p className="mt-0.5">{blockedInfo.primaryReason}</p>
                    )}
                  </div>
                </div>
              )}

              {upcomingClosures.length > 0 && blockedInfo.rules.length === 0 && (
                <p className="text-[11px] leading-relaxed text-[#6b5324]">
                  {lang === 'en'
                    ? 'Upcoming clinic closure: '
                    : lang === 'hi'
                      ? 'आगामी क्लिनिक अवकाश: '
                      : 'આગામી OPD રજા/ફેરફાર: '}
                  <span className="font-semibold tabular-nums">
                    {upcomingClosures
                      .slice(0, 2)
                      .map((r) => `${formatShortDateIN(r.date)} (${formatSessionLabel(r.session, lang)})`)
                      .join(' · ')}
                  </span>
                </p>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block text-sm font-medium text-[#143f34]">
                  {lang === 'en'
                    ? 'Clinic WhatsApp Number'
                    : lang === 'hi'
                      ? 'क्लिनिक WhatsApp नंबर'
                      : 'ક્લિનિકનો WhatsApp નંબર'}
                  <select
                    value={whatsappTarget}
                    onChange={(e) =>
                      setWhatsappTarget(e.target.value as '9537531791' | '9429621753')
                    }
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#bdcec3] bg-white px-3 text-[15px] text-[#143f34] tabular-nums focus:border-[#155340] focus:outline-none"
                  >
                    <option value="9537531791">{config.primaryPhone}</option>
                    <option value="9429621753">{config.secondaryPhone}</option>
                  </select>
                </label>

                <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 self-end rounded-xl border border-[#dce4db] bg-[#f6f9f4] px-3.5 py-2 text-sm text-[#2c4a3f]">
                  <input
                    type="checkbox"
                    checked={hasReports}
                    onChange={(e) => setHasReports(e.target.checked)}
                    className="h-4 w-4 accent-[#155340]"
                  />
                  <span>
                    {lang === 'en'
                      ? 'I have previous reports'
                      : lang === 'hi'
                        ? 'मेरे पास पुरानी रिपोर्ट हैं'
                        : 'મારી પાસે જૂના રિપોર્ટ છે'}
                  </span>
                </label>
              </div>

              <label className="block text-sm font-medium text-[#143f34]">
                {lang === 'en'
                  ? 'Brief note (optional)'
                  : lang === 'hi'
                    ? 'संक्षिप्त विवरण (वैकल्पिक)'
                    : 'વધુ વિગત (વૈકલ્પિક)'}
                <textarea
                  rows={2}
                  maxLength={240}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={
                    lang === 'en'
                      ? 'Duration of concern or other details...'
                      : lang === 'hi'
                        ? 'समस्या की अवधि या अन्य विवरण...'
                        : 'તકલીફ કેટલા સમયથી છે અથવા અન્ય નોંધ...'
                  }
                  className="mt-1.5 w-full rounded-xl border border-[#bdcec3] bg-white px-3.5 py-2.5 text-sm text-[#143f34] focus:border-[#155340] focus:outline-none"
                />
              </label>

              {formError && (
                <p role="alert" className="rounded-lg bg-[#fbece7] px-3.5 py-2.5 text-sm font-medium text-[#8f2d14]">
                  {formError}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting || blockedInfo.isFullDayClosed}
                className="fest-cta-btn inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-[#155340] px-6 py-3 text-[15px] font-semibold text-white transition-colors hover:bg-[#103e32] disabled:cursor-not-allowed disabled:opacity-55"
              >
                {isFestivalActive && !blockedInfo.isFullDayClosed && (
                  <FestivalMotif
                    themeId={activeThemeId}
                    className="h-4 w-4 shrink-0 text-[#fde68a]"
                  />
                )}
                {blockedInfo.isFullDayClosed ? (
                  <CalendarOff className="h-4 w-4 shrink-0" aria-hidden="true" />
                ) : (
                  <Calendar className="h-4 w-4 shrink-0" aria-hidden="true" />
                )}
                {blockedInfo.isFullDayClosed
                  ? lang === 'en'
                    ? 'OPD Closed — Choose Another Date'
                    : lang === 'hi'
                      ? 'OPD बंद — दूसरी तारीख चुनें'
                      : 'OPD બંધ — બીજી તારીખ પસંદ કરો'
                  : submitting
                    ? lang === 'en'
                      ? 'Booking...'
                      : lang === 'hi'
                        ? 'बुक हो रहा है...'
                        : 'બુક થઈ રહ્યું છે...'
                    : lang === 'en'
                      ? 'Book Appointment & Send on WhatsApp'
                      : lang === 'hi'
                        ? 'अपॉइंटमेंट बुक करें और WhatsApp पर भेजें'
                        : 'એપોઇન્ટમેન્ટ બુક કરો અને WhatsApp પર મોકલો'}
              </button>

              <p className="text-xs leading-relaxed text-[#52685a]">
                {lang === 'en'
                  ? 'One click generates your ticket and opens WhatsApp. Our clinic team will confirm your exact consultation time.'
                  : lang === 'hi'
                    ? 'एक क्लिक करते ही आपका टिकट बन जाएगा और WhatsApp खुलेगा। क्लिनिक टीम आपका समय कन्फर्म करेगी।'
                    : 'એક ક્લિક કરતા જ તમારી ટિકિટ બની જશે અને WhatsAppમાં મેસેજ ખૂલી જશે. ક્લિનિક ટીમ તમારો ચોક્કસ સમય કન્ફર્મ કરશે.'}
              </p>
            </form>
          )}
        </div>
      </div>

      {/* Patient Saved Bookings Drawer Modal */}
      {historyOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setHistoryOpen(false)}
        >
          <div
            className="modal-enter relative max-h-[82vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-[#fffcf6] p-6 text-[#143f34]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#e5dac2] pb-3.5">
              <h3 className="text-lg font-bold">
                {pickText(UI_STRINGS.book.historyBtn, lang)}
              </h3>
              <button
                type="button"
                onClick={() => setHistoryOpen(false)}
                aria-label="Close"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full hover:bg-[#f1e9d8]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {appointments.map((apt) => (
                <div
                  key={apt.id}
                  className="rounded-xl border border-[#e3d9c3] bg-white p-4 text-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-[#143f34] tabular-nums">
                      {apt.refCode} · {apt.name}
                    </span>
                    <span
                      className={`text-xs font-semibold ${
                        apt.status === 'cancelled' ? 'text-[#8f2d14]' : 'text-[#155340]'
                      }`}
                    >
                      {apt.status === 'confirmed'
                        ? lang === 'en' ? 'Confirmed' : lang === 'hi' ? 'बुक हो गया' : 'બુક થયેલ'
                        : apt.status === 'cancelled'
                          ? lang === 'en' ? 'Cancelled' : lang === 'hi' ? 'रद्द' : 'રદ'
                          : apt.status === 'completed'
                            ? lang === 'en' ? 'Completed' : lang === 'hi' ? 'पूर्ण' : 'પૂર્ણ'
                            : lang === 'en' ? 'Booked' : lang === 'hi' ? 'बुक' : 'બુક'}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#4f675b] tabular-nums">
                    {formatDisplayDate(apt.date)} · {getModeLabel(apt.mode, lang)}
                    {apt.topic ? ` · ${apt.topic}` : ''}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-4">
                    {apt.status !== 'cancelled' && (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            onSelectActiveBooking(apt.id);
                            setHistoryOpen(false);
                          }}
                          className="text-xs font-semibold text-[#8c440e] underline underline-offset-4"
                        >
                          {lang === 'en' ? 'View Ticket' : lang === 'hi' ? 'टिकट देखें' : 'ટિકિટ જુઓ'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDownloadPdf(apt)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#155340] underline underline-offset-4"
                        >
                          <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
                          PDF
                        </button>
                      </>
                    )}
                    <a
                      href={buildWhatsAppBookingUrl(apt, lang)}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackMetaContact('booking_whatsapp', `wa_${apt.id}`)}
                      className="text-xs font-semibold text-[#155340] underline underline-offset-4"
                    >
                      WhatsApp ↗
                    </a>
                    {apt.status !== 'cancelled' && (
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateAppointmentStatus(apt.id, 'cancelled');
                          if (activeBooking?.id === apt.id) {
                            onSelectActiveBooking(null);
                          }
                        }}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#8f2d14] hover:underline"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        {lang === 'en' ? 'Cancel' : lang === 'hi' ? 'रद्द करें' : 'રદ કરો'}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
