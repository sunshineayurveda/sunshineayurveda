import React, { useState } from 'react';
import {
  ArrowUp,
  Calendar,
  ChevronDown,
  MessageCircle,
  Phone,
  X,
} from 'lucide-react';
import { FAQS, UI_STRINGS, pickText } from '../data/clinicData';
import type { ClinicConfig, GalleryPhoto, Lang } from '../types';

interface GalleryFaqFooterProps {
  lang: Lang;
  config: ClinicConfig;
  gallery: GalleryPhoto[];
  onOpenStudio: () => void;
}

export const GalleryFaqFooter: React.FC<GalleryFaqFooterProps> = ({
  lang,
  config,
  gallery,
  onOpenStudio,
}) => {
  const [openFaqId, setOpenFaqId] = useState<string>(FAQS[0].id);
  const [lightboxPhoto, setLightboxPhoto] = useState<GalleryPhoto | null>(null);

  const whatsappUrl = `https://wa.me/91${config.primaryPhone}?text=${encodeURIComponent(
    'નમસ્તે, સનશાઇન આયુર્વેદા ક્લિનિકમાં મુલાકાત માટે માહિતી જોઈએ છે.'
  )}`;

  return (
    <>
      {/* Clinic Gallery */}
      <section id="gallery" className="bg-[#f7f3e8] px-4 py-9 md:px-8 md:py-11">
        <div className="mx-auto max-w-[1220px]">
          <h2 className="text-center text-[clamp(1.7rem,3vw,2.35rem)] font-bold text-[#143f34]">
            {pickText(UI_STRINGS.gallery.heading, lang)}
          </h2>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
            {gallery.map((photo) => (
              <button
                key={photo.id}
                type="button"
                onClick={() => setLightboxPhoto(photo)}
                className="group overflow-hidden rounded-2xl border border-[#e3d9c3] bg-white p-2 text-left transition-colors hover:border-[#cb8d36]"
              >
                <div className="aspect-[4/3] overflow-hidden rounded-xl bg-[#f3efe5]">
                  <img
                    src={photo.src}
                    alt={photo.title}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-top transition-transform duration-200 group-hover:scale-[1.03]"
                  />
                </div>
                <p className="mt-2.5 truncate px-1 text-sm font-semibold text-[#143f34]">
                  {photo.title}
                </p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section id="faq" className="bg-[#fffcf6] px-4 py-9 md:px-8 md:py-11">
        <div className="mx-auto max-w-[820px]">
          <h2 className="text-center text-[clamp(1.7rem,3vw,2.35rem)] font-bold text-[#143f34]">
            {pickText(UI_STRINGS.faq.heading, lang)}
          </h2>

          <div className="mt-5 divide-y divide-[#e5dac2] rounded-2xl border border-[#e5dac2] bg-white">
            {FAQS.map((item) => {
              const isOpen = openFaqId === item.id;
              return (
                <div key={item.id}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqId(isOpen ? '' : item.id)}
                    className="flex min-h-[52px] w-full items-center justify-between gap-4 px-4 py-3.5 text-left text-[15px] font-semibold text-[#143f34] transition-colors hover:bg-[#fcf9f2] sm:px-5"
                  >
                    <span>{pickText(item.question, lang)}</span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-[#8c440e] transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div className="px-4 pb-4 text-[14px] leading-relaxed text-[#435b50] sm:px-5 sm:text-[15px]">
                      {pickText(item.answer, lang)}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-[#eadfca] bg-[#fffdf8] px-4 py-7 pb-20 text-[#143f34] md:px-8 md:pb-7">
        <div className="mx-auto flex max-w-[1220px] flex-col items-start justify-between gap-4 md:flex-row md:items-center">
          <div>
            <p className="font-display text-xl font-bold text-[#143f34]">
              {config.clinicName}
            </p>
            <p className="mt-1 max-w-md text-xs text-[#546b5f]" lang="en">
              {config.addressEn}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-semibold tabular-nums">
            <a
              href={`tel:+91${config.primaryPhone}`}
              className="underline underline-offset-4 hover:text-[#a95512]"
            >
              {config.primaryPhone}
            </a>
            <a
              href={`tel:+91${config.secondaryPhone}`}
              className="underline underline-offset-4 hover:text-[#a95512]"
            >
              {config.secondaryPhone}
            </a>
            <button
              type="button"
              onClick={onOpenStudio}
              className="font-medium text-[#4f675b] hover:text-[#103e32] hover:underline hover:underline-offset-4"
            >
              {lang === 'en'
                ? 'Clinic Login'
                : lang === 'hi'
                  ? 'क्लिनिक लॉगिन'
                  : 'ક્લિનિક લૉગિન'}
            </button>
            <a
              href="#home"
              className="inline-flex items-center gap-1 font-medium text-[#155340] hover:text-[#a95512]"
            >
              {lang === 'en' ? 'Top' : lang === 'hi' ? 'ऊपर' : 'ઉપર જાઓ'}
              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </footer>

      {/* Compact Mobile Bottom Action Bar (strictly under 15% mobile height) */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#ddd2ba] bg-white/95 px-2.5 py-2 backdrop-blur-md md:hidden">
        <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
          <a
            href={`tel:+91${config.primaryPhone}`}
            className="inline-flex min-h-[42px] min-w-0 items-center justify-center gap-1 rounded-lg border border-[#d6ccb4] bg-[#fffcf6] px-1 text-[11px] font-semibold text-[#143f34] sm:gap-1.5 sm:text-xs"
          >
            <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{lang === 'en' ? 'Call' : lang === 'hi' ? 'कॉल' : 'કૉલ'}</span>
          </a>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[42px] min-w-0 items-center justify-center gap-1 rounded-lg border border-[#d6ccb4] bg-[#eef5ef] px-1 text-[11px] font-semibold text-[#155340] sm:gap-1.5 sm:text-xs"
          >
            <MessageCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">WhatsApp</span>
          </a>
          <a
            href="#book"
            className="inline-flex min-h-[42px] min-w-0 items-center justify-center gap-1 rounded-lg bg-[#155340] px-1 text-[11px] font-semibold text-white sm:gap-1.5 sm:text-xs"
          >
            <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{lang === 'en' ? 'Book' : lang === 'hi' ? 'बुक' : 'બુક કરો'}</span>
          </a>
        </div>
      </div>

      {/* Gallery Lightbox Modal */}
      {lightboxPhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxPhoto(null)}
        >
          <div
            className="modal-enter relative max-w-3xl overflow-hidden rounded-2xl bg-white p-3"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxPhoto(null)}
              aria-label="Close"
              className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-[#143f34] hover:bg-white"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={lightboxPhoto.src}
              alt={lightboxPhoto.title}
              referrerPolicy="no-referrer"
              className="max-h-[74vh] w-full rounded-xl object-contain"
            />
            <div className="px-2 pt-3 pb-1 text-center">
              <p className="font-bold text-[#143f34]">{lightboxPhoto.title}</p>
              <p className="text-xs text-[#546b5f]">{lightboxPhoto.caption}</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
