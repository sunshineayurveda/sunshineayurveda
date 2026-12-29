import React, { useState } from 'react';
import { Monitor, Smartphone, Phone, Calendar, Sparkles } from 'lucide-react';
import { CLINIC_ASSETS, getFestivalTheme } from '../data/clinicData';
import { SECTION_LABELS } from '../data/defaultSiteContent';
import type {
  CustomFestivalTheme,
  FestivalThemeId,
  Lang,
  SiteContent,
} from '../types';
import { format12Hour } from '../utils/clinicHelpers';
import { FestivalMotif } from './FestivalMotif';

interface AdminLivePreviewProps {
  siteContent: SiteContent;
  fee: number;
  announcementEnabled: boolean;
  announcement: { gu: string; en: string; hi: string };
  festivalTheme: FestivalThemeId;
  festivalElements: boolean;
  customTheme?: CustomFestivalTheme;
  defaultLang?: Lang;
  mode?: 'content' | 'theme';
}

export const AdminLivePreview: React.FC<AdminLivePreviewProps> = ({
  siteContent,
  fee,
  announcementEnabled,
  announcement,
  festivalTheme,
  festivalElements,
  customTheme,
  defaultLang = 'gu',
  mode = 'content',
}) => {
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [previewLang, setPreviewLang] = useState<Lang>(defaultLang);

  const themeMeta = getFestivalTheme(festivalTheme, customTheme);
  const isDefault = festivalTheme === 'default';

  const bgPage = isDefault
    ? '#fffcf6'
    : festivalTheme === 'custom' && customTheme
      ? customTheme.bgPage
      : themeMeta.heroBackground.includes('#')
        ? '#f9faf7'
        : '#fffcf6';

  const primaryColor = isDefault
    ? '#155340'
    : festivalTheme === 'custom' && customTheme
      ? customTheme.primaryColor
      : themeMeta.accentColor;

  const accentColor = isDefault
    ? '#a95512'
    : festivalTheme === 'custom' && customTheme
      ? customTheme.accentColor
      : themeMeta.accentColor;

  const headerBorder = isDefault ? '#eadfca' : themeMeta.headerBorder;
  const heroBgStyle: React.CSSProperties =
    festivalTheme === 'custom' && customTheme?.useHeroImage && customTheme?.heroImageDataUrl
      ? {
          backgroundImage: `linear-gradient(120deg, rgba(255,252,246,0.92) 0%, rgba(255,252,246,0.72) 100%), url(${customTheme.heroImageDataUrl})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }
      : {
          background: isDefault
            ? 'linear-gradient(135deg, #fffcf6 0%, #f7f3e8 100%)'
            : themeMeta.heroBackground,
        };

  const bannerText =
    announcement[previewLang]?.trim() ||
    (previewLang === 'gu'
      ? announcement.en
      : previewLang === 'hi'
        ? announcement.gu
        : announcement.gu) ||
    '';

  const visibleSections = siteContent.sections.filter((s) => s.visible);
  const hero = siteContent.hero;
  const info = siteContent.clinicInfo;

  return (
    <div className="rounded-2xl border border-[#dfd5be] bg-[#faf7ef] overflow-hidden">
      {/* Preview Chrome Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e3d9c3] bg-white px-3.5 py-2.5">
        <div className="min-w-0">
          <p className="text-xs font-bold text-[#143f34]">Live Website Preview</p>
          <p className="text-[11px] text-[#5a7165]">
            {mode === 'theme'
              ? 'Unsaved theme & banner changes'
              : 'Unsaved text, timings & section order'}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Language Switcher */}
          <div className="inline-flex rounded-lg border border-[#dfd5be] bg-[#f7f3e8] p-0.5">
            {(['gu', 'en', 'hi'] as Lang[]).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setPreviewLang(l)}
                className={`min-h-[26px] rounded-md px-2 text-[11px] font-semibold uppercase transition-colors ${
                  previewLang === l
                    ? 'bg-[#103e32] text-white'
                    : 'text-[#4c6256] hover:text-[#103e32]'
                }`}
              >
                {l}
              </button>
            ))}
          </div>

          {/* Viewport Switcher */}
          <div className="inline-flex rounded-lg border border-[#dfd5be] bg-[#f7f3e8] p-0.5">
            <button
              type="button"
              onClick={() => setViewport('desktop')}
              aria-label="Desktop preview"
              aria-pressed={viewport === 'desktop'}
              className={`inline-flex h-[26px] w-7 items-center justify-center rounded-md transition-colors ${
                viewport === 'desktop'
                  ? 'bg-[#103e32] text-white'
                  : 'text-[#4c6256] hover:text-[#103e32]'
              }`}
            >
              <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setViewport('mobile')}
              aria-label="Mobile preview"
              aria-pressed={viewport === 'mobile'}
              className={`inline-flex h-[26px] w-7 items-center justify-center rounded-md transition-colors ${
                viewport === 'mobile'
                  ? 'bg-[#103e32] text-white'
                  : 'text-[#4c6256] hover:text-[#103e32]'
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Preview Stage */}
      <div className="flex justify-center bg-[#ebe4d4] p-3 sm:p-4">
        <div
          className={`overflow-hidden rounded-xl border border-[#cfc5ad] shadow-sm transition-all duration-200 ${
            viewport === 'mobile' ? 'w-[300px] max-w-full' : 'w-full'
          }`}
          style={{ backgroundColor: bgPage }}
        >
          {/* Announcement Banner */}
          {announcementEnabled && bannerText && (
            <div
              className="px-3 py-1.5 text-center text-[10px] font-medium leading-snug"
              style={{
                backgroundColor: isDefault ? '#103e32' : themeMeta.bannerBg,
                color: isDefault ? '#ffedc8' : themeMeta.bannerText,
              }}
            >
              {bannerText}
            </div>
          )}

          {/* Festival Greeting Strip */}
          {!isDefault && (
            <div
              className="flex items-center justify-center gap-1.5 px-3 py-1 text-center text-[10px] font-semibold"
              style={{
                backgroundColor: themeMeta.bannerBg,
                color: themeMeta.bannerText,
              }}
            >
              {festivalElements && (
                <FestivalMotif
                  themeId={festivalTheme === 'custom' && customTheme ? customTheme.motifStyle : festivalTheme}
                  className="h-3 w-3 shrink-0"
                />
              )}
              <span className="truncate">{themeMeta.greeting[previewLang]}</span>
            </div>
          )}

          {/* Mini Header */}
          <div
            className="flex items-center justify-between gap-2 bg-white/95 px-3 py-2"
            style={{ borderBottom: `1px solid ${headerBorder}` }}
          >
            <div className="flex min-w-0 items-center gap-2">
              <img
                src={CLINIC_ASSETS.logoLight}
                alt=""
                className="h-6 w-6 shrink-0 object-contain"
              />
              <span
                className="truncate font-display text-[12px] font-bold"
                style={{ color: primaryColor }}
              >
                {info.clinicName || 'Sunshine Ayurveda'}
              </span>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              {viewport === 'desktop' && (
                <span className="text-[9px] font-medium text-[#5a7165] tabular-nums">
                  +91 {info.primaryPhone}
                </span>
              )}
              <span
                className="rounded px-2 py-1 text-[9px] font-semibold text-white"
                style={{ backgroundColor: primaryColor }}
              >
                {hero.bookBtn[previewLang] || 'Book'}
              </span>
            </div>
          </div>

          {/* Mini Hero */}
          <div className="relative p-4" style={heroBgStyle}>
            <div
              className={`grid gap-3 ${
                viewport === 'mobile' ? 'grid-cols-1' : 'grid-cols-[1fr_140px] items-center'
              }`}
            >
              <div className="min-w-0 space-y-1.5">
                {festivalElements && !isDefault && (
                  <div className="inline-flex items-center gap-1 text-[9px] font-semibold" style={{ color: accentColor }}>
                    <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                    <span>{themeMeta.label[previewLang]}</span>
                  </div>
                )}
                <h3
                  className="font-display text-[17px] font-bold leading-tight"
                  style={{ color: '#143f34' }}
                >
                  {hero.titleLine1[previewLang]}
                  <span className="block" style={{ color: accentColor }}>
                    {hero.titleLine2[previewLang]}
                  </span>
                </h3>
                <p className="line-clamp-3 text-[10px] leading-relaxed text-[#4f675b]">
                  {hero.subtitle[previewLang]}
                </p>

                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span
                    className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-[10px] font-semibold text-white"
                    style={{ backgroundColor: primaryColor }}
                  >
                    <Calendar className="h-2.5 w-2.5" aria-hidden="true" />
                    {hero.bookBtn[previewLang] || 'Book'}
                  </span>
                  <span
                    className="inline-flex items-center rounded-md border bg-white/90 px-2.5 py-1.5 text-[10px] font-semibold"
                    style={{ borderColor: primaryColor, color: primaryColor }}
                  >
                    {hero.doshaBtn[previewLang] || 'Dosha Check'}
                  </span>
                </div>
              </div>

              {viewport === 'desktop' && (
                <div className="flex flex-col items-center">
                  <div
                    className="flex h-[112px] w-[112px] items-center justify-center rounded-full border-2 bg-white/80 p-2 shadow-xs"
                    style={{ borderColor: themeMeta.orbBorder || '#d8c59e' }}
                  >
                    <img
                      src={CLINIC_ASSETS.logoLight}
                      alt=""
                      className="h-16 w-16 object-contain"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* OPD Hours Card */}
            <div
              className="mt-3 rounded-lg border bg-white/95 p-2.5 text-[10px]"
              style={{ borderColor: headerBorder }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-[#143f34]">
                  {hero.hoursTitle[previewLang]}
                </span>
                <span className="font-bold tabular-nums" style={{ color: accentColor }}>
                  {hero.feeLine[previewLang]} · ₹{fee}
                </span>
              </div>
              <div className="mt-1 flex flex-wrap items-center justify-between gap-1 text-[9.5px] text-[#4f675b] tabular-nums">
                <span>
                  {hero.morning[previewLang]}: {format12Hour(info.morningStart)}–{format12Hour(info.morningEnd)}
                </span>
                <span>
                  {hero.evening[previewLang]}: {format12Hour(info.eveningStart)}–{format12Hour(info.eveningEnd)}
                </span>
              </div>
              <div className="mt-1.5 flex items-center gap-2 border-t border-[#efe9da] pt-1.5 text-[9.5px] text-[#5a7165] tabular-nums">
                <Phone className="h-2.5 w-2.5 shrink-0" style={{ color: primaryColor }} aria-hidden="true" />
                <span>+91 {info.primaryPhone}</span>
                <span aria-hidden="true">·</span>
                <span>+91 {info.secondaryPhone}</span>
              </div>
            </div>
          </div>

          {/* Section Order Preview */}
          <div className="border-t border-[#e8e0cc] bg-white/80 px-3 py-2.5">
            <p className="text-[9.5px] font-semibold text-[#5a7165]">
              Page Flow ({visibleSections.length}/{siteContent.sections.length} visible)
            </p>
            <div className="mt-1.5 flex flex-wrap gap-1">
              {visibleSections.map((sec, idx) => (
                <span
                  key={sec.id}
                  className="rounded border px-1.5 py-0.5 text-[9px] font-medium text-[#355348]"
                  style={{ borderColor: headerBorder, backgroundColor: '#fffdf8' }}
                >
                  {idx + 1}. {SECTION_LABELS[sec.id]?.en || sec.id}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
