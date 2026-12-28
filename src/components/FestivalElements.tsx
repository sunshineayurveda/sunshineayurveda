import React from 'react';
import type { FestivalThemeId } from '../types';

interface FestivalProps {
  themeId?: FestivalThemeId | string;
}

/**
 * Rich, multi-tone decorative SVG artwork per festival for floating/corner ornaments.
 */
export const FestivalRichElement: React.FC<{
  themeId: FestivalThemeId | string;
  variant?: number;
  className?: string;
}> = ({ themeId, variant = 0, className = 'h-12 w-12' }) => {
  switch (themeId) {
    case 'diwali':
      return variant % 2 === 0 ? (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <path d="M32 8C37 15 39 20 39 24.5C39 28.6 35.9 32 32 32C28.1 32 25 28.6 25 24.5C25 20 27 15 32 8Z" fill="#F59E0B" />
          <path d="M32 14C34.8 18.2 36 21 36 23.8C36 26.2 34.2 28 32 28C29.8 28 28 26.2 28 23.8C28 21 29.2 18.2 32 14Z" fill="#FEF08A" />
          <path d="M10 34C10 47 19.5 55 32 55C44.5 55 54 47 54 34H10Z" fill="#9A3412" />
          <path d="M14 34C16 40 23 43 32 43C41 43 48 40 50 34H14Z" fill="#D97706" opacity="0.65" />
          <ellipse cx="32" cy="34" rx="22" ry="4" fill="#B45309" />
        </svg>
      ) : (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <path d="M32 6L36 26L56 30L36 34L32 54L28 34L8 30L28 26L32 6Z" fill="#F59E0B" />
          <circle cx="32" cy="30" r="5" fill="#FEF3C7" />
        </svg>
      );

    case 'uttarayan': {
      const fills = ['#EA580C', '#0284C7', '#D97706', '#DC2626'];
      const bodyColor = fills[variant % fills.length];
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <path d="M32 6L54 26L32 48L10 26L32 6Z" fill={bodyColor} fillOpacity="0.88" />
          <path d="M32 6V48M10 26C19 21 45 21 54 26" stroke="#FEF9C3" strokeWidth="2" />
          <path d="M27 48L32 44L37 48L34 55H30L27 48Z" fill="#F59E0B" />
          <path d="M32 55C36 58 31 61 27 63" stroke={bodyColor} strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    }

    case 'christmas':
      return variant % 2 === 0 ? (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <path d="M32 8L46 25H38L50 40H39L53 54H11L25 40H14L26 25H18L32 8Z" fill="#15803D" />
          <rect x="29" y="54" width="6" height="6" rx="1" fill="#78350F" />
          <circle cx="32" cy="7" r="3" fill="#FBBF24" />
          <circle cx="28" cy="30" r="2.5" fill="#DC2626" />
          <circle cx="37" cy="37" r="2.5" fill="#FBBF24" />
          <circle cx="24" cy="46" r="2.5" fill="#DC2626" />
        </svg>
      ) : (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <path d="M32 8V56M11 20L53 44M53 20L11 44" stroke="#0F766E" strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />
          <circle cx="32" cy="32" r="5" fill="#DC2626" opacity="0.65" />
        </svg>
      );

    case 'new-year':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <path d="M32 6L36.5 24.5L55 29L36.5 33.5L32 52L27.5 33.5L9 29L27.5 24.5L32 6Z" fill="#D97706" />
          <circle cx="16" cy="14" r="3" fill="#0F766E" />
          <circle cx="50" cy="46" r="3.5" fill="#F59E0B" />
          <circle cx="48" cy="14" r="2" fill="#B45309" />
        </svg>
      );

    case 'holi': {
      const c1 = variant % 2 === 0 ? '#DB2777' : '#9333EA';
      const c2 = variant % 2 === 0 ? '#F59E0B' : '#0EA5E9';
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <circle cx="32" cy="32" r="14" fill={c1} fillOpacity="0.65" />
          <circle cx="20" cy="20" r="8" fill={c2} fillOpacity="0.65" />
          <circle cx="46" cy="22" r="6" fill="#10B981" fillOpacity="0.55" />
          <circle cx="44" cy="44" r="7" fill="#F59E0B" fillOpacity="0.65" />
          <circle cx="16" cy="42" r="4" fill="#EC4899" fillOpacity="0.6" />
        </svg>
      );
    }

    case 'rakshabandhan':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <path d="M6 32H20M44 32H58" stroke="#991B1B" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="32" cy="32" r="12" fill="#B91C1C" />
          <circle cx="32" cy="32" r="8" fill="#F59E0B" />
          <circle cx="32" cy="32" r="4" fill="#FEF3C7" />
          <circle cx="17" cy="32" r="2.5" fill="#FBBF24" />
          <circle cx="47" cy="32" r="2.5" fill="#FBBF24" />
        </svg>
      );

    case 'janmashtami':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <path d="M32 56C18 46 14 34 14 23C14 13.5 22 7 32 7C42 7 50 13.5 50 23C50 34 46 46 32 56Z" fill="#0F766E" fillOpacity="0.75" />
          <ellipse cx="32" cy="23" rx="10" ry="12" fill="#1D4ED8" />
          <ellipse cx="32" cy="24" rx="6" ry="7" fill="#F59E0B" />
          <circle cx="32" cy="25" r="3" fill="#1E1B4B" />
          <path d="M12 52L52 42" stroke="#D97706" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'navratri':
      return variant % 2 === 0 ? (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <path d="M14 50L50 14" stroke="#B91C1C" strokeWidth="5" strokeLinecap="round" />
          <path d="M14 14L50 50" stroke="#D97706" strokeWidth="5" strokeLinecap="round" />
          <circle cx="32" cy="32" r="6" fill="#FDE68A" stroke="#9A3412" strokeWidth="2" />
        </svg>
      ) : (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <circle cx="32" cy="32" r="14" fill="#EA580C" fillOpacity="0.78" />
          <circle cx="32" cy="32" r="9" fill="#F59E0B" />
          <circle cx="32" cy="32" r="4" fill="#7C2D12" />
        </svg>
      );

    default:
      return null;
  }
};

/**
 * Top Festive Garland / Toran strip rendered cleanly right at the top edge of Hero.
 */
export const FestivalTopGarland: React.FC<FestivalProps> = ({ themeId }) => {
  if (!themeId || themeId === 'default') return null;

  const items = Array.from({ length: 12 }, (_, idx) => idx);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none relative w-full overflow-hidden py-1.5"
    >
      <div className="mx-auto flex max-w-[1220px] items-center justify-around gap-3 px-2 opacity-85">
        {items.map((idx) => (
          <div
            key={idx}
            className={`flex shrink-0 items-center justify-center ${idx >= 6 ? 'hidden sm:flex' : ''}`}
          >
            <FestivalRichElement
              themeId={themeId}
              variant={idx}
              className="h-6 w-6 sm:h-7 sm:w-7"
            />
          </div>
        ))}
      </div>
    </div>
  );
};

/**
 * Subtle ambient floating elements on outer page margins across the whole webpage.
 */
export const FestivalAmbientLayer: React.FC<FestivalProps> = ({ themeId }) => {
  if (!themeId || themeId === 'default') return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10 overflow-hidden"
    >
      <div
        className="fest-float absolute left-3 top-[22%] opacity-[0.22] sm:left-6 sm:opacity-[0.3]"
      >
        <FestivalRichElement themeId={themeId} variant={0} className="h-10 w-10 sm:h-12 sm:w-12" />
      </div>
      <div
        className="fest-sway absolute right-3 top-[32%] opacity-[0.22] sm:right-8 sm:opacity-[0.3]"
        style={{ animationDelay: '1.1s' }}
      >
        <FestivalRichElement themeId={themeId} variant={1} className="h-10 w-10 sm:h-14 sm:w-14" />
      </div>
      <div
        className="fest-twinkle absolute left-4 top-[58%] hidden opacity-[0.26] md:block"
        style={{ animationDelay: '0.6s' }}
      >
        <FestivalRichElement themeId={themeId} variant={2} className="h-11 w-11" />
      </div>
      <div
        className="fest-float absolute right-5 top-[66%] hidden opacity-[0.26] md:block"
        style={{ animationDelay: '1.8s' }}
      >
        <FestivalRichElement themeId={themeId} variant={3} className="h-11 w-11" />
      </div>
      <div
        className="fest-sway absolute bottom-[14%] left-3 opacity-[0.2] sm:left-7 sm:opacity-[0.26]"
        style={{ animationDelay: '2.2s' }}
      >
        <FestivalRichElement themeId={themeId} variant={1} className="h-9 w-9 sm:h-11 sm:w-11" />
      </div>
    </div>
  );
};

/**
 * Centered delicate ornament divider between sections when festival elements are enabled.
 */
export const FestivalSectionDivider: React.FC<FestivalProps> = ({ themeId }) => {
  if (!themeId || themeId === 'default') return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none flex items-center justify-center gap-3 py-2 opacity-80"
    >
      <span
        className="h-px w-20 sm:w-32"
        style={{ background: 'linear-gradient(90deg, transparent, var(--fest-border))' }}
      />
      <FestivalRichElement themeId={themeId} variant={0} className="h-6 w-6 shrink-0" />
      <FestivalRichElement themeId={themeId} variant={1} className="h-5 w-5 shrink-0" />
      <span
        className="h-px w-20 sm:w-32"
        style={{ background: 'linear-gradient(270deg, transparent, var(--fest-border))' }}
      />
    </div>
  );
};
