import React, { useMemo, useState } from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import {
  DOSHA_PROFILES,
  DOSHA_QUESTIONS,
  UI_STRINGS,
  pickText,
} from '../data/clinicData';
import type { DoshaKey, FestivalThemeId, Lang } from '../types';
import { calculateIndianBmi } from '../utils/clinicHelpers';
import { FestivalMotif } from './FestivalMotif';

interface WellnessToolsSectionProps {
  lang: Lang;
  festivalThemeId?: FestivalThemeId | string;
  activeTab: 'dosha' | 'bmi';
  onTabChange: (tab: 'dosha' | 'bmi') => void;
  onAttachDoshaToBooking: (summaryText: string) => void;
  onBookWeightConsult: () => void;
}

export const WellnessToolsSection: React.FC<WellnessToolsSectionProps> = ({
  lang,
  festivalThemeId = 'default',
  activeTab,
  onTabChange,
  onAttachDoshaToBooking,
  onBookWeightConsult,
}) => {
  const isFestivalActive = festivalThemeId !== 'default';
  const [answers, setAnswers] = useState<Record<string, DoshaKey>>({});
  const [step, setStep] = useState(0);

  const [heightCm, setHeightCm] = useState('165');
  const [weightKg, setWeightKg] = useState('68');

  const answeredCount = Object.keys(answers).length;
  const quizComplete = answeredCount === DOSHA_QUESTIONS.length;

  const doshaScores = useMemo(() => {
    const counts: Record<DoshaKey, number> = { vata: 0, pitta: 0, kapha: 0 };
    Object.values(answers).forEach((d) => {
      counts[d] += 1;
    });
    const total = Math.max(1, answeredCount);
    const ranked = (['vata', 'pitta', 'kapha'] as DoshaKey[])
      .map((key) => ({
        key,
        count: counts[key],
        pct: Math.round((counts[key] / total) * 100),
      }))
      .sort((a, b) => b.count - a.count);
    return { counts, ranked, dominant: ranked[0].key };
  }, [answers, answeredCount]);

  const bmiResult = useMemo(
    () => calculateIndianBmi(Number(heightCm), Number(weightKg)),
    [heightCm, weightKg]
  );

  const bmiCategoryLabels: Record<
    'under' | 'ideal' | 'over' | 'obese',
    Record<Lang, { label: string; advice: string }>
  > = {
    under: {
      gu: { label: 'ઓછું વજન (Underweight)', advice: 'પોષક અને વાત-શાંત આહાર તેમજ બળવર્ધક સલાહ માટે ડૉક્ટરને મળો.' },
      en: { label: 'Underweight', advice: 'Consider a nourishing, Vata-balancing meal plan guided by our doctors.' },
      hi: { label: 'कम वजन (Underweight)', advice: 'पोषक एवं बलवर्धक आयुर्वेदिक आहार योजना के लिए परामर्श लें।' },
    },
    ideal: {
      gu: { label: 'સંતુલિત વજન (Healthy Range)', advice: 'તમારું વજન ભારતીય માપદંડ મુજબ આદર્શ છે. દિનચર્યા અને પાચન જાળવી રાખો.' },
      en: { label: 'Healthy Indian Range', advice: 'Your weight is within the recommended Asian-Indian range (18.5–22.9).' },
      hi: { label: 'संतुलित वजन (Healthy Range)', advice: 'आपका वजन भारतीय मानदंड (18.5–22.9) के अनुसार आदर्श है।' },
    },
    over: {
      gu: { label: 'સામાન્યથી વધુ (Overweight)', advice: 'હળવો ગરમ આહાર અને નિયમિત ચાલવાથી સરળતાથી સંતુલન લાવી શકાય.' },
      en: { label: 'Above Ideal Range', advice: 'Gentle metabolism-friendly meals and brisk walking can restore balance.' },
      hi: { label: 'सामान्य से अधिक (Overweight)', advice: 'हल्के गर्म भोजन और नियमित टहलने से संतुलन लाया जा सकता है।' },
    },
    obese: {
      gu: { label: 'વજન નિયંત્રણની જરૂર (Elevated)', advice: 'ક્રેશ ડાયેટ વગર સુરક્ષિત અને ટકાઉ આયુર્વેદિક વજન નિયંત્રણ સલાહ લો.' },
      en: { label: 'Needs Guided Balance', advice: 'Explore our sustainable Ayurvedic weight-balance plan without crash diets.' },
      hi: { label: 'वजन नियंत्रण आवश्यक', advice: 'क्रैश डाइट के बिना स्थायी आयुर्वेदिक वजन नियंत्रण परामर्श लें।' },
    },
  };

  const handleSelectOption = (questionId: string, dosha: DoshaKey) => {
    setAnswers((prev) => ({ ...prev, [questionId]: dosha }));
    if (step < DOSHA_QUESTIONS.length - 1) {
      window.setTimeout(() => setStep((s) => Math.min(DOSHA_QUESTIONS.length - 1, s + 1)), 150);
    }
  };

  const resetQuiz = () => {
    setAnswers({});
    setStep(0);
  };

  const currentQuestion = DOSHA_QUESTIONS[step];
  const dominantProfile = DOSHA_PROFILES[doshaScores.dominant];

  return (
    <section id="wellness" className="fest-section-pattern bg-[#fffcf6] px-4 py-9 md:px-8 md:py-11">
      <div className="mx-auto max-w-[1060px]">
        <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-[clamp(1.7rem,3vw,2.35rem)] font-bold text-[#143f34]">
              {pickText(UI_STRINGS.wellness.heading, lang)}
            </h2>
            <p className="mt-1.5 max-w-xl text-[15px] text-[#496157]">
              {lang === 'en'
                ? 'Quick self-checks before your clinic visit. Note: these are educational tools, not a medical diagnosis.'
                : lang === 'hi'
                  ? 'मुलाकात से पहले त्वरित स्व-जाँच। यह केवल जानकारी के लिए है, अंतिम निदान डॉक्टर द्वारा ही किया जाता है।'
                  : 'ક્લિનિક મુલાકાત પહેલા પ્રાથમિક સમજ માટે સરળ સ્વ-તપાસ (આ મેડિકલ નિદાન નથી).'}
            </p>
          </div>

          <div className="inline-flex max-w-full flex-wrap items-center gap-1 rounded-xl border border-[#e3d9c3] bg-[#f4efe2] p-1 sm:shrink-0 sm:flex-nowrap">
            <button
              type="button"
              onClick={() => onTabChange('dosha')}
              className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors sm:px-4 sm:text-sm ${
                activeTab === 'dosha'
                  ? 'bg-white text-[#103e32] shadow-xs'
                  : 'text-[#4c6256] hover:text-[#103e32]'
              }`}
            >
              {pickText(UI_STRINGS.wellness.doshaTab, lang)}
            </button>
            <button
              type="button"
              onClick={() => onTabChange('bmi')}
              className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors sm:px-4 sm:text-sm ${
                activeTab === 'bmi'
                  ? 'bg-white text-[#103e32] shadow-xs'
                  : 'text-[#4c6256] hover:text-[#103e32]'
              }`}
            >
              {pickText(UI_STRINGS.wellness.bmiTab, lang)}
            </button>
          </div>
        </div>

        {/* Dosha Quiz View */}
        {activeTab === 'dosha' && (
          <div className="fest-card mt-5 rounded-2xl border border-[#e5dac2] bg-white p-4 sm:p-6">
            {!quizComplete ? (
              <div>
                <div className="flex items-center justify-between gap-4 text-sm text-[#4f675b]">
                  <span className="font-semibold text-[#143f34] tabular-nums">
                    {lang === 'en'
                      ? `Question ${step + 1} of ${DOSHA_QUESTIONS.length}`
                      : lang === 'hi'
                        ? `प्रश्न ${step + 1} / ${DOSHA_QUESTIONS.length}`
                        : `પ્રશ્ન ${step + 1} / ${DOSHA_QUESTIONS.length}`}
                  </span>
                  <span className="tabular-nums">
                    {Math.round(((answeredCount) / DOSHA_QUESTIONS.length) * 100)}%
                  </span>
                </div>

                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#efe8d8]">
                  <div
                    className="h-full rounded-full bg-[#155340] transition-all duration-200"
                    style={{
                      width: `${((step + 1) / DOSHA_QUESTIONS.length) * 100}%`,
                    }}
                  />
                </div>

                <h3 className="mt-4 text-lg font-bold text-[#143f34] sm:text-xl">
                  {pickText(currentQuestion.question, lang)}
                </h3>

                <div className="mt-4 grid grid-cols-1 gap-2.5 md:grid-cols-3 md:gap-3">
                  {currentQuestion.options.map((opt) => {
                    const selected = answers[currentQuestion.id] === opt.dosha;
                    return (
                      <button
                        key={opt.dosha}
                        type="button"
                        onClick={() => handleSelectOption(currentQuestion.id, opt.dosha)}
                        className={`flex min-h-[66px] flex-col items-start justify-center rounded-xl border p-3.5 text-left text-[15px] leading-snug transition-colors ${
                          selected
                            ? 'border-[#155340] bg-[#eef4eb] font-semibold text-[#103e32]'
                            : 'border-[#e0d7c3] bg-[#fffdf8] text-[#355348] hover:border-[#cb8d36] hover:bg-white'
                        }`}
                      >
                        {pickText(opt.label, lang)}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-4 flex items-center justify-between gap-4 border-t border-[#eee7d8] pt-3">
                  <button
                    type="button"
                    disabled={step === 0}
                    onClick={() => setStep((s) => Math.max(0, s - 1))}
                    className="min-h-[40px] rounded-lg px-3 text-sm font-medium text-[#355348] disabled:opacity-40 hover:bg-[#f4efe2]"
                  >
                    ← {lang === 'en' ? 'Previous' : lang === 'hi' ? 'पिछला' : 'પાછળ'}
                  </button>

                  <div className="flex items-center gap-2">
                    {DOSHA_QUESTIONS.map((q, idx) => (
                      <button
                        key={q.id}
                        type="button"
                        aria-label={`Question ${idx + 1}`}
                        onClick={() => setStep(idx)}
                        className={`h-2.5 w-2.5 rounded-full transition-colors ${
                          idx === step
                            ? 'bg-[#a95512]'
                            : answers[q.id]
                              ? 'bg-[#155340]'
                              : 'bg-[#dfd7c5]'
                        }`}
                      />
                    ))}
                  </div>

                  <button
                    type="button"
                    disabled={step === DOSHA_QUESTIONS.length - 1}
                    onClick={() =>
                      setStep((s) => Math.min(DOSHA_QUESTIONS.length - 1, s + 1))
                    }
                    className="min-h-[40px] rounded-lg px-3 text-sm font-medium text-[#355348] disabled:opacity-40 hover:bg-[#f4efe2]"
                  >
                    {lang === 'en' ? 'Next' : lang === 'hi' ? 'अगला' : 'આગળ'} →
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.1fr_0.9fr]">
                <div>
                  <p className="text-xs font-semibold text-[#8c440e]">
                    {pickText(dominantProfile.element, lang)}
                  </p>
                  <h3 className="mt-1 text-2xl font-bold text-[#143f34] sm:text-3xl">
                    {pickText(dominantProfile.name, lang)}
                  </h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-[#3f594e]">
                    {pickText(dominantProfile.summary, lang)}
                  </p>

                  <div className="mt-4 space-y-1.5 border-t border-[#eee7d8] pt-3 text-sm text-[#2c4a3e]">
                    <p className="font-bold text-[#143f34]">
                      {lang === 'en'
                        ? 'Suggested Daily Habits'
                        : lang === 'hi'
                          ? 'दैनिक सुझाव'
                          : 'દિનચર્યા માટે સૂચનો'}
                    </p>
                    {dominantProfile.tips.map((tip, i) => (
                      <p key={i} className="leading-relaxed">
                        {i + 1}. {pickText(tip, lang)}
                      </p>
                    ))}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        const summary = `${pickText(dominantProfile.name, 'en')} (V:${doshaScores.counts.vata}/P:${doshaScores.counts.pitta}/K:${doshaScores.counts.kapha})`;
                        onAttachDoshaToBooking(summary);
                      }}
                      className="fest-cta-btn inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#155340] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#103e32]"
                    >
                      {isFestivalActive && (
                        <FestivalMotif
                          themeId={festivalThemeId}
                          className="h-4 w-4 shrink-0 text-[#fde68a]"
                        />
                      )}
                      {lang === 'en'
                        ? 'Attach Result to Booking'
                        : lang === 'hi'
                          ? 'परिणाम बुकिंग में जोड़ें'
                          : 'પરિણામ બુકિંગમાં જોડો'}
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={resetQuiz}
                      className="fest-outline-btn inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#d6ccb4] px-4 py-2 text-sm font-medium text-[#355348] hover:bg-[#f4efe2]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      {lang === 'en' ? 'Retake Quiz' : lang === 'hi' ? 'फिर से जांचें' : 'ફરીથી કરો'}
                    </button>
                  </div>
                </div>

                {/* Clean Horizontal Proportions Breakdown */}
                <div className="flex flex-col justify-center rounded-xl border border-[#e7deca] bg-[#fbf8f0] p-5">
                  <p className="text-sm font-bold text-[#143f34]">
                    {lang === 'en'
                      ? 'Dosha Balance Breakdown'
                      : lang === 'hi'
                        ? 'दोष संतुलन अनुपात'
                        : 'ત્રિદોષનું પ્રમાણ'}
                  </p>
                  <div className="mt-4 space-y-4">
                    {doshaScores.ranked.map((item) => {
                      const info = DOSHA_PROFILES[item.key];
                      return (
                        <div key={item.key}>
                          <div className="flex items-center justify-between text-sm">
                            <span className="font-semibold text-[#143f34]">
                              {pickText(info.name, lang)}
                            </span>
                            <span className="font-semibold text-[#496157] tabular-nums">
                              {item.pct}%
                            </span>
                          </div>
                          <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-[#e9e1cf]">
                            <div
                              className="h-full rounded-full transition-all duration-300"
                              style={{
                                width: `${item.pct}%`,
                                backgroundColor: info.color,
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <p className="mt-5 text-xs leading-relaxed text-[#5c7166]">
                    {lang === 'en'
                      ? 'Your exact Prakriti is confirmed during Nadi Parikshan at the clinic.'
                      : lang === 'hi'
                        ? 'सटीक प्रकृति की पुष्टि क्लिनिक में नाड़ी परीक्षण से होती है।'
                        : 'ચોક્કસ પ્રકૃતિની ખાતરી ક્લિનિકમાં નાડી પરીક્ષણ દ્વારા થાય છે.'}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* BMI Snapshot Calculator View */}
        {activeTab === 'bmi' && (
          <div className="fest-card mt-5 grid grid-cols-1 gap-5 rounded-2xl border border-[#e5dac2] bg-white p-4 sm:p-6 md:grid-cols-2">
            <div className="space-y-3">
              <h3 className="text-xl font-bold text-[#143f34]">
                {lang === 'en'
                  ? 'Asian-Indian BMI Wellness Check'
                  : lang === 'hi'
                    ? 'भारतीय मानदंड अनुसार BMI जांच'
                    : 'ભારતીય માપદંડ મુજબ BMI તપાસ'}
              </h3>
              <p className="text-sm leading-relaxed text-[#496157]">
                {lang === 'en'
                  ? 'Standard healthy range for Indian adults is 18.5 to 22.9 kg/m².'
                  : lang === 'hi'
                    ? 'भारतीय वयस्कों के लिए स्वस्थ BMI सीमा 18.5 से 22.9 kg/m² है।'
                    : 'ભારતીય વયસ્કો માટે આદર્શ BMI સીમા 18.5 થી 22.9 kg/m² ગણાય છે.'}
              </p>

              <div className="grid grid-cols-2 gap-4 pt-1">
                <label className="block text-sm font-medium text-[#143f34]">
                  {lang === 'en' ? 'Height (cm)' : lang === 'hi' ? 'ऊंचाई (cm)' : 'ઊંચાઈ (સેમી)'}
                  <input
                    type="number"
                    min={80}
                    max={240}
                    value={heightCm}
                    onChange={(e) => setHeightCm(e.target.value)}
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#c9d4cb] bg-white px-3.5 text-base font-medium tabular-nums focus:border-[#155340] focus:outline-none"
                  />
                </label>

                <label className="block text-sm font-medium text-[#143f34]">
                  {lang === 'en' ? 'Weight (kg)' : lang === 'hi' ? 'वजन (kg)' : 'વજન (કિગ્રા)'}
                  <input
                    type="number"
                    min={15}
                    max={250}
                    value={weightKg}
                    onChange={(e) => setWeightKg(e.target.value)}
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#c9d4cb] bg-white px-3.5 text-base font-medium tabular-nums focus:border-[#155340] focus:outline-none"
                  />
                </label>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-xl border border-[#e7deca] bg-[#fbf8f0] p-4 sm:p-5">
              {bmiResult ? (
                <>
                  <div>
                    <p className="text-xs font-semibold text-[#5b7166]">
                      {lang === 'en' ? 'Your Calculated BMI' : lang === 'hi' ? 'आपका BMI' : 'તમારો BMI આંક'}
                    </p>
                    <p
                      className="mt-1 font-display text-5xl font-bold tabular-nums"
                      style={{ color: bmiResult.color }}
                    >
                      {bmiResult.bmi}
                    </p>
                    <p className="mt-2 text-base font-bold text-[#143f34]">
                      {bmiCategoryLabels[bmiResult.categoryKey][lang].label}
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#496157]">
                      {bmiCategoryLabels[bmiResult.categoryKey][lang].advice}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={onBookWeightConsult}
                    className="fest-cta-btn mt-5 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#155340] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#103e32]"
                  >
                    {isFestivalActive && (
                      <FestivalMotif
                        themeId={festivalThemeId}
                        className="h-4 w-4 shrink-0 text-[#fde68a]"
                      />
                    )}
                    {lang === 'en'
                      ? 'Consult for Healthy Weight Plan'
                      : lang === 'hi'
                        ? 'स्वस्थ वजन योजना हेतु परामर्श लें'
                        : 'વજન નિયંત્રણ માટે સલાહ બુક કરો'}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </>
              ) : (
                <p className="text-sm text-[#5d7367]">
                  {lang === 'en'
                    ? 'Enter valid height (80–240 cm) and weight (15–250 kg).'
                    : lang === 'hi'
                      ? 'कृपया सही ऊंचाई (80–240 cm) और वजन (15–250 kg) दर्ज करें।'
                      : 'કૃપા કરીને યોગ્ય ઊંચાઈ (80–240 સેમી) અને વજન (15–250 કિગ્રા) દાખલ કરો.'}
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
