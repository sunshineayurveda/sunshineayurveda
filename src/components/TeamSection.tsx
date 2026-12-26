import React, { useState } from 'react';
import { Calendar, X } from 'lucide-react';
import { DOCTORS, FOUNDERS, UI_STRINGS, pickText } from '../data/clinicData';
import type { DoctorProfile, Lang } from '../types';

interface TeamSectionProps {
  lang: Lang;
  onSelectDoctorToBook: (doctor: DoctorProfile) => void;
}

export const TeamSection: React.FC<TeamSectionProps> = ({
  lang,
  onSelectDoctorToBook,
}) => {
  const [activeDoctor, setActiveDoctor] = useState<DoctorProfile | null>(null);

  return (
    <section
      id="team"
      className="px-4 py-9 text-center text-white md:px-8 md:py-11"
      style={{
        background: 'radial-gradient(ellipse at 50% 0%, #1a5142 0%, #0a372e 72%)',
      }}
    >
      <div className="mx-auto max-w-[1060px]">
        {/* Founders Leadership Lockup (exact reference homage) */}
        <div className="mx-auto max-w-[740px]">
          <p className="font-display text-sm tracking-[0.18em] text-[#ebce94]">
            Sunshine Ayurveda
          </p>
          <p className="mt-2 text-base font-medium text-[#ffedc8]">
            {pickText(UI_STRINGS.team.founderLabel, lang)}
          </p>
          <div
            lang="en"
            className="mt-2.5 grid grid-cols-2 items-center font-display text-[clamp(0.88rem,3.4vw,1.85rem)] font-medium leading-snug text-[#fffdf7] break-words"
          >
            <span className="pr-2 sm:pr-6">{FOUNDERS[0]}</span>
            <span className="border-l border-[#e5c488]/60 pl-2 sm:pl-6">
              {FOUNDERS[1]}
            </span>
          </div>

          <div className="mt-3.5 flex items-center justify-center gap-3 text-[#e2bf7b]" aria-hidden="true">
            <span className="h-px w-[38%] bg-gradient-to-r from-transparent to-[#dfbd78]/70" />
            <span className="h-2 w-2 rotate-45 bg-[#e2bf7b]" />
            <span className="h-px w-[38%] bg-gradient-to-l from-transparent to-[#dfbd78]/70" />
          </div>
        </div>

        <h2 className="mt-5 text-[clamp(1.7rem,3vw,2.45rem)] font-bold text-white">
          {pickText(UI_STRINGS.team.heading, lang)}
        </h2>

        {/* Doctor Profile Cards */}
        <div className="mx-auto mt-5 grid max-w-[820px] grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
          {DOCTORS.map((doc) => (
            <article
              key={doc.id}
              className="group flex flex-row items-center gap-3 rounded-2xl bg-white p-3 text-left text-[#143f34] sm:flex-col sm:gap-3 sm:p-3.5 sm:text-center"
            >
              <div className="aspect-square w-20 shrink-0 overflow-hidden rounded-xl bg-[#f3f0e8] min-[380px]:w-24 sm:w-full">
                <img
                  src={doc.teamPhoto}
                  alt={doc.displayName}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover object-top transition-transform duration-200 group-hover:scale-[1.03]"
                />
              </div>

              <div className="flex min-w-0 flex-1 flex-col sm:items-center sm:pt-2 sm:pb-1">
                <h3 className="font-display text-base font-bold leading-snug break-words text-[#143f34] min-[380px]:text-lg sm:text-2xl">
                  {doc.firstName}{' '}
                  <span className="italic font-semibold">{doc.lastName}</span>
                </h3>
                <p className="mt-1 text-xs font-medium break-words text-[#52685a] tabular-nums sm:text-sm">
                  {doc.degree} · <span className="text-[#924811]">{doc.registration}</span>
                </p>
                <p className="mt-2 hidden text-[14px] leading-relaxed text-[#496157] sm:block">
                  {pickText(doc.specialty, lang)}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-2 sm:mt-4 sm:justify-center sm:gap-3">
                  <button
                    type="button"
                    onClick={() => onSelectDoctorToBook(doc)}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#155340] px-3.5 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#103e32]"
                  >
                    <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                    {pickText(UI_STRINGS.team.bookWith, lang)}
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveDoctor(doc)}
                    className="min-h-[40px] px-2 text-xs font-semibold text-[#8c440e] underline underline-offset-4 whitespace-nowrap shrink-0 hover:text-[#632f09]"
                  >
                    {lang === 'en' ? 'View profile' : lang === 'hi' ? 'प्रोफ़ाइल देखें' : 'વિગત જુઓ'}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Doctor Profile Detail Modal */}
      {activeDoctor && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="doctor-modal-title"
          onClick={() => setActiveDoctor(null)}
        >
          <div
            className="modal-enter relative w-full max-w-xl overflow-hidden rounded-2xl bg-[#fffcf6] text-left text-[#143f34]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveDoctor(null)}
              aria-label="Close"
              className="absolute right-3 top-3 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-[#143f34] hover:bg-white"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="grid grid-cols-1 sm:grid-cols-[0.85fr_1.15fr]">
              <div className="aspect-square bg-white p-4 sm:aspect-auto sm:flex sm:items-center">
                <img
                  src={activeDoctor.cardPhoto}
                  alt={activeDoctor.displayName}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="mx-auto max-h-64 w-full object-contain sm:max-h-full"
                />
              </div>

              <div className="p-6">
                <p className="text-xs font-medium text-[#8c440e] tabular-nums">
                  {activeDoctor.degree} · {activeDoctor.registration}
                </p>
                <h3
                  id="doctor-modal-title"
                  className="mt-1 font-display text-2xl font-bold text-[#143f34]"
                >
                  {pickText(activeDoctor.name, lang)}
                </h3>
                <p className="mt-3 text-[15px] leading-relaxed text-[#3f594e]">
                  {pickText(activeDoctor.bio, lang)}
                </p>

                <div className="mt-4 border-t border-[#e8dec7] pt-3.5 text-sm">
                  <p className="font-semibold text-[#143f34]">
                    {lang === 'en' ? 'Key Consultation Areas' : lang === 'hi' ? 'मुख्य परामर्श क्षेत्र' : 'મુખ્ય સલાહના વિષયો'}
                  </p>
                  <p className="mt-1 text-[#496157]">
                    {activeDoctor.focusAreas.map((area) => pickText(area, lang)).join(' · ')}
                  </p>
                  <p className="mt-3 text-xs text-[#5d7367]">
                    {pickText(activeDoctor.languages, lang)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onSelectDoctorToBook(activeDoctor);
                    setActiveDoctor(null);
                  }}
                  className="mt-5 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#155340] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#103e32]"
                >
                  <Calendar className="h-4 w-4" aria-hidden="true" />
                  {pickText(UI_STRINGS.team.bookWith, lang)}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
