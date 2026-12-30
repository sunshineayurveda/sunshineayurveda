import React, { useEffect, useMemo, useRef } from 'react';
import { Star } from 'lucide-react';
import { CLINIC_ASSETS, UI_STRINGS, pickText } from '../data/clinicData';
import type { Lang, PatientReview } from '../types';

interface ReviewsShowcaseSectionProps {
  lang: Lang;
  reviews: PatientReview[];
}

export const ReviewsShowcaseSection: React.FC<ReviewsShowcaseSectionProps> = ({
  lang,
  reviews,
}) => {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const isPausedRef = useRef(false);
  const resumeTimerRef = useRef<number | null>(null);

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

  const shouldLoop = visibleReviews.length > 1;
  const loopItems = useMemo(
    () => (shouldLoop ? [...visibleReviews, ...visibleReviews] : visibleReviews),
    [visibleReviews, shouldLoop]
  );

  useEffect(() => {
    if (!shouldLoop) return;
    if (typeof window === 'undefined') return;
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const el = scrollerRef.current;
    if (!el) return;

    let rafId = 0;
    let lastTime = 0;
    const speedPxPerSec = 28;

    const step = (time: number) => {
      if (!lastTime) lastTime = time;
      const dt = Math.min((time - lastTime) / 1000, 0.05);
      lastTime = time;

      if (!isPausedRef.current) {
        const halfWidth = el.scrollWidth / 2;
        if (halfWidth > 0) {
          el.scrollLeft += speedPxPerSec * dt;
          if (el.scrollLeft >= halfWidth) {
            el.scrollLeft -= halfWidth;
          }
        }
      }
      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => {
      window.cancelAnimationFrame(rafId);
      if (resumeTimerRef.current !== null) {
        window.clearTimeout(resumeTimerRef.current);
      }
    };
  }, [shouldLoop]);

  const pauseScroll = () => {
    if (resumeTimerRef.current !== null) {
      window.clearTimeout(resumeTimerRef.current);
      resumeTimerRef.current = null;
    }
    isPausedRef.current = true;
  };

  const resumeScrollSoon = (delayMs = 1400) => {
    if (resumeTimerRef.current !== null) {
      window.clearTimeout(resumeTimerRef.current);
    }
    resumeTimerRef.current = window.setTimeout(() => {
      isPausedRef.current = false;
      resumeTimerRef.current = null;
    }, delayMs);
  };

  return (
    <section
      id="reviews"
      className="section-cv py-7 md:py-9"
      style={{
        background:
          'var(--fest-reviews-bg, linear-gradient(115deg, #f4eddc 0%, #ecf4eb 100%))',
      }}
    >
      <div className="mx-auto max-w-[1220px] px-4 md:px-8">
        <div className="flex flex-col items-center text-center">
          <img
            src={CLINIC_ASSETS.logoLight}
            alt="Sunshine Ayurveda"
            referrerPolicy="no-referrer"
            className="w-24 max-w-[120px]"
          />
          <h2 className="mt-2 text-[clamp(1.55rem,3vw,2.25rem)] font-bold text-[#143f34]">
            {pickText(UI_STRINGS.reviews.reviewsTab, lang)}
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
        </div>
      </div>

      {visibleReviews.length === 0 ? (
        <div className="mx-auto mt-6 max-w-[540px] px-4">
          <div className="rounded-2xl border border-[#e6decb] bg-[#fffdf8] p-10 text-center text-sm text-[#4f675b]">
            {lang === 'en'
              ? 'Share your consultation experience here.'
              : lang === 'hi'
                ? 'अपना अनुभव यहाँ साझा करें।'
                : 'તમારી મુલાકાતનો અનુભવ અહીં શેર કરો.'}
          </div>
        </div>
      ) : (
        <>
          <div
            ref={scrollerRef}
            onMouseEnter={pauseScroll}
            onMouseLeave={() => resumeScrollSoon(200)}
            onTouchStart={pauseScroll}
            onTouchEnd={() => resumeScrollSoon(1800)}
            onFocus={pauseScroll}
            onBlur={() => resumeScrollSoon(400)}
            className="no-scrollbar mt-5 w-full overflow-x-auto px-4 md:px-8"
          >
            <div className={`flex w-max items-stretch gap-3.5 sm:gap-4 ${shouldLoop ? '' : 'mx-auto'}`}>
              {loopItems.map((review, idx) => {
                const isDuplicate = shouldLoop && idx >= visibleReviews.length;
                return (
                  <article
                    key={`${review.id}_${idx}`}
                    aria-hidden={isDuplicate ? true : undefined}
                    className="fest-card flex w-[285px] shrink-0 flex-col justify-between rounded-2xl border border-[#e3d3b2] bg-white p-4 text-center sm:w-[330px] sm:p-5"
                  >
                    <div>
                      <div
                        className="flex justify-center gap-0.5 text-[#cb8d36]"
                        aria-label={`${review.stars} out of 5 stars`}
                      >
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`h-4 w-4 ${
                              i < review.stars
                                ? 'fill-[#cb8d36] text-[#cb8d36]'
                                : 'text-[#dfd6c0]'
                            }`}
                          />
                        ))}
                      </div>

                      <p className="mt-3 text-[15.5px] leading-[1.65] text-[#143f34]">
                        “{review.body}”
                      </p>

                      {review.picture && (
                        <img
                          src={review.picture}
                          alt="Patient review attachment"
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className="mx-auto mt-3 max-h-40 rounded-xl object-contain"
                        />
                      )}
                    </div>

                    <div className="mt-4 border-t border-[#eee7d8] pt-3">
                      <p className="font-display text-[17px] font-bold text-[#143f34]">
                        {review.author}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </>
      )}
    </section>
  );
};
