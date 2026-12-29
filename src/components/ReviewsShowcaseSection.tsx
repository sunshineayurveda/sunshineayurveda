import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Play, Star } from 'lucide-react';
import { CLINIC_ASSETS, GUIDE_VIDEOS, UI_STRINGS, pickText } from '../data/clinicData';
import { getYouTubeEmbedUrl, getYouTubeThumbUrl } from '../data/defaultPhase3Data';
import type { GuideVideo, Lang, PatientReview } from '../types';

interface ReviewsShowcaseSectionProps {
  lang: Lang;
  reviews: PatientReview[];
  guideVideos?: GuideVideo[];
}

export const ReviewsShowcaseSection: React.FC<ReviewsShowcaseSectionProps> = ({
  lang,
  reviews,
  guideVideos,
}) => {
  const videos = guideVideos ?? GUIDE_VIDEOS;
  const [panel, setPanel] = useState<'videos' | 'reviews'>('videos');
  const [guideIndex, setGuideIndex] = useState(0);
  const [playingGuideId, setPlayingGuideId] = useState<string | null>(null);
  const [reviewIndex, setReviewIndex] = useState(0);
  const [videoErrorMap, setVideoErrorMap] = useState<Record<string, boolean>>({});

  const touchStartX = useRef<number | null>(null);
  const thumbStripRef = useRef<HTMLDivElement | null>(null);
  const thumbItemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const safeGuideIdx = videos.length ? guideIndex % videos.length : 0;

  useEffect(() => {
    if (guideIndex >= videos.length && videos.length > 0) {
      setGuideIndex(0);
      setPlayingGuideId(null);
    }
  }, [guideIndex, videos.length]);

  useEffect(() => {
    if (panel !== 'videos') return;
    const container = thumbStripRef.current;
    const activeBtn = thumbItemRefs.current[safeGuideIdx];
    if (!container || !activeBtn) return;
    const elLeft = activeBtn.offsetLeft;
    const elRight = elLeft + activeBtn.offsetWidth;
    const viewLeft = container.scrollLeft;
    const viewRight = viewLeft + container.clientWidth;
    if (elLeft < viewLeft) {
      container.scrollTo({ left: elLeft, behavior: 'smooth' });
    } else if (elRight > viewRight) {
      container.scrollTo({ left: elRight - container.clientWidth, behavior: 'smooth' });
    }
  }, [safeGuideIdx, panel]);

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

  const currentGuide = videos[safeGuideIdx];
  const currentPoster = currentGuide
    ? currentGuide.poster || getYouTubeThumbUrl(currentGuide.videoUrl) || CLINIC_ASSETS.logoLight
    : CLINIC_ASSETS.logoLight;
  const currentYtEmbedUrl = currentGuide ? getYouTubeEmbedUrl(currentGuide.videoUrl) : null;
  const safeReviewIdx = visibleReviews.length
    ? reviewIndex % visibleReviews.length
    : 0;
  const currentReview = visibleReviews[safeReviewIdx];

  const handleSwipe = (deltaX: number, type: 'guide' | 'review') => {
    if (Math.abs(deltaX) < 48) return;
    if (type === 'guide' && videos.length > 1) {
      setPlayingGuideId(null);
      setGuideIndex((prev) =>
        (prev + (deltaX < 0 ? 1 : -1) + videos.length) % videos.length
      );
    } else if (type === 'review' && visibleReviews.length > 1) {
      setReviewIndex((prev) =>
        (prev + (deltaX < 0 ? 1 : -1) + visibleReviews.length) %
        visibleReviews.length
      );
    }
  };

  return (
    <section
      id="reviews"
      className="section-cv px-4 py-9 md:px-8 md:py-11"
      style={{
        background:
          'var(--fest-reviews-bg, linear-gradient(115deg, #f4eddc 0%, #ecf4eb 100%))',
      }}
    >
      <div className="mx-auto max-w-[940px]">
        {/* Reference Signature Split Showcase Card */}
        <div className="fest-card grid grid-cols-1 items-center gap-5 rounded-[22px] border border-[#e3d3b2] bg-white p-4 sm:rounded-[26px] sm:gap-6 sm:p-6 lg:grid-cols-2 lg:p-6">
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
                onClick={() => {
                  setPlayingGuideId(null);
                  setPanel('videos');
                }}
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
                onClick={() => {
                  setPlayingGuideId(null);
                  setPanel('reviews');
                }}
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
                ? 'Watch real patient recovery videos or read verified clinic reviews.'
                : lang === 'hi'
                  ? 'मरीज़ों के वास्तविक अनुभव वीडियो देखें या सत्यापित क्लिनिक रिव्यू पढ़ें।'
                  : 'દર્દીઓના સાચા અનુભવના વિડિયો જુઓ અથવા ક્લિનિકના ચકાસાયેલા રિવ્યૂ વાંચો.'}
            </p>
          </div>

          {/* Interactive Viewer Column */}
          <div className="min-w-0">
            {panel === 'videos' ? (
              !currentGuide ? (
                <div className="rounded-2xl border border-[#e6decb] bg-[#fffdf8] p-10 text-center text-sm text-[#4f675b]">
                  {lang === 'en'
                    ? 'Guide videos will appear here once added.'
                    : lang === 'hi'
                      ? 'गाइड वीडियो जोड़े जाने पर यहाँ दिखाई देंगे।'
                      : 'માર્ગદર્શન વિડિયો ઉમેર્યા પછી અહીં દેખાશે.'}
                </div>
              ) : (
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
                <div
                  className={`fest-photo-frame mx-auto max-w-[205px] overflow-hidden rounded-2xl border border-[#e3d3b2]/70 sm:max-w-[225px] ${
                    currentGuide.thumbPosition === 'center' ? 'bg-white' : 'bg-[#103e32]'
                  }`}
                >
                  {videoErrorMap[currentGuide.id] && !currentYtEmbedUrl ? (
                    <div className="relative aspect-[9/16] w-full">
                      <img
                        src={currentPoster}
                        alt={pickText(currentGuide.title, lang)}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-contain"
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
                  ) : playingGuideId === currentGuide.id ? (
                    currentYtEmbedUrl ? (
                      <iframe
                        key={currentGuide.id}
                        src={currentYtEmbedUrl}
                        title={pickText(currentGuide.title, lang)}
                        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                        allowFullScreen
                        referrerPolicy="strict-origin-when-cross-origin"
                        className="block aspect-[9/16] w-full border-0 bg-black"
                      />
                    ) : (
                      <video
                        key={currentGuide.id}
                        autoPlay
                        controls
                        playsInline
                        preload="auto"
                        poster={currentPoster}
                        src={currentGuide.videoUrl}
                        aria-label={pickText(currentGuide.title, lang)}
                        onError={() =>
                          setVideoErrorMap((prev) => ({ ...prev, [currentGuide.id]: true }))
                        }
                        className={`block aspect-[9/16] w-full object-contain ${
                          currentGuide.thumbPosition === 'center' ? 'bg-white' : 'bg-[#103e32]'
                        }`}
                      />
                    )
                  ) : (
                    <button
                      type="button"
                      onClick={() => setPlayingGuideId(currentGuide.id)}
                      aria-label={`${lang === 'en' ? 'Play video' : lang === 'hi' ? 'वीडियो चलाएं' : 'વિડિયો જુઓ'}: ${pickText(currentGuide.title, lang)}`}
                      className="group relative block aspect-[9/16] w-full overflow-hidden text-left focus:outline-none"
                    >
                      <img
                        src={currentPoster}
                        alt={pickText(currentGuide.title, lang)}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.02]"
                      />
                      <div className="absolute inset-0 flex items-center justify-center bg-black/20 transition-colors group-hover:bg-black/30">
                        <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-white/95 text-[#103e32] shadow-lg transition-transform duration-200 group-hover:scale-105">
                          <Play className="h-5 w-5 translate-x-0.5 fill-current" aria-hidden="true" />
                        </span>
                      </div>
                      <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/80 via-black/35 to-transparent px-3 pt-6 pb-2.5 text-[11px] font-semibold text-white">
                        <span>{lang === 'en' ? 'Tap to play' : lang === 'hi' ? 'चलाने के लिए दबाएं' : 'વિડિયો પ્લે કરો'}</span>
                        <span className="rounded bg-black/55 px-1.5 py-0.5 tabular-nums">{currentGuide.duration}</span>
                      </div>
                    </button>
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

                {videos.length > 1 && (
                  <div className="mt-3 flex items-center justify-center gap-4">
                    <button
                      type="button"
                      aria-label="Previous video"
                      onClick={() => {
                        setPlayingGuideId(null);
                        setGuideIndex(
                          (prev) => (prev - 1 + videos.length) % videos.length
                        );
                      }}
                      className="fest-cta-btn inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#155340] text-white hover:bg-[#103e32]"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <span className="text-sm font-semibold text-[#143f34] tabular-nums">
                      {safeGuideIdx + 1} / {videos.length}
                    </span>
                    <button
                      type="button"
                      aria-label="Next video"
                      onClick={() => {
                        setPlayingGuideId(null);
                        setGuideIndex((prev) => (prev + 1) % videos.length);
                      }}
                      className="fest-cta-btn inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#155340] text-white hover:bg-[#103e32]"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </div>
                )}

                {/* Single-line scrollable thumbnail strip (5 visible at a time) */}
                {videos.length > 1 && (
                  <div
                    ref={thumbStripRef}
                    className="thumb-strip relative mx-auto mt-3 flex max-w-[300px] flex-nowrap gap-2 overflow-x-auto pb-1.5 scroll-smooth snap-x snap-mandatory sm:max-w-[320px]"
                  >
                    {videos.map((g, i) => {
                      const thumbSrc =
                        g.poster || getYouTubeThumbUrl(g.videoUrl) || CLINIC_ASSETS.logoLight;
                      return (
                        <button
                          key={g.id}
                          ref={(el) => {
                            thumbItemRefs.current[i] = el;
                          }}
                          type="button"
                          aria-label={pickText(g.title, lang)}
                          aria-pressed={i === safeGuideIdx}
                          onClick={() => {
                            setPlayingGuideId(null);
                            setGuideIndex(i);
                          }}
                          className={`w-[calc((100%-2rem)/5)] shrink-0 snap-start overflow-hidden rounded-xl border-2 p-0.5 transition-colors ${
                            i === safeGuideIdx
                              ? 'border-[#bd842f]'
                              : 'border-transparent opacity-75 hover:opacity-100'
                          }`}
                        >
                          <img
                            src={thumbSrc}
                            alt=""
                            loading="lazy"
                            decoding="async"
                            referrerPolicy="no-referrer"
                            className={`aspect-square w-full rounded-lg object-cover ${
                              g.thumbPosition === 'center' ? 'object-center' : 'object-top'
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
              )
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
                      className="fest-cta-btn inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#155340] text-white disabled:opacity-40 hover:bg-[#103e32]"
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
                      className="fest-cta-btn inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#155340] text-white disabled:opacity-40 hover:bg-[#103e32]"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
