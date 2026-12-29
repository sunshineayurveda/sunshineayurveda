import React, { useMemo, useState } from 'react';
import {
  CalendarOff,
  CheckCircle2,
  Plus,
  Save,
  Trash2,
  AlertCircle,
  Clock,
} from 'lucide-react';
import type { BlockedDateRule, BlockedDateSession, ClinicConfig } from '../types';
import {
  MAX_BLOCKED_DATES,
  formatSessionLabel,
  formatShortDateIN,
  getTodayISTDate,
  sanitizeBlockedDates,
} from '../utils/opdWorkflowHelpers';

interface OpdHolidaysTabProps {
  config: ClinicConfig;
  saving: boolean;
  onSaveHolidays: (nextBlockedDates: BlockedDateRule[]) => Promise<void>;
}

const QUICK_REASONS = [
  'Doctor Out of Station',
  'Public / Festival Holiday',
  'Clinic Maintenance',
  'Emergency Leave',
  'Panchakarma Camp',
];

export const OpdHolidaysTab: React.FC<OpdHolidaysTabProps> = ({
  config,
  saving,
  onSaveHolidays,
}) => {
  const todayISO = getTodayISTDate();
  const savedRules = useMemo(
    () => sanitizeBlockedDates(config.blockedDates),
    [config.blockedDates]
  );

  const [draftRules, setDraftRules] = useState<BlockedDateRule[]>(savedRules);
  const [dirty, setDirty] = useState(false);

  const [dateInput, setDateInput] = useState(todayISO);
  const [sessionInput, setSessionInput] = useState<BlockedDateSession>('full');
  const [reasonInput, setReasonInput] = useState('');
  const [formMsg, setFormMsg] = useState<{ type: 'error' | 'ok'; text: string } | null>(null);

  // Keep draft synced when config loads/updates and there are no unsaved edits
  React.useEffect(() => {
    if (!dirty) {
      setDraftRules(sanitizeBlockedDates(config.blockedDates));
    }
  }, [config.blockedDates, dirty]);

  const upcomingRules = useMemo(
    () => draftRules.filter((r) => r.date >= todayISO),
    [draftRules, todayISO]
  );
  const pastRules = useMemo(
    () => draftRules.filter((r) => r.date < todayISO),
    [draftRules, todayISO]
  );

  const handleAddRule = (e: React.FormEvent) => {
    e.preventDefault();
    setFormMsg(null);

    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateInput)) {
      setFormMsg({ type: 'error', text: 'Please select a valid date.' });
      return;
    }

    if (draftRules.length >= MAX_BLOCKED_DATES) {
      setFormMsg({
        type: 'error',
        text: `Maximum ${MAX_BLOCKED_DATES} holiday entries allowed. Clear old dates first.`,
      });
      return;
    }

    const cleanReason = reasonInput.trim().slice(0, 160) || 'Clinic OPD closed';
    const existsSame = draftRules.some(
      (r) => r.date === dateInput && r.session === sessionInput
    );
    if (existsSame) {
      setFormMsg({
        type: 'error',
        text: `A ${formatSessionLabel(sessionInput, 'en')} entry already exists for ${formatShortDateIN(dateInput)}.`,
      });
      return;
    }

    const newRule: BlockedDateRule = {
      id: `blk-${dateInput}-${sessionInput}-${Date.now().toString(36).slice(-4)}`,
      date: dateInput,
      session: sessionInput,
      reason: cleanReason,
    };

    const next = sanitizeBlockedDates([...draftRules, newRule]);
    setDraftRules(next);
    setDirty(true);
    setReasonInput('');
    setFormMsg({
      type: 'ok',
      text: `Added ${formatShortDateIN(dateInput)} (${formatSessionLabel(sessionInput, 'en')}). Click Save Holidays to publish.`,
    });
  };

  const handleRemoveRule = (id: string) => {
    setDraftRules((prev) => prev.filter((r) => r.id !== id));
    setDirty(true);
    setFormMsg(null);
  };

  const handleClearPast = () => {
    setDraftRules((prev) => prev.filter((r) => r.date >= todayISO));
    setDirty(true);
    setFormMsg({
      type: 'ok',
      text: 'Removed past dates from draft. Click Save Holidays to publish.',
    });
  };

  const handleSaveAll = async () => {
    setFormMsg(null);
    const clean = sanitizeBlockedDates(draftRules);
    try {
      await onSaveHolidays(clean);
      setDraftRules(clean);
      setDirty(false);
      setFormMsg({
        type: 'ok',
        text: 'OPD holiday schedule saved and live on the booking form.',
      });
    } catch {
      setFormMsg({
        type: 'error',
        text: 'Could not save holiday schedule. Please try again.',
      });
    }
  };

  return (
    <div className="space-y-5">
      {/* Header summary strip */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#e3d9c3] bg-white px-5 py-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-[#143f34]">
            <CalendarOff className="h-5 w-5 shrink-0 text-[#8c440e]" aria-hidden="true" />
            <h2 className="text-base font-bold sm:text-lg">
              OPD Holidays &amp; Session Blocker
            </h2>
          </div>
          <p className="mt-1 text-xs text-[#4f675b] sm:text-sm tabular-nums">
            {upcomingRules.length} upcoming closure{upcomingRules.length === 1 ? '' : 's'}
            {' · '}
            {pastRules.length} past
            {' · '}
            {draftRules.length}/{MAX_BLOCKED_DATES} saved slots
            {dirty ? ' · Unsaved changes' : ''}
          </p>
        </div>

        <button
          type="button"
          onClick={handleSaveAll}
          disabled={saving || !dirty}
          className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-[#155340] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#103e32] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Save className="h-4 w-4" aria-hidden="true" />
          {saving ? 'Saving...' : 'Save Holidays'}
        </button>
      </div>

      {formMsg && (
        <div
          role="status"
          className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium ${
            formMsg.type === 'error'
              ? 'border-[#e5c2b8] bg-[#fbece7] text-[#8f2d14]'
              : 'border-[#bddbc6] bg-[#edf8f0] text-[#143f34]'
          }`}
        >
          {formMsg.type === 'error' ? (
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#155340]" aria-hidden="true" />
          )}
          <span>{formMsg.text}</span>
        </div>
      )}

      {/* Main 2-column workspace */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Add closure form */}
        <form
          onSubmit={handleAddRule}
          className="rounded-xl border border-[#e3d9c3] bg-white p-5 lg:col-span-5"
        >
          <h3 className="text-sm font-bold text-[#143f34]">Block a Date or Session</h3>
          <p className="mt-1 text-xs leading-relaxed text-[#4f675b]">
            Full Day blocks patients from submitting online bookings for that date.
            Morning or Evening blocks show a clear notice on the public form.
          </p>

          <div className="mt-4 space-y-4">
            <label className="block text-xs font-semibold text-[#143f34]">
              Date
              <input
                type="date"
                required
                min={todayISO}
                value={dateInput}
                onChange={(e) => setDateInput(e.target.value)}
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-[#c6d3ca] bg-white px-3 text-sm text-[#143f34] tabular-nums focus:border-[#155340] focus:outline-none"
              />
            </label>

            <div>
              <span className="block text-xs font-semibold text-[#143f34]">
                Closure Type
              </span>
              <div className="mt-1.5 grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'full', label: 'Full Day' },
                    { id: 'morning', label: 'Morning OPD' },
                    { id: 'evening', label: 'Evening OPD' },
                  ] as { id: BlockedDateSession; label: string }[]
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSessionInput(opt.id)}
                    className={`min-h-[40px] rounded-lg border px-2 text-xs font-semibold transition-colors ${
                      sessionInput === opt.id
                        ? 'border-[#155340] bg-[#155340] text-white'
                        : 'border-[#c6d3ca] bg-white text-[#143f34] hover:bg-[#f6f9f4]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-[#5c7265] tabular-nums">
                <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
                {sessionInput === 'morning'
                  ? `Blocks morning slot (${config.morningStart} – ${config.morningEnd})`
                  : sessionInput === 'evening'
                    ? `Blocks evening slot (${config.eveningStart} – ${config.eveningEnd})`
                    : 'Blocks both morning and evening OPD sessions'}
              </p>
            </div>

            <label className="block text-xs font-semibold text-[#143f34]">
              Reason (shown to patients)
              <input
                type="text"
                maxLength={160}
                value={reasonInput}
                onChange={(e) => setReasonInput(e.target.value)}
                placeholder="e.g., Doctor out of station / Festival holiday"
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-[#c6d3ca] bg-white px-3 text-sm text-[#143f34] focus:border-[#155340] focus:outline-none"
              />
            </label>

            <div className="flex flex-wrap gap-1.5">
              {QUICK_REASONS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setReasonInput(preset)}
                  className="rounded-md border border-[#d6e0d8] bg-[#f7faf6] px-2.5 py-1 text-[11px] font-medium text-[#2c4a3f] hover:border-[#155340] hover:text-[#143f34]"
                >
                  {preset}
                </button>
              ))}
            </div>

            <button
              type="submit"
              className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg border border-[#155340] bg-[#edf6f0] px-4 py-2 text-sm font-semibold text-[#143f34] transition-colors hover:bg-[#155340] hover:text-white"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add Closure Date
            </button>
          </div>
        </form>

        {/* Right: Upcoming & Past closures list */}
        <div className="space-y-4 lg:col-span-7">
          <div className="rounded-xl border border-[#e3d9c3] bg-white p-5">
            <div className="flex items-center justify-between gap-2 border-b border-[#ece3d1] pb-3">
              <h3 className="text-sm font-bold text-[#143f34]">
                Upcoming Closures
              </h3>
              <span className="text-xs font-medium text-[#5c7265] tabular-nums">
                {upcomingRules.length} scheduled
              </span>
            </div>

            {upcomingRules.length === 0 ? (
              <div className="py-10 text-center">
                <p className="text-sm font-medium text-[#3b5248]">
                  No upcoming holidays or session closures.
                </p>
                <p className="mt-1 text-xs text-[#64786e]">
                  All regular OPD sessions are open for patient bookings.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-[#efe7d8]">
                {upcomingRules.map((rule) => (
                  <li
                    key={rule.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3.5"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#143f34] tabular-nums">
                        {formatShortDateIN(rule.date)}
                        <span className="mx-2 font-normal text-[#b3a892]">·</span>
                        <span
                          className={
                            rule.session === 'full'
                              ? 'text-[#8f2d14]'
                              : 'text-[#8c440e]'
                          }
                        >
                          {formatSessionLabel(rule.session, 'en')}
                        </span>
                      </p>
                      <p className="mt-0.5 text-xs text-[#4f675b]">
                        {rule.reason || 'Clinic OPD closed'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveRule(rule.id)}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-md border border-[#e3c7be] px-2.5 py-1 text-xs font-medium text-[#8f2d14] hover:bg-[#fbece7]"
                      aria-label={`Remove closure for ${rule.date}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {pastRules.length > 0 && (
            <div className="rounded-xl border border-[#e3d9c3] bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ece3d1] pb-3">
                <h3 className="text-sm font-bold text-[#52685a]">
                  Past Entries ({pastRules.length})
                </h3>
                <button
                  type="button"
                  onClick={handleClearPast}
                  className="text-xs font-semibold text-[#8f2d14] underline underline-offset-4 hover:opacity-80"
                >
                  Clear all past dates
                </button>
              </div>
              <ul className="divide-y divide-[#efe7d8]">
                {pastRules.map((rule) => (
                  <li
                    key={rule.id}
                    className="flex items-center justify-between gap-3 py-2.5 text-xs text-[#64786e]"
                  >
                    <span className="tabular-nums">
                      <strong className="font-semibold text-[#3f554b]">
                        {formatShortDateIN(rule.date)}
                      </strong>
                      {' · '}
                      {formatSessionLabel(rule.session, 'en')}
                      {rule.reason ? ` · ${rule.reason}` : ''}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveRule(rule.id)}
                      className="text-[#8f2d14] hover:underline"
                    >
                      Delete
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
