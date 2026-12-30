import React, { useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  X,
} from 'lucide-react';
import { CLINIC_ASSETS, UI_STRINGS, getFestivalTheme, pickText } from '../data/clinicData';
import type {
  AppointmentRecord,
  ClinicConfig,
  ClinicNotification,
  HeroContent,
  Lang,
} from '../types';
import { formatDisplayDate, getClinicLiveStatus } from '../utils/clinicHelpers';
import { trackMetaContact } from '../utils/metaPixel';
import { useBackButtonModal } from '../utils/useBackButtonModal';
import {
  ClinicNotificationsBell,
  ClinicPinnedNoticeStrip,
} from './ClinicNotificationsBell';
import {
  FestivalHeroBackdrop,
  FestivalOrbFrame,
  FestivalRichElement,
  FestivalTopGarland,
} from './FestivalElements';
import { FestivalMotif } from './FestivalMotif';
import { PWAInstallButton } from './PWAInstallButton';

interface HeaderHeroProps {
  lang: Lang;
  onLangChange: (lang: Lang) => void;
  config: ClinicConfig;
  heroContent?: HeroContent;
  onOpenDosha: () => void;
  upcomingBooking: AppointmentRecord | null;
  onViewTicket: (id: string) => void;
  clinicNotifications?: ClinicNotification[];
  seenNotifIds?: Set<string>;
  notifDrawerOpen?: boolean;
  onNotifDrawerOpenChange?: (open: boolean) => void;
  onMarkAllNotifsSeen?: () => void;
  pinnedNotice?: ClinicNotification | null;
  onDismissPinnedNotice?: (id: string) => void;
}

export const HeaderHero: React.FC<HeaderHeroProps> = ({
  lang,
  onLangChange,
  config,
  heroContent,
  onOpenDosha,
  upcomingBooking,
  onViewTicket,
  clinicNotifications = [],
  seenNotifIds,
  notifDrawerOpen = false,
  onNotifDrawerOpenChange,
  onMarkAllNotifsSeen,
  pinnedNotice,
  onDismissPinnedNotice,
}) => {
  const heroText = {
    titleLine1: heroContent?.titleLine1 ?? UI_STRINGS.hero.titleLine1,
    titleLine2: heroContent?.titleLine2 ?? UI_STRINGS.hero.titleLine2,
    subtitle: heroContent?.subtitle ?? UI_STRINGS.hero.subtitle,
    bookBtn: heroContent?.bookBtn ?? UI_STRINGS.hero.bookBtn,
    doshaBtn: heroContent?.doshaBtn ?? UI_STRINGS.hero.doshaBtn,
    hoursTitle: heroContent?.hoursTitle ?? UI_STRINGS.hero.hoursTitle,
    morning: heroContent?.morning ?? UI_STRINGS.hero.morning,
    evening: heroContent?.evening ?? UI_STRINGS.hero.evening,
    feeLine: heroContent?.feeLine ?? UI_STRINGS.hero.feeLine,
  };
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  useBackButtonModal(mobileMenuOpen, () => setMobileMenuOpen(false));
  const [copied, setCopied] = useState(false);
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [announcementDismissed, setAnnouncementDismissed] = useState(false);

  const liveStatus = useMemo(() => getClinicLiveStatus(config), [config]);
  const festivalTheme = useMemo(
    () => getFestivalTheme(config.festivalTheme, config.customTheme),
    [config.festivalTheme, config.customTheme]
  );
  const isFestivalActive = festivalTheme.id !== 'default';
  const motifThemeId =
    festivalTheme.id === 'custom'
      ? config.customTheme?.motifStyle || 'diwali'
      : festivalTheme.id;
  const showFestElements = isFestivalActive && config.festivalElements !== false;

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(config.addressEn);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback ignored gracefully
    }
  };

  const whatsappDirectUrl = `https://wa.me/91${config.primaryPhone}?text=${encodeURIComponent(
    lang === 'en'
      ? 'Namaste, I would like to know available appointment timings at Sunshine Ayurveda Clinic.'
      : lang === 'hi'
        ? 'नमस्ते, मुझे सनशाइन आयुर्वेद क्लिनिक में अपॉइंटमेंट के समय की जानकारी चाहिए।'
        : 'નમસ્તે, મુલાકાત માટે સમય જાણવો છે'
  )}`;

  return (
    <>
      {isFestivalActive && (
        <div
          className="px-4 py-2 text-center text-[13px] font-medium"
          style={{
            backgroundColor: festivalTheme.bannerBg,
            color: festivalTheme.bannerText,
            borderBottom: '2px dashed var(--fest-team-gold, rgba(255,237,200,0.45))',
          }}
        >
          <div className="mx-auto flex max-w-[1220px] items-center justify-center gap-2.5">
            <FestivalMotif
              themeId={motifThemeId}
              className="h-4 w-4 shrink-0 opacity-95"
            />
            <span className="leading-snug">
              {pickText(festivalTheme.greeting, lang)}
            </span>
            <FestivalMotif
              themeId={motifThemeId}
              className="hidden h-4 w-4 shrink-0 opacity-95 sm:inline-block"
            />
          </div>
        </div>
      )}

      {config.announcementEnabled && !announcementDismissed && (
        <div className="bg-[#103e32] px-3.5 py-1.5 text-[13px] font-medium text-[#ffedc8]">
          <div className="mx-auto flex max-w-[1220px] items-center justify-between gap-2">
            <span className="flex-1 text-center leading-snug">
              {pickText(config.announcement, lang)}
            </span>
            <button
              type="button"
              onClick={() => setAnnouncementDismissed(true)}
              aria-label="Close announcement"
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[#ffedc8]/80 hover:bg-white/10 hover:text-white"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {upcomingBooking && !bannerDismissed && (
        <div
          role="status"
          className="border-b border-[#c5dccb] bg-[#ebf6ee] px-3.5 py-2 text-[#143f34]"
        >
          <div className="mx-auto flex max-w-[1220px] flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#155340]" aria-hidden="true" />
              <p className="min-w-0 font-medium leading-snug">
                {lang === 'en' ? (
                  <>
                    <strong>Appointment Booked:</strong> {formatDisplayDate(upcomingBooking.date)} (Ticket:{' '}
                    <strong className="text-[#8c440e] tabular-nums">{upcomingBooking.refCode}</strong>)
                  </>
                ) : lang === 'hi' ? (
                  <>
                    <strong>आपका अपॉइंटमेंट बुक हो गया है:</strong> {formatDisplayDate(upcomingBooking.date)} (टिकट:{' '}
                    <strong className="text-[#8c440e] tabular-nums">{upcomingBooking.refCode}</strong>)
                  </>
                ) : (
                  <>
                    <strong>તમારી એપોઇન્ટમેન્ટ બુક થઈ ગઈ છે:</strong>{' '}
                    {formatDisplayDate(upcomingBooking.date)} (ટિકિટ:{' '}
                    <strong className="text-[#8c440e] tabular-nums">{upcomingBooking.refCode}</strong>)
                  </>
                )}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => onViewTicket(upcomingBooking.id)}
                className="rounded-lg bg-[#155340] px-3 py-1 text-xs font-semibold text-white transition-colors hover:bg-[#103e32]"
              >
                {lang === 'en' ? 'View Ticket' : lang === 'hi' ? 'टिकट देखें' : 'ટિકિટ જુઓ'}
              </button>
              <button
                type="button"
                onClick={() => setBannerDismissed(true)}
                aria-label="Dismiss booking notice"
                className="inline-flex h-6 w-6 items-center justify-center rounded-md text-[#355348] hover:bg-[#d9ecde]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {pinnedNotice && onNotifDrawerOpenChange && onDismissPinnedNotice && (
        <ClinicPinnedNoticeStrip
          lang={lang}
          notification={pinnedNotice}
          onOpenDrawer={() => {
            onNotifDrawerOpenChange(true);
            onMarkAllNotifsSeen?.();
          }}
          onDismiss={() => onDismissPinnedNotice(pinnedNotice.id)}
        />
      )}

      {/* Strictly 3-zone Top Bar Contract */}
      <header
        className="sticky top-0 z-40 border-b bg-white/95 backdrop-blur-md"
        style={{
          borderBottomColor: festivalTheme.headerBorder,
          borderTop: isFestivalActive ? `2px solid ${festivalTheme.bannerBg}` : undefined,
        }}
      >
        <div className="mx-auto flex max-w-[1220px] items-center justify-between gap-2 px-3.5 py-2.5 sm:gap-4 sm:px-5 md:px-8 lg:gap-6 lg:py-2.5">
          {/* Zone 1: Brand wordmark (clean single-line element) */}
          <a
            href="#home"
            className="flex min-w-0 items-center gap-2 focus-visible:rounded-md sm:gap-2.5 lg:shrink-0"
          >
            <img
              src={CLINIC_ASSETS.logoLight}
              alt="Sunshine Ayurveda"
              className="h-8 w-10 shrink-0 object-contain sm:h-10 sm:w-12"
              referrerPolicy="no-referrer"
            />
            <span className="truncate font-display text-[17px] font-semibold tracking-tight text-[#143f34] sm:text-xl lg:text-2xl">
              Sunshine Ayurveda
            </span>
          </a>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-7 text-[15px] font-medium text-[#355348] lg:flex"
          >
            <a
              href="#home"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#a95512] hover:underline hover:underline-offset-8"
            >
              {pickText(UI_STRINGS.nav.home, lang)}
            </a>
            <a
              href="#team"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#a95512] hover:underline hover:underline-offset-8"
            >
              {pickText(UI_STRINGS.nav.team, lang)}
            </a>
            <a
              href="#care"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#a95512] hover:underline hover:underline-offset-8"
            >
              {pickText(UI_STRINGS.nav.care, lang)}
            </a>
            <a
              href="#book"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#a95512] hover:underline hover:underline-offset-8"
            >
              {pickText(UI_STRINGS.nav.book, lang)}
            </a>
            <a
              href="#reviews"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#a95512] hover:underline hover:underline-offset-8"
            >
              {pickText(UI_STRINGS.nav.reviews, lang)}
            </a>
          </nav>

          {/* Zone 3: Notification Bell + Install App (when available) + primary call CTA + mobile drawer button */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
            {onNotifDrawerOpenChange && onMarkAllNotifsSeen && seenNotifIds && (
              <ClinicNotificationsBell
                lang={lang}
                notifications={clinicNotifications}
                seenIds={seenNotifIds}
                isOpen={notifDrawerOpen}
                onOpenChange={onNotifDrawerOpenChange}
                onMarkAllSeen={onMarkAllNotifsSeen}
              />
            )}
            <PWAInstallButton lang={lang} variant="header" />
            <a
              href={`tel:+91${config.primaryPhone}`}
              onClick={() => trackMetaContact('phone_call')}
              aria-label={pickText(UI_STRINGS.nav.call, lang)}
              className="fest-cta-btn inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#155340] px-3 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#103e32] sm:min-h-[42px] sm:gap-2 sm:px-4 sm:text-sm"
            >
              {isFestivalActive && (
                <FestivalMotif
                  themeId={motifThemeId}
                  className="h-3.5 w-3.5 shrink-0 text-[#fde68a]"
                />
              )}
              <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="hidden min-[380px]:inline">
                {pickText(UI_STRINGS.nav.call, lang)}
              </span>
            </a>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
              className="inline-flex h-[40px] w-[40px] items-center justify-center rounded-xl border border-[#d6ccb4] bg-[#fffcf6] text-[#143f34] sm:h-[42px] sm:w-[42px] lg:hidden"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-[#eadfca] bg-[#fffcf6] px-5 py-4 lg:hidden">
            <nav className="flex flex-col gap-1 text-[15px] font-medium text-[#143f34]">
              {[
                { href: '#home', label: UI_STRINGS.nav.home },
                { href: '#team', label: UI_STRINGS.nav.team },
                { href: '#care', label: UI_STRINGS.nav.care },
                { href: '#wellness', label: UI_STRINGS.wellness.doshaTab },
                { href: '#book', label: UI_STRINGS.nav.book },
                { href: '#reviews', label: UI_STRINGS.nav.reviews },
                { href: '#faq', label: UI_STRINGS.faq.heading },
              ].map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="min-h-[44px] flex items-center rounded-lg px-2 hover:bg-[#f2ebda]"
                >
                  {pickText(item.label, lang)}
                </a>
              ))}
            </nav>
            <PWAInstallButton
              lang={lang}
              variant="drawer"
              onActionComplete={() => setMobileMenuOpen(false)}
            />
          </div>
        )}
      </header>

      {/* Hero Section — matching the warm ivory, botanical herbs, circular emblem design */}
      <main
        id="home"
        className="relative isolate overflow-hidden border-b"
        style={{
          background: festivalTheme.heroBackground,
          borderColor: festivalTheme.headerBorder,
        }}
      >
        <FestivalHeroBackdrop
          key={festivalTheme.heroImage || festivalTheme.id}
          festivalTheme={festivalTheme}
          isFestivalActive={isFestivalActive}
        />
        {showFestElements && <FestivalTopGarland themeId={motifThemeId} />}
        {showFestElements && (
          <>
            <div
              aria-hidden="true"
              className="fest-float pointer-events-none absolute right-6 top-10 -z-10 opacity-[0.28] md:right-12 md:opacity-[0.38]"
            >
              <FestivalRichElement themeId={motifThemeId} variant={0} className="h-16 w-16 md:h-24 md:w-24" />
            </div>
            <div
              aria-hidden="true"
              className="fest-sway pointer-events-none absolute bottom-5 right-[42%] -z-10 hidden opacity-[0.28] lg:block"
              style={{ animationDelay: '0.9s' }}
            >
              <FestivalRichElement themeId={motifThemeId} variant={1} className="h-14 w-14" />
            </div>
          </>
        )}

        <div className="mx-auto grid max-w-[1220px] grid-cols-1 items-center gap-6 px-4 py-6 sm:px-5 sm:py-7 md:px-8 md:py-10 lg:grid-cols-[1.2fr_0.8fr] lg:gap-10 lg:py-10">
          {/* Left Content Column */}
          <div className="min-w-0">
            {/* Utility row: Language Switcher + Real IST Clinic Status (unboxed text, zero dots/pills) */}
            <div className="mb-3.5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 text-[13px] text-[#3f594e]">
                <span className="font-semibold text-[#143f34]">
                  {liveStatus.label[lang]}
                </span>
                <span aria-hidden="true" className="text-[#9e8a64]">
                  ·
                </span>
                <span className="tabular-nums">{liveStatus.nextInfo[lang]}</span>
              </div>

              <div
                role="group"
                aria-label="Language selector"
                className="inline-flex items-center gap-1 rounded-lg border border-[#dfd5be] bg-white/80 p-0.5"
              >
                {([
                  { id: 'gu', label: 'ગુજરાતી' },
                  { id: 'en', label: 'EN' },
                  { id: 'hi', label: 'हिंदी' },
                ] as { id: Lang; label: string }[]).map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => onLangChange(option.id)}
                    className={`min-h-[30px] rounded-md px-2.5 py-1 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                      lang === option.id
                        ? 'bg-[#103e32] text-white'
                        : 'text-[#39554a] hover:text-[#103e32]'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Mobile Logo Emblem (above title on small viewports, mirroring reference site) */}
            <div
              className="relative mx-auto mb-5 mt-1 flex h-32 w-32 items-center justify-center rounded-full border bg-white p-3.5 hero-orb-ring lg:hidden"
              style={{ borderColor: festivalTheme.orbBorder }}
            >
              {showFestElements && <FestivalOrbFrame themeId={motifThemeId} />}
              <img
                src={CLINIC_ASSETS.logoLight}
                alt="Sunshine Ayurveda Clinic"
                className="relative z-10 h-full w-full object-contain"
                referrerPolicy="no-referrer"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <p className="font-display text-xl font-semibold text-[#143f34] sm:text-2xl">
                {config.clinicName}
              </p>
              {isFestivalActive && (
                <span
                  className="inline-flex items-center gap-1.5 text-xs font-semibold sm:text-sm"
                  style={{ color: festivalTheme.accentColor }}
                >
                  <FestivalMotif themeId={motifThemeId} className="h-4 w-4 shrink-0" />
                  {pickText(festivalTheme.label, lang)}
                </span>
              )}
            </div>

            {/* Visit Info & OPD Timings Block */}
            <div className="fest-card mt-2.5 max-w-xl rounded-2xl border border-[#e5dac2] bg-white/85 p-3.5 backdrop-blur-sm">
              <div className="flex items-start gap-2.5 text-[14px] leading-relaxed text-[#2c4a3f]">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#a95512]"
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1">
                  <p lang="en">{config.addressEn}</p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] font-semibold">
                    <a
                      href={config.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#93511d] underline underline-offset-4 hover:text-[#6f3b12]"
                    >
                      {pickText(UI_STRINGS.hero.mapLink, lang)}
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyAddress}
                      className="inline-flex items-center gap-1 text-[#355348] hover:text-[#103e32]"
                    >
                      {copied ? (
                        <Check className="h-3.5 w-3.5 text-[#155340]" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      {copied
                        ? pickText(UI_STRINGS.hero.copiedAddress, lang)
                        : lang === 'en'
                          ? 'Copy address'
                          : lang === 'hi'
                            ? 'पता कॉपी करें'
                            : 'સરનામું કૉપી કરો'}
                    </button>
                  </div>
                </div>
              </div>

              <div className="mt-2.5 border-t border-[#e8dec7] pt-2.5">
                <p className="text-[13px] font-semibold text-[#143f34]">
                  {pickText(heroText.hoursTitle, lang)}
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-[14px] text-[#355348] tabular-nums">
                  <span>{pickText(heroText.morning, lang)}</span>
                  <span aria-hidden="true" className="hidden text-[#b39d76] sm:inline">
                    ·
                  </span>
                  <span>{pickText(heroText.evening, lang)}</span>
                </div>
              </div>
            </div>

            {/* Hero Display Headline */}
            <h1 className="mt-4 max-w-2xl text-[clamp(1.85rem,5.2vw,3.75rem)] font-bold leading-[1.18] tracking-[-0.015em] text-[#143f34] break-words">
              {pickText(heroText.titleLine1, lang)}
              <br />
              <span style={{ color: festivalTheme.accentColor }}>
                {pickText(heroText.titleLine2, lang)}
              </span>
            </h1>

            <p className="mt-2.5 max-w-xl text-[15px] leading-[1.65] text-[#3f594e] sm:text-[17px]">
              {pickText(heroText.subtitle, lang)}
            </p>

            {/* Primary & Secondary Actions */}
            <div className="mt-4 flex flex-wrap items-center gap-2.5 sm:gap-3">
              <a
                href="#book"
                className="fest-cta-btn inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#155340] px-5 py-3 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#103e32] sm:min-h-[48px] sm:px-6 sm:text-[15px]"
              >
                {isFestivalActive && (
                  <FestivalMotif
                    themeId={motifThemeId}
                    className="h-4 w-4 shrink-0 text-[#fde68a]"
                  />
                )}
                {pickText(heroText.bookBtn, lang)}
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>

              <a
                href={whatsappDirectUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackMetaContact('whatsapp_direct')}
                className="fest-outline-btn inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#b7c8bc] bg-white/90 px-4 py-3 text-sm font-semibold text-[#155340] whitespace-nowrap shrink-0 transition-colors hover:border-[#155340] hover:bg-white sm:min-h-[48px] sm:px-5 sm:text-[15px]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                WhatsApp
              </a>

              <button
                type="button"
                onClick={onOpenDosha}
                className="inline-flex min-h-[46px] items-center px-2 text-sm font-semibold text-[#8c440e] underline underline-offset-4 whitespace-nowrap shrink-0 transition-colors hover:text-[#663109] sm:min-h-[48px] sm:px-3 sm:text-[15px]"
              >
                {pickText(heroText.doshaBtn, lang)} →
              </button>
            </div>

            {/* Quiet Unboxed Fee Line */}
            <div className="mt-4 flex flex-wrap items-center gap-2.5 text-[15px] text-[#355348] tabular-nums">
              <span>
                {pickText(heroText.feeLine, lang)}{' '}
                <strong
                  className="text-[19px] font-bold"
                  style={{ color: festivalTheme.accentColor }}
                >
                  ₹{config.fee}
                </strong>
              </span>
            </div>
          </div>

          {/* Right Signature Circular Logo Emblem (Desktop) */}
          <div className="hidden items-center justify-center lg:flex">
            <div
              className="relative flex aspect-square w-full max-w-[340px] items-center justify-center overflow-hidden rounded-full border bg-white/95 p-8 hero-orb-ring"
              style={{ borderColor: festivalTheme.orbBorder }}
            >
              {showFestElements && <FestivalOrbFrame themeId={motifThemeId} />}
              <img
                src={CLINIC_ASSETS.logoLight}
                alt="Sunshine Ayurveda Clinic emblem"
                fetchPriority="high"
                decoding="async"
                className="relative z-10 h-full w-full object-contain"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
        </div>
      </main>
    </>
  );
};
