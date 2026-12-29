import React from 'react';
import { Calendar } from 'lucide-react';
import { DOCTORS, FOUNDERS, UI_STRINGS, pickText } from '../data/clinicData';
import type { DoctorProfile, FestivalThemeId, Lang } from '../types';
import { FestivalRichElement } from './FestivalElements';
import { FestivalMotif } from './FestivalMotif';

interface TeamSectionProps {
  lang: Lang;
  founders?: [string, string];
  doctors?: DoctorProfile[];
  festivalThemeId?: FestivalThemeId | string;
  showFestElements?: boolean;
  onSelectDoctorToBook: (doctor: DoctorProfile) => void;
}

export const TeamSection: React.FC<TeamSectionProps> = ({
  lang,
  founders,
  doctors,
  festivalThemeId = 'default',
  showFestElements = false,
  onSelectDoctorToBook,
}) => {
  const activeFounders = founders && founders.length === 2 ? founders : FOUNDERS;
  const activeDoctors = doctors && doctors.length > 0 ? doctors : DOCTORS;
  const isFestivalActive = festivalThemeId !== 'default';

  return (
    <section
      id="team"
      className="px-4 py-9 text-center text-white md:px-8 md:py-11"
      style={{
        background:
          'var(--fest-team-bg, radial-gradient(ellipse at 50% 0%, #1a5142 0%, #0a372e 72%))',
      }}
    >
      <div className="mx-auto max-w-[1060px]">
        {/* Founders Leadership Lockup (exact reference homage) */}
        <div className="mx-auto max-w-[740px]">
          <p
            className="font-display text-sm tracking-[0.18em]"
            style={{ color: 'var(--fest-team-gold, #ebce94)' }}
          >
            Sunshine Ayurveda
          </p>
          <p className="mt-2 text-base font-medium text-[#ffedc8]">
            {pickText(UI_STRINGS.team.founderLabel, lang)}
          </p>
          <div
            lang="en"
            className="mt-2.5 grid grid-cols-2 items-center font-display text-[clamp(0.88rem,3.4vw,1.85rem)] font-medium leading-snug text-[#fffdf7] break-words"
          >
            <span className="pr-2 sm:pr-6">{activeFounders[0]}</span>
            <span className="border-l border-[#e5c488]/60 pl-2 sm:pl-6">
              {activeFounders[1]}
            </span>
          </div>

          <div
            className="mt-3.5 flex items-center justify-center gap-3"
            style={{ color: 'var(--fest-team-gold, #e2bf7b)' }}
            aria-hidden="true"
          >
            <span className="h-px w-[38%] bg-gradient-to-r from-transparent to-current opacity-65" />
            {showFestElements ? (
              <FestivalRichElement themeId={festivalThemeId} variant={0} className="h-6 w-6 shrink-0" />
            ) : (
              <span className="h-2 w-2 rotate-45 bg-current" />
            )}
            <span className="h-px w-[38%] bg-gradient-to-l from-transparent to-current opacity-65" />
          </div>
        </div>

        <h2 className="mt-5 text-[clamp(1.7rem,3vw,2.45rem)] font-bold text-white">
          {pickText(UI_STRINGS.team.heading, lang)}
        </h2>

        {/* Doctor Profile Cards */}
        <div className="mx-auto mt-5 grid max-w-[820px] grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
          {activeDoctors.map((doc, idx) => (
            <article
              key={doc.id}
              className="fest-card relative group flex h-full flex-row items-center gap-3.5 rounded-2xl bg-white p-3.5 text-left text-[#143f34] sm:flex-col sm:gap-3 sm:p-4 sm:text-center"
            >
              {showFestElements && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute right-2.5 top-2.5 opacity-80 sm:right-3 sm:top-3"
                >
                  <FestivalRichElement themeId={festivalThemeId} variant={idx} className="h-6 w-6" />
                </div>
              )}
              <div className="fest-photo-frame aspect-square w-20 shrink-0 overflow-hidden rounded-xl bg-[#f3f0e8] min-[380px]:w-24 sm:w-full">
                <img
                  src={doc.teamPhoto}
                  alt={doc.displayName}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover object-top transition-transform duration-200 group-hover:scale-[1.03]"
                />
              </div>

              <div className="flex min-w-0 flex-1 flex-col sm:w-full sm:items-center sm:pt-2 sm:pb-1">
                <h3 className="font-display text-base font-bold leading-snug break-words text-[#143f34] min-[380px]:text-lg sm:text-2xl">
                  {doc.firstName}{' '}
                  <span className="italic font-semibold">{doc.lastName}</span>
                </h3>
                <p className="mt-1 text-xs font-medium break-words text-[#52685a] tabular-nums sm:text-sm">
                  {doc.degree} · <span className="text-[#924811]">{doc.registration}</span>
                </p>

                <div className="mt-3 flex items-center sm:mt-4 sm:w-full sm:justify-center">
                  <button
                    type="button"
                    onClick={() => onSelectDoctorToBook(doc)}
                    className="fest-cta-btn inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-[#155340] px-4 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#103e32] sm:w-full sm:max-w-[230px] sm:px-5 sm:text-sm"
                  >
                    {isFestivalActive && (
                      <FestivalMotif
                        themeId={festivalThemeId}
                        className="h-3.5 w-3.5 shrink-0 text-[#fde68a]"
                      />
                    )}
                    <Calendar className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
                    {pickText(UI_STRINGS.team.bookWith, lang)}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
