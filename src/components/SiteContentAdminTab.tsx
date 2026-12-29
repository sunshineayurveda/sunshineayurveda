import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Download,
  Eye,
  EyeOff,
  History,
  RotateCcw,
  Upload,
} from 'lucide-react';
import {
  SECTION_LABELS,
  cloneDefaultHeroContent,
  cloneDefaultSections,
  cloneDefaultSiteContent,
  cloneDefaultSiteInfo,
  sanitizeSiteContent,
} from '../data/defaultSiteContent';
import type { ClinicConfig, HeroContent, Lang, SiteContent } from '../types';
import {
  fetchSiteContentBackup,
  resetSiteContentToDefaultAdmin,
  saveSiteContentAdmin,
  saveSiteContentBackupAdmin,
} from '../utils/clinicFirestore';
import { AdminLivePreview } from './AdminLivePreview';

interface SiteContentAdminTabProps {
  config: ClinicConfig;
  siteContent: SiteContent;
  hasCustomOverride: boolean;
  onSiteContentSaved: (next: SiteContent, hasCustomOverride: boolean) => void;
}

const HERO_FIELDS: {
  key: keyof HeroContent;
  label: string;
  multiline?: boolean;
  maxLen: number;
}[] = [
  { key: 'titleLine1', label: 'Headline Line 1', maxLen: 120 },
  { key: 'titleLine2', label: 'Headline Line 2 (Accent Color)', maxLen: 120 },
  { key: 'subtitle', label: 'Subtitle Description', multiline: true, maxLen: 320 },
  { key: 'bookBtn', label: 'Primary Book Button', maxLen: 60 },
  { key: 'doshaBtn', label: 'Dosha Check Link', maxLen: 60 },
  { key: 'hoursTitle', label: 'OPD Hours Heading', maxLen: 80 },
  { key: 'morning', label: 'Morning Timing Text', maxLen: 80 },
  { key: 'evening', label: 'Evening Timing Text', maxLen: 80 },
  { key: 'feeLine', label: 'Fee Label Text', maxLen: 80 },
];

export const SiteContentAdminTab: React.FC<SiteContentAdminTabProps> = ({
  config,
  siteContent,
  hasCustomOverride,
  onSiteContentSaved,
}) => {
  const [draft, setDraft] = useState<SiteContent>(() => sanitizeSiteContent(siteContent));
  const [editLang, setEditLang] = useState<Lang>('gu');
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmResetAll, setConfirmResetAll] = useState(false);
  const [backupData, setBackupData] = useState<SiteContent | null>(null);

  useEffect(() => {
    setDraft(sanitizeSiteContent(siteContent));
  }, [siteContent]);

  useEffect(() => {
    let active = true;
    fetchSiteContentBackup().then((bk) => {
      if (active) setBackupData(bk);
    });
    return () => {
      active = false;
    };
  }, []);

  const flashMsg = (msg: string) => {
    setErrorMsg('');
    setStatusMsg(msg);
    window.setTimeout(() => setStatusMsg(''), 4000);
  };

  const updateInfo = (field: keyof SiteContent['clinicInfo'], value: string) => {
    setDraft((prev) => ({
      ...prev,
      clinicInfo: { ...prev.clinicInfo, [field]: value },
    }));
  };

  const updateHero = (field: keyof HeroContent, langKey: Lang, value: string) => {
    setDraft((prev) => ({
      ...prev,
      hero: {
        ...prev.hero,
        [field]: { ...prev.hero[field], [langKey]: value },
      },
    }));
  };

  const moveSection = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    setDraft((prev) => {
      if (target < 0 || target >= prev.sections.length) return prev;
      const next = [...prev.sections];
      const temp = next[index];
      next[index] = next[target];
      next[target] = temp;
      return { ...prev, sections: next };
    });
  };

  const toggleSection = (index: number) => {
    setDraft((prev) => ({
      ...prev,
      sections: prev.sections.map((s, idx) =>
        idx === index ? { ...s, visible: !s.visible } : s
      ),
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg('');
    try {
      // Auto-snapshot current saved custom data before overwriting
      if (hasCustomOverride) {
        const bk = await saveSiteContentBackupAdmin(siteContent);
        setBackupData(bk);
      }
      const saved = await saveSiteContentAdmin(draft);
      onSiteContentSaved(saved, true);
      flashMsg('Website content saved live to Firebase. Previous version backed up automatically.');
    } catch (err) {
      console.error(err);
      setErrorMsg('Could not save website content. Check phone (10 digits), time (HH:MM), and https:// URLs.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveSnapshotNow = async () => {
    setSaving(true);
    setErrorMsg('');
    try {
      const bk = await saveSiteContentBackupAdmin(draft);
      setBackupData(bk);
      flashMsg('Current version saved to Backup Snapshot.');
    } catch (err) {
      console.error(err);
      setErrorMsg('Could not save backup snapshot.');
    } finally {
      setSaving(false);
    }
  };

  const handleResetAllToOriginalDefault = async () => {
    setSaving(true);
    setErrorMsg('');
    try {
      await resetSiteContentToDefaultAdmin(hasCustomOverride ? siteContent : null);
      if (hasCustomOverride) {
        setBackupData(sanitizeSiteContent(siteContent));
      }
      const freshDefault = cloneDefaultSiteContent();
      setDraft(freshDefault);
      setConfirmResetAll(false);
      onSiteContentSaved(freshDefault, false);
      flashMsg('Restored to Original Default Data! Your previous custom version is saved in Backup.');
    } catch (err) {
      console.error(err);
      setErrorMsg('Could not reset to default. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleRestorePreviousBackup = async () => {
    if (!backupData) return;
    setSaving(true);
    setErrorMsg('');
    try {
      const restored = await saveSiteContentAdmin(backupData);
      setDraft(restored);
      onSiteContentSaved(restored, true);
      flashMsg('Previous custom backup restored live!');
    } catch (err) {
      console.error(err);
      setErrorMsg('Could not restore backup.');
    } finally {
      setSaving(false);
    }
  };

  const handleExportJson = () => {
    const payload = JSON.stringify(sanitizeSiteContent(draft), null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sunshine-ayurveda-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    flashMsg('Backup JSON downloaded to your device.');
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      setDraft(sanitizeSiteContent(parsed));
      flashMsg('Backup file loaded into editor. Review and click "Save Changes" to publish.');
    } catch {
      setErrorMsg('Invalid backup JSON file.');
    }
  };

  return (
    <div className="w-full space-y-5">
      {/* Safety & Separate Default Snapshot Bar */}
      <div className="rounded-2xl border border-[#d6c9ab] bg-[#fffaf0] p-4 sm:p-5">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#8c440e]">
              Safe Default Snapshot System
            </p>
            <p className="mt-1 text-sm font-semibold text-[#143f34]">
              {hasCustomOverride
                ? 'Live Mode: Custom Admin Data Active (Original default is safely preserved separately)'
                : 'Live Mode: Original Default Data Active'}
            </p>
            <p className="mt-0.5 text-xs text-[#546b5f]">
              Original clinic details are stored separately and never overwritten. Every save/reset keeps a backup snapshot.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={saving}
              onClick={handleSaveSnapshotNow}
              className="inline-flex min-h-[36px] whitespace-nowrap items-center gap-1.5 rounded-lg border border-[#c9d4cb] bg-white px-3 text-xs font-semibold text-[#143f34] hover:border-[#155340]"
            >
              <History className="h-3.5 w-3.5" aria-hidden="true" />
              Save Backup
            </button>
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex min-h-[36px] whitespace-nowrap items-center gap-1.5 rounded-lg border border-[#c9d4cb] bg-white px-3 text-xs font-semibold text-[#143f34] hover:border-[#155340]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Download JSON
            </button>
            <label className="inline-flex min-h-[36px] whitespace-nowrap cursor-pointer items-center gap-1.5 rounded-lg border border-[#c9d4cb] bg-white px-3 text-xs font-semibold text-[#143f34] hover:border-[#155340]">
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              Import JSON
              <input
                type="file"
                accept="application/json,.json"
                onChange={handleImportJson}
                className="sr-only"
              />
            </label>
            {backupData && (
              <button
                type="button"
                disabled={saving}
                onClick={handleRestorePreviousBackup}
                className="inline-flex min-h-[36px] whitespace-nowrap items-center gap-1.5 rounded-lg border border-[#155340] bg-[#eef7f1] px-3 text-xs font-semibold text-[#155340] hover:bg-[#e1f1e6]"
              >
                <History className="h-3.5 w-3.5" aria-hidden="true" />
                Restore Backup
              </button>
            )}
            {!confirmResetAll && (
              <button
                type="button"
                disabled={saving}
                onClick={() => setConfirmResetAll(true)}
                className="inline-flex min-h-[36px] whitespace-nowrap items-center gap-1.5 rounded-lg border border-[#dfbcb3] bg-[#fff5f2] px-3 text-xs font-semibold text-[#8f2d14] hover:bg-[#fce8e2]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Restore Original Default
              </button>
            )}
          </div>
        </div>

        {confirmResetAll && (
          <div className="mt-3 flex flex-wrap items-center gap-2 rounded-lg border border-[#dfbcb3] bg-[#fff5f2] px-3 py-2 text-xs">
            <span className="font-semibold text-[#8f2d14]">
              Reset all to untouched original defaults? (Current data will be backed up)
            </span>
            <button
              type="button"
              disabled={saving}
              onClick={handleResetAllToOriginalDefault}
              className="rounded-md bg-[#8f2d14] px-2.5 py-1 font-semibold text-white hover:bg-[#70220e]"
            >
              Yes, Restore
            </button>
            <button
              type="button"
              onClick={() => setConfirmResetAll(false)}
              className="rounded-md border border-[#d6ccb4] bg-white px-2.5 py-1 font-semibold text-[#143f34]"
            >
              Cancel
            </button>
          </div>
        )}
      </div>

      {statusMsg && (
        <p role="status" className="rounded-xl border border-[#b8dac3] bg-[#edf8f0] px-4 py-2.5 text-sm font-medium text-[#155340]">
          {statusMsg}
        </p>
      )}
      {errorMsg && (
        <p role="alert" className="rounded-xl border border-[#e5c2b9] bg-[#fbece7] px-4 py-2.5 text-sm font-medium text-[#8f2d14]">
          {errorMsg}
        </p>
      )}

      <form onSubmit={handleSave} className="grid grid-cols-1 gap-5 xl:grid-cols-12 xl:items-start">
        <div className="space-y-5 xl:col-span-7">
        {/* 1. Clinic Info & Contact */}
        <section className="rounded-2xl border border-[#e3d9c3] bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ece5d5] pb-3">
            <div>
              <h2 className="font-display text-lg font-bold text-[#143f34]">
                1. Clinic Info, OPD Timings &amp; Social Links
              </h2>
              <p className="text-xs text-[#5a7165]">
                Updates header, hero card, booking section, footer, WhatsApp/call links, and PDF ticket.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setDraft((prev) => ({ ...prev, clinicInfo: cloneDefaultSiteInfo() }));
                flashMsg('Clinic info loaded from Original Default. Click "Save Changes" to apply.');
              }}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[#dfd5be] bg-[#fcf9f2] px-3 text-xs font-semibold text-[#5a4a2c] hover:border-[#b9a882]"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              Load Default Info
            </button>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <label className="block text-xs font-semibold text-[#143f34] sm:col-span-2">
              Clinic Name
              <input
                type="text"
                required
                maxLength={100}
                value={draft.clinicInfo.clinicName}
                onChange={(e) => updateInfo('clinicName', e.target.value)}
                className="mt-1 min-h-[42px] w-full rounded-xl border border-[#bdcec3] bg-white px-3.5 text-sm font-normal"
              />
            </label>

            <label className="block text-xs font-semibold text-[#143f34]">
              Primary Phone / WhatsApp (10 digits)
              <input
                type="tel"
                required
                value={draft.clinicInfo.primaryPhone}
                onChange={(e) => updateInfo('primaryPhone', e.target.value)}
                className="mt-1 min-h-[42px] w-full rounded-xl border border-[#bdcec3] bg-white px-3.5 text-sm font-normal tabular-nums"
              />
            </label>
            <label className="block text-xs font-semibold text-[#143f34]">
              Secondary Phone (10 digits)
              <input
                type="tel"
                required
                value={draft.clinicInfo.secondaryPhone}
                onChange={(e) => updateInfo('secondaryPhone', e.target.value)}
                className="mt-1 min-h-[42px] w-full rounded-xl border border-[#bdcec3] bg-white px-3.5 text-sm font-normal tabular-nums"
              />
            </label>

            <label className="block text-xs font-semibold text-[#143f34] sm:col-span-2">
              Clinic Address
              <textarea
                rows={2}
                required
                maxLength={300}
                value={draft.clinicInfo.addressEn}
                onChange={(e) => updateInfo('addressEn', e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#bdcec3] bg-white px-3.5 py-2.5 text-sm font-normal"
              />
            </label>

            <label className="block text-xs font-semibold text-[#143f34] sm:col-span-2">
              Google Maps Link (https://...)
              <input
                type="url"
                maxLength={400}
                value={draft.clinicInfo.mapsUrl}
                onChange={(e) => updateInfo('mapsUrl', e.target.value)}
                className="mt-1 min-h-[42px] w-full rounded-xl border border-[#bdcec3] bg-white px-3.5 text-sm font-normal"
              />
            </label>

            <div className="grid grid-cols-2 gap-3 sm:col-span-2 sm:grid-cols-4">
              <label className="block text-xs font-semibold text-[#143f34]">
                Morning Start
                <input
                  type="time"
                  required
                  value={draft.clinicInfo.morningStart}
                  onChange={(e) => updateInfo('morningStart', e.target.value)}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#bdcec3] bg-white px-3 text-sm font-normal tabular-nums"
                />
              </label>
              <label className="block text-xs font-semibold text-[#143f34]">
                Morning End
                <input
                  type="time"
                  required
                  value={draft.clinicInfo.morningEnd}
                  onChange={(e) => updateInfo('morningEnd', e.target.value)}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#bdcec3] bg-white px-3 text-sm font-normal tabular-nums"
                />
              </label>
              <label className="block text-xs font-semibold text-[#143f34]">
                Evening Start
                <input
                  type="time"
                  required
                  value={draft.clinicInfo.eveningStart}
                  onChange={(e) => updateInfo('eveningStart', e.target.value)}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#bdcec3] bg-white px-3 text-sm font-normal tabular-nums"
                />
              </label>
              <label className="block text-xs font-semibold text-[#143f34]">
                Evening End
                <input
                  type="time"
                  required
                  value={draft.clinicInfo.eveningEnd}
                  onChange={(e) => updateInfo('eveningEnd', e.target.value)}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#bdcec3] bg-white px-3 text-sm font-normal tabular-nums"
                />
              </label>
            </div>

            <label className="block text-xs font-semibold text-[#143f34]">
              Instagram URL (https://...)
              <input
                type="url"
                maxLength={400}
                value={draft.clinicInfo.instagramUrl}
                onChange={(e) => updateInfo('instagramUrl', e.target.value)}
                className="mt-1 min-h-[42px] w-full rounded-xl border border-[#bdcec3] bg-white px-3.5 text-sm font-normal"
              />
            </label>
            <label className="block text-xs font-semibold text-[#143f34]">
              YouTube URL (https://...)
              <input
                type="url"
                maxLength={400}
                value={draft.clinicInfo.youtubeUrl}
                onChange={(e) => updateInfo('youtubeUrl', e.target.value)}
                className="mt-1 min-h-[42px] w-full rounded-xl border border-[#bdcec3] bg-white px-3.5 text-sm font-normal"
              />
            </label>
          </div>
        </section>

        {/* 2. Hero Text Content (GU / EN / HI) */}
        <section className="rounded-2xl border border-[#e3d9c3] bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ece5d5] pb-3">
            <div>
              <h2 className="font-display text-lg font-bold text-[#143f34]">
                2. Hero Headline, Buttons &amp; Timing Labels
              </h2>
              <p className="text-xs text-[#5a7165]">
                Edit the main top section text in Gujarati, English, and Hindi.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-lg border border-[#dfd5be] bg-[#f7f3e8] p-0.5">
                {(
                  [
                    { id: 'gu', label: 'ગુજરાતી' },
                    { id: 'en', label: 'English' },
                    { id: 'hi', label: 'हिंदी' },
                  ] as { id: Lang; label: string }[]
                ).map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => setEditLang(l.id)}
                    className={`min-h-[30px] rounded-md px-3 text-xs font-semibold transition-colors ${
                      editLang === l.id
                        ? 'bg-[#103e32] text-white'
                        : 'text-[#4c6256] hover:text-[#103e32]'
                    }`}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  setDraft((prev) => ({ ...prev, hero: cloneDefaultHeroContent() }));
                  flashMsg('Hero text loaded from Original Default. Click "Save Changes" to apply.');
                }}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[#dfd5be] bg-[#fcf9f2] px-3 text-xs font-semibold text-[#5a4a2c] hover:border-[#b9a882]"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                Load Default Hero
              </button>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            {HERO_FIELDS.map((field) => (
              <label
                key={field.key}
                className={`block text-xs font-semibold text-[#143f34] ${
                  field.multiline ? 'sm:col-span-2' : ''
                }`}
              >
                {field.label} ({editLang.toUpperCase()})
                {field.multiline ? (
                  <textarea
                    rows={2}
                    maxLength={field.maxLen}
                    value={draft.hero[field.key][editLang]}
                    onChange={(e) => updateHero(field.key, editLang, e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#bdcec3] bg-white px-3.5 py-2.5 text-sm font-normal"
                  />
                ) : (
                  <input
                    type="text"
                    maxLength={field.maxLen}
                    value={draft.hero[field.key][editLang]}
                    onChange={(e) => updateHero(field.key, editLang, e.target.value)}
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-[#bdcec3] bg-white px-3.5 text-sm font-normal"
                  />
                )}
              </label>
            ))}
          </div>
        </section>
        </div>

        {/* Live Preview + 3. Page Sections + Save CTA (Right Column on Wide PC) */}
        <div className="space-y-5 xl:col-span-5 xl:sticky xl:top-[76px]">
        <AdminLivePreview
          siteContent={draft}
          fee={config.fee}
          announcementEnabled={config.announcementEnabled}
          announcement={config.announcement}
          festivalTheme={config.festivalTheme || 'default'}
          festivalElements={config.festivalElements ?? true}
          customTheme={config.customTheme}
          defaultLang={editLang}
          mode="content"
        />

        <section className="rounded-2xl border border-[#e3d9c3] bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ece5d5] pb-3">
            <div>
              <h2 className="font-display text-lg font-bold text-[#143f34]">
                3. Page Sections (Show / Hide &amp; Order)
              </h2>
              <p className="text-xs text-[#5a7165]">
                Turn any section ON or OFF, or move sections up and down to customize your page flow.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setDraft((prev) => ({ ...prev, sections: cloneDefaultSections() }));
                flashMsg('Section order loaded from Original Default. Click "Save Changes" to apply.');
              }}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[#dfd5be] bg-[#fcf9f2] px-3 text-xs font-semibold text-[#5a4a2c] hover:border-[#b9a882]"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              Load Default Order
            </button>
          </div>

          <div className="mt-4 space-y-2">
            {draft.sections.map((sec, idx) => {
              const label = SECTION_LABELS[sec.id];
              return (
                <div
                  key={sec.id}
                  className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 transition-colors ${
                    sec.visible
                      ? 'border-[#d8e3da] bg-[#fbfdf9]'
                      : 'border-[#e6ddd0] bg-[#f4f1ea] opacity-75'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-[#143f34]">
                      {idx + 1}. {label.en}
                    </p>
                    <p className="truncate text-xs text-[#5a7165]">{label.gu}</p>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => moveSection(idx, -1)}
                      disabled={idx === 0}
                      aria-label={`Move ${label.en} up`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#d2ddd5] bg-white text-[#143f34] hover:bg-[#eef7f1] disabled:opacity-35"
                    >
                      <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveSection(idx, 1)}
                      disabled={idx === draft.sections.length - 1}
                      aria-label={`Move ${label.en} down`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#d2ddd5] bg-white text-[#143f34] hover:bg-[#eef7f1] disabled:opacity-35"
                    >
                      <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleSection(idx)}
                      className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold ${
                        sec.visible
                          ? 'border-[#155340] bg-[#eef7f1] text-[#155340]'
                          : 'border-[#c9bfab] bg-white text-[#6a5f4c]'
                      }`}
                    >
                      {sec.visible ? (
                        <>
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" /> Visible
                        </>
                      ) : (
                        <>
                          <EyeOff className="h-3.5 w-3.5" aria-hidden="true" /> Hidden
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Save Bar */}
        <div className="flex flex-col gap-2.5 rounded-2xl border border-[#e3d9c3] bg-white px-5 py-4">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#155340] px-6 text-sm font-semibold text-white hover:bg-[#103e32] disabled:opacity-60"
          >
            <Check className="h-4 w-4" aria-hidden="true" />
            {saving ? 'Saving...' : 'Save Website Content Live'}
          </button>
          <span className="text-center text-xs text-[#5a7165]">
            Changes apply immediately on the live website without touching the untouched original defaults.
          </span>
        </div>
        </div>
      </form>
    </div>
  );
};
