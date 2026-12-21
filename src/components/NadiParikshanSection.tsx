import React from 'react';
import { ArrowRight } from 'lucide-react';
import { CLINIC_ASSETS, UI_STRINGS, pickText } from '../data/clinicData';
import type { Lang } from '../types';

interface NadiParikshanSectionProps {
  lang: Lang;
}

export const NadiParikshanSection: React.FC<NadiParikshanSectionProps> = ({ lang }) => {
  return (
    <section id="pulse" className="border-y border-[#eadfca] bg-[#f7f3e8] px-5 py-14 md:px-10 md:py-16">
      <div className="mx-auto grid max-w-[1200px] grid-cols-1 items-stretch gap-8 lg:grid-cols-2 lg:gap-12">
        <div className="overflow-hidden rounded-2xl border border-[#e3d9c3] bg-white">
          <img
            src={CLINIC_ASSETS.pulseImg}
            alt="Traditional Ayurvedic Nadi Parikshan wrist pulse examination"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover aspect-[3/2] lg:aspect-auto"
          />
        </div>

        <div className="flex flex-col justify-center">
          <p className="text-sm font-semibold text-[#a95512]">
            {pickText(UI_STRINGS.pulse.eyebrow, lang)}
          </p>
          <h2 className="mt-2 text-[clamp(1.75rem,3vw,2.6rem)] font-bold leading-tight text-[#143f34]">
            {pickText(UI_STRINGS.pulse.heading, lang)}
          </h2>
          <p className="mt-4 text-[16px] leading-[1.75] text-[#3f594e]">
            {pickText(UI_STRINGS.pulse.p1, lang)}
          </p>
          <p className="mt-3 text-[16px] leading-[1.75] text-[#3f594e]">
            {pickText(UI_STRINGS.pulse.p2, lang)}
          </p>

          <div className="mt-6 grid grid-cols-3 gap-2 border-t border-[#e0d6be] pt-5 text-left sm:gap-4">
            <div className="min-w-0">
              <p className="font-display text-xl font-bold text-[#143f34] tabular-nums sm:text-2xl">01.</p>
              <p className="mt-1 text-xs font-medium leading-snug text-[#4a6256] break-words sm:text-[13px]">
                {lang === 'en' ? 'Symptoms & Habits' : lang === 'hi' ? 'लक्षण व दिनचर्या' : 'તકલીફ અને આદતો'}
              </p>
            </div>
            <div className="min-w-0">
              <p className="font-display text-xl font-bold text-[#143f34] tabular-nums sm:text-2xl">02.</p>
              <p className="mt-1 text-xs font-medium leading-snug text-[#4a6256] break-words sm:text-[13px]">
                {lang === 'en' ? 'Free Nadi Check' : lang === 'hi' ? 'निःशुल्क नाड़ी जांच' : 'નિઃશુલ્ક નાડી પરીક્ષણ'}
              </p>
            </div>
            <div className="min-w-0">
              <p className="font-display text-xl font-bold text-[#143f34] tabular-nums sm:text-2xl">03.</p>
              <p className="mt-1 text-xs font-medium leading-snug text-[#4a6256] break-words sm:text-[13px]">
                {lang === 'en' ? 'Diet & Care Plan' : lang === 'hi' ? 'आहार-उपचार योजना' : 'આહાર અને સારવાર'}
              </p>
            </div>
          </div>

          <div className="mt-7">
            <a
              href="#book"
              className="inline-flex min-h-[46px] items-center gap-2 text-[15px] font-semibold text-[#155340] underline underline-offset-4 transition-colors hover:text-[#a95512]"
            >
              {pickText(UI_STRINGS.pulse.cta, lang)}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
