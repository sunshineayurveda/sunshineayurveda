import React, { useEffect, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  History,
  MapPin,
  Printer,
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
import type {
  AppointmentRecord,
  ClinicConfig,
  ConsultationMode,
  Lang,
} from '../types';
import {
  buildWhatsAppBookingUrl,
  downloadCalendarInvite,
  format12Hour,
  generateRefCode,
  getModeLabel,
  getTodayISO,
} from '../utils/clinicHelpers';

interface BookingSectionProps {
  lang: Lang;
  config: ClinicConfig;
  selectedDoctorId: string;
  selectedTopic: string;
  attachedDosha: string;
  onClearDosha: () => void;
  appointments: AppointmentRecord[];
  onAddAppointment: (record: AppointmentRecord) => void;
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
  onAddAppointment,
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
  const [confirmedRecord, setConfirmedRecord] = useState<AppointmentRecord | null>(null);
  const [historyOpen, setHistoryOpen] = useState(false);

  useEffect(() => {
    if (selectedDoctorId) setDoctorId(selectedDoctorId);
  }, [selectedDoctorId]);

  useEffect(() => {
    if (selectedTopic) setTopic(selectedTopic);
  }, [selectedTopic]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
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
    const matchedDoc = DOCTORS.find((d) => d.id === doctorId);
    const record: AppointmentRecord = {
      id: `apt-${Date.now()}`,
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
      createdAt: Date.now(),
      status: 'pending',
    };

    onAddAppointment(record);
    setConfirmedRecord(record);
  };

  return (
    <section
      id="book"
      className="border-t border-[#dde6da] bg-[#e9efe7] px-5 py-14 md:px-10 md:py-16"
    >
      <div className="mx-auto grid max-w-[1220px] grid-cols-1 items-start gap-8 lg:grid-cols-[0.95fr_1.15fr] lg:gap-14">
        {/* Left Clinic & Doctor Info */}
        <div className="min-w-0">
          <h2 className="text-[clamp(1.65rem,3vw,2.5rem)] font-bold leading-tight text-[#143f34]">
            {pickText(UI_STRINGS.book.heading, lang)}
          </h2>

          {/* Signature Doctor Paired Emblem Cards (from reference site) */}
          <div className="mt-6 grid max-w-[440px] grid-cols-2 gap-3.5">
            <div className="overflow-hidden rounded-2xl border border-[#d6dfd2] bg-white p-2">
              <img
                src={CLINIC_ASSETS.chandrikaCard}
                alt="Dr. Chandrika Ladumor"
                referrerPolicy="no-referrer"
                className="aspect-square w-full object-contain"
              />
            </div>
            <div className="overflow-hidden rounded-2xl border border-[#d6dfd2] bg-white p-2">
              <img
                src={CLINIC_ASSETS.feniCard}
                alt="Dr. Feni Mavani"
                referrerPolicy="no-referrer"
                className="aspect-square w-full object-contain"
              />
            </div>
          </div>

          <p className="mt-5 max-w-md text-[15px] leading-relaxed text-[#39554a]">
            {pickText(UI_STRINGS.book.sub, lang)}
          </p>

          <div className="mt-5 space-y-3 rounded-2xl border border-[#d2dccf] bg-white/75 p-4 sm:p-5">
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

        {/* Right Smart Booking Form OR Digital Confirmation Pass */}
        <div className="min-w-0 rounded-2xl border border-[#d6dfd2] bg-white p-4 sm:p-8">
          {confirmedRecord ? (
            <div className="space-y-5">
              <div className="flex items-start justify-between gap-4 border-b border-[#e8e3d6] pb-4">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="h-8 w-8 shrink-0 text-[#155340]" aria-hidden="true" />
                  <div>
                    <h3 className="text-xl font-bold text-[#143f34]">
                      {lang === 'en'
                        ? 'Booking Pass Ready'
                        : lang === 'hi'
                          ? 'आपका बुकिंग पास तैयार है'
                          : 'તમારી બુકિંગ સ્લિપ તૈયાર છે'}
                    </h3>
                    <p className="text-sm text-[#4f675b] tabular-nums">
                      Ref: <strong className="text-[#a95512]">{confirmedRecord.refCode}</strong>
                    </p>
                  </div>
                </div>
              </div>

              <dl className="grid grid-cols-1 gap-3 rounded-xl border border-[#e6decb] bg-[#fbf8f0] p-4 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-xs text-[#64786c]">
                    {lang === 'en' ? 'Patient Name' : lang === 'hi' ? 'रोगी का नाम' : 'દર્દીનું નામ'}
                  </dt>
                  <dd className="font-semibold text-[#143f34]">{confirmedRecord.name}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#64786c]">
                    {lang === 'en' ? 'Mobile Number' : lang === 'hi' ? 'मोबाइल नंबर' : 'મોબાઇલ નંબર'}
                  </dt>
                  <dd className="font-semibold text-[#143f34] tabular-nums">{confirmedRecord.phone}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#64786c]">
                    {lang === 'en' ? 'Date & Slot' : lang === 'hi' ? 'तारीख और समय' : 'તારીખ અને સમય'}
                  </dt>
                  <dd className="font-semibold text-[#143f34] tabular-nums">
                    {confirmedRecord.date} · {format12Hour(confirmedRecord.slot)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#64786c]">
                    {lang === 'en' ? 'Consultation Mode' : lang === 'hi' ? 'परामर्श प्रकार' : 'મુલાકાતનો પ્રકાર'}
                  </dt>
                  <dd className="font-semibold text-[#143f34]">
                    {getModeLabel(confirmedRecord.mode, lang)}
                  </dd>
                </div>
                {confirmedRecord.doctorName && (
                  <div>
                    <dt className="text-xs text-[#64786c]">
                      {lang === 'en' ? 'Doctor' : lang === 'hi' ? 'डॉक्टर' : 'ડૉક્ટર'}
                    </dt>
                    <dd className="font-semibold text-[#143f34]">{confirmedRecord.doctorName}</dd>
                  </div>
                )}
                {confirmedRecord.topic && (
                  <div>
                    <dt className="text-xs text-[#64786c]">
                      {lang === 'en' ? 'Concern' : lang === 'hi' ? 'समस्या' : 'સલાહનો વિષય'}
                    </dt>
                    <dd className="font-semibold text-[#143f34]">{confirmedRecord.topic}</dd>
                  </div>
                )}
              </dl>

              <p className="text-xs leading-relaxed text-[#4f675b]">
                {lang === 'en'
                  ? 'Tap below to send these details to the clinic WhatsApp. Your slot is finalized once the clinic replies to confirm.'
                  : lang === 'hi'
                    ? 'नीचे दिए बटन से यह विवरण क्लिनिक के WhatsApp पर भेजें। क्लिनिक से पुष्टि मिलते ही समय पक्का होगा।'
                    : 'નીચેના બટનથી આ વિગતો ક્લિનિકના WhatsApp પર મોકલો. ક્લિનિક તરફથી સમયની પુષ્ટિ થયા પછી મુલાકાત નક્કી થશે.'}
              </p>

              <div className="flex flex-col gap-3 sm:flex-row">
                <a
                  href={buildWhatsAppBookingUrl(confirmedRecord, lang)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#155340] px-5 py-3 text-sm font-semibold text-white hover:bg-[#103e32]"
                >
                  {lang === 'en'
                    ? 'Send on WhatsApp'
                    : lang === 'hi'
                      ? 'WhatsApp पर भेजें'
                      : 'WhatsApp પર વિનંતી મોકલો'}
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>

                <button
                  type="button"
                  onClick={() => downloadCalendarInvite(confirmedRecord, config.addressEn)}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#c9d4cb] bg-white px-4 py-2.5 text-sm font-semibold text-[#143f34] hover:bg-[#f4efe2]"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  .ICS
                </button>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#c9d4cb] bg-white px-4 py-2.5 text-sm font-semibold text-[#143f34] hover:bg-[#f4efe2]"
                >
                  <Printer className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  setConfirmedRecord(null);
                  setNotes('');
                }}
                className="text-sm font-semibold text-[#8c440e] underline underline-offset-4 hover:text-[#5d2d09]"
              >
                {lang === 'en'
                  ? 'Book another appointment'
                  : lang === 'hi'
                    ? 'दूसरी अपॉइंटमेंट बुक करें'
                    : 'બીજી મુલાકાત બુક કરો'}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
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

              {/* Clickable OPD Time Slots */}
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
                      {TIME_SLOTS.morning.map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setSlot(s)}
                          className={`min-h-[36px] rounded-lg border px-3 py-1 text-xs font-semibold tabular-nums transition-colors ${
                            slot === s
                              ? 'border-[#155340] bg-[#155340] text-white'
                              : 'border-[#d2ddd5] bg-[#fbfdf9] text-[#2d4a3f] hover:border-[#155340]'
                          }`}
                        >
                          {format12Hour(s)}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-[#5a7165]">
                      {lang === 'en' ? 'Evening OPD' : lang === 'hi' ? 'शाम की OPD' : 'બપોર / સાંજનો સમય'}
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {TIME_SLOTS.evening.map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setSlot(s)}
                          className={`min-h-[36px] rounded-lg border px-3 py-1 text-xs font-semibold tabular-nums transition-colors ${
                            slot === s
                              ? 'border-[#155340] bg-[#155340] text-white'
                              : 'border-[#d2ddd5] bg-[#fbfdf9] text-[#2d4a3f] hover:border-[#155340]'
                          }`}
                        >
                          {format12Hour(s)}
                        </button>
                      ))}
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
                className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-[#155340] px-6 py-3 text-[15px] font-semibold text-white transition-colors hover:bg-[#103e32]"
              >
                <Calendar className="h-4 w-4" aria-hidden="true" />
                {lang === 'en'
                  ? 'Generate Booking Pass & Send to WhatsApp'
                  : lang === 'hi'
                    ? 'बुकिंग पास बनाएं और WhatsApp पर भेजें'
                    : 'બુકિંગ સ્લિપ બનાવો અને WhatsApp પર મોકલો'}
              </button>

              <p className="text-xs leading-relaxed text-[#52685a]">
                {lang === 'en'
                  ? 'Review details inside WhatsApp before pressing Send. Appointment is confirmed once the clinic replies.'
                  : lang === 'hi'
                    ? 'WhatsApp में विवरण जांचकर Send दबाएं। क्लिनिक से पुष्टि होने पर समय तय होगा।'
                    : 'WhatsAppમાં વિગતો તપાસીને Send દબાવો. ક્લિનિક તરફથી સમયની પુષ્ટિ થયા પછી મુલાકાત નક્કી થશે.'}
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
                    <span className="text-xs font-semibold text-[#8c440e]">
                      {apt.status === 'confirmed'
                        ? lang === 'en' ? 'Confirmed' : lang === 'hi' ? 'पुष्ट' : 'નક્કી થયેલ'
                        : apt.status === 'cancelled'
                          ? lang === 'en' ? 'Cancelled' : lang === 'hi' ? 'रद्द' : 'રદ'
                          : apt.status === 'completed'
                            ? lang === 'en' ? 'Completed' : lang === 'hi' ? 'पूर्ण' : 'પૂર્ણ'
                            : lang === 'en' ? 'Pending Reply' : lang === 'hi' ? 'पुष्टि शेष' : 'પુષ્ટિ બાકી'}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#4f675b] tabular-nums">
                    {apt.date} · {format12Hour(apt.slot)} · {getModeLabel(apt.mode, lang)}
                    {apt.topic ? ` · ${apt.topic}` : ''}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-3">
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
                        onClick={() => onUpdateAppointmentStatus(apt.id, 'cancelled')}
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
