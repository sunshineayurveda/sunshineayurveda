import React from 'react';
import type { FestivalThemeId } from '../types';

interface FestivalMotifProps {
  themeId?: FestivalThemeId | string;
  className?: string;
}

export const FestivalMotif: React.FC<FestivalMotifProps> = ({
  themeId = 'default',
  className = 'h-4 w-4',
}) => {
  switch (themeId) {
    case 'christmas':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M12 2l1.2 2.4 2.6.4-1.9 1.8.5 2.6L12 8l-2.4 1.2.5-2.6-1.9-1.8 2.6-.4L12 2z" />
          <path d="M12 8l5 6h-3l4 5H6l4-5H7l5-6z" />
          <path d="M12 19v3" />
        </svg>
      );
    case 'new-year':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M12 2v4M12 18v4M2 12h4M18 12h4M4.9 4.9l2.8 2.8M16.3 16.3l2.8 2.8M19.1 4.9l-2.8 2.8M7.7 16.3l-2.8 2.8" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      );
    case 'uttarayan':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M12 2l8 7-8 9-8-9 8-7z" />
          <path d="M12 2v16M4 9h16" />
          <path d="M12 18c1.5 1.5 1 3-1 4" />
        </svg>
      );
    case 'holi':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="3" />
          <path d="M12 2a3 3 0 0 1 0 6 3 3 0 0 1 0-6z" />
          <path d="M12 16a3 3 0 0 1 0 6 3 3 0 0 1 0-6z" />
          <path d="M2 12a3 3 0 0 1 6 0 3 3 0 0 1-6 0z" />
          <path d="M16 12a3 3 0 0 1 6 0 3 3 0 0 1-6 0z" />
        </svg>
      );
    case 'rakshabandhan':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M2 12h5M17 12h5" />
          <circle cx="12" cy="12" r="5" />
          <circle cx="12" cy="12" r="2" />
          <path d="M12 7V5M12 19v-2" />
        </svg>
      );
    case 'janmashtami':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M12 21c-4.5-3.5-6-7.5-6-11a6 6 0 1 1 12 0c0 3.5-1.5 7.5-6 11z" />
          <circle cx="12" cy="9.5" r="2.5" />
          <path d="M4 20l16-4" />
        </svg>
      );
    case 'navratri':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M5 19L19 5M5 5l14 14" />
          <circle cx="12" cy="12" r="3" />
          <path d="M12 2v3M12 19v3" />
        </svg>
      );
    case 'diwali':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M12 3c1.8 2.2 2.5 3.8 2.5 5.2a2.5 2.5 0 0 1-5 0C9.5 6.8 10.2 5.2 12 3z" />
          <path d="M4 13c0 4.4 3.6 7 8 7s8-2.6 8-7H4z" />
          <path d="M7 13h10" />
        </svg>
      );
    case 'custom':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M12 3l1.9 5.3L19 10.2l-5.1 1.9L12 17.4l-1.9-5.3L5 10.2l5.1-1.9L12 3z" />
          <path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16z" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
          <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
        </svg>
      );
  }
};
