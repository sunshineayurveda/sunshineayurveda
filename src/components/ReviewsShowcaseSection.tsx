import React, { useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Star, Upload } from 'lucide-react';
import { CLINIC_ASSETS, GUIDE_VIDEOS, UI_STRINGS, pickText } from '../data/clinicData';
import type { Lang, PatientReview } from '../types';

interface ReviewsShowcaseSectionProps {
  lang: Lang;
  reviews: PatientReview[];
  onSubmitReview: (review: PatientReview) => void;
}

export const ReviewsShowcaseSection: React.FC<ReviewsShowcaseSectionProps> = ({
  lang,
  reviews,
  onSubmitReview,
}) => {
  const [panel, setPanel] = useState<'videos' | 'reviews'>('videos');
  const [guideIndex, setGuideIndex] = useState(0);
  const [reviewIndex, setReviewIndex] = useState(0);
  const [videoErrorMap, setVideoErrorMap] = useState<Record<string, boolean>>({});
  const [showForm, setShowForm] = useState(false);

  const [author, setAuthor] = useState('');
  const [stars, setStars] = useState(5);
  const [body, setBody] = useState('');
  const [pictureData, setPictureData] = useState('');
  const [consent, setConsent] = useState(false);
  const [formMsg, setFormMsg] = useState('');

  const touchStartX = useRef<number | null>(null);

  const visibleReviews = useMemo(
    () => reviews.filter((r) => r.approved),
    [reviews]
  );

  const ratingStats = useMemo(() => {
    const count = visibleReviews.length;
    if (!count) return { avg: 0, count: 0 };
    const total = visibleReviews.reduce((sum, r) => sum + (r.stars || 5), 0);
    return { avg: Number((total / count).toFixed(1)), count };
  }, [visibleReviews]);

  const currentGuide = GUIDE_VIDEOS[guideIndex];
  const safeReviewIdx = visibleReviews.length
    ? reviewIndex % visibleReviews.length
    : 0;
  const currentReview = visibleReviews[safeReviewIdx];

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      setFormMsg(
        lang === 'en'
          ? 'Please select an image smaller than 3 MB.'
          : lang === 'hi'
            ? 'कृपया 3 MB से छोटी फोटो चुनें।'
            : 'કૃપા કરીને 3 MB થી નાનો ફોટો પસંદ કરો.'
      );
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setPictureData(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!body.trim() && !pictureData) {
      setFormMsg(
        lang === 'en'
          ? 'Please write your experience or attach a photo.'
          : lang === 'hi'
            ? 'कृपया अपना अनुभव लिखें या फोटो जोड़ें।'
            : 'કૃપા કરીને તમારો અનુભવ લખો અથવા ફોટો જોડો.'
      );
      return;
    }
    if (!consent) {
      setFormMsg(
        lang === 'en'
          ? 'Please confirm consent to publish this review.'
          : lang === 'hi'
            ? 'कृपया समीक्षा प्रकाशित करने की सहमति दें।'
            : 'કૃપા કરીને રિવ્યૂ પ્રકાશિત કરવાની સંમતિ આપો.'
      );
      return;
    }

    const newReview: PatientReview = {
      id: `rev-${Date.now()}`,
      author: author.trim() || 'Patient',
      stars,
      body: body.trim(),
      picture: pictureData || undefined,
      createdAt: Date.now(),
      approved: true,
      verifiedByClinic: false,
    };

    onSubmitReview(newReview);
    setAuthor('');
    setStars(5);
    setBody('');
    setPictureData('');
    setConsent(false);
    setFormMsg(
      lang === 'en'
        ? 'Thank you! Your review has been published.'
        : lang === 'hi'
          ? 'धन्यवाद! आपका रिव्यू प्रकाशित हो गया है।'
          : 'આભાર! તમારો રિવ્યૂ પ્રકાશિત થયો છે.'
    );
    setPanel('reviews');
    setReviewIndex(0);
  };

  const handleSwipe = (deltaX: number, type: 'guide' | 'review') => {
    if (Math.abs(deltaX) < 48) return;
    if (type === 'guide') {
      setGuideIndex((prev) =>
        (prev + (deltaX < 0 ? 1 : -1) + GUIDE_VIDEOS.length) % GUIDE_VIDEOS.length
      );
    } else if (visibleReviews.length > 1) {
      setReviewIndex((prev) =>
        (prev + (deltaX < 0 ? 1 : -1) + visibleReviews.length) %
        visibleReviews.length
      );
    }
  };

  return (
    <section
      id="reviews"
      className="px-4 py-9 md:px-8 md:py-11"
      style={{
        background: 'linear-gradient(115deg, #f4eddc 0%, #ecf4eb 100%)',
      }}
    >
      <div className="mx-auto max-w-[1060px]">
        {/* Reference Signature Split Showcase Card */}
        <div className="grid grid-cols-1 items-center gap-5 rounded-[22px] border border-[#e3d3b2] bg-white p-4 sm:rounded-[26px] sm:gap-6 sm:p-6 lg:grid-cols-[0.95fr_1.15fr] lg:p-7">
          {/* Intro Column */}
          <div className="flex min-w-0 flex-col items-center text-center">
            <img
              src={CLINIC_ASSETS.logoLight}
              alt="Sunshine Ayurveda"
              referrerPolicy="no-referrer"
              className="w-24 max-w-[136px] sm:w-32"
            />
            <h2 className="mt-2.5 text-[clamp(1.5rem,3vw,2.25rem)] font-bold text-[#143f34]">
              {pickText(UI_STRINGS.reviews.heading, lang)}
            </h2>

            {ratingStats.count > 0 && (
              <div className="mt-1.5 flex items-center gap-2 text-sm text-[#4f675b] tabular-nums">
                <span className="inline-flex items-center gap-1 font-bold text-[#a95512]">
                  <Star className="h-4 w-4 fill-[#cb8d36] text-[#cb8d36]" aria-hidden="true" />
                  {ratingStats.avg} / 5
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {ratingStats.count}{' '}
                  {lang === 'en' ? 'reviews' : lang === 'hi' ? 'रिव्यू' : 'રિવ્યૂ'}
                </span>
              </div>
            )}

            {/* Switcher Tabs */}
            <div className="mt-4 inline-flex max-w-full flex-wrap items-center justify-center gap-1 rounded-2xl bg-[#edf3ef] p-1 sm:rounded-full sm:flex-nowrap">
              <button
                type="button"
                aria-pressed={panel === 'videos'}
                onClick={() => setPanel('videos')}
                className={`min-h-[38px] rounded-full px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors sm:min-h-[40px] sm:px-4 sm:text-sm ${
                  panel === 'videos'
                    ? 'bg-[#155340] text-white'
                    : 'text-[#174638] hover:bg-white/60'
                }`}
              >
                {pickText(UI_STRINGS.reviews.videosTab, lang)}
              </button>
              <button
                type="button"
                aria-pressed={panel === 'reviews'}
                onClick={() => setPanel('reviews')}
                className={`min-h-[38px] rounded-full px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors sm:min-h-[40px] sm:px-4 sm:text-sm ${
                  panel === 'reviews'
                    ? 'bg-[#155340] text-white'
                    : 'text-[#174638] hover:bg-white/60'
                }`}
              >
                {pickText(UI_STRINGS.reviews.reviewsTab, lang)}
              </button>
            </div>

            <p className="mt-3 max-w-xs text-sm leading-relaxed text-[#4f675b]">
              {lang === 'en'
                ? 'Watch short guidance clips from our doctors or read real patient experiences.'
                : lang === 'hi'
                  ? 'डॉक्टर के संक्षिप्त वीडियो देखें या मरीज़ों के वास्तविक अनुभव पढ़ें।'
                  : 'ક્લિનિકની મુલાકાતનો તમારો અનુભવ ફોટા કે લખાણમાં શેર કરો.'}
            </p>

            <button
              type="button"
              aria-expanded={showForm}
              onClick={() => {
                setPanel('reviews');
                setShowForm((v) => !v);
                setFormMsg('');
              }}
              className="mt-4 inline-flex min-h-[42px] max-w-full items-center justify-center rounded-xl border border-[#d3b270] bg-[#fff9e9] px-4 py-2 text-center text-sm font-semibold text-[#164030] transition-colors hover:bg-[#f7eccd] sm:px-5"
            >
              {showForm
                ? lang === 'en' ? 'Close Form ×' : lang === 'hi' ? 'फ़ॉर्म बंद करें ×' : 'ફોર્મ બંધ કરો ×'
                : pickText(UI_STRINGS.reviews.addReviewBtn, lang)}
            </button>
          </div>

          {/* Interactive Viewer Column */}
          <div className="min-w-0">
            {panel === 'videos' ? (
              <div
                onTouchStart={(e) => {
                  touchStartX.current = e.touches[0].clientX;
                }}
                onTouchEnd={(e) => {
                  if (touchStartX.current !== null) {
                    handleSwipe(e.changedTouches[0].clientX - touchStartX.current, 'guide');
                    touchStartX.current = null;
                  }
                }}
              >
                <div className="mx-auto max-w-[390px] overflow-hidden rounded-2xl bg-[#103e32]">
                  {videoErrorMap[currentGuide.id] ? (
                    <div className="relative aspect-square w-full">
                      <img
                        src={currentGuide.poster}
                        alt={pickText(currentGuide.title, lang)}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-5 text-white">
                        <p className="text-base font-bold">
                          {pickText(currentGuide.title, lang)}
                        </p>
                        <p className="mt-1 text-xs text-white/85">
                          {pickText(currentGuide.summary, lang)}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <video
                      key={currentGuide.id}
                      controls
                      playsInline
                      preload="none"
                      poster={currentGuide.poster}
                      src={currentGuide.videoUrl}
                      aria-label={pickText(currentGuide.title, lang)}
                      onError={() =>
                        setVideoErrorMap((prev) => ({ ...prev, [currentGuide.id]: true }))
                      }
                      className="block aspect-square w-full bg-[#103e32] object-contain"
                    />
                  )}
                </div>

                <div className="mt-3 text-center">
                  <p className="text-sm font-bold text-[#143f34]">
                    {pickText(currentGuide.title, lang)}
                  </p>
                  <p className="mt-0.5 text-xs text-[#536a5e]">
                    {pickText(currentGuide.summary, lang)}
                  </p>
                </div>

                <div className="mt-3 flex items-center justify-center gap-4">
                  <button
                    type="button"
                    aria-label="Previous video"
                    onClick={() =>
                      setGuideIndex(
                        (prev) => (prev - 1 + GUIDE_VIDEOS.length) % GUIDE_VIDEOS.length
                      )
                    }
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#155340] text-white hover:bg-[#103e32]"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <span className="text-sm font-semibold text-[#143f34] tabular-nums">
                    {guideIndex + 1} / {GUIDE_VIDEOS.length}
                  </span>
                  <button
                    type="button"
                    aria-label="Next video"
                    onClick={() =>
                      setGuideIndex((prev) => (prev + 1) % GUIDE_VIDEOS.length)
                    }
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#155340] text-white hover:bg-[#103e32]"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </div>

                {/* Real 5-thumbnail strip */}
                <div className="mx-auto mt-3 grid max-w-[390px] grid-cols-5 gap-2">
                  {GUIDE_VIDEOS.map((g, i) => (
                    <button
                      key={g.id}
                      type="button"
                      aria-label={pickText(g.title, lang)}
                      aria-pressed={i === guideIndex}
                      onClick={() => setGuideIndex(i)}
                      className={`overflow-hidden rounded-xl border-2 p-0.5 transition-colors ${
                        i === guideIndex
                          ? 'border-[#bd842f]'
                          : 'border-transparent opacity-75 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={g.poster}
                        alt=""
                        referrerPolicy="no-referrer"
                        className="aspect-square w-full rounded-lg object-cover"
                      />
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div
                onTouchStart={(e) => {
                  touchStartX.current = e.touches[0].clientX;
                }}
                onTouchEnd={(e) => {
                  if (touchStartX.current !== null) {
                    handleSwipe(e.changedTouches[0].clientX - touchStartX.current, 'review');
                    touchStartX.current = null;
                  }
                }}
              >
                {currentReview ? (
                  <article className="flex min-h-[230px] flex-col justify-between rounded-2xl border border-[#e6decb] bg-[#fffdf8] p-5 text-center sm:p-6">
                    <div>
                      <div className="flex justify-center gap-0.5 text-[#cb8d36]" aria-label={`${currentReview.stars} out of 5 stars`}>
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`h-5 w-5 ${
                              i < currentReview.stars
                                ? 'fill-[#cb8d36] text-[#cb8d36]'
                                : 'text-[#dfd6c0]'
                            }`}
                          />
                        ))}
                      </div>

                      <p className="mt-5 text-[18px] leading-[1.7] text-[#143f34]">
                        “{currentReview.body}”
                      </p>

                      {currentReview.picture && (
                        <img
                          src={currentReview.picture}
                          alt="Patient review attachment"
                          referrerPolicy="no-referrer"
                          className="mx-auto mt-4 max-h-52 rounded-xl object-contain"
                        />
                      )}
                    </div>

                    <div className="mt-6 border-t border-[#eee7d8] pt-4">
                      <p className="font-display text-lg font-bold text-[#143f34]">
                        {currentReview.author}
                      </p>
                      <p className="mt-0.5 text-xs text-[#64786c]">
                        {currentReview.topic ? `${currentReview.topic} · ` : ''}
                        {currentReview.verifiedByClinic
                          ? lang === 'en'
                            ? 'Verified Clinic Review'
                            : lang === 'hi'
                              ? 'सत्यापित रिव्यू'
                              : 'ક્લિનિક ચકાસાયેલ રિવ્યૂ'
                          : lang === 'en'
                            ? 'Patient Submission'
                            : lang === 'hi'
                              ? 'मरीज़ द्वारा साझा'
                              : 'દર્દી દ્વારા શેર કરેલ'}
                      </p>
                    </div>
                  </article>
                ) : (
                  <div className="rounded-2xl border border-[#e6decb] bg-[#fffdf8] p-10 text-center text-sm text-[#4f675b]">
                    {lang === 'en'
                      ? 'Share your consultation experience here.'
                      : lang === 'hi'
                        ? 'अपना अनुभव यहाँ साझा करें।'
                        : 'તમારી મુલાકાતનો અનુભવ અહીં શેર કરો.'}
                  </div>
                )}

                {visibleReviews.length > 0 && (
                  <div className="mt-4 flex items-center justify-center gap-4">
                    <button
                      type="button"
                      aria-label="Previous review"
                      disabled={visibleReviews.length < 2}
                      onClick={() =>
                        setReviewIndex(
                          (prev) =>
                            (prev - 1 + visibleReviews.length) % visibleReviews.length
                        )
                      }
                      className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#155340] text-white disabled:opacity-40 hover:bg-[#103e32]"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <span className="text-sm font-semibold text-[#143f34] tabular-nums">
                      {safeReviewIdx + 1} / {visibleReviews.length}
                    </span>
                    <button
                      type="button"
                      aria-label="Next review"
                      disabled={visibleReviews.length < 2}
                      onClick={() =>
                        setReviewIndex((prev) => (prev + 1) % visibleReviews.length)
                      }
                      className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#155340] text-white disabled:opacity-40 hover:bg-[#103e32]"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Expandable Submit Review Form */}
        {showForm && (
          <form
            onSubmit={handleReviewSubmit}
            className="modal-enter mx-auto mt-5 max-w-2xl space-y-3.5 rounded-2xl border border-[#dfd5be] bg-white p-5 text-left sm:p-6"
          >
            <h3 className="text-lg font-bold text-[#143f34]">
              {lang === 'en'
                ? 'Share Your Experience'
                : lang === 'hi'
                  ? 'अपना अनुभव साझा करें'
                  : 'તમારો અનુભવ લખો'}
            </h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block text-sm font-medium text-[#143f34]">
                {lang === 'en'
                  ? 'Your Name (optional)'
                  : lang === 'hi'
                    ? 'नाम (वैकल्पिक)'
                    : 'દર્દીનું નામ (વૈકલ્પિક)'}
                <input
                  type="text"
                  maxLength={45}
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder={
                    lang === 'en'
                      ? 'Leave blank for anonymous'
                      : lang === 'hi'
                        ? 'गोपनीय रखने हेतु खाली छोड़ें'
                        : 'નામ ગુપ્ત રાખવા ખાલી છોડો'
                  }
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#bdcec3] px-3.5 text-sm focus:border-[#155340] focus:outline-none"
                />
              </label>

              <label className="block text-sm font-medium text-[#143f34]">
                {lang === 'en' ? 'Rating' : lang === 'hi' ? 'रेटिंग' : 'રેટિંગ'}
                <select
                  value={stars}
                  onChange={(e) => setStars(Number(e.target.value))}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#bdcec3] px-3 text-sm focus:border-[#155340] focus:outline-none"
                >
                  <option value={5}>★★★★★ (5)</option>
                  <option value={4}>★★★★☆ (4)</option>
                  <option value={3}>★★★☆☆ (3)</option>
                  <option value={2}>★★☆☆☆ (2)</option>
                  <option value={1}>★☆☆☆☆ (1)</option>
                </select>
              </label>
            </div>

            <label className="block text-sm font-medium text-[#143f34]">
              {lang === 'en'
                ? 'How was your consultation?'
                : lang === 'hi'
                  ? 'डॉक्टर के साथ आपका अनुभव कैसा रहा?'
                  : 'ડૉક્ટર સાથે તમારી મુલાકાત કેવી રહી?'}
              <textarea
                rows={3}
                maxLength={700}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder={
                  lang === 'en'
                    ? 'Write your feedback...'
                    : lang === 'hi'
                      ? 'अपना अनुभव लिखें...'
                      : 'તમારો અનુભવ લખો...'
                }
                className="mt-1.5 w-full rounded-xl border border-[#bdcec3] px-3.5 py-2.5 text-sm focus:border-[#155340] focus:outline-none"
              />
            </label>

            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-[#337a5e] bg-[#edf6f0] px-4 py-2.5 text-sm font-semibold text-[#124332]">
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>
                {lang === 'en'
                  ? 'Attach Photo (optional)'
                  : lang === 'hi'
                    ? 'फोटो जोड़ें (वैकल्पिक)'
                    : 'ફોટો જોડો (વૈકલ્પિક)'}
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handlePhotoChange}
                className="sr-only"
              />
            </label>

            {pictureData && (
              <div className="flex items-center gap-3 rounded-xl bg-[#f6f6ed] p-2.5">
                <img
                  src={pictureData}
                  alt="Preview"
                  className="h-16 w-16 rounded-lg object-cover"
                />
                <button
                  type="button"
                  onClick={() => setPictureData('')}
                  className="text-xs font-semibold text-[#8f2d14] underline"
                >
                  {lang === 'en' ? 'Remove photo' : lang === 'hi' ? 'हटाएं' : 'દૂર કરો'}
                </button>
              </div>
            )}

            <label className="flex cursor-pointer items-start gap-2.5 text-xs text-[#4a6256]">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[#155340]"
              />
              <span>
                {lang === 'en'
                  ? 'I confirm consent to publish this review on the clinic website (please remove private medical numbers or IDs).'
                  : lang === 'hi'
                    ? 'मैं इस रिव्यू को वेबसाइट पर प्रकाशित करने की सहमति देता/देती हूँ।'
                    : 'આ વિગતો અને ફોટો વેબસાઇટ પર મૂકવા માટે દર્દીની સંમતિ છે.'}
              </span>
            </label>

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="submit"
                className="min-h-[44px] rounded-xl bg-[#155340] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#103e32]"
              >
                {lang === 'en' ? 'Publish Review' : lang === 'hi' ? 'रिव्यू भेजें' : 'રિવ્યૂ મોકલો'}
              </button>
              {formMsg && (
                <p role="status" className="text-sm font-medium text-[#155340]">
                  {formMsg}
                </p>
              )}
            </div>
          </form>
        )}
      </div>
    </section>
  );
};
