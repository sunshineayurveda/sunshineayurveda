import React, { useEffect, useMemo, useState } from 'react';
import {
  CalendarClock,
  Edit3,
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
  SCHEDULABLE_THEME_IDS,
  formatScheduleDateTime,
  getNowDateTimeIST,
  getScheduleStatusInfo,
  normalizeScheduleDateTime,
  resolveActiveFestival,
  sanitizeFestivalSchedules,
} from '../utils/festivalScheduler';
import { saveClinicConfigAdmin } from '../utils/clinicFirestore';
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
  const [nowIST, setNowIST] = useState<string>(() => getNowDateTimeIST());
  const [schedulerEnabled, setSchedulerEnabled] = useState<boolean>(
    config.festivalSchedulerEnabled ?? true
  );
  const [rules, setRules] = useState<FestivalScheduleRule[]>(() =>
    sanitizeFestivalSchedules(config.festivalSchedules)
  );
  const [editingId, setEditingId] = useState<string | null>(null);

  // Only 3 inputs requested: Start Date+Time, End Date+Time, Select Theme
  const [startDateTime, setStartDateTime] = useState<string>(() => getNowDateTimeIST());
  const [endDateTime, setEndDateTime] = useState<string>(() => {
    const future = new Date(Date.now() + 24 * 60 * 60 * 1000);
    return getNowDateTimeIST(future);
  });
  const [themeId, setThemeId] = useState<Exclude<FestivalThemeId, 'default'>>('diwali');

  // Preview state
  const [simDateTime, setSimDateTime] = useState<string>(() => getNowDateTimeIST());
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const timer = window.setInterval(() => {
      const next = getNowDateTimeIST();
      setNowIST((prev) => (prev === next ? prev : next));
    }, 15000);
    return () => window.clearInterval(timer);
  }, []);

  const simulatedResolution = useMemo(
    () =>
      resolveActiveFestival(
        {
          festivalTheme: config.festivalTheme,
          festivalElements: config.festivalElements,
          festivalSchedulerEnabled: schedulerEnabled,
          festivalSchedules: rules,
        },
        simDateTime
      ),
    [config.festivalTheme, config.festivalElements, schedulerEnabled, rules, simDateTime]
  );

  const liveResolution = useMemo(
    () =>
      resolveActiveFestival(
        {
          festivalTheme: config.festivalTheme,
          festivalElements: config.festivalElements,
          festivalSchedulerEnabled: schedulerEnabled,
          festivalSchedules: rules,
        },
        nowIST
      ),
    [config.festivalTheme, config.festivalElements, schedulerEnabled, rules, nowIST]
  );

  const resetForm = () => {
    const currentIST = getNowDateTimeIST();
    const tomorrowIST = getNowDateTimeIST(new Date(Date.now() + 24 * 60 * 60 * 1000));
    setEditingId(null);
    setStartDateTime(currentIST);
    setEndDateTime(tomorrowIST);
    setThemeId('diwali');
    setErrorMsg('');
  };

  const persistToFirebase = async (
    nextRules: FestivalScheduleRule[],
    nextEnabled: boolean,
    successText: string
  ) => {
    setSaving(true);
    setErrorMsg('');
    const cleanRules = sanitizeFestivalSchedules(nextRules);
    const nextConfig: ClinicConfig = {
      ...config,
      festivalSchedulerEnabled: nextEnabled,
      festivalSchedules: cleanRules,
    };
    try {
      await saveClinicConfigAdmin(nextConfig);
      setRules(cleanRules);
      setSchedulerEnabled(nextEnabled);
      onConfigSaved(nextConfig);
      setStatusMsg(successText);
      window.setTimeout(() => setStatusMsg(''), 3500);
      return true;
    } catch (err) {
      console.error(err);
      setErrorMsg('Could not save theme schedule. Please verify the date and time and try again.');
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleToggleScheduler = async (checked: boolean) => {
    setSchedulerEnabled(checked);
    await persistToFirebase(
      rules,
      checked,
      checked ? 'Theme auto-scheduler turned ON.' : 'Theme auto-scheduler turned OFF.'
    );
  };

  const handleSubmitRule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setErrorMsg('');

    if (!startDateTime || !endDateTime) {
      setErrorMsg('Please set both Start Date & Time and End Date & Time.');
      return;
    }
    if (endDateTime < startDateTime) {
      setErrorMsg('End Date & Time cannot be earlier than Start Date & Time.');
      return;
    }
    if (!editingId && rules.length >= 20) {
      setErrorMsg('Maximum 20 scheduled themes supported. Delete an older entry first.');
      return;
    }

    const themeMeta = getFestivalTheme(themeId, config.customTheme);
    const nextRule: FestivalScheduleRule = {
      id: editingId || `fs-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      label: themeMeta.label.en.slice(0, 60),
      themeId,
      startDate: startDateTime,
      endDate: endDateTime,
      enabled: true,
      showElements: true,
      bannerText: '',
    };

    const nextList = editingId
      ? rules.map((r) => (r.id === editingId ? nextRule : r))
      : [...rules, nextRule];

    const saved = await persistToFirebase(
      nextList,
      schedulerEnabled,
      editingId
        ? `${themeMeta.label.en} schedule updated live.`
        : `${themeMeta.label.en} scheduled live.`
    );
    if (saved) {
      setSimDateTime(nextRule.startDate);
      resetForm();
    }
  };

  const handleStartEdit = (rule: FestivalScheduleRule) => {
    setEditingId(rule.id);
    setStartDateTime(normalizeScheduleDateTime(rule.startDate, 'start'));
    setEndDateTime(normalizeScheduleDateTime(rule.endDate, 'end'));
    setThemeId(rule.themeId);
    setSimDateTime(normalizeScheduleDateTime(rule.startDate, 'start'));
    setErrorMsg('');
  };

  const handleDeleteRule = async (id: string) => {
    if (saving) return;
    const nextList = rules.filter((r) => r.id !== id);
    if (editingId === id) resetForm();
    await persistToFirebase(nextList, schedulerEnabled, 'Schedule removed.');
  };

  const liveMeta = getFestivalTheme(liveResolution.themeId, config.customTheme);
  const simMeta = getFestivalTheme(simulatedResolution.themeId, config.customTheme);

  return (
    <div className="w-full space-y-5">
      {/* Header + Auto-Scheduler Switch */}
      <div className="flex flex-col gap-3 border-b border-[#e5dac2] pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#143f34]">
            Theme Auto-Scheduler
          </h1>
          <p className="mt-0.5 text-xs text-[#5a7165]">
            Set Start Date &amp; Time, End Date &amp; Time, and Theme (IST). Website switches automatically.
          </p>
        </div>

        <label className="inline-flex min-h-[40px] w-fit shrink-0 cursor-pointer items-center gap-2 rounded-lg border border-[#cfc6b2] bg-white px-3.5 text-xs font-semibold text-[#143f34]">
          <input
            type="checkbox"
            disabled={saving}
            checked={schedulerEnabled}
            onChange={(e) => void handleToggleScheduler(e.target.checked)}
            className="h-4 w-4 accent-[#155340]"
          />
          Auto-Scheduler {schedulerEnabled ? 'ON' : 'OFF'}
        </label>
      </div>

      {/* Status / Error Feedback */}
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
        {/* Left 7 Cols: Current Status + 3-Field Form + Scheduled List */}
        <div className="space-y-5 xl:col-span-7">
          {/* Active Now Card */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#d6c9ab] bg-[#fffaf0] px-5 py-4">
            <div className="flex min-w-0 items-center gap-3">
              <span
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-black/10 text-white"
                style={{
                  background: `linear-gradient(135deg, ${liveMeta.swatchTop} 55%, ${liveMeta.swatchBottom} 100%)`,
                }}
              >
                <FestivalMotif
                  themeId={
                    liveResolution.themeId === 'custom' && config.customTheme
                      ? config.customTheme.motifStyle
                      : liveResolution.themeId
                  }
                  className="h-5 w-5"
                />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#8c440e] tabular-nums">
                  Active Now · {formatScheduleDateTime(nowIST)} IST
                </p>
                <p className="truncate text-sm font-bold text-[#143f34]">
                  {liveMeta.label.en} ({liveMeta.label.gu})
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSimDateTime(nowIST)}
              className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-lg border border-[#d6c9ab] bg-white px-3 text-xs font-semibold text-[#143f34] hover:bg-[#f4efe2]"
            >
              <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
              Preview Now
            </button>
          </div>

          {/* Minimal 3-Field Schedule Form */}
          <form
            onSubmit={handleSubmitRule}
            className="space-y-4 rounded-2xl border border-[#e3d9c3] bg-white p-5"
          >
            <div className="flex items-center justify-between gap-2 border-b border-[#efe9da] pb-2.5">
              <h2 className="font-display text-lg font-bold text-[#143f34]">
                {editingId ? 'Edit Theme Schedule' : 'Schedule a Theme'}
              </h2>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#d6ccb4] px-2.5 text-xs font-semibold text-[#4f675b] hover:bg-[#f4efe2]"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  Cancel
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block text-xs font-semibold text-[#143f34]">
                Start Date &amp; Time (IST)
                <input
                  type="datetime-local"
                  required
                  value={startDateTime}
                  onChange={(e) => {
                    const nextStart = e.target.value;
                    setStartDateTime(nextStart);
                    if (endDateTime && nextStart && endDateTime < nextStart) {
                      setEndDateTime(nextStart);
                    }
                  }}
                  className="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#bdcec3] bg-white px-3 text-sm font-normal tabular-nums"
                />
              </label>

              <label className="block text-xs font-semibold text-[#143f34]">
                End Date &amp; Time (IST)
                <input
                  type="datetime-local"
                  required
                  min={startDateTime}
                  value={endDateTime}
                  onChange={(e) => setEndDateTime(e.target.value)}
                  className="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#bdcec3] bg-white px-3 text-sm font-normal tabular-nums"
                />
              </label>
            </div>

            <label className="block text-xs font-semibold text-[#143f34]">
              Select Theme
              <select
                value={themeId}
                onChange={(e) =>
                  setThemeId(e.target.value as Exclude<FestivalThemeId, 'default'>)
                }
                className="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#bdcec3] bg-white px-3 text-sm font-normal"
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

            <div className="flex justify-end pt-1">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#155340] px-5 text-xs font-semibold text-white hover:bg-[#103e32] disabled:opacity-60"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                {saving
                  ? 'Saving...'
                  : editingId
                    ? 'Update Schedule'
                    : 'Add & Save Schedule'}
              </button>
            </div>
          </form>

          {/* Scheduled Themes List */}
          <section className="rounded-2xl border border-[#e3d9c3] bg-white p-5">
            <div className="border-b border-[#efe9da] pb-3">
              <h2 className="font-display text-lg font-bold text-[#143f34]">
                Scheduled Themes ({rules.length} / 20)
              </h2>
            </div>

            {rules.length === 0 ? (
              <div className="py-10 text-center">
                <CalendarClock className="mx-auto h-8 w-8 text-[#9aa8a0]" aria-hidden="true" />
                <p className="mt-2 text-sm font-semibold text-[#143f34]">
                  No themes scheduled yet.
                </p>
                <p className="mt-1 text-xs text-[#5a7165]">
                  Choose Start Date &amp; Time, End Date &amp; Time, and a Theme above.
                </p>
              </div>
            ) : (
              <div className="mt-2 divide-y divide-[#f2ece0]">
                {rules.map((rule) => {
                  const meta = getFestivalTheme(rule.themeId, config.customTheme);
                  const statusInfo = getScheduleStatusInfo(rule, nowIST);
                  return (
                    <div
                      key={rule.id}
                      className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-black/10 text-white"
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
                            <p className="text-sm font-bold text-[#143f34]">
                              {meta.label.en} ({meta.label.gu})
                            </p>
                            <span
                              className={`text-xs font-semibold ${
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
                            {formatScheduleDateTime(rule.startDate, 'start')} →{' '}
                            {formatScheduleDateTime(rule.endDate, 'end')}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setSimDateTime(normalizeScheduleDateTime(rule.startDate, 'start'))
                          }
                          className="inline-flex min-h-[34px] items-center rounded-lg border border-[#d6ccb4] bg-[#faf7ef] px-2.5 text-xs font-semibold text-[#143f34] hover:bg-[#efe8d7]"
                        >
                          Preview
                        </button>
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => handleStartEdit(rule)}
                          aria-label={`Edit ${meta.label.en}`}
                          title="Edit schedule"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#d6ccb4] bg-white text-[#143f34] hover:bg-[#f4efe2] disabled:opacity-50"
                        >
                          <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => void handleDeleteRule(rule.id)}
                          aria-label={`Delete ${meta.label.en}`}
                          title="Delete schedule"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#e5c2b9] bg-white text-[#8f2d14] hover:bg-[#fbece7] disabled:opacity-50"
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

        {/* Right 5 Cols: Date & Time Preview Simulator */}
        <div className="space-y-4 xl:col-span-5 xl:sticky xl:top-[76px]">
          <div className="rounded-2xl border border-[#e3d9c3] bg-white p-4">
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-bold text-[#143f34]">Preview Any Date &amp; Time</p>
                <p className="text-[11px] text-[#5a7165]">
                  Check which theme visitors will see
                </p>
              </div>
              <input
                type="datetime-local"
                value={simDateTime}
                onChange={(e) => setSimDateTime(e.target.value)}
                aria-label="Simulate date and time for theme preview"
                className="min-h-[38px] rounded-lg border border-[#bdcec3] bg-[#fbfdf9] px-2.5 text-xs font-semibold text-[#143f34] tabular-nums"
              />
            </div>

            <div className="mt-3 rounded-xl border border-[#ebe3cf] bg-[#faf7ef] px-3 py-2 text-xs">
              <span className="font-semibold text-[#143f34] tabular-nums">
                {formatScheduleDateTime(simDateTime)}:{' '}
              </span>
              <span className="font-bold text-[#155340]">{simMeta.label.en}</span>
              <span className="text-[#5a7165]">
                {simulatedResolution.matchedRule ? ' · Scheduled' : ' · Default fallback'}
              </span>
            </div>
          </div>

          <AdminLivePreview
            siteContent={siteContent}
            fee={config.fee}
            announcementEnabled={config.announcementEnabled}
            announcement={config.announcement}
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
