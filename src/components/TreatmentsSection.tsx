import React, { useState } from 'react';
import {
  Activity,
  AlertCircle,
  ArrowRight,
  Baby,
  Bone,
  Brain,
  Check,
  Droplets,
  Feather,
  Flame,
  FlaskConical,
  Flower2,
  HeartPulse,
  Leaf,
  Moon,
  Pill,
  Scale,
  ShieldCheck,
  Sparkles,
  Waves,
  Wind,
  X,
} from 'lucide-react';
import {
  AVAILABLE_TREATMENTS_LIST,
  CLINIC_ASSETS,
  TREATMENTS,
  UI_STRINGS,
  pickText,
  type AvailableTreatmentItem,
} from '../data/clinicData';
import type { FestivalThemeId, Lang, TreatmentGuide } from '../types';
import { trackMetaViewContent } from '../utils/metaPixel';
import { useBackButtonModal } from '../utils/useBackButtonModal';
import { FestivalMotif } from './FestivalMotif';

const AVAILABLE_ICON_MAP: Record<AvailableTreatmentItem['icon'], React.ElementType> = {
  bone: Bone,
  droplets: Droplets,
  scale: Scale,
  flower2: Flower2,
  baby: Baby,
  shieldCheck: ShieldCheck,
  sparkles: Sparkles,
  feather: Feather,
  brain: Brain,
  moon: Moon,
  activity: Activity,
  flaskConical: FlaskConical,
  pill: Pill,
  wind: Wind,
  flame: Flame,
  alertCircle: AlertCircle,
  heartPulse: HeartPulse,
  waves: Waves,
};

interface TreatmentsSectionProps {
  lang: Lang;
  treatments?: TreatmentGuide[];
  festivalThemeId?: FestivalThemeId | string;
  onBookTopic: (topicTitle: string) => void;
}

export const TreatmentsSection: React.FC<TreatmentsSectionProps> = ({
  lang,
  treatments,
  festivalThemeId = 'default',
  onBookTopic,
}) => {
  const [selectedTreatment, setSelectedTreatment] = useState<TreatmentGuide | null>(null);
  useBackButtonModal(selectedTreatment !== null, () => setSelectedTreatment(null));
  const isFestivalActive = festivalThemeId !== 'default';

  const activeTreatments = treatments && treatments.length > 0 ? treatments : TREATMENTS;
  const openTreatmentGuide = (item: TreatmentGuide) => {
    setSelectedTreatment(item);
    trackMetaViewContent(item.id, item.category);
  };
  const otherProblemsItem =
    activeTreatments.find((item) => item.id === 'other-problems') ??
    TREATMENTS.find((item) => item.id === 'other-problems');
  const coreTreatments = activeTreatments
    .filter((item) => item.isCoreCard && item.id !== 'acidity' && item.id !== 'other-problems');
  if (otherProblemsItem) {
    coreTreatments.push(otherProblemsItem);
  }
  const extendedTreatments = activeTreatments.filter(
    (item) => !item.isCoreCard && item.id !== 'acidity' && item.id !== 'other-problems'
  );

  return (
    <section id="care" className="fest-section-pattern bg-[#fffdf8] px-4 py-9 md:px-8 md:py-11">
      <div className="mx-auto max-w-[1220px]">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-[clamp(1.7rem,3vw,2.45rem)] font-bold leading-tight text-[#143f34]">
            {pickText(UI_STRINGS.care.heading, lang)}
          </h2>
          <p className="mt-2 text-[15px] leading-relaxed text-[#496157]">
            {pickText(UI_STRINGS.care.subheading, lang)}
          </p>
        </div>

        {/* Primary 8 Core Visual Cards */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4 lg:grid-cols-4">
          {coreTreatments.map((item) => {
            if (item.id === 'other-problems') {
              const cardTitle =
                lang === 'en'
                  ? 'Other Issues & All Care'
                  : lang === 'hi'
                    ? 'अन्य समस्याएं (सभी उपचार)'
                    : 'અન્ય સમસ્યાઓ (બધી સારવાર)';
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => openTreatmentGuide(item)}
                  className="fest-card group flex flex-col items-center rounded-2xl border border-[#d6e2d5] bg-[#f4f8f3] p-3 pb-4 text-center transition-all duration-200 hover:-translate-y-1 hover:border-[#155340] hover:bg-white"
                >
                  <div className="fest-photo-frame flex aspect-square w-full flex-col items-center justify-center rounded-xl border border-[#d8e3d6] bg-gradient-to-br from-[#eaf3ec] via-[#f7f4ea] to-[#efe7d4] p-3 text-[#143f34]">
                    <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#155340] shadow-xs transition-transform duration-200 group-hover:scale-105 sm:h-14 sm:w-14">
                      <Leaf className="h-6 w-6 sm:h-7 sm:w-7" aria-hidden="true" />
                    </span>
                    <span className="font-display mt-2.5 text-2xl font-bold leading-none text-[#155340] sm:text-3xl">
                      {AVAILABLE_TREATMENTS_LIST.length}
                    </span>
                    <span className="mt-1 text-[11px] font-semibold tracking-wide text-[#496157] sm:text-xs">
                      {lang === 'en'
                        ? 'Available Care'
                        : lang === 'hi'
                          ? 'उपलब्ध उपचार'
                          : 'ઉપલબ્ધ સારવાર'}
                    </span>
                  </div>
                  <span className="mt-3 text-[15px] font-semibold leading-snug text-[#143f34] group-hover:text-[#a95512]">
                    {cardTitle}
                  </span>
                  <span className="mt-1 text-xs font-medium text-[#708074]">
                    {lang === 'en' ? 'View all →' : lang === 'hi' ? 'सभी देखें →' : 'બધી જુઓ →'}
                  </span>
                </button>
              );
            }

            const idx = item.spriteIndex ?? 0;
            const posX = `${(idx % 3) * 50}%`;
            const posY = `${Math.floor(idx / 3) * 100}%`;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => openTreatmentGuide(item)}
                className="fest-card group flex flex-col items-center rounded-2xl border border-[#ede4d1] bg-white p-3 pb-4 text-center transition-all duration-200 hover:-translate-y-1 hover:border-[#cb8d36]"
              >
                {item.image ? (
                  <img
                    src={item.image}
                    alt={pickText(item.title, lang)}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="fest-photo-frame aspect-square w-full rounded-xl bg-[#fff7eb] object-cover"
                  />
                ) : (
                  <div
                    className="fest-photo-frame treatment-sprite aspect-square w-full rounded-xl bg-[#fff7eb]"
                    style={{
                      backgroundImage: `url(${CLINIC_ASSETS.careSprite})`,
                      backgroundPosition: `${posX} ${posY}`,
                    }}
                    aria-hidden="true"
                  />
                )}
                <span className="mt-3 text-[15px] font-semibold leading-snug text-[#143f34] group-hover:text-[#a95512]">
                  {pickText(item.title, lang)}
                </span>
                <span className="mt-1 text-xs font-medium text-[#708074]">
                  {lang === 'en' ? 'View guide →' : lang === 'hi' ? 'विवरण देखें →' : 'માહિતી જુઓ →'}
                </span>
              </button>
            );
          })}
        </div>

        {/* Secondary Extended Conditions Strip (clean typographic card, no pill clutter) */}
        {extendedTreatments.length > 0 && (
          <div className="mt-4 grid grid-cols-1 gap-3 md:gap-4">
            {extendedTreatments.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => openTreatmentGuide(item)}
                  className="fest-card group flex h-full flex-col justify-between rounded-2xl border border-[#e6decb] bg-[#f8f5ec] p-4 text-left transition-colors hover:border-[#cb8d36] hover:bg-white"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-[17px] font-bold text-[#143f34] group-hover:text-[#a95512]">
                        {pickText(item.title, lang)}
                      </h3>
                      <ArrowRight className="h-4 w-4 shrink-0 text-[#8c440e] transition-transform group-hover:translate-x-0.5" />
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-[#496157]">
                      {pickText(item.shortDesc, lang)}
                    </p>
                  </div>
                </button>
              ))}
          </div>
        )}
      </div>

      {/* Treatment Guide Detail Modal */}
      {selectedTreatment && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="treatment-modal-title"
          onClick={() => setSelectedTreatment(null)}
        >
          <div
            className="modal-enter relative max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-[#fffcf6] p-6 text-left text-[#143f34] sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedTreatment(null)}
              aria-label="Close"
              className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#e5dac2] bg-white text-[#143f34] hover:bg-[#f6f1e5]"
            >
              <X className="h-5 w-5" />
            </button>

            <p className="text-xs font-semibold text-[#8c440e]">
              {selectedTreatment.id === 'other-problems'
                ? lang === 'en'
                  ? 'Sunshine Ayurveda Clinic'
                  : lang === 'hi'
                    ? 'सनशाइन आयुर्वेद क्लिनिक'
                    : 'સનશાઈન આયુર્વેદા ક્લિનિક'
                : lang === 'en'
                  ? 'Ayurvedic Care Guide'
                  : lang === 'hi'
                    ? 'आयुर्वेदिक मार्गदर्शन'
                    : 'આયુર્વેદિક માર્ગદર્શિકા'}
            </p>
            <h3
              id="treatment-modal-title"
              className="mt-1 pr-10 text-2xl font-bold text-[#143f34] sm:text-3xl"
            >
              {selectedTreatment.id === 'other-problems'
                ? lang === 'en'
                  ? 'Available Treatments'
                  : lang === 'hi'
                    ? 'उपलब्ध उपचार'
                    : 'ઉપલબ્ધ સારવાર'
                : pickText(selectedTreatment.title, lang)}
            </h3>

            {selectedTreatment.id === 'other-problems' ? (
              <>
                <p className="mt-2 text-[14.5px] leading-relaxed text-[#3f594e]">
                  {lang === 'en'
                    ? 'Select any condition below to book a personalized Ayurvedic consultation.'
                    : lang === 'hi'
                      ? 'व्यक्तिगत आयुर्वेदिक परामर्श बुक करने के लिए नीचे किसी भी समस्या पर क्लिक करें।'
                      : 'વ્યક્તિગત આયુર્વેદિક સલાહ માટે નીચે આપેલી કોઈપણ સમસ્યા પસંદ કરો.'}
                </p>

                <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3">
                  {AVAILABLE_TREATMENTS_LIST.map((cond) => {
                    const Icon = AVAILABLE_ICON_MAP[cond.icon];
                    const condLabel = pickText(cond.label, lang);
                    return (
                      <button
                        key={cond.id}
                        type="button"
                        onClick={() => {
                          onBookTopic(condLabel);
                          setSelectedTreatment(null);
                        }}
                        className="group flex min-h-[54px] items-center gap-3 rounded-xl border border-[#e3dac6] bg-white px-3 py-2.5 text-left transition-all hover:border-[#155340] hover:bg-[#f2f7f3]"
                      >
                        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#d6e4da] bg-[#eef5f0] text-[#155340] transition-colors group-hover:bg-[#155340] group-hover:text-white">
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <span className="flex-1 text-[14.5px] font-semibold leading-snug text-[#143f34] group-hover:text-[#0f3a2e]">
                          {condLabel}
                        </span>
                        <ArrowRight
                          className="h-4 w-4 shrink-0 text-[#9aa8a0] transition-transform group-hover:translate-x-0.5 group-hover:text-[#155340]"
                          aria-hidden="true"
                        />
                      </button>
                    );
                  })}
                </div>

                <div className="mt-5 rounded-xl border border-[#dce6dc] bg-[#f1f6f1] px-4 py-3 text-center">
                  <p className="flex items-center justify-center gap-2 text-[15px] font-bold text-[#143f34]">
                    <Leaf className="h-4 w-4 shrink-0 text-[#155340]" aria-hidden="true" />
                    <span>
                      {lang === 'en'
                        ? 'Embrace Ayurveda, Restore Wellness'
                        : lang === 'hi'
                          ? 'आयुर्वेद अपनाएं, बीमारी हटाएं'
                          : 'આયુર્વેદ અપનાવો, બીમારી હટાવો'}
                    </span>
                  </p>
                </div>
              </>
            ) : (
              <>
                <p className="mt-2 text-[15px] leading-relaxed text-[#3f594e]">
                  {pickText(selectedTreatment.shortDesc, lang)}
                </p>
                <p className="mt-3 rounded-xl border border-[#e7deca] bg-[#f8f3e5] p-3.5 text-sm text-[#435b50]">
                  <Leaf className="mr-1.5 inline h-4 w-4 text-[#155340]" aria-hidden="true" />
                  {pickText(selectedTreatment.doshaNote, lang)}
                </p>

                <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div>
                    <h4 className="text-sm font-bold text-[#143f34]">
                      {lang === 'en' ? 'Common Symptoms' : lang === 'hi' ? 'सामान्य लक्षण' : 'સામાન્ય લક્ષણો'}
                    </h4>
                    <ul className="mt-2.5 space-y-2 text-sm text-[#3f594e]">
                      {selectedTreatment.symptoms.map((sym, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#a95512]" aria-hidden="true" />
                          <span>{pickText(sym, lang)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 className="text-sm font-bold text-[#143f34]">
                      {lang === 'en' ? 'Our Consultation Approach' : lang === 'hi' ? 'उपचार एवं परामर्श पद्धति' : 'ક્લિનિકની સારવાર પદ્ધતિ'}
                    </h4>
                    <ul className="mt-2.5 space-y-2 text-sm text-[#3f594e]">
                      {selectedTreatment.careApproach.map((step, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#155340]" aria-hidden="true" />
                          <span>{pickText(step, lang)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-1 gap-4 border-t border-[#e8dec7] pt-5 sm:grid-cols-2">
                  <div className="rounded-xl bg-[#eef4eb] p-4">
                    <h4 className="text-sm font-bold text-[#103e32]">
                      {lang === 'en' ? 'Helpful Foods (Pathya)' : lang === 'hi' ? 'क्या खाएं (पथ्य)' : 'શું લેવું (પથ્ય)'}
                    </h4>
                    <ul className="mt-2 space-y-1.5 text-sm text-[#2c4a3e]">
                      {selectedTreatment.dietTips.prefer.map((item, i) => (
                        <li key={i}>{pickText(item, lang)}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl bg-[#faf0e6] p-4">
                    <h4 className="text-sm font-bold text-[#8c440e]">
                      {lang === 'en' ? 'Foods to Limit (Apathya)' : lang === 'hi' ? 'क्या टालें (अपथ्य)' : 'શું ટાળવું (અપથ્ય)'}
                    </h4>
                    <ul className="mt-2 space-y-1.5 text-sm text-[#633c20]">
                      {selectedTreatment.dietTips.avoid.map((item, i) => (
                        <li key={i}>{pickText(item, lang)}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <p className="mt-4 text-xs text-[#5d7367]">
                  {pickText(selectedTreatment.durationNote, lang)}
                </p>
              </>
            )}

            <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-[#e8dec7] pt-5">
              <button
                type="button"
                onClick={() => setSelectedTreatment(null)}
                className="fest-outline-btn min-h-[44px] rounded-xl border border-[#cfc6b2] bg-white px-5 py-2.5 text-sm font-semibold text-[#143f34] hover:bg-[#f4efe2]"
              >
                {lang === 'en' ? 'Close' : lang === 'hi' ? 'बंद करें' : 'બંધ કરો'}
              </button>
              <button
                type="button"
                onClick={() => {
                  onBookTopic(pickText(selectedTreatment.title, lang));
                  setSelectedTreatment(null);
                }}
                className="fest-cta-btn inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#155340] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#103e32]"
              >
                {isFestivalActive && (
                  <FestivalMotif
                    themeId={festivalThemeId}
                    className="h-4 w-4 shrink-0 text-[#fde68a]"
                  />
                )}
                {pickText(UI_STRINGS.care.bookForTopic, lang)}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
