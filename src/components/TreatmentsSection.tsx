import React, { useMemo, useState } from 'react';
import { ArrowRight, Check, Leaf, Search, X } from 'lucide-react';
import { CLINIC_ASSETS, TREATMENTS, UI_STRINGS, pickText } from '../data/clinicData';
import type { Lang, TreatmentGuide } from '../types';

interface TreatmentsSectionProps {
  lang: Lang;
  onBookTopic: (topicTitle: string) => void;
}

type CategoryFilter = 'all' | 'digestive' | 'women' | 'pain' | 'lifestyle';

export const TreatmentsSection: React.FC<TreatmentsSectionProps> = ({
  lang,
  onBookTopic,
}) => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [selectedTreatment, setSelectedTreatment] = useState<TreatmentGuide | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TREATMENTS.filter((item) => {
      const catMatch = category === 'all' || item.category === category;
      if (!catMatch) return false;
      if (!q) return true;
      const haystack = [
        item.title.gu,
        item.title.en,
        item.title.hi,
        item.shortDesc.gu,
        item.shortDesc.en,
        item.shortDesc.hi,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [category, query]);

  const filterTabs: { id: CategoryFilter; label: typeof UI_STRINGS.care.allTab }[] = [
    { id: 'all', label: UI_STRINGS.care.allTab },
    { id: 'digestive', label: UI_STRINGS.care.digestiveTab },
    { id: 'women', label: UI_STRINGS.care.womenTab },
    { id: 'pain', label: UI_STRINGS.care.painTab },
    { id: 'lifestyle', label: UI_STRINGS.care.lifestyleTab },
  ];

  return (
    <section id="care" className="bg-[#fffdf8] px-4 py-9 md:px-8 md:py-11">
      <div className="mx-auto max-w-[1220px]">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-[clamp(1.7rem,3vw,2.45rem)] font-bold leading-tight text-[#143f34]">
            {pickText(UI_STRINGS.care.heading, lang)}
          </h2>
          <p className="mt-2 text-[15px] leading-relaxed text-[#496157]">
            {pickText(UI_STRINGS.care.subheading, lang)}
          </p>
        </div>

        {/* Interactive Filter Controls + Search Bar */}
        <div className="mt-5 flex flex-col items-stretch justify-between gap-3 md:flex-row md:items-center">
          <div className="flex max-w-full flex-wrap items-center gap-1 rounded-xl border border-[#e6decb] bg-[#f4efe2] p-1 md:flex-nowrap md:overflow-x-auto">
            {filterTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategory(tab.id)}
                className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors sm:px-3.5 sm:text-sm ${
                  category === tab.id
                    ? 'bg-white text-[#103e32] shadow-xs'
                    : 'text-[#4c6256] hover:text-[#103e32]'
                }`}
              >
                {pickText(tab.label, lang)}
              </button>
            ))}
          </div>

          <div className="relative w-full md:max-w-xs">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64786c]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={pickText(UI_STRINGS.care.searchPlaceholder, lang)}
              aria-label={pickText(UI_STRINGS.care.searchPlaceholder, lang)}
              className="min-h-[44px] w-full rounded-xl border border-[#d6ccb4] bg-white pl-10 pr-4 text-sm text-[#143f34] placeholder:text-[#74847b] focus:border-[#155340] focus:outline-none"
            />
          </div>
        </div>

        {/* Primary 6 Core Visual Cards + Extended Condition Guides */}
        {filtered.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-[#e6decb] bg-white p-8 text-center">
            <p className="text-[15px] text-[#496157]">
              {lang === 'en'
                ? 'No matching treatment found. Reset your filter to see all conditions.'
                : lang === 'hi'
                  ? 'कोई परिणाम नहीं मिला। सभी उपचार देखने के लिए फ़िल्टर रीसेट करें।'
                  : 'કોઈ મેળ ખાતી સારવાર મળી નથી. બધી સારવાર જોવા ફિલ્ટર રીસેટ કરો.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setCategory('all');
              }}
              className="mt-4 inline-flex min-h-[42px] items-center rounded-lg border border-[#155340] px-4 py-2 text-sm font-semibold text-[#155340] hover:bg-[#155340] hover:text-white"
            >
              {lang === 'en' ? 'Reset Filters' : lang === 'hi' ? 'फ़िल्टर रीसेट करें' : 'ફિલ્ટર રીસેટ કરો'}
            </button>
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-6">
            {filtered
              .filter((t) => t.isCoreCard)
              .map((item) => {
                const idx = item.spriteIndex ?? 0;
                const posX = `${(idx % 3) * 50}%`;
                const posY = `${Math.floor(idx / 3) * 100}%`;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedTreatment(item)}
                    className="group flex flex-col items-center rounded-2xl border border-[#ede4d1] bg-white p-3 pb-4 text-center transition-all duration-200 hover:-translate-y-1 hover:border-[#cb8d36]"
                  >
                    <div
                      className="treatment-sprite aspect-square w-full rounded-xl bg-[#fff7eb]"
                      style={{
                        backgroundImage: `url(${CLINIC_ASSETS.careSprite})`,
                        backgroundPosition: `${posX} ${posY}`,
                      }}
                      aria-hidden="true"
                    />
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
        )}

        {/* Secondary Extended Conditions Strip (clean typographic cards, no pill clutter) */}
        {filtered.some((t) => !t.isCoreCard) && (
          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3 md:gap-4">
            {filtered
              .filter((t) => !t.isCoreCard)
              .map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedTreatment(item)}
                  className="group flex h-full flex-col justify-between rounded-2xl border border-[#e6decb] bg-[#f8f5ec] p-4 text-left transition-colors hover:border-[#cb8d36] hover:bg-white"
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
              {lang === 'en'
                ? 'Ayurvedic Care Guide'
                : lang === 'hi'
                  ? 'आयुर्वेदिक मार्गदर्शन'
                  : 'આયુર્વેદિક માર્ગદર્શિકા'}
            </p>
            <h3
              id="treatment-modal-title"
              className="mt-1 pr-10 text-2xl font-bold text-[#143f34] sm:text-3xl"
            >
              {pickText(selectedTreatment.title, lang)}
            </h3>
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

            <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-[#e8dec7] pt-5">
              <button
                type="button"
                onClick={() => setSelectedTreatment(null)}
                className="min-h-[44px] rounded-xl border border-[#cfc6b2] bg-white px-5 py-2.5 text-sm font-semibold text-[#143f34] hover:bg-[#f4efe2]"
              >
                {lang === 'en' ? 'Close' : lang === 'hi' ? 'बंद करें' : 'બંધ કરો'}
              </button>
              <button
                type="button"
                onClick={() => {
                  onBookTopic(pickText(selectedTreatment.title, lang));
                  setSelectedTreatment(null);
                }}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#155340] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#103e32]"
              >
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
