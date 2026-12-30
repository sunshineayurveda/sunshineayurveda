import React, { useEffect, useState } from 'react';
import {
  ArrowUp,
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Instagram,
  MapPin,
  MessageCircle,
  Phone,
  X,
  Youtube,
} from 'lucide-react';
import { CLINIC_ASSETS, FAQS, UI_STRINGS, getFestivalTheme, pickText } from '../data/clinicData';
import { useBackButtonModal } from '../utils/useBackButtonModal';
import type { ClinicConfig, FaqItem, GalleryPhoto, HeroContent, Lang } from '../types';
import { trackMetaContact } from '../utils/metaPixel';
import { FestivalMotif } from './FestivalMotif';

interface GalleryFaqFooterProps {
  lang: Lang;
  config: ClinicConfig;
  gallery: GalleryPhoto[];
  faqs?: FaqItem[];
  heroContent?: HeroContent;
  showGallery?: boolean;
  showFaq?: boolean;
  showFooter?: boolean;
}

export const GalleryFaqFooter: React.FC<GalleryFaqFooterProps> = ({
  lang,
  config,
  gallery,
  faqs,
  heroContent,
  showGallery = true,
  showFaq = true,
  showFooter = true,
}) => {
  const activeFaqs = faqs && faqs.length > 0 ? faqs : FAQS;
  const [openFaqId, setOpenFaqId] = useState<string>(activeFaqs[0]?.id || '');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  useBackButtonModal(lightboxIndex !== null, () => setLightboxIndex(null));
  const festivalTheme = getFestivalTheme(config.festivalTheme, config.customTheme);
  const isFestivalActive = festivalTheme.id !== 'default';
  const motifThemeId =
    festivalTheme.id === 'custom'
      ? config.customTheme?.motifStyle || 'diwali'
      : festivalTheme.id;

  const lightboxPhoto = lightboxIndex !== null ? gallery[lightboxIndex] ?? null : null;

  useEffect(() => {
    if (!showGallery || lightboxIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
      } else if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) => (prev === null ? null : (prev + 1) % gallery.length));
      } else if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + gallery.length) % gallery.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showGallery, lightboxIndex, gallery.length]);

  const rowOneIds = [
    'gal-exhibition-team',
    'gal-exterior',
    'gal-doctor-desk',
    'gal-treatments-banner',
    'gal-reception',
  ];
  const rowTwoIds = [
    'gal-nadi-pariksha-camp',
    'gal-team-desk',
    'gal-exhibition-guests',
    'gal-consultation-office',
  ];

  const byId = new Map(gallery.map((p) => [p.id, p]));
  const rowOne = rowOneIds.map((id) => byId.get(id)).filter((p): p is GalleryPhoto => Boolean(p));
  const rowTwoRaw = rowTwoIds.map((id) => byId.get(id)).filter((p): p is GalleryPhoto => Boolean(p));
  const extraPhotos = gallery.filter(
    (p) => !rowOneIds.includes(p.id) && !rowTwoIds.includes(p.id)
  );
  extraPhotos.forEach((photo, idx) => {
    if (idx % 2 === 0) rowOne.push(photo);
    else rowTwoRaw.push(photo);
  });

  // Duplicate rowTwo inside each half so even ultra-wide monitors stay gapless
  const rowOneHalf = rowOne;
  const rowTwoHalf = rowTwoRaw.length ? [...rowTwoRaw, ...rowTwoRaw] : [];

  const openLightbox = (photoId: string) => {
    const idx = gallery.findIndex((p) => p.id === photoId);
    if (idx !== -1) setLightboxIndex(idx);
  };

  const renderMarqueeCard = (photo: GalleryPhoto, keySuffix: string) => (
    <button
      key={`${photo.id}-${keySuffix}`}
      type="button"
      onClick={() => openLightbox(photo.id)}
      aria-label={photo.title}
      className="fest-photo-frame group block h-[190px] shrink-0 overflow-hidden rounded-2xl border border-[#e3d9c3] bg-white p-1.5 transition-colors hover:border-[#cb8d36] sm:h-[235px] sm:p-2 md:h-[265px]"
    >
      <div
        className={`h-full ${photo.aspectClass ?? 'aspect-[4/5]'} overflow-hidden rounded-xl bg-[#f3efe5]`}
      >
        <img
          src={photo.src}
          alt={photo.title}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          className={`h-full w-full object-cover ${photo.objectPositionClass ?? 'object-center'} transition-transform duration-300 group-hover:scale-[1.04]`}
        />
      </div>
    </button>
  );

  const whatsappUrl = `https://wa.me/91${config.primaryPhone}?text=${encodeURIComponent(
    'નમસ્તે, સનશાઇન આયુર્વેદા ક્લિનિકમાં મુલાકાત માટે માહિતી જોઈએ છે.'
  )}`;

  const instagramUrl =
    config.instagramUrl === undefined
      ? 'https://www.instagram.com/_sunshine_ayurveda_/?hl=en'
      : config.instagramUrl;
  const youtubeUrl =
    config.youtubeUrl === undefined
      ? 'https://www.youtube.com/@SunshineAyurveda1'
      : config.youtubeUrl;
  const morningLabel = heroContent?.morning ?? UI_STRINGS.hero.morning;
  const eveningLabel = heroContent?.evening ?? UI_STRINGS.hero.evening;

  return (
    <>
      {/* Clinic Gallery — 2-Row Auto Horizontal Scroll */}
      {showGallery && (
      <section id="gallery" className="fest-section-pattern section-cv overflow-x-clip bg-[#f7f3e8] py-9 md:py-11">
        <div className="mx-auto max-w-[1220px] px-4 md:px-8">
          <h2 className="text-center text-[clamp(1.7rem,3vw,2.35rem)] font-bold text-[#143f34]">
            {pickText(UI_STRINGS.gallery.heading, lang)}
          </h2>
        </div>

        <div className="relative mt-5 space-y-3 sm:space-y-4">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 z-10 w-8 bg-gradient-to-r from-[#f7f3e8] to-transparent sm:w-16 md:w-24"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l from-[#f7f3e8] to-transparent sm:w-16 md:w-24"
          />

          {rowOneHalf.length > 0 && (
            <div className="gallery-marquee-row overflow-hidden">
              <div className="gallery-marquee-track gallery-marquee-left">
                <div className="flex shrink-0 items-stretch gap-3 pr-3 sm:gap-4 sm:pr-4">
                  {rowOneHalf.map((photo, idx) => renderMarqueeCard(photo, `r1a-${idx}`))}
                </div>
                <div
                  aria-hidden="true"
                  className="flex shrink-0 items-stretch gap-3 pr-3 sm:gap-4 sm:pr-4"
                >
                  {rowOneHalf.map((photo, idx) => renderMarqueeCard(photo, `r1b-${idx}`))}
                </div>
              </div>
            </div>
          )}

          {rowTwoHalf.length > 0 && (
            <div className="gallery-marquee-row overflow-hidden">
              <div className="gallery-marquee-track gallery-marquee-right">
                <div className="flex shrink-0 items-stretch gap-3 pr-3 sm:gap-4 sm:pr-4">
                  {rowTwoHalf.map((photo, idx) => renderMarqueeCard(photo, `r2a-${idx}`))}
                </div>
                <div
                  aria-hidden="true"
                  className="flex shrink-0 items-stretch gap-3 pr-3 sm:gap-4 sm:pr-4"
                >
                  {rowTwoHalf.map((photo, idx) => renderMarqueeCard(photo, `r2b-${idx}`))}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
      )}

      {/* FAQ Accordion */}
      {showFaq && (
      <section id="faq" className="fest-section-pattern section-cv bg-[#fffcf6] px-4 py-9 md:px-8 md:py-11">
        <div className="mx-auto max-w-[820px]">
          <h2 className="text-center text-[clamp(1.7rem,3vw,2.35rem)] font-bold text-[#143f34]">
            {pickText(UI_STRINGS.faq.heading, lang)}
          </h2>

          <div className="fest-card mt-5 divide-y divide-[#e5dac2] rounded-2xl border border-[#e5dac2] bg-white">
            {activeFaqs.map((item) => {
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
      )}

      {/* Proper Editorial Footer with Clinic Info, Quick Links, Phone & Social Platforms */}
      {showFooter && (
      <>
      <footer
        className="border-t bg-[#fffdf8] px-4 pt-9 pb-20 text-[#143f34] md:px-8 md:pt-10 md:pb-8"
        style={{ borderColor: festivalTheme.headerBorder }}
      >
        <div className="mx-auto max-w-[1220px]">
          <div className="grid grid-cols-1 gap-7 md:grid-cols-[1.25fr_0.9fr_1fr] md:gap-8">
            {/* Brand & Location */}
            <div className="min-w-0">
              <div className="flex items-center gap-2.5">
                <img
                  src={CLINIC_ASSETS.logoLight}
                  alt={config.clinicName}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="h-10 w-12 shrink-0 object-contain"
                />
                <div>
                  <p className="font-display text-lg font-bold leading-snug text-[#143f34] sm:text-xl">
                    {config.clinicName}
                  </p>
                  <p className="text-xs font-medium text-[#8c440e]">
                    {lang === 'en'
                      ? 'Sarthana Jakatnaka, Surat'
                      : lang === 'hi'
                        ? 'सरथाणा जकातनाका, सूरत'
                        : 'સરથાણા જકાતનાકા, સુરત'}
                  </p>
                </div>
              </div>

              <p className="mt-3 max-w-sm text-xs leading-relaxed text-[#4f675b]" lang="en">
                <MapPin className="mr-1 inline h-3.5 w-3.5 text-[#a95512]" aria-hidden="true" />
                {config.addressEn}
              </p>

              <a
                href={config.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#93511d] underline underline-offset-4 hover:text-[#6f3b12]"
              >
                {pickText(UI_STRINGS.hero.mapLink, lang)}
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            </div>

            {/* Quick Navigation & OPD Timings */}
            <div className="min-w-0">
              <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-[#8c440e]">
                {lang === 'en' ? 'Quick Links' : lang === 'hi' ? 'त्वरित लिंक' : 'મુખ્ય વિભાગો'}
              </h3>
              <nav
                aria-label="Footer navigation"
                className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm font-medium text-[#2f4d41]"
              >
                <a href="#home" className="hover:text-[#a95512] hover:underline hover:underline-offset-4">
                  {pickText(UI_STRINGS.nav.home, lang)}
                </a>
                <a href="#team" className="hover:text-[#a95512] hover:underline hover:underline-offset-4">
                  {pickText(UI_STRINGS.nav.team, lang)}
                </a>
                <a href="#care" className="hover:text-[#a95512] hover:underline hover:underline-offset-4">
                  {pickText(UI_STRINGS.nav.care, lang)}
                </a>
                <a href="#book" className="hover:text-[#a95512] hover:underline hover:underline-offset-4">
                  {pickText(UI_STRINGS.nav.book, lang)}
                </a>
                <a href="#reviews" className="hover:text-[#a95512] hover:underline hover:underline-offset-4">
                  {pickText(UI_STRINGS.nav.reviews, lang)}
                </a>
                <a href="#faq" className="hover:text-[#a95512] hover:underline hover:underline-offset-4">
                  {lang === 'en' ? 'FAQ' : lang === 'hi' ? 'सवाल-जवाब' : 'પ્રશ્નોત્તરી'}
                </a>
              </nav>

              <p className="mt-3.5 text-xs text-[#546b5f] tabular-nums">
                <strong className="font-semibold text-[#143f34]">OPD:</strong>{' '}
                {pickText(morningLabel, lang)} · {pickText(eveningLabel, lang)}
              </p>
            </div>

            {/* Contact & Social Platforms (Instagram + YouTube only) */}
            <div className="min-w-0">
              <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-[#8c440e]">
                {lang === 'en' ? 'Connect With Us' : lang === 'hi' ? 'संपर्क व सोशल मीडिया' : 'સંપર્ક અને સોશિયલ મીડિયા'}
              </h3>

              <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm font-semibold tabular-nums">
                <a
                  href={`tel:+91${config.primaryPhone}`}
                  onClick={() => trackMetaContact('phone_call')}
                  className="inline-flex items-center gap-1.5 text-[#143f34] underline underline-offset-4 hover:text-[#a95512]"
                >
                  <Phone className="h-3.5 w-3.5 text-[#155340]" aria-hidden="true" />
                  {config.primaryPhone}
                </a>
                <a
                  href={`tel:+91${config.secondaryPhone}`}
                  onClick={() => trackMetaContact('phone_call')}
                  className="inline-flex items-center gap-1.5 text-[#143f34] underline underline-offset-4 hover:text-[#a95512]"
                >
                  <Phone className="h-3.5 w-3.5 text-[#155340]" aria-hidden="true" />
                  {config.secondaryPhone}
                </a>
              </div>

              {(instagramUrl || youtubeUrl) && (
                <div className="mt-4 flex flex-wrap items-center gap-2.5">
                  {instagramUrl && (
                    <a
                      href={instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Sunshine Ayurveda on Instagram"
                      className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[#e3d3b2] bg-white px-3.5 py-2 text-xs font-semibold text-[#143f34] transition-colors hover:border-[#c13584] hover:bg-[#fdf5f9] hover:text-[#a92a6f] sm:text-sm"
                    >
                      <Instagram className="h-4 w-4 text-[#c13584]" aria-hidden="true" />
                      <span>Instagram</span>
                    </a>
                  )}

                  {youtubeUrl && (
                    <a
                      href={youtubeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Sunshine Ayurveda on YouTube"
                      className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[#e3d3b2] bg-white px-3.5 py-2 text-xs font-semibold text-[#143f34] transition-colors hover:border-[#d92626] hover:bg-[#fff6f6] hover:text-[#b91c1c] sm:text-sm"
                    >
                      <Youtube className="h-4 w-4 text-[#dc2626]" aria-hidden="true" />
                      <span>YouTube</span>
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[#ece3cf] pt-4 text-xs text-[#546b5f]">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <p>
                © {new Date().getFullYear()} {config.clinicName}.{' '}
                {lang === 'en'
                  ? 'All rights reserved.'
                  : lang === 'hi'
                    ? 'सर्वाधिकार सुरक्षित।'
                    : 'સર્વાધિકાર સુરક્ષિત.'}
              </p>
              {isFestivalActive && (
                <span
                  className="inline-flex items-center gap-1.5 font-semibold"
                  style={{ color: festivalTheme.accentColor }}
                >
                  <FestivalMotif themeId={motifThemeId} className="h-3.5 w-3.5 shrink-0" />
                  {pickText(festivalTheme.label, lang)}
                </span>
              )}
            </div>
            <a
              href="#home"
              className="inline-flex items-center gap-1 font-semibold text-[#155340] hover:text-[#a95512]"
            >
              {lang === 'en' ? 'Back to Top' : lang === 'hi' ? 'ऊपर जाएं' : 'ઉપર જાઓ'}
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
            onClick={() => trackMetaContact('phone_call')}
            className="fest-outline-btn inline-flex min-h-[42px] min-w-0 items-center justify-center gap-1 rounded-lg border border-[#d6ccb4] bg-[#fffcf6] px-1 text-[11px] font-semibold text-[#143f34] sm:gap-1.5 sm:text-xs"
          >
            <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{lang === 'en' ? 'Call' : lang === 'hi' ? 'कॉल' : 'કૉલ'}</span>
          </a>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackMetaContact('whatsapp_direct')}
            className="fest-outline-btn inline-flex min-h-[42px] min-w-0 items-center justify-center gap-1 rounded-lg border border-[#d6ccb4] bg-[#eef5ef] px-1 text-[11px] font-semibold text-[#155340] sm:gap-1.5 sm:text-xs"
          >
            <MessageCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">WhatsApp</span>
          </a>
          <a
            href="#book"
            className="fest-cta-btn inline-flex min-h-[42px] min-w-0 items-center justify-center gap-1 rounded-lg bg-[#155340] px-1 text-[11px] font-semibold text-white sm:gap-1.5 sm:text-xs"
          >
            <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{lang === 'en' ? 'Book' : lang === 'hi' ? 'बुक' : 'બુક કરો'}</span>
          </a>
        </div>
      </div>
      </>
      )}

      {/* Gallery Lightbox Modal */}
      {showGallery && lightboxPhoto && lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="modal-enter relative w-full max-w-4xl overflow-hidden rounded-2xl bg-white p-3 sm:p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              aria-label="Close"
              className="absolute right-4 top-4 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-[#143f34] shadow-sm hover:bg-white"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="relative flex items-center justify-center overflow-hidden rounded-xl bg-[#f7f3e8]">
              {gallery.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex((lightboxIndex - 1 + gallery.length) % gallery.length)
                  }
                  aria-label="Previous photo"
                  className="absolute left-2.5 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-[#143f34] shadow-sm transition-colors hover:bg-white"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
              )}
              <img
                src={lightboxPhoto.src}
                alt={lightboxPhoto.title}
                referrerPolicy="no-referrer"
                className="max-h-[72vh] w-full rounded-xl object-contain"
              />
              {gallery.length > 1 && (
                <button
                  type="button"
                  onClick={() => setLightboxIndex((lightboxIndex + 1) % gallery.length)}
                  aria-label="Next photo"
                  className="absolute right-2.5 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-[#143f34] shadow-sm transition-colors hover:bg-white"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              )}
            </div>
            <div className="px-2 pt-3 pb-1 text-center">
              <p className="font-bold text-[#143f34]">{lightboxPhoto.title}</p>
              <p className="mt-0.5 text-xs text-[#546b5f]">{lightboxPhoto.caption}</p>
              <p className="mt-1 text-[11px] font-medium text-[#8c440e] tabular-nums">
                {lightboxIndex + 1} / {gallery.length}
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
