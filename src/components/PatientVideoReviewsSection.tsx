import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Play, X } from 'lucide-react';
import { CLINIC_ASSETS, GUIDE_VIDEOS, pickText } from '../data/clinicData';
import { getYouTubeEmbedUrl, getYouTubeThumbUrl } from '../data/defaultPhase3Data';
import type { GuideVideo, Lang } from '../types';
import { useBackButtonModal } from '../utils/useBackButtonModal';

interface PatientVideoReviewsSectionProps {
  lang: Lang;
  guideVideos?: GuideVideo[];
}

export const PatientVideoReviewsSection: React.FC<PatientVideoReviewsSectionProps> = ({
  lang,
  guideVideos,
}) => {
  const videos = useMemo(() => {
    const src = guideVideos ?? GUIDE_VIDEOS;
    return src.filter((v) => Boolean(v.videoUrl || v.poster));
  }, [guideVideos]);

  const [activeVideo, setActiveVideo] = useState<GuideVideo | null>(null);
  const [videoError, setVideoError] = useState(false);

  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const isPausedRef = useRef(false);
  const resumeTimerRef = useRef<number | null>(null);

  useBackButtonModal(activeVideo !== null, () => {
    setActiveVideo(null);
    setVideoError(false);
  });

  const shouldLoop = videos.length > 1;
  const loopItems = useMemo(
    () => (shouldLoop ? [...videos, ...videos] : videos),
    [videos, shouldLoop]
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
    const speedPxPerSec = 36;

    const step = (time: number) => {
      if (!lastTime) lastTime = time;
      const dt = Math.min((time - lastTime) / 1000, 0.05);
      lastTime = time;

      if (!isPausedRef.current && !activeVideo) {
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
  }, [shouldLoop, activeVideo]);

  const pauseScroll = () => {
    if (resumeTimerRef.current !== null) {
      window.clearTimeout(resumeTimerRef.current);
      resumeTimerRef.current = null;
    }
    isPausedRef.current = true;
  };

  const resumeScrollSoon = (delayMs = 1200) => {
    if (resumeTimerRef.current !== null) {
      window.clearTimeout(resumeTimerRef.current);
    }
    resumeTimerRef.current = window.setTimeout(() => {
      isPausedRef.current = false;
      resumeTimerRef.current = null;
    }, delayMs);
  };

  if (videos.length === 0) return null;

  const activePoster = activeVideo
    ? activeVideo.poster || getYouTubeThumbUrl(activeVideo.videoUrl) || CLINIC_ASSETS.logoLight
    : '';
  const activeYtEmbed = activeVideo ? getYouTubeEmbedUrl(activeVideo.videoUrl) : null;

  const sectionHeading =
    lang === 'en'
      ? 'Patient Reviews'
      : lang === 'hi'
        ? 'मरीज़ों के रिव्यू'
        : 'દર્દીઓના રિવ્યૂ';

  return (
    <section
      id="patient-reviews"
      className="fest-section-pattern bg-[#fffcf6] py-6 md:py-8"
    >
      <div
        ref={scrollerRef}
        onMouseEnter={pauseScroll}
        onMouseLeave={() => resumeScrollSoon(200)}
        onTouchStart={pauseScroll}
        onTouchEnd={() => resumeScrollSoon(1800)}
        onFocus={pauseScroll}
        onBlur={() => resumeScrollSoon(400)}
        className="no-scrollbar w-full overflow-x-auto px-4 md:px-8"
        aria-label={sectionHeading}
      >
        <div className={`flex w-max gap-3 sm:gap-4 ${shouldLoop ? '' : 'mx-auto'}`}>
          {loopItems.map((video, idx) => {
            const posterSrc =
              video.poster || getYouTubeThumbUrl(video.videoUrl) || CLINIC_ASSETS.logoLight;
            const isDuplicate = shouldLoop && idx >= videos.length;
            return (
              <button
                key={`${video.id}_${idx}`}
                type="button"
                tabIndex={isDuplicate ? -1 : 0}
                aria-hidden={isDuplicate ? true : undefined}
                aria-label={pickText(video.title, lang)}
                onClick={() => {
                  setVideoError(false);
                  setActiveVideo(video);
                }}
                className="fest-photo-frame group relative w-[168px] shrink-0 overflow-hidden rounded-2xl border border-[#e3d3b2]/80 bg-[#103e32] aspect-[9/16] focus:outline-none sm:w-[196px] md:w-[216px]"
              >
                <img
                  src={posterSrc}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
                <span
                  className="absolute inset-0 flex items-center justify-center bg-black/15 transition-colors group-hover:bg-black/28"
                  aria-hidden="true"
                >
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-white/95 text-[#103e32] shadow-lg transition-transform duration-200 group-hover:scale-105">
                    <Play className="h-5 w-5 translate-x-0.5 fill-current" />
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {activeVideo && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Patient Reviews"
          onClick={() => {
            setActiveVideo(null);
            setVideoError(false);
          }}
        >
          <div
            className="modal-enter relative w-full max-w-[360px]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => {
                setActiveVideo(null);
                setVideoError(false);
              }}
              aria-label="Close"
              className="absolute -right-2 -top-12 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-[#143f34] shadow-md hover:bg-white sm:-right-12 sm:top-0"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="overflow-hidden rounded-2xl bg-black shadow-2xl">
              {activeYtEmbed ? (
                <iframe
                  key={activeVideo.id}
                  src={activeYtEmbed}
                  title={pickText(activeVideo.title, lang)}
                  allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                  allowFullScreen
                  referrerPolicy="strict-origin-when-cross-origin"
                  className="block aspect-[9/16] w-full border-0 bg-black"
                />
              ) : videoError ? (
                <img
                  src={activePoster}
                  alt={pickText(activeVideo.title, lang)}
                  referrerPolicy="no-referrer"
                  className="block aspect-[9/16] w-full object-contain bg-[#103e32]"
                />
              ) : (
                <video
                  key={activeVideo.id}
                  autoPlay
                  controls
                  playsInline
                  preload="auto"
                  poster={activePoster}
                  src={activeVideo.videoUrl}
                  aria-label={pickText(activeVideo.title, lang)}
                  onError={() => setVideoError(true)}
                  className="block aspect-[9/16] w-full bg-black object-contain"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
