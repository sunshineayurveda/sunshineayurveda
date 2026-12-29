import React, { useMemo, useState } from 'react';
import { ArrowRight, Check, RotateCw } from 'lucide-react';
import {
  BODY_MAP_ZONES,
  type BodyMapZone,
  type BodyViewSide,
} from '../data/bodyMapData';
import { pickText } from '../data/clinicData';
import type { FestivalThemeId, Lang } from '../types';
import { FestivalMotif } from './FestivalMotif';

interface BodyMapSectionProps {
  lang: Lang;
  festivalThemeId?: FestivalThemeId | string;
  showFestElements?: boolean;
  onBookTopic: (topicTitle: string) => void;
}

const COPY = {
  eyebrow: {
    gu: 'શરીરનો પંચકર્મ નકશો',
    en: 'Interactive Panchakarma Guide',
    hi: 'इंटरैक्टिव पंचकर्म मानचित्र',
  },
  heading: {
    gu: 'તકલીફ ક્યાં છે? શરીર પર ક્લિક કરીને સારવાર જાણો',
    en: 'Tap Where It Hurts to See Ayurvedic Care',
    hi: 'समस्या कहाँ है? शरीर पर क्लिक कर उपचार जानें',
  },
  subheading: {
    gu: 'શરીરના ભાગ અથવા નીચેના બટન પસંદ કરો — તરત યોગ્ય પંચકર્મ ચિકિત્સા, દોષ અને ઘરેલું કાળજી જુઓ.',
    en: 'Select any body zone on the diagram or quick tabs to explore root-cause Panchakarma therapies and home guidance.',
    hi: 'शरीर के हिस्से या नीचे दिए बटन चुनें — तुरंत सही पंचकर्म चिकित्सा, दोष और घरेलू देखभाल देखें।',
  },
  frontBtn: {
    gu: 'આગળનો ભાગ',
    en: 'Front View',
    hi: 'सामने का भाग',
  },
  backBtn: {
    gu: 'પાછળનો ભાગ',
    en: 'Back View',
    hi: 'पीछे का भाग',
  },
  quickSelectLabel: {
    gu: 'ઝડપથી ભાગ પસંદ કરો',
    en: 'Quick select zone',
    hi: 'त्वरित भाग चुनें',
  },
  doshaPrefix: {
    gu: 'સંબંધિત દોષ',
    en: 'Associated Dosha',
    hi: 'संबंधित दोष',
  },
  therapiesTitle: {
    gu: 'સૂચવેલી પંચકર્મ અને આયુર્વેદિક સારવાર',
    en: 'Recommended Panchakarma Therapies',
    hi: 'सुझाई गई पंचकर्म एवं आयुर्वेदिक चिकित्सा',
  },
  symptomsTitle: {
    gu: 'આ તકલીફોમાં ખાસ ઉપયોગી',
    en: 'Helpful For Symptoms Like',
    hi: 'इन लक्षणों में विशेष उपयोगी',
  },
  homeTipTitle: {
    gu: 'ઘરેલું કાળજી (વૈદ્યકીય સલાહ)',
    en: 'Daily Home Care Guidance',
    hi: 'दैनिक घरेलू देखभाल सलाह',
  },
  bookCta: {
    gu: 'આ સારવાર માટે મુલાકાત બુક કરો',
    en: 'Book Consultation for This',
    hi: 'इस उपचार के लिए अपॉइंटमेंट बुक करें',
  },
  backViewHint: {
    gu: 'કમર અને કરોડરજ્જુ માટે પાછળનો ભાગ જુઓ',
    en: 'Switch to Back View for Spine & Sciatica',
    hi: 'कमर व रीढ़ के लिए पीछे का भाग देखें',
  },
};

export const BodyMapSection: React.FC<BodyMapSectionProps> = ({
  lang,
  festivalThemeId = 'default',
  showFestElements = false,
  onBookTopic,
}) => {
  const [selectedZoneId, setSelectedZoneId] = useState<BodyMapZone['id']>('digestion');
  const [viewSide, setViewSide] = useState<BodyViewSide>('front');
  const isFestivalActive = festivalThemeId !== 'default';

  const activeZone = useMemo(
    () => BODY_MAP_ZONES.find((z) => z.id === selectedZoneId) ?? BODY_MAP_ZONES[0],
    [selectedZoneId]
  );

  const handleSelectZone = (zone: BodyMapZone) => {
    setSelectedZoneId(zone.id);
    const hasCurrentSide = Boolean(zone.coords[viewSide]);
    if (!hasCurrentSide) {
      setViewSide(zone.defaultView);
    }
  };

  const visiblePins = useMemo(
    () =>
      BODY_MAP_ZONES.map((zone) => {
        const pt = zone.coords[viewSide];
        return pt ? { zone, pt } : null;
      }).filter((item): item is { zone: BodyMapZone; pt: { x: number; y: number } } => item !== null),
    [viewSide]
  );

  const activePinPoint = activeZone.coords[viewSide];

  return (
    <section
      id="bodymap"
      className="fest-section-pattern border-t border-[#eadfca] bg-[#fffcf6] px-4 py-9 md:px-8 md:py-11"
    >
      <div className="mx-auto max-w-[1220px]">
        {/* Section Header */}
        <div className="mx-auto max-w-2xl text-center">
          <div className="flex items-center justify-center gap-2 text-sm font-semibold text-[#a95512]">
            {showFestElements && (
              <FestivalMotif
                themeId={festivalThemeId}
                className="h-4 w-4 shrink-0"
              />
            )}
            <span>{pickText(COPY.eyebrow, lang)}</span>
          </div>
          <h2
            className="mt-1.5 text-[clamp(1.7rem,3vw,2.45rem)] font-bold leading-tight text-[#143f34]"
            style={{ textWrap: 'balance' }}
          >
            {pickText(COPY.heading, lang)}
          </h2>
          <p className="mt-2 text-[15px] leading-relaxed text-[#496157]">
            {pickText(COPY.subheading, lang)}
          </p>
        </div>

        {/* 2-Column Interactive Layout */}
        <div className="mt-7 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Left Column: Interactive Silhouette & Quick Zone Selector */}
          <div className="fest-card flex flex-col justify-between rounded-2xl border border-[#e3d9c3] bg-[#f7f3e8] p-4 sm:p-6 lg:col-span-5">
            {/* View Switcher Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div
                role="tablist"
                aria-label="Body perspective toggle"
                className="inline-flex items-center gap-1 rounded-xl border border-[#ded3ba] bg-white p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewSide === 'front'}
                  onClick={() => setViewSide('front')}
                  className={`min-h-[38px] whitespace-nowrap shrink-0 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    viewSide === 'front'
                      ? 'bg-[#155340] text-white'
                      : 'text-[#3f594e] hover:text-[#143f34]'
                  }`}
                >
                  {pickText(COPY.frontBtn, lang)}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewSide === 'back'}
                  onClick={() => setViewSide('back')}
                  className={`min-h-[38px] whitespace-nowrap shrink-0 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    viewSide === 'back'
                      ? 'bg-[#155340] text-white'
                      : 'text-[#3f594e] hover:text-[#143f34]'
                  }`}
                >
                  {pickText(COPY.backBtn, lang)}
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  const backZone = BODY_MAP_ZONES.find((z) => z.id === 'spine');
                  if (viewSide === 'front' && backZone) {
                    setSelectedZoneId('spine');
                    setViewSide('back');
                  } else {
                    setViewSide('front');
                    if (selectedZoneId === 'spine') {
                      setSelectedZoneId('digestion');
                    }
                  }
                }}
                className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap shrink-0 text-xs font-semibold text-[#a95512] underline underline-offset-4 transition-colors hover:text-[#155340]"
              >
                <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {viewSide === 'front'
                    ? pickText(COPY.backBtn, lang)
                    : pickText(COPY.frontBtn, lang)}
                </span>
              </button>
            </div>

            {/* Anatomical Silhouette Canvas */}
            <div className="relative mx-auto my-4 w-full max-w-[290px] select-none">
              <div className="relative aspect-[320/520] w-full">
                <svg
                  viewBox="0 0 320 520"
                  className="h-full w-full overflow-visible"
                  role="img"
                  aria-label={
                    viewSide === 'front'
                      ? 'Interactive human body front silhouette for Ayurvedic therapies'
                      : 'Interactive human body back silhouette for spinal therapies'
                  }
                >
                  <defs>
                    <radialGradient id="bodyMapAura" cx="50%" cy="46%" r="52%">
                      <stop offset="0%" stopColor="#155340" stopOpacity="0.08" />
                      <stop offset="100%" stopColor="#155340" stopOpacity="0" />
                    </radialGradient>
                    <linearGradient id="bodyFillGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#ffffff" />
                      <stop offset="100%" stopColor="#f0e9d7" />
                    </linearGradient>
                  </defs>

                  {/* Soft background aura */}
                  <ellipse cx="160" cy="250" rx="135" ry="230" fill="url(#bodyMapAura)" />

                  {/* Human Anatomical Silhouette Path (symmetric 320x520) */}
                  {/* Head */}
                  <ellipse
                    cx="160"
                    cy="50"
                    rx="25"
                    ry="31"
                    fill="url(#bodyFillGrad)"
                    stroke="#8fa699"
                    strokeWidth="1.8"
                  />

                  {/* Neck, Shoulders, Arms, Torso, Pelvis & Legs */}
                  <path
                    d="
                      M 146 79
                      L 145 96
                      C 145 101, 110 105, 95 117
                      C 82 128, 72 186, 61 242
                      C 58 258, 63 272, 72 272
                      C 80 272, 84 256, 87 240
                      L 104 156
                      C 107 175, 110 198, 108 220
                      C 106 239, 103 259, 108 286
                      L 114 374
                      L 116 468
                      C 116 483, 122 496, 134 496
                      C 144 496, 148 483, 148 468
                      L 150 374
                      L 155 292
                      C 157 285, 163 285, 165 292
                      L 170 374
                      L 172 468
                      C 172 483, 176 496, 186 496
                      C 198 496, 204 483, 204 468
                      L 206 374
                      L 212 286
                      C 217 259, 214 239, 212 220
                      C 210 198, 213 175, 216 156
                      L 233 240
                      C 236 256, 240 272, 248 272
                      C 257 272, 262 258, 259 242
                      C 248 186, 238 128, 225 117
                      C 210 105, 175 101, 175 96
                      L 174 79
                      Z
                    "
                    fill="url(#bodyFillGrad)"
                    stroke="#8fa699"
                    strokeWidth="1.8"
                    strokeLinejoin="round"
                  />

                  {/* Subtle Nadi / Anatomical Interior Detail */}
                  {viewSide === 'front' ? (
                    <g stroke="#155340" strokeOpacity="0.22" fill="none" strokeWidth="1.3">
                      {/* Central Sushumna meridian */}
                      <line x1="160" y1="98" x2="160" y2="275" strokeDasharray="3 4" />
                      {/* Collarbones */}
                      <path d="M 118 117 Q 138 124 156 118" />
                      <path d="M 202 117 Q 182 124 164 118" />
                      {/* Rib arch */}
                      <path d="M 122 162 Q 160 176 198 162" strokeDasharray="2 3" />
                      {/* Navel point */}
                      <circle cx="160" cy="215" r="2.2" fill="#155340" fillOpacity="0.22" />
                      {/* Knee contours */}
                      <path d="M 121 384 Q 132 390 143 384" />
                      <path d="M 177 384 Q 188 390 199 384" />
                    </g>
                  ) : (
                    <g stroke="#155340" strokeOpacity="0.26" fill="none" strokeWidth="1.3">
                      {/* Vertebral column along spine */}
                      <line x1="160" y1="92" x2="160" y2="262" strokeDasharray="4 3" />
                      {[120, 140, 160, 180, 200, 220, 240].map((vy) => (
                        <line key={vy} x1="154" y1={vy} x2="166" y2={vy} />
                      ))}
                      {/* Shoulder blades */}
                      <path d="M 120 128 Q 138 148 134 176" />
                      <path d="M 200 128 Q 182 148 186 176" />
                      {/* Lumbar curve */}
                      <path d="M 134 234 Q 160 246 186 234" strokeDasharray="2 3" />
                      {/* Back of knees */}
                      <path d="M 121 385 L 143 385" />
                      <path d="M 177 385 L 199 385" />
                    </g>
                  )}

                  {/* Subtle active marma focus ring around active pin */}
                  {activePinPoint && (
                    <g pointerEvents="none">
                      <circle
                        cx={(activePinPoint.x / 100) * 320}
                        cy={(activePinPoint.y / 100) * 520}
                        r="22"
                        fill="#a95512"
                        fillOpacity="0.1"
                        stroke="#a95512"
                        strokeOpacity="0.45"
                        strokeWidth="1.2"
                        strokeDasharray="3 3"
                      />
                    </g>
                  )}
                </svg>

                {/* Interactive Hotspot Pins (44px accessible touch targets) */}
                {visiblePins.map(({ zone, pt }) => {
                  const isActive = zone.id === activeZone.id;
                  const label = pickText(zone.shortLabel, lang);
                  return (
                    <button
                      key={`${viewSide}-${zone.id}`}
                      type="button"
                      onClick={() => handleSelectZone(zone)}
                      aria-label={label}
                      aria-pressed={isActive}
                      style={{
                        left: `${pt.x}%`,
                        top: `${pt.y}%`,
                        transform: 'translate(-50%, -50%)',
                      }}
                      className="group absolute z-10 flex h-11 w-11 items-center justify-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#155340]"
                    >
                      <span
                        className={`flex items-center justify-center rounded-full border-2 transition-transform duration-150 ${
                          isActive
                            ? 'h-6 w-6 scale-110 border-white bg-[#a95512] shadow-md'
                            : 'h-4 w-4 border-white bg-[#155340] group-hover:scale-125 group-hover:bg-[#a95512]'
                        }`}
                      >
                        <span
                          className={`rounded-full bg-white ${
                            isActive ? 'h-2 w-2' : 'h-1.5 w-1.5'
                          }`}
                        />
                      </span>
                      <span
                        className={`pointer-events-none absolute left-1/2 top-full mt-0.5 -translate-x-1/2 whitespace-nowrap rounded-md px-2 py-0.5 text-[11px] font-semibold shadow-sm transition-opacity duration-150 ${
                          isActive
                            ? 'bg-[#143f34] text-white opacity-100'
                            : 'bg-white/95 text-[#143f34] opacity-0 group-hover:opacity-100'
                        }`}
                      >
                        {label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quick Zone Selector Bar (Easy 1-tap access on small phones) */}
            <div className="border-t border-[#e0d6be] pt-3.5">
              <p className="text-xs font-medium text-[#5a7165]">
                {pickText(COPY.quickSelectLabel, lang)}
                {viewSide === 'front' && (
                  <>
                    {' '}
                    <span aria-hidden="true">·</span>{' '}
                    <span className="text-[#a95512]">{pickText(COPY.backViewHint, lang)}</span>
                  </>
                )}
              </p>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {BODY_MAP_ZONES.map((zone) => {
                  const isActive = zone.id === activeZone.id;
                  return (
                    <button
                      key={zone.id}
                      type="button"
                      onClick={() => handleSelectZone(zone)}
                      className={`min-h-[38px] whitespace-nowrap shrink-0 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                        isActive
                          ? 'border-[#155340] bg-[#155340] text-white'
                          : 'border-[#ddd2b8] bg-white text-[#234b3f] hover:border-[#155340] hover:bg-[#edf5f0]'
                      }`}
                    >
                      {pickText(zone.shortLabel, lang)}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: Live Ayurvedic Therapy & Guidance Card */}
          <div className="fest-card flex flex-col justify-between rounded-2xl border border-[#e3d9c3] bg-white p-5 sm:p-7 lg:col-span-7">
            <div>
              {/* Unboxed Kicker Metadata */}
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#a95512]">
                <span>{pickText(activeZone.shortLabel, lang)}</span>
                <span aria-hidden="true" className="text-[#b8aa8d]">
                  ·
                </span>
                <span className="text-[#155340]">
                  {pickText(COPY.doshaPrefix, lang)}: {pickText(activeZone.dosha, lang)}
                </span>
                <span aria-hidden="true" className="text-[#b8aa8d]">
                  ·
                </span>
                <span className="text-[#5a7165]">
                  {activeZone.defaultView === 'back'
                    ? pickText(COPY.backBtn, lang)
                    : pickText(COPY.frontBtn, lang)}
                </span>
              </div>

              <h3 className="mt-2 text-2xl font-bold leading-snug text-[#143f34] sm:text-[1.75rem]">
                {pickText(activeZone.title, lang)}
              </h3>
              <p className="mt-1.5 text-[15px] leading-relaxed text-[#466055]">
                {pickText(activeZone.subtitle, lang)}
              </p>

              {/* Recommended Panchakarma Therapies (Clean 01 / 02 editorial blocks) */}
              <div className="mt-6 border-t border-[#ece5d5] pt-5">
                <h4 className="text-sm font-bold text-[#143f34]">
                  {pickText(COPY.therapiesTitle, lang)}
                </h4>
                <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {activeZone.therapies.map((therapy, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-[#e7decb] bg-[#fbf8f0] p-4"
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <p className="text-sm font-bold text-[#143f34]">
                          <span className="mr-1.5 font-display text-[#a95512] tabular-nums">
                            0{idx + 1}.
                          </span>
                          {pickText(therapy.name, lang)}
                        </p>
                        <span className="whitespace-nowrap shrink-0 text-xs font-medium text-[#5a7165] tabular-nums">
                          {pickText(therapy.duration, lang)}
                        </span>
                      </div>
                      <p className="mt-2 text-[13px] leading-relaxed text-[#455e53]">
                        {pickText(therapy.description, lang)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Symptoms Checklist */}
              <div className="mt-6 border-t border-[#ece5d5] pt-5">
                <h4 className="text-sm font-bold text-[#143f34]">
                  {pickText(COPY.symptomsTitle, lang)}
                </h4>
                <ul className="mt-2.5 space-y-2">
                  {activeZone.symptoms.map((symptom, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-sm leading-relaxed text-[#355046]"
                    >
                      <Check
                        className="mt-1 h-4 w-4 shrink-0 text-[#155340]"
                        aria-hidden="true"
                      />
                      <span>{pickText(symptom, lang)}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Home Care Guidance (Clean hairline box, no left accent stripe) */}
              <div className="mt-5 rounded-xl border border-[#dce6dc] bg-[#f3f8f4] p-4">
                <p className="text-xs font-bold text-[#155340]">
                  {pickText(COPY.homeTipTitle, lang)}
                </p>
                <p className="mt-1 text-sm leading-relaxed text-[#2d4a3f]">
                  {pickText(activeZone.homeTip, lang)}
                </p>
              </div>
            </div>

            {/* Single Dominant Primary CTA */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#ece5d5] pt-5">
              <button
                type="button"
                onClick={() => onBookTopic(pickText(activeZone.bookingTopic, lang))}
                className="fest-cta-btn inline-flex min-h-[46px] items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-xl bg-[#155340] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#103e32]"
              >
                <span>{pickText(COPY.bookCta, lang)}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              {isFestivalActive && (
                <p className="text-xs font-medium text-[#7b6745]">
                  {pickText(activeZone.bookingTopic, lang)}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
