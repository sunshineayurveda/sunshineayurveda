import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import type { Lang } from '../types';
import { useBackButtonModal } from '../utils/useBackButtonModal';
import { usePWAInstall } from '../utils/usePWAInstall';

interface PWAInstallButtonProps {
  lang: Lang;
  variant?: 'header' | 'drawer';
  onActionComplete?: () => void;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  lang,
  variant = 'header',
  onActionComplete,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  useBackButtonModal(showIOSGuide, () => setShowIOSGuide(false));

  if (isInstalled) {
    return null;
  }

  const label =
    lang === 'en'
      ? 'Install App'
      : lang === 'hi'
        ? 'ऐप इंस्टॉल करें'
        : 'એપ ઇન્સ્ટોલ કરો';

  const compactLabel = lang === 'en' ? 'App' : lang === 'hi' ? 'ऐप' : 'એપ';

  const buttonClass =
    variant === 'drawer'
      ? 'mt-2 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#d6ccb4] bg-[#f8f3e5] px-4 py-2.5 text-sm font-semibold text-[#143f34] transition-colors hover:border-[#155340]'
      : 'inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#d6ccb4] bg-[#fffcf6] px-2.5 py-2 text-xs font-semibold text-[#143f34] whitespace-nowrap shrink-0 transition-colors hover:border-[#155340] hover:bg-[#f6f1e5] sm:min-h-[42px] sm:px-3.5 sm:text-sm';

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => {
          void install().then((accepted) => {
            if (accepted) onActionComplete?.();
          });
        }}
        aria-label={label}
        className={buttonClass}
      >
        <Download className="h-4 w-4 shrink-0 text-[#155340]" aria-hidden="true" />
        {variant === 'drawer' ? (
          <span>{label}</span>
        ) : (
          <>
            <span className="hidden sm:inline">{label}</span>
            <span className="sm:hidden">{compactLabel}</span>
          </>
        )}
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          aria-label={label}
          className={buttonClass}
        >
          <Download className="h-4 w-4 shrink-0 text-[#155340]" aria-hidden="true" />
          {variant === 'drawer' ? (
            <span>{label}</span>
          ) : (
            <>
              <span className="hidden sm:inline">{label}</span>
              <span className="sm:hidden">{compactLabel}</span>
            </>
          )}
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              className="modal-enter relative w-full max-w-sm rounded-2xl border border-[#e5dac2] bg-[#fffcf6] p-6 text-[#143f34]"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                aria-label="Close"
                className="absolute right-3.5 top-3.5 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#e5dac2] bg-white text-[#143f34] hover:bg-[#f6f1e5]"
              >
                <X className="h-4 w-4" />
              </button>
              <p className="text-xs font-semibold text-[#8c440e]">Sunshine Ayurveda</p>
              <h3 id="ios-install-title" className="mt-1 text-lg font-bold text-[#143f34]">
                {lang === 'en'
                  ? 'Add to Home Screen'
                  : lang === 'hi'
                    ? 'होम स्क्रीन पर जोड़ें'
                    : 'ફોનની હોમ સ્ક્રીન પર ઉમેરો'}
              </h3>
              <ol className="mt-3 space-y-2.5 text-sm leading-relaxed text-[#355348]">
                <li className="flex items-start gap-2">
                  <span className="font-bold text-[#155340]">1.</span>
                  <span>
                    {lang === 'en' ? (
                      <>
                        Tap the <Share className="mx-1 inline h-4 w-4 text-[#155340]" aria-hidden="true" />{' '}
                        <strong>Share</strong> button in Safari.
                      </>
                    ) : lang === 'hi' ? (
                      <>
                        Safari में नीचे <Share className="mx-1 inline h-4 w-4 text-[#155340]" aria-hidden="true" />{' '}
                        <strong>Share</strong> बटन दबाएं।
                      </>
                    ) : (
                      <>
                        Safari બ્રાઉઝરમાં <Share className="mx-1 inline h-4 w-4 text-[#155340]" aria-hidden="true" />{' '}
                        <strong>Share</strong> બટન પર ટેપ કરો.
                      </>
                    )}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold text-[#155340]">2.</span>
                  <span>
                    {lang === 'en' ? (
                      <>
                        Scroll down and tap <strong>Add to Home Screen</strong>.
                      </>
                    ) : lang === 'hi' ? (
                      <>
                        नीचे स्क्रॉल करके <strong>Add to Home Screen</strong> चुनें।
                      </>
                    ) : (
                      <>
                        નીચે સ્ક્રોલ કરીને <strong>Add to Home Screen</strong> પર ટેપ કરો.
                      </>
                    )}
                  </span>
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 min-h-[42px] w-full rounded-xl bg-[#155340] px-4 py-2 text-sm font-semibold text-white hover:bg-[#103e32]"
              >
                {lang === 'en' ? 'Got it' : lang === 'hi' ? 'समझ गया' : 'બરાબર'}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
