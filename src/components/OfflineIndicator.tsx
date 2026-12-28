import React from 'react';
import { WifiOff } from 'lucide-react';
import type { Lang } from '../types';
import { useOnlineStatus } from '../utils/usePWAInstall';

interface OfflineIndicatorProps {
  lang: Lang;
}

export const OfflineIndicator: React.FC<OfflineIndicatorProps> = ({ lang }) => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  const text =
    lang === 'en'
      ? 'Offline mode — Saved clinic info & tickets remain available.'
      : lang === 'hi'
        ? 'ऑफ़लाइन मोड — सेव की गई क्लिनिक जानकारी उपलब्ध है।'
        : 'ઓફલાઇન મોડ — સેવ કરેલી ટિકિટ અને ક્લિનિક માહિતી જોઈ શકો છો.';

  return (
    <div
      role="status"
      className="fixed bottom-16 left-3 z-40 flex max-w-[calc(100vw-24px)] items-center gap-2 rounded-xl border border-[#e3cd99] bg-[#103e32] px-3.5 py-2 text-xs font-medium text-[#fffcf6] shadow-lg md:bottom-4"
    >
      <WifiOff className="h-3.5 w-3.5 shrink-0 text-[#ffedc8]" aria-hidden="true" />
      <span>{text}</span>
    </div>
  );
};
