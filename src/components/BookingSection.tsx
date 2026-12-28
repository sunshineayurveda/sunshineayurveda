import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Clock,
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
  TIME_SLOTS,
  TREATMENTS,
  UI_STRINGS,
  pickText,
} from '../data/clinicData';
import { useBackButtonModal } from '../utils/useBackButtonModal';
import type {
  AppointmentRecord,
  ClinicConfig,
  ConsultationMode,
  Lang,
} from '../types';
import {
  buildWhatsAppBookingUrl,
  format12Hour,
  formatDisplayDate,
  generateRefCode,
  getModeLabel,
  getTodayISO,
  openWhatsAppUrl,
} from '../utils/clinicHelpers';
import {
  submitBookingToFirestore,
  subscribeBookedSlotsForDate,
} from '../utils/clinicFirestore';

interface BookingSectionProps {
  lang: Lang;
  config: ClinicConfig;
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
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [doctorId, setDoctorId] = useState(selectedDoctorId || '');
  const [topic, setTopic] = useState(selectedTopic || '');
  const [mode, setMode] = useState<ConsultationMode>('clinic');
  const [date, setDate] = useState(getTodayISO());
  const [slot, setSlot] = useState('10:30');
  const [whatsappTarget, setWhatsappTarget] = useState<'9537531791' | '9429621753'>('9537531791');
  const [hasReports, setHasReports] = useState(false);
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  useBackButtonModal(historyOpen, () => setHistoryOpen(false));
  const [pdfDownloading, setPdfDownloading] = useState(false);
  const [returnedFromWhatsApp, setReturnedFromWhatsApp] = useState(false);
  const [globalBookedSlots, setGlobalBookedSlots] = useState<Set<string>>(new Set());
  const leftForWhatsAppRef = useRef(false);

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

  // Subscribe live to PII-free booked slot markers for the chosen date across all patients
  useEffect(() => {
    setGlobalBookedSlots(new Set());
    const unsubscribe = subscribeBookedSlotsForDate(date, (slotsSet) => {
      setGlobalBookedSlots(slotsSet);
    });
    return unsubscribe;
  }, [date]);

  // Combined set of slots already actively booked on the currently chosen date
  const bookedSlotsOnDate = useMemo(() => {
    const set = new Set<string>(globalBookedSlots);
    appointments.forEach((apt) => {
      if (apt.status !== 'cancelled' && apt.date === date) {
        set.add(apt.slot);
      }
    });
    return set;
  }, [appointments, date, globalBookedSlots]);

  // Keep selected slot pointed to an available slot if the current one is booked on that date
  useEffect(() => {
    if (!bookedSlotsOnDate.has(slot)) return;
    const allSlots = [...TIME_SLOTS.morning, ...TIME_SLOTS.evening];
    const nextOpen = allSlots.find((s) => !bookedSlotsOnDate.has(s));
    if (nextOpen) setSlot(nextOpen);
  }, [bookedSlotsOnDate, slot]);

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
    if (bookedSlotsOnDate.has(slot)) {
      setFormError(
        lang === 'en'
          ? 'This time slot is already booked. Please choose another available time slot.'
          : lang === 'hi'
            ? 'यह समय स्लॉट पहले से बुक है। कृपया कोई अन्य उपलब्ध समय चुनें।'
            : 'આ સમય સ્લોટ પહેલેથી જ બુક થઈ ગયો છે. કૃપા કરીને બીજો ઉપલબ્ધ સમય પસંદ કરો.'
      );
      return;
    }

    setFormError('');
    setSubmitting(true);
    const matchedDoc = DOCTORS.find((d) => d.id === doctorId);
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
      slot,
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
      // Single-click flow: save ticket + open WhatsApp share immediately
      onAddAppointment(record);
      leftForWhatsAppRef.current = true;
      setReturnedFromWhatsApp(false);
      const waUrl = buildWhatsAppBookingUrl(record, lang);
      openWhatsAppUrl(waUrl);
    } catch {
      setFormError(
        lang === 'en'
          ? 'Could not reserve this slot (it may have just been booked). Please choose another slot and try again.'
          : lang === 'hi'
            ? 'यह स्लॉट बुक नहीं हो सका (संभवतः अभी बुक हो गया है)। कृपया दूसरा समय चुनकर पुनः प्रयास करें।'
            : 'આ સમય સ્લોટ બુક થઈ શક્યો નથી (શક્ય છે કે હમણાં જ બુક થયો હોય). કૃપા કરીને બીજો સમય પસંદ કરીને ફરી પ્રયાસ કરો.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="book"
      className="border-t border-[#dde6da] bg-[#e9efe7] px-4 py-9 md:px-8 md:py-11"
    >
      <div className="mx-auto grid max-w-[1220px] grid-cols-1 items-start gap-6 lg:grid-cols-[0.95fr_1.15fr] lg:gap-10">
        {/* Left Clinic & Doctor Info */}
        <div className="min-w-0">
          <h2 className="text-[clamp(1.65rem,3vw,2.45rem)] font-bold leading-tight text-[#143f34]">
            {pickText(UI_STRINGS.book.heading, lang)}
          </h2>

          {/* Signature Doctor Paired Emblem Cards */}
          <div className="mt-4 grid max-w-[420px] grid-cols-2 gap-3">
            <div className="overflow-hidden rounded-2xl border border-[#d6dfd2] bg-white p-1.5">
              <img
                src={CLINIC_ASSETS.chandrikaCard}
                alt="Dr. Chandrika Ladumor"
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="aspect-square w-full object-contain"
              />
            </div>
            <div className="overflow-hidden rounded-2xl border border-[#d6dfd2] bg-white p-1.5">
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

          <div className="mt-4 space-y-2.5 rounded-2xl border border-[#d2dccf] bg-white/75 p-4">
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
                className="text-[#155340] underline underline-offset-4"
              >
                {config.primaryPhone}
              </a>
              <a
                href={`tel:+91${config.secondaryPhone}`}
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
              className="mt-4 inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#b9c7b6] bg-white px-4 py-2 text-sm font-semibold text-[#143f34] hover:border-[#155340]"
            >
              <History className="h-4 w-4" aria-hidden="true" />
              {pickText(UI_STRINGS.book.historyBtn, lang)} ({appointments.length})
            </button>
          )}
        </div>

        {/* Right Smart Booking Form OR Confirmed Digital Ticket */}
        <div className="min-w-0 rounded-2xl border border-[#d6dfd2] bg-white p-4 sm:p-6">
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
                          ? 'Your Booking Slot Is Booked!'
                          : lang === 'hi'
                            ? 'आपका बुकिंग स्लॉट बुक हो गया है!'
                            : 'તમારો બુકિંગ સ્લોટ બુક થઈ ગયો છે!'}
                      </h3>
                      <span className="rounded-md bg-[#155340] px-2.5 py-0.5 text-xs font-semibold text-white">
                        {lang === 'en' ? 'Slot Booked' : lang === 'hi' ? 'स्लॉट बुक' : 'સ્લોટ બુક'}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-[#2c5243]">
                      {returnedFromWhatsApp
                        ? lang === 'en'
                          ? `Welcome back! Ticket ${activeBooking.refCode} for ${formatDisplayDate(activeBooking.date)} (${format12Hour(activeBooking.slot)}) is saved and confirmed on this page.`
                          : lang === 'hi'
                            ? `वापस आने के लिए धन्यवाद! आपका टिकट ${activeBooking.refCode} (${formatDisplayDate(activeBooking.date)} · ${format12Hour(activeBooking.slot)}) सेव और बुक हो गया है।`
                            : `પાછા આવવા બદલ આભાર! તમારી ટિકિટ ${activeBooking.refCode} (${formatDisplayDate(activeBooking.date)} · ${format12Hour(activeBooking.slot)}) આ પેજ પર સુરક્ષિત અને બુક થઈ ગઈ છે.`
                        : lang === 'en'
                          ? `Ticket ${activeBooking.refCode} is generated and shared to WhatsApp. Your booked slot stays saved here whenever you return.`
                          : lang === 'hi'
                            ? `टिकट ${activeBooking.refCode} बन गया है और WhatsApp पर शेयर किया गया है। जब भी आप इस पेज पर वापस आएंगे, आपका बुक किया हुआ स्लॉट यहाँ दिखाई देगा।`
                            : `ટિકિટ ${activeBooking.refCode} બની ગઈ છે અને WhatsApp પર મેસેજ શેર થઈ ગયો છે. તમે જ્યારે પણ આ વેબપેજ પર પાછા આવશો ત્યારે તમારો બુક કરેલો સ્લોટ અહીં દેખાશે.`}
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
                      {lang === 'en' ? 'Booked Date & Time' : lang === 'hi' ? 'बुक तारीख और समय' : 'બુક કરેલ તારીખ અને સમય'}
                    </dt>
                    <dd className="font-semibold text-[#155340] tabular-nums">
                      {formatDisplayDate(activeBooking.date)} · {format12Hour(activeBooking.slot)}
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
                  }}
                  className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#155340] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#103e32]"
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
                    ? '+ Book another time slot'
                    : lang === 'hi'
                      ? '+ दूसरा समय स्लॉट बुक करें'
                      : '+ બીજો સ્લોટ બુક કરો'}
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
                      ? `Booked slot: ${formatDisplayDate(upcomingBooking.date)} · ${format12Hour(upcomingBooking.slot)} (${upcomingBooking.refCode})`
                      : lang === 'hi'
                        ? `बुक स्लॉट: ${formatDisplayDate(upcomingBooking.date)} · ${format12Hour(upcomingBooking.slot)} (${upcomingBooking.refCode})`
                        : `બુક થયેલ સ્લોટ: ${formatDisplayDate(upcomingBooking.date)} · ${format12Hour(upcomingBooking.slot)} (${upcomingBooking.refCode})`}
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
                    {DOCTORS.map((d) => (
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
                    {TREATMENTS.map((t) => (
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
                    onChange={(e) => setDate(e.target.value)}
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#bdcec3] bg-white px-3 text-[15px] text-[#143f34] tabular-nums focus:border-[#155340] focus:outline-none"
                  />
                </label>
              </div>

              {/* Clickable OPD Time Slots with Booked Indicators */}
              <div>
                <p className="flex items-center gap-1.5 text-sm font-medium text-[#143f34]">
                  <Clock className="h-4 w-4 text-[#a95512]" aria-hidden="true" />
                  {lang === 'en'
                    ? 'Select Preferred Time Slot'
                    : lang === 'hi'
                      ? 'पसंदीदा समय चुनें'
                      : 'અનુકૂળ સમય પસંદ કરો'}
                </p>

                <div className="mt-2.5 space-y-2.5">
                  <div>
                    <p className="text-xs font-medium text-[#5a7165]">
                      {lang === 'en' ? 'Morning OPD' : lang === 'hi' ? 'सुबह की OPD' : 'સવારનો સમય'}
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {TIME_SLOTS.morning.map((s) => {
                        const isBooked = bookedSlotsOnDate.has(s);
                        return (
                          <button
                            key={s}
                            type="button"
                            disabled={isBooked}
                            onClick={() => setSlot(s)}
                            className={`min-h-[36px] rounded-lg border px-3 py-1 text-xs font-semibold tabular-nums transition-colors ${
                              isBooked
                                ? 'cursor-not-allowed border-[#c5dccb] bg-[#ebf6ee] text-[#155340]/75'
                                : slot === s
                                  ? 'border-[#155340] bg-[#155340] text-white'
                                  : 'border-[#d2ddd5] bg-[#fbfdf9] text-[#2d4a3f] hover:border-[#155340]'
                            }`}
                          >
                            {format12Hour(s)}
                            {isBooked && (
                              <span className="ml-1 text-[10px] font-bold">
                                · {lang === 'en' ? 'Booked' : lang === 'hi' ? 'बुक' : 'બુક'}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-[#5a7165]">
                      {lang === 'en' ? 'Evening OPD' : lang === 'hi' ? 'शाम की OPD' : 'બપોર / સાંજનો સમય'}
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {TIME_SLOTS.evening.map((s) => {
                        const isBooked = bookedSlotsOnDate.has(s);
                        return (
                          <button
                            key={s}
                            type="button"
                            disabled={isBooked}
                            onClick={() => setSlot(s)}
                            className={`min-h-[36px] rounded-lg border px-3 py-1 text-xs font-semibold tabular-nums transition-colors ${
                              isBooked
                                ? 'cursor-not-allowed border-[#c5dccb] bg-[#ebf6ee] text-[#155340]/75'
                                : slot === s
                                  ? 'border-[#155340] bg-[#155340] text-white'
                                  : 'border-[#d2ddd5] bg-[#fbfdf9] text-[#2d4a3f] hover:border-[#155340]'
                            }`}
                          >
                            {format12Hour(s)}
                            {isBooked && (
                              <span className="ml-1 text-[10px] font-bold">
                                · {lang === 'en' ? 'Booked' : lang === 'hi' ? 'बुक' : 'બુક'}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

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
                      ? 'Duration of concern or preferred callback window...'
                      : lang === 'hi'
                        ? 'समस्या की अवधि या सुविधाजनक समय...'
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
                disabled={submitting}
                className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-[#155340] px-6 py-3 text-[15px] font-semibold text-white transition-colors hover:bg-[#103e32] disabled:opacity-60"
              >
                <Calendar className="h-4 w-4 shrink-0" aria-hidden="true" />
                {submitting
                  ? lang === 'en'
                    ? 'Booking Slot...'
                    : lang === 'hi'
                      ? 'स्लॉट बुक हो रहा है...'
                      : 'સ્લોટ બુક થઈ રહ્યો છે...'
                  : lang === 'en'
                    ? 'Book Slot & Send on WhatsApp'
                    : lang === 'hi'
                      ? 'स्लॉट बुक करें और WhatsApp पर भेजें'
                      : 'સ્લોટ બુક કરો અને WhatsApp પર મોકલો'}
              </button>

              <p className="text-xs leading-relaxed text-[#52685a]">
                {lang === 'en'
                  ? 'One click generates your confirmed ticket, books your chosen slot, and opens WhatsApp with your details.'
                  : lang === 'hi'
                    ? 'एक क्लिक करते ही आपका टिकट बन जाएगा, स्लॉट बुक हो जाएगा और WhatsApp में संदेश खुल जाएगा।'
                    : 'એક ક્લિક કરતા જ તમારી ટિકિટ બની જશે, સ્લોટ બુક થઈ જશે અને WhatsAppમાં વિગતો સાથે મેસેજ ખૂલી જશે.'}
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
                        ? lang === 'en' ? 'Slot Booked' : lang === 'hi' ? 'स्लॉट बुक' : 'સ્લોટ બુક'
                        : apt.status === 'cancelled'
                          ? lang === 'en' ? 'Cancelled' : lang === 'hi' ? 'रद्द' : 'રદ'
                          : apt.status === 'completed'
                            ? lang === 'en' ? 'Completed' : lang === 'hi' ? 'पूर्ण' : 'પૂર્ણ'
                            : lang === 'en' ? 'Booked' : lang === 'hi' ? 'बुक' : 'બુક'}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#4f675b] tabular-nums">
                    {formatDisplayDate(apt.date)} · {format12Hour(apt.slot)} · {getModeLabel(apt.mode, lang)}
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
