import React, { useState } from 'react';
import {
  FileText,
  MessageCircle,
  Printer,
  X,
  Leaf,
} from 'lucide-react';
import type { AppointmentRecord, ClinicConfig, Lang } from '../types';
import {
  PATHYA_PRESETS,
  formatShortDateIN,
} from '../utils/opdWorkflowHelpers';

interface PathyaApathyaModalProps {
  apt: AppointmentRecord;
  config: ClinicConfig;
  defaultLang?: Lang;
  onClose: () => void;
}

export const PathyaApathyaModal: React.FC<PathyaApathyaModalProps> = ({
  apt,
  config,
  defaultLang = 'gu',
  onClose,
}) => {
  const initialPreset = PATHYA_PRESETS[0];
  const [slipLang, setSlipLang] = useState<Lang>(defaultLang);
  const [activePresetId, setActivePresetId] = useState<string>(initialPreset.id);
  const [title, setTitle] = useState(initialPreset.title[defaultLang]);
  const [pathya, setPathya] = useState(initialPreset.pathya[defaultLang]);
  const [apathya, setApathya] = useState(initialPreset.apathya[defaultLang]);
  const [routine, setRoutine] = useState(initialPreset.routine[defaultLang]);
  const [note, setNote] = useState(initialPreset.note[defaultLang]);
  const [followUpDate, setFollowUpDate] = useState('');

  const applyPreset = (presetId: string, nextLang: Lang) => {
    const preset = PATHYA_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setActivePresetId(preset.id);
    setTitle(preset.title[nextLang]);
    setPathya(preset.pathya[nextLang]);
    setApathya(preset.apathya[nextLang]);
    setRoutine(preset.routine[nextLang]);
    setNote(preset.note[nextLang]);
  };

  const handleLangChange = (nextLang: Lang) => {
    setSlipLang(nextLang);
    applyPreset(activePresetId, nextLang);
  };

  const labels =
    slipLang === 'gu'
      ? {
          heading: 'પથ્ય – અપથ્ય માર્ગદર્શન પત્ર',
          patient: 'દર્દીનું નામ',
          ref: 'ટિકિટ નં.',
          date: 'તારીખ',
          doctor: 'વૈદ્ય',
          pathyaTitle: 'પથ્ય (શું ખાવું / રાખવું)',
          apathyaTitle: 'અપથ્ય (શું ટાળવું)',
          routineTitle: 'દિનચર્યા અને જીવનશૈલી',
          noteTitle: 'ખાસ સૂચના / દવા નોંધ',
          followUp: 'આગળની ફોલો-અપ તારીખ',
          sign: 'સહી / ક્લિનિક મોહર',
        }
      : slipLang === 'hi'
        ? {
            heading: 'पथ्य – अपथ्य मार्गदर्शन पत्र',
            patient: 'रोगी का नाम',
            ref: 'टिकट नं.',
            date: 'तारीख',
            doctor: 'वैद्य',
            pathyaTitle: 'पथ्य (क्या खाएँ / अपनाएँ)',
            apathyaTitle: 'अपथ्य (क्या परहेज़ करें)',
            routineTitle: 'दिनचर्या व जीवनशैली',
            noteTitle: 'विशेष निर्देश / औषधि नोट',
            followUp: 'अगली फ़ॉलो-अप तारीख',
            sign: 'हस्ताक्षर / क्लिनिक मोहर',
          }
        : {
            heading: 'Pathya – Apathya Diet & Advice Slip',
            patient: 'Patient Name',
            ref: 'Ref Code',
            date: 'Date',
            doctor: 'Doctor',
            pathyaTitle: 'Pathya (Recommended Diet)',
            apathyaTitle: 'Apathya (Foods to Avoid)',
            routineTitle: 'Daily Routine & Lifestyle',
            noteTitle: 'Special Note / Advice',
            followUp: 'Next Follow-up Date',
            sign: 'Signature / Clinic Stamp',
          };

  const buildWhatsAppUrl = () => {
    const cleanPhone = apt.phone.replace(/\D/g, '').slice(-10);
    const lines = [
      `*${config.clinicName}*`,
      `${labels.heading}`,
      `──────────────`,
      `${labels.patient}: ${apt.name} (${apt.refCode})`,
      `${labels.date}: ${formatShortDateIN(apt.date)}`,
      title ? `*${title}*` : '',
      '',
      `*${labels.pathyaTitle}:*`,
      pathya.trim(),
      '',
      `*${labels.apathyaTitle}:*`,
      apathya.trim(),
      routine.trim() ? `\n*${labels.routineTitle}:*\n${routine.trim()}` : '',
      note.trim() ? `\n*${labels.noteTitle}:*\n${note.trim()}` : '',
      followUpDate ? `\n*${labels.followUp}:* ${formatShortDateIN(followUpDate)}` : '',
      '',
      `${config.primaryPhone}`,
    ].filter((l, idx, arr) => !(l === '' && arr[idx - 1] === ''));

    return `https://wa.me/91${cleanPhone}?text=${encodeURIComponent(lines.join('\n'))}`;
  };

  return (
    <div
      className="print-opd-overlay fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 backdrop-blur-xs sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Pathya Apathya Diet Slip Maker"
      onClick={onClose}
    >
      <div
        className="print-opd-scroll modal-enter relative flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-[#e3d9c3] bg-[#faf7f0]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar (hidden when printing) */}
        <div className="print-hidden flex flex-wrap items-center justify-between gap-3 border-b border-[#e3d9c3] bg-white px-5 py-3.5">
          <div className="flex items-center gap-2.5 text-[#143f34]">
            <FileText className="h-5 w-5 text-[#155340]" aria-hidden="true" />
            <div>
              <h2 className="text-sm font-bold sm:text-base">
                Pathya–Apathya Slip Maker
              </h2>
              <p className="text-xs text-[#52685a] tabular-nums">
                {apt.name} · {apt.refCode} · +91 {apt.phone}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href={buildWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#155340] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#103e32]"
            >
              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
              Send on WhatsApp
            </a>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#155340] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#143f34] hover:bg-[#edf6f0]"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              Print / Save PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close diet slip maker"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#e3d9c3] text-[#143f34] hover:bg-[#f1e9d8]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body: Left editor + Right printable slip */}
        <div className="grid min-h-0 flex-1 grid-cols-1 gap-5 overflow-y-auto p-4 sm:p-5 lg:grid-cols-12">
          {/* Editor Controls (hidden in print) */}
          <div className="print-hidden space-y-4 lg:col-span-5">
            <div className="rounded-xl border border-[#e3d9c3] bg-white p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#143f34]">Slip Language</span>
                <div className="inline-flex overflow-hidden rounded-lg border border-[#c6d3ca]">
                  {(
                    [
                      { id: 'gu', label: 'ગુજરાતી' },
                      { id: 'en', label: 'EN' },
                      { id: 'hi', label: 'हिंदी' },
                    ] as { id: Lang; label: string }[]
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleLangChange(item.id)}
                      className={`px-3 py-1 text-xs font-semibold transition-colors ${
                        slipLang === item.id
                          ? 'bg-[#155340] text-white'
                          : 'bg-white text-[#143f34] hover:bg-[#f3f7f1]'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-3">
                <span className="block text-xs font-bold text-[#143f34]">
                  1-Click Ayurvedic Presets
                </span>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {PATHYA_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => applyPreset(preset.id, slipLang)}
                      className={`rounded-md border px-2.5 py-1.5 text-[11px] font-semibold transition-colors ${
                        activePresetId === preset.id
                          ? 'border-[#155340] bg-[#edf6f0] text-[#143f34]'
                          : 'border-[#dce2d8] bg-white text-[#4f675b] hover:border-[#155340]'
                      }`}
                    >
                      {preset.label[slipLang]}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-3 rounded-xl border border-[#e3d9c3] bg-white p-4">
              <label className="block text-xs font-semibold text-[#143f34]">
                Guide Title
                <input
                  type="text"
                  maxLength={120}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="mt-1 min-h-[38px] w-full rounded-lg border border-[#c6d3ca] px-3 text-sm text-[#143f34] focus:border-[#155340] focus:outline-none"
                />
              </label>

              <label className="block text-xs font-semibold text-[#143f34]">
                {labels.pathyaTitle}
                <textarea
                  rows={4}
                  value={pathya}
                  onChange={(e) => setPathya(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#c6d3ca] px-3 py-2 text-xs leading-relaxed text-[#143f34] focus:border-[#155340] focus:outline-none"
                />
              </label>

              <label className="block text-xs font-semibold text-[#8f2d14]">
                {labels.apathyaTitle}
                <textarea
                  rows={4}
                  value={apathya}
                  onChange={(e) => setApathya(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#dec7bf] px-3 py-2 text-xs leading-relaxed text-[#143f34] focus:border-[#8f2d14] focus:outline-none"
                />
              </label>

              <label className="block text-xs font-semibold text-[#143f34]">
                {labels.routineTitle}
                <textarea
                  rows={3}
                  value={routine}
                  onChange={(e) => setRoutine(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#c6d3ca] px-3 py-2 text-xs leading-relaxed text-[#143f34] focus:border-[#155340] focus:outline-none"
                />
              </label>

              <label className="block text-xs font-semibold text-[#143f34]">
                {labels.noteTitle}
                <textarea
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#c6d3ca] px-3 py-2 text-xs leading-relaxed text-[#143f34] focus:border-[#155340] focus:outline-none"
                />
              </label>

              <label className="block text-xs font-semibold text-[#143f34]">
                {labels.followUp}
                <input
                  type="date"
                  value={followUpDate}
                  onChange={(e) => setFollowUpDate(e.target.value)}
                  className="mt-1 min-h-[38px] w-full rounded-lg border border-[#c6d3ca] px-3 text-sm text-[#143f34] tabular-nums focus:border-[#155340] focus:outline-none"
                />
              </label>
            </div>
          </div>

          {/* Printable Clinic Letterhead Preview */}
          <div className="lg:col-span-7">
            <div className="print-opd-paper mx-auto min-h-[680px] rounded-xl border border-[#d8cfb8] bg-white p-6 text-[#143f34] shadow-xs sm:p-8">
              {/* Letterhead */}
              <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-[#155340] pb-4">
                <div className="flex items-start gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#d5e3d7] bg-[#f1f7f2] text-[#155340]">
                    <Leaf className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="font-display text-xl font-bold text-[#143f34]">
                      {config.clinicName}
                    </h3>
                    <p className="mt-0.5 max-w-sm text-[11px] leading-snug text-[#4f675b]">
                      {config.addressEn}
                    </p>
                  </div>
                </div>
                <div className="text-right text-[11px] text-[#3d574b] tabular-nums">
                  <p className="font-semibold text-[#143f34]">
                    {config.primaryPhone}
                    {config.secondaryPhone ? ` · ${config.secondaryPhone}` : ''}
                  </p>
                  <p className="mt-0.5">
                    {config.morningStart}–{config.morningEnd}
                  </p>
                  <p>
                    {config.eveningStart}–{config.eveningEnd}
                  </p>
                </div>
              </div>

              {/* Slip Heading */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#8c440e]">
                    {labels.heading}
                  </p>
                  {title && (
                    <h4 className="mt-0.5 text-lg font-bold text-[#143f34]">
                      {title}
                    </h4>
                  )}
                </div>
                <span className="text-xs font-semibold text-[#4f675b] tabular-nums">
                  {labels.ref}: {apt.refCode}
                </span>
              </div>

              {/* Patient Info Row */}
              <div className="mt-4 grid grid-cols-2 gap-3 rounded-lg border border-[#e3d9c3] bg-[#faf7f0] p-3 text-xs sm:grid-cols-3">
                <div>
                  <span className="block text-[10px] font-semibold uppercase tracking-wide text-[#6b7d72]">
                    {labels.patient}
                  </span>
                  <span className="mt-0.5 block font-bold text-[#143f34]">
                    {apt.name}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] font-semibold uppercase tracking-wide text-[#6b7d72]">
                    {labels.date}
                  </span>
                  <span className="mt-0.5 block font-bold text-[#143f34] tabular-nums">
                    {formatShortDateIN(apt.date)}
                  </span>
                </div>
                {apt.doctorName && (
                  <div className="col-span-2 sm:col-span-1">
                    <span className="block text-[10px] font-semibold uppercase tracking-wide text-[#6b7d72]">
                      {labels.doctor}
                    </span>
                    <span className="mt-0.5 block font-bold text-[#143f34]">
                      {apt.doctorName}
                    </span>
                  </div>
                )}
              </div>

              {/* Pathya & Apathya two-column cards */}
              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-lg border border-[#bfd8c5] bg-[#f4faf5] p-4">
                  <h5 className="border-b border-[#d5e7d9] pb-1.5 text-xs font-bold text-[#155340]">
                    {labels.pathyaTitle}
                  </h5>
                  <p className="mt-2.5 whitespace-pre-line text-xs leading-relaxed text-[#1f3b2f]">
                    {pathya}
                  </p>
                </div>

                <div className="rounded-lg border border-[#e5c9c0] bg-[#fcf5f2] p-4">
                  <h5 className="border-b border-[#ebd6cf] pb-1.5 text-xs font-bold text-[#8f2d14]">
                    {labels.apathyaTitle}
                  </h5>
                  <p className="mt-2.5 whitespace-pre-line text-xs leading-relaxed text-[#4f261b]">
                    {apathya}
                  </p>
                </div>
              </div>

              {/* Daily Routine */}
              {routine.trim() && (
                <div className="mt-4 rounded-lg border border-[#e3d9c3] bg-white p-4">
                  <h5 className="border-b border-[#efe7d8] pb-1.5 text-xs font-bold text-[#143f34]">
                    {labels.routineTitle}
                  </h5>
                  <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-[#2c4a3f]">
                    {routine}
                  </p>
                </div>
              )}

              {/* Note & Follow-up */}
              {(note.trim() || followUpDate) && (
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {note.trim() && (
                    <div className={`rounded-lg border border-[#e6d7b9] bg-[#fffaf0] p-3.5 ${followUpDate ? 'sm:col-span-2' : 'sm:col-span-3'}`}>
                      <h5 className="text-[11px] font-bold text-[#8c440e]">
                        {labels.noteTitle}
                      </h5>
                      <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-[#4b3818]">
                        {note}
                      </p>
                    </div>
                  )}
                  {followUpDate && (
                    <div className="rounded-lg border border-[#155340] bg-[#edf6f0] p-3.5">
                      <h5 className="text-[11px] font-bold text-[#155340]">
                        {labels.followUp}
                      </h5>
                      <p className="mt-1 text-base font-bold text-[#143f34] tabular-nums">
                        {formatShortDateIN(followUpDate)}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Footer signature line */}
              <div className="mt-10 flex items-end justify-between border-t border-[#e3d9c3] pt-4 text-[11px] text-[#5c7265]">
                <span>{config.clinicName}</span>
                <div className="text-right">
                  <div className="mb-1 h-8 w-40 border-b border-dashed border-[#8ca095]" />
                  <span>{labels.sign}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
