import React, { useMemo, useState } from 'react';
import {
  CalendarClock,
  Check,
  Edit3,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { getFestivalTheme } from '../data/clinicData';
import type {
  ClinicConfig,
  FestivalScheduleRule,
  FestivalThemeId,
  Lang,
  SiteContent,
} from '../types';
import {
  INDIAN_FESTIVAL_PRESETS,
  SCHEDULABLE_THEME_IDS,
  buildPresetScheduleRule,
  getScheduleStatusInfo,
  getTodayIST,
  resolveActiveFestival,
  sanitizeFestivalSchedules,
} from '../utils/festivalScheduler';
import { saveClinicConfigAdmin } from '../utils/clinicFirestore';
import { formatDisplayDate } from '../utils/clinicHelpers';
import { AdminLivePreview } from './AdminLivePreview';
import { FestivalMotif } from './FestivalMotif';

interface FestivalSchedulerTabProps {
  config: ClinicConfig;
  siteContent: SiteContent;
  lang: Lang;
  onConfigSaved: (next: ClinicConfig) => void;
}

export const FestivalSchedulerTab: React.FC<FestivalSchedulerTabProps> = ({
  config,
  siteContent,
  lang,
  onConfigSaved,
}) => {
  const todayISO = getTodayIST();
  const [schedulerEnabled, setSchedulerEnabled] = useState<boolean>(
    config.festivalSchedulerEnabled ?? true
  );
  const [rules, setRules] = useState<FestivalScheduleRule[]>(() =>
    sanitizeFestivalSchedules(config.festivalSchedules)
  );
  const [editingId, setEditingId] = useState<string | null>(null);

  // Add/Edit form state
  const [label, setLabel] = useState('');
  const [themeId, setThemeId] = useState<Exclude<FestivalThemeId, 'default'>>('diwali');
  const [startDate, setStartDate] = useState(todayISO);
  const [endDate, setEndDate] = useState(todayISO);
  const [showElements, setShowElements] = useState(true);
  const [bannerText, setBannerText] = useState('');
  const [enabled, setEnabled] = useState(true);

  // Live date simulator
  const [simDate, setSimDate] = useState(todayISO);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const simulatedResolution = useMemo(
    () =>
      resolveActiveFestival(
        {
          festivalTheme: config.festivalTheme,
          festivalElements: config.festivalElements,
          festivalSchedulerEnabled: schedulerEnabled,
          festivalSchedules: rules,
        },
        simDate
      ),
    [config.festivalTheme, config.festivalElements, schedulerEnabled, rules, simDate]
  );

  const todayResolution = useMemo(
    () =>
      resolveActiveFestival(
        {
          festivalTheme: config.festivalTheme,
          festivalElements: config.festivalElements,
          festivalSchedulerEnabled: schedulerEnabled,
          festivalSchedules: rules,
        },
        todayISO
      ),
    [config.festivalTheme, config.festivalElements, schedulerEnabled, rules, todayISO]
  );

  const hasUnsavedChanges = useMemo(() => {
    const savedEnabled = config.festivalSchedulerEnabled ?? true;
    const savedRules = JSON.stringify(sanitizeFestivalSchedules(config.festivalSchedules));
    const currentRules = JSON.stringify(sanitizeFestivalSchedules(rules));
    return savedEnabled !== schedulerEnabled || savedRules !== currentRules;
  }, [config.festivalSchedulerEnabled, config.festivalSchedules, schedulerEnabled, rules]);

  const resetForm = () => {
    setEditingId(null);
    setLabel('');
    setThemeId('diwali');
    setStartDate(todayISO);
    setEndDate(todayISO);
    setShowElements(true);
    setBannerText('');
    setEnabled(true);
    setErrorMsg('');
  };

  const handleSubmitRule = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const cleanLabel = label.trim();
    if (!cleanLabel) {
      setErrorMsg('Please enter a festival name (e.g. Diwali 2027).');
      return;
    }
    if (!startDate || !endDate) {
      setErrorMsg('Please choose both Start Date and End Date.');
      return;
    }
    if (endDate < startDate) {
      setErrorMsg('End Date cannot be earlier than Start Date.');
      return;
    }
    if (!editingId && rules.length >= 20) {
      setErrorMsg('Maximum 20 scheduled themes are supported. Remove an old rule first.');
      return;
    }

    const nextRule: FestivalScheduleRule = {
      id: editingId || `fs-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      label: cleanLabel.slice(0, 60),
      themeId,
      startDate,
      endDate,
      enabled,
      showElements,
      bannerText: bannerText.trim().slice(0, 240),
    };

    const nextList = editingId
      ? rules.map((r) => (r.id === editingId ? nextRule : r))
      : [...rules, nextRule];

    setRules(sanitizeFestivalSchedules(nextList));
    setSimDate(nextRule.startDate);
    resetForm();
    setStatusMsg(
      editingId
        ? `"${nextRule.label}" updated in draft. Click "Save Schedule" to publish.`
        : `"${nextRule.label}" added to draft. Click "Save Schedule" to publish.`
    );
    window.setTimeout(() => setStatusMsg(''), 3500);
  };

  const handleStartEdit = (rule: FestivalScheduleRule) => {
    setEditingId(rule.id);
    setLabel(rule.label);
    setThemeId(rule.themeId);
    setStartDate(rule.startDate);
    setEndDate(rule.endDate);
    setShowElements(rule.showElements);
    setBannerText(rule.bannerText);
    setEnabled(rule.enabled);
    setSimDate(rule.startDate);
    setErrorMsg('');
  };

  const handleQuickPreset = (presetKey: string) => {
    const preset = INDIAN_FESTIVAL_PRESETS.find((p) => p.key === presetKey);
    if (!preset) return;
    if (rules.length >= 20) {
      setErrorMsg('Maximum 20 scheduled themes reached. Delete an older rule first.');
      return;
    }
    const newRule = buildPresetScheduleRule(preset, todayISO);
    const existsSame = rules.some(
      (r) => r.themeId === newRule.themeId && r.startDate === newRule.startDate
    );
    if (existsSame) {
      setErrorMsg(`"${newRule.label}" is already in the schedule list.`);
      return;
    }
    setRules((prev) => sanitizeFestivalSchedules([...prev, newRule]));
    setSimDate(newRule.startDate);
    setErrorMsg('');
    setStatusMsg(`Added "${newRule.label}" — adjust dates if needed, then click "Save Schedule".`);
    window.setTimeout(() => setStatusMsg(''), 3500);
  };

  const handleToggleRule = (id: string) => {
    setRules((prev) =>
      prev.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r))
    );
  };

  const handleDeleteRule = (id: string) => {
    setRules((prev) => prev.filter((r) => r.id !== id));
    if (editingId === id) resetForm();
  };

  const handleSaveSchedule = async () => {
    setSaving(true);
    setErrorMsg('');
    const cleanRules = sanitizeFestivalSchedules(rules);
    const nextConfig: ClinicConfig = {
      ...config,
      festivalSchedulerEnabled: schedulerEnabled,
      festivalSchedules: cleanRules,
    };
    try {
      await saveClinicConfigAdmin(nextConfig);
      setRules(cleanRules);
      onConfigSaved(nextConfig);
      setStatusMsg('Auto-schedule saved live to Firebase! The website will switch themes automatically.');
      window.setTimeout(() => setStatusMsg(''), 4000);
    } catch (err) {
      console.error(err);
      setErrorMsg('Could not save schedule. Please verify dates and try again.');
    } finally {
      setSaving(false);
    }
  };

  const simAnnouncement = simulatedResolution.bannerOverride
    ? {
        gu: simulatedResolution.bannerOverride,
        en: simulatedResolution.bannerOverride,
        hi: simulatedResolution.bannerOverride,
      }
    : config.announcement;

  const simBannerEnabled = Boolean(
    simulatedResolution.bannerOverride || config.announcementEnabled
  );

  const todayMeta = getFestivalTheme(todayResolution.themeId, config.customTheme);
  const simMeta = getFestivalTheme(simulatedResolution.themeId, config.customTheme);

  return (
    <div className="w-full space-y-5">
      {/* Header + Save Action */}
      <div className="flex flex-col gap-3 border-b border-[#e5dac2] pb-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#143f34]">
            Festival Theme Auto-Scheduler
          </h1>
          <p className="mt-0.5 text-xs text-[#5a7165]">
            Schedule festival themes &amp; greeting banners by date (IST). The website switches automatically and returns to Default after each festival.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <label className="inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-lg border border-[#cfc6b2] bg-white px-3 text-xs font-semibold text-[#143f34]">
            <input
              type="checkbox"
              checked={schedulerEnabled}
              onChange={(e) => setSchedulerEnabled(e.target.checked)}
              className="h-4 w-4 accent-[#155340]"
            />
            Auto-Scheduler {schedulerEnabled ? 'ON' : 'OFF'}
          </label>
          <button
            type="button"
            disabled={saving}
            onClick={handleSaveSchedule}
            className="inline-flex min-h-[38px] whitespace-nowrap items-center gap-1.5 rounded-lg bg-[#155340] px-4 text-xs font-semibold text-white hover:bg-[#103e32] disabled:opacity-60"
          >
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            {saving ? 'Saving...' : hasUnsavedChanges ? 'Save Schedule *' : 'Save Schedule'}
          </button>
        </div>
      </div>

      {/* Status / Error Alerts */}
      {statusMsg && (
        <p role="status" className="rounded-xl border border-[#b8dac3] bg-[#edf8f0] px-4 py-2.5 text-xs font-medium text-[#155340]">
          {statusMsg}
        </p>
      )}
      {errorMsg && (
        <p role="alert" className="rounded-xl border border-[#e5c2b9] bg-[#fbece7] px-4 py-2.5 text-xs font-medium text-[#8f2d14]">
          {errorMsg}
        </p>
      )}

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12 xl:items-start">
        {/* Left 7 Cols: Active Status + Quick Presets + Add Form + Schedule List */}
        <div className="space-y-5 xl:col-span-7">
          {/* Currently Live Today Summary */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#d6c9ab] bg-[#fffaf0] px-5 py-4">
            <div className="flex items-center gap-3 min-w-0">
              <span
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-black/10 text-white"
                style={{
                  background: `linear-gradient(135deg, ${todayMeta.swatchTop} 55%, ${todayMeta.swatchBottom} 100%)`,
                }}
              >
                <FestivalMotif
                  themeId={
                    todayResolution.themeId === 'custom' && config.customTheme
                      ? config.customTheme.motifStyle
                      : todayResolution.themeId
                  }
                  className="h-5 w-5"
                />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#8c440e] tabular-nums">
                  Live Today ({formatDisplayDate(todayISO)} IST)
                </p>
                <p className="truncate text-sm font-bold text-[#143f34]">
                  {todayMeta.label.en} ({todayMeta.label.gu})
                </p>
                <p className="text-[11px] text-[#5a7165]">
                  {todayResolution.matchedRule
                    ? `Matched schedule: ${todayResolution.matchedRule.label}`
                    : schedulerEnabled
                      ? 'No scheduled festival today — using fallback manual theme'
                      : 'Auto-scheduler paused — using manual theme'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSimDate(todayISO)}
              className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-lg border border-[#d6c9ab] bg-white px-3 text-xs font-semibold text-[#143f34] hover:bg-[#f4efe2]"
            >
              <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
              Preview Today
            </button>
          </div>

          {/* 1-Click Festival Quick-Add Presets */}
          <section className="rounded-2xl border border-[#e3d9c3] bg-white p-5">
            <div className="border-b border-[#efe9da] pb-2.5">
              <h2 className="font-display text-base font-bold text-[#143f34]">
                Quick-Add Indian Festival Presets
              </h2>
              <p className="text-xs text-[#5a7165]">
                Tap any festival to add it with default upcoming dates (you can edit exact lunar dates anytime).
              </p>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {INDIAN_FESTIVAL_PRESETS.map((preset) => (
                <button
                  key={preset.key}
                  type="button"
                  onClick={() => handleQuickPreset(preset.key)}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[#dfd5be] bg-[#faf7ef] px-3 text-xs font-semibold text-[#143f34] hover:border-[#155340] hover:bg-[#eef7f1]"
                >
                  <Plus className="h-3 w-3 text-[#155340]" aria-hidden="true" />
                  {preset.label}
                </button>
              ))}
            </div>
          </section>

          {/* Add / Edit Schedule Rule Form */}
          <form
            onSubmit={handleSubmitRule}
            className="space-y-4 rounded-2xl border border-[#e3d9c3] bg-white p-5"
          >
            <div className="flex items-center justify-between gap-2 border-b border-[#efe9da] pb-2.5">
              <div>
                <h2 className="font-display text-lg font-bold text-[#143f34]">
                  {editingId ? 'Edit Scheduled Theme' : 'Add Custom Festival Schedule'}
                </h2>
                <p className="text-xs text-[#5a7165]">
                  Dates are inclusive in Indian Standard Time (IST).
                </p>
              </div>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-[#d6ccb4] px-2.5 text-xs font-semibold text-[#4f675b] hover:bg-[#f4efe2]"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  Cancel Edit
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <label className="block text-xs font-semibold text-[#143f34]">
                Festival / Event Name
                <input
                  type="text"
                  required
                  maxLength={60}
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  placeholder="e.g. Diwali Week 2027"
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-[#bdcec3] bg-white px-3 text-sm font-normal"
                />
              </label>

              <label className="block text-xs font-semibold text-[#143f34]">
                Festival Theme Preset
                <select
                  value={themeId}
                  onChange={(e) =>
                    setThemeId(e.target.value as Exclude<FestivalThemeId, 'default'>)
                  }
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-[#bdcec3] bg-white px-3 text-sm font-normal"
                >
                  {SCHEDULABLE_THEME_IDS.map((id) => {
                    const meta = getFestivalTheme(id, config.customTheme);
                    return (
                      <option key={id} value={id}>
                        {meta.label.en} ({meta.label.gu})
                      </option>
                    );
                  })}
                </select>
              </label>

              <label className="block text-xs font-semibold text-[#143f34]">
                Start Date (inclusive)
                <input
                  type="date"
                  required
                  value={startDate}
                  onChange={(e) => {
                    setStartDate(e.target.value);
                    if (endDate < e.target.value) setEndDate(e.target.value);
                  }}
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-[#bdcec3] bg-white px-3 text-sm font-normal tabular-nums"
                />
              </label>

              <label className="block text-xs font-semibold text-[#143f34]">
                End Date (inclusive)
                <input
                  type="date"
                  required
                  min={startDate}
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-[#bdcec3] bg-white px-3 text-sm font-normal tabular-nums"
                />
              </label>
            </div>

            <label className="block text-xs font-semibold text-[#143f34]">
              Optional Festive Greeting Banner Text (overrides default banner during these dates)
              <input
                type="text"
                maxLength={240}
                value={bannerText}
                onChange={(e) => setBannerText(e.target.value)}
                placeholder="Leave blank to keep the default announcement banner"
                className="mt-1 min-h-[40px] w-full rounded-xl border border-[#bdcec3] bg-white px-3 text-sm font-normal"
              />
            </label>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-[#143f34]">
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={showElements}
                    onChange={(e) => setShowElements(e.target.checked)}
                    className="h-4 w-4 accent-[#155340]"
                  />
                  Show garlands &amp; motifs
                </label>
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={enabled}
                    onChange={(e) => setEnabled(e.target.checked)}
                    className="h-4 w-4 accent-[#155340]"
                  />
                  Rule enabled
                </label>
              </div>

              <button
                type="submit"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#155340] px-4 text-xs font-semibold text-white hover:bg-[#103e32]"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                {editingId ? 'Update Rule' : 'Add to Schedule'}
              </button>
            </div>
          </form>

          {/* Scheduled Rules List */}
          <section className="rounded-2xl border border-[#e3d9c3] bg-white p-5">
            <div className="flex items-center justify-between gap-2 border-b border-[#efe9da] pb-3">
              <div>
                <h2 className="font-display text-lg font-bold text-[#143f34]">
                  Scheduled Themes ({rules.length} / 20)
                </h2>
                <p className="text-xs text-[#5a7165]">
                  Overlapping dates automatically prioritize the shorter festival window.
                </p>
              </div>
            </div>

            {rules.length === 0 ? (
              <div className="py-10 text-center">
                <CalendarClock className="mx-auto h-8 w-8 text-[#9aa8a0]" aria-hidden="true" />
                <p className="mt-2 text-sm font-semibold text-[#143f34]">
                  No themes scheduled yet.
                </p>
                <p className="mt-1 text-xs text-[#5a7165]">
                  Use the Quick-Add buttons above or create your first custom festival schedule.
                </p>
              </div>
            ) : (
              <div className="mt-3 divide-y divide-[#f2ece0]">
                {rules.map((rule) => {
                  const meta = getFestivalTheme(rule.themeId, config.customTheme);
                  const statusInfo = getScheduleStatusInfo(rule, todayISO);
                  return (
                    <div
                      key={rule.id}
                      className={`flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between ${
                        !rule.enabled ? 'opacity-65' : ''
                      }`}
                    >
                      <div className="flex min-w-0 items-start gap-3">
                        <span
                          className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-black/10 text-white"
                          style={{
                            background: `linear-gradient(135deg, ${meta.swatchTop} 55%, ${meta.swatchBottom} 100%)`,
                          }}
                        >
                          <FestivalMotif
                            themeId={
                              rule.themeId === 'custom' && config.customTheme
                                ? config.customTheme.motifStyle
                                : rule.themeId
                            }
                            className="h-4 w-4"
                          />
                        </span>

                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                            <p className="text-sm font-bold text-[#143f34]">{rule.label}</p>
                            <span className="text-[11px] font-medium text-[#5a7165]">
                              {meta.label.en}
                            </span>
                            <span
                              className={`text-[11px] font-semibold ${
                                statusInfo.status === 'active'
                                  ? 'text-[#155340]'
                                  : statusInfo.status === 'upcoming'
                                    ? 'text-[#a95512]'
                                    : 'text-[#6e7d75]'
                              }`}
                            >
                              · {statusInfo.label}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs text-[#4f675b] tabular-nums">
                            {formatDisplayDate(rule.startDate)} → {formatDisplayDate(rule.endDate)}
                            {rule.showElements ? ' · Elements ON' : ' · Elements OFF'}
                          </p>
                          {rule.bannerText && (
                            <p className="mt-0.5 line-clamp-1 text-[11px] text-[#5a7165]">
                              Banner: “{rule.bannerText}”
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSimDate(rule.startDate)}
                          className="inline-flex min-h-[32px] items-center rounded-lg border border-[#d6ccb4] bg-[#faf7ef] px-2.5 text-[11px] font-semibold text-[#143f34] hover:bg-[#efe8d7]"
                        >
                          Preview
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleRule(rule.id)}
                          aria-label={rule.enabled ? `Pause ${rule.label}` : `Enable ${rule.label}`}
                          title={rule.enabled ? 'Pause rule' : 'Enable rule'}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#d6ccb4] bg-white text-[#355348] hover:bg-[#f4efe2]"
                        >
                          {rule.enabled ? (
                            <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <Play className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStartEdit(rule)}
                          aria-label={`Edit ${rule.label}`}
                          title="Edit rule"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#d6ccb4] bg-white text-[#143f34] hover:bg-[#f4efe2]"
                        >
                          <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteRule(rule.id)}
                          aria-label={`Delete ${rule.label}`}
                          title="Delete rule"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#e5c2b9] bg-white text-[#8f2d14] hover:bg-[#fbece7]"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* Right 5 Cols: Date Simulator + Live Website Preview */}
        <div className="space-y-4 xl:col-span-5 xl:sticky xl:top-[76px]">
          <div className="rounded-2xl border border-[#e3d9c3] bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold text-[#143f34]">Simulate Any Future Date</p>
                <p className="text-[11px] text-[#5a7165]">
                  Check which theme visitors will see automatically
                </p>
              </div>
              <input
                type="date"
                value={simDate}
                onChange={(e) => setSimDate(e.target.value)}
                aria-label="Simulate date for festival preview"
                className="min-h-[36px] rounded-lg border border-[#bdcec3] bg-[#fbfdf9] px-2.5 text-xs font-semibold text-[#143f34] tabular-nums"
              />
            </div>

            <div className="mt-3 rounded-xl border border-[#ebe3cf] bg-[#faf7ef] px-3 py-2 text-xs">
              <span className="font-semibold text-[#143f34]">
                On {formatDisplayDate(simDate)}:{' '}
              </span>
              <span className="font-bold text-[#155340]">
                {simMeta.label.en}
              </span>
              <span className="text-[#5a7165]">
                {simulatedResolution.matchedRule
                  ? ` (Auto rule: ${simulatedResolution.matchedRule.label})`
                  : ' (Fallback manual theme)'}
              </span>
            </div>
          </div>

          <AdminLivePreview
            siteContent={siteContent}
            fee={config.fee}
            announcementEnabled={simBannerEnabled}
            announcement={simAnnouncement}
            festivalTheme={simulatedResolution.themeId}
            festivalElements={simulatedResolution.festivalElements}
            customTheme={config.customTheme}
            defaultLang={lang}
            mode="theme"
          />
        </div>
      </div>
    </div>
  );
};
