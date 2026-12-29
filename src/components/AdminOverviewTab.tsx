import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Download,
  History,
  Palette,
  Printer,
  Star,
} from 'lucide-react';
import type {
  ActivityLogEntry,
  AppointmentRecord,
  PatientReview,
} from '../types';
import { exportBookingsToCsv, formatISTShortTime } from '../utils/adminExport';
import { format12Hour, formatDisplayDate, getModeLabel, getTodayISO } from '../utils/clinicHelpers';

interface AdminOverviewTabProps {
  appointments: AppointmentRecord[];
  reviews: PatientReview[];
  activityLogs: ActivityLogEntry[];
  onNavigate: (
    groupId: 'operations' | 'content' | 'appearance' | 'tools' | 'security',
    navId:
      | 'bookings'
      | 'reviews'
      | 'themes'
      | 'activity-log'
  ) => void;
  onOpenPrintOpd: () => void;
  onQuickComplete: (apt: AppointmentRecord) => void;
  busyAptId: string | null;
}

function getPastDateISOs(days: number): string[] {
  const result: string[] = [];
  const base = new Date();
  base.setHours(0, 0, 0, 0);
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(base);
    d.setDate(base.getDate() - i);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    result.push(`${y}-${m}-${day}`);
  }
  return result;
}

function formatDayShort(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  return dt.toLocaleDateString('en-IN', { weekday: 'short' });
}

function formatDateNum(iso: string): string {
  const [, m, d] = iso.split('-');
  return `${d}/${m}`;
}

export const AdminOverviewTab: React.FC<AdminOverviewTabProps> = ({
  appointments,
  reviews,
  activityLogs,
  onNavigate,
  onOpenPrintOpd,
  onQuickComplete,
  busyAptId,
}) => {
  const [trendRange, setTrendRange] = useState<7 | 14>(7);
  const [hoveredDate, setHoveredDate] = useState<string | null>(null);
  const today = getTodayISO();
  const currentMonth = today.slice(0, 7);

  const stats = useMemo(() => {
    const todayApts = appointments.filter((a) => a.date === today && a.status !== 'cancelled');
    const todayCompleted = todayApts.filter((a) => a.status === 'completed').length;
    const pendingOrUpcoming = appointments.filter(
      (a) => (a.status === 'pending' || a.status === 'confirmed') && a.date >= today
    ).length;
    const pendingReview = appointments.filter((a) => a.status === 'pending').length;
    const monthCount = appointments.filter((a) => a.date.startsWith(currentMonth)).length;
    const publishedReviews = reviews.filter((r) => r.approved);
    const avgRating =
      publishedReviews.length > 0
        ? (
            publishedReviews.reduce((sum, r) => sum + (r.stars || 5), 0) /
            publishedReviews.length
          ).toFixed(1)
        : '—';

    return {
      todayCount: todayApts.length,
      todayCompleted,
      pendingOrUpcoming,
      pendingReview,
      totalBookings: appointments.length,
      monthCount,
      publishedCount: publishedReviews.length,
      totalReviews: reviews.length,
      avgRating,
    };
  }, [appointments, reviews, today, currentMonth]);

  const trendSeries = useMemo(() => {
    const days = getPastDateISOs(trendRange);
    const countsByDate = new Map<string, number>();
    appointments.forEach((apt) => {
      if (apt.status === 'cancelled') return;
      countsByDate.set(apt.date, (countsByDate.get(apt.date) || 0) + 1);
    });
    const series = days.map((iso) => ({
      iso,
      dayLabel: formatDayShort(iso),
      dateLabel: formatDateNum(iso),
      count: countsByDate.get(iso) || 0,
      isToday: iso === today,
    }));
    const maxCount = Math.max(1, ...series.map((s) => s.count));
    const totalInRange = series.reduce((sum, s) => sum + s.count, 0);
    return { series, maxCount, totalInRange };
  }, [appointments, trendRange, today]);

  const topTopics = useMemo(() => {
    const counts = new Map<string, number>();
    appointments.forEach((apt) => {
      const label = (apt.topic || 'General Consultation').trim();
      counts.set(label, (counts.get(label) || 0) + 1);
    });
    const sorted = Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
    const max = sorted[0]?.[1] || 1;
    return sorted.map(([topic, count]) => ({ topic, count, pct: Math.round((count / max) * 100) }));
  }, [appointments]);

  const modeSplit = useMemo(() => {
    const total = appointments.length || 1;
    const clinic = appointments.filter((a) => a.mode === 'clinic').length;
    const online = appointments.filter((a) => a.mode === 'online').length;
    const call = appointments.filter((a) => a.mode === 'call').length;
    return [
      { label: 'In-Clinic', count: clinic, pct: Math.round((clinic / total) * 100), color: '#155340' },
      { label: 'Online', count: online, pct: Math.round((online / total) * 100), color: '#a95512' },
      { label: 'Callback', count: call, pct: Math.round((call / total) * 100), color: '#5a7165' },
    ];
  }, [appointments]);

  const todayQueue = useMemo(() => {
    return appointments
      .filter((a) => a.date === today && a.status !== 'cancelled')
      .sort((a, b) => {
        const sA = a.slot || '99:99';
        const sB = b.slot || '99:99';
        if (sA !== sB) return sA.localeCompare(sB);
        return a.createdAt - b.createdAt;
      })
      .slice(0, 8);
  }, [appointments, today]);

  const recentLogs = activityLogs.slice(0, 5);
  const activeHoverItem = hoveredDate
    ? trendSeries.series.find((s) => s.iso === hoveredDate)
    : null;

  return (
    <div className="w-full space-y-5">
      {/* Header + Quick Actions */}
      <div className="flex flex-col gap-3 border-b border-[#e5dac2] pb-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#143f34]">
            Clinic Overview
          </h1>
          <p className="mt-0.5 text-xs text-[#5a7165] tabular-nums">
            {formatDisplayDate(today)} · Live summary of appointments, patient feedback, and recent updates
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenPrintOpd}
            className="inline-flex min-h-[38px] whitespace-nowrap items-center gap-1.5 rounded-lg bg-[#155340] px-3.5 text-xs font-semibold text-white hover:bg-[#103e32]"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            Print OPD List
          </button>
          <button
            type="button"
            disabled={appointments.length === 0}
            onClick={() => exportBookingsToCsv(appointments)}
            className="inline-flex min-h-[38px] whitespace-nowrap items-center gap-1.5 rounded-lg border border-[#cfc6b2] bg-white px-3 text-xs font-semibold text-[#143f34] hover:bg-[#f4efe2] disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => onNavigate('operations', 'reviews')}
            className="inline-flex min-h-[38px] whitespace-nowrap items-center gap-1.5 rounded-lg border border-[#cfc6b2] bg-white px-3 text-xs font-semibold text-[#143f34] hover:bg-[#f4efe2]"
          >
            <Star className="h-3.5 w-3.5" aria-hidden="true" />
            Add Review
          </button>
          <button
            type="button"
            onClick={() => onNavigate('appearance', 'themes')}
            className="inline-flex min-h-[38px] whitespace-nowrap items-center gap-1.5 rounded-lg border border-[#cfc6b2] bg-white px-3 text-xs font-semibold text-[#143f34] hover:bg-[#f4efe2]"
          >
            <Palette className="h-3.5 w-3.5" aria-hidden="true" />
            Theme
          </button>
        </div>
      </div>

      {/* 4-Column KPI Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        <div className="rounded-xl border border-[#b8dac3] bg-[#edf8f0] p-4">
          <p className="text-xs font-medium text-[#155340]">Today&apos;s OPD</p>
          <p className="mt-1 font-display text-3xl font-bold text-[#103e32] tabular-nums">
            {stats.todayCount}
          </p>
          <p className="mt-1 text-[11px] text-[#2c5243] tabular-nums">
            {stats.todayCompleted} completed · {Math.max(0, stats.todayCount - stats.todayCompleted)} remaining
          </p>
        </div>

        <div className="rounded-xl border border-[#e3d9c3] bg-white p-4">
          <p className="text-xs font-medium text-[#a95512]">Upcoming Active</p>
          <p className="mt-1 font-display text-3xl font-bold text-[#143f34] tabular-nums">
            {stats.pendingOrUpcoming}
          </p>
          <p className="mt-1 text-[11px] text-[#5a7165] tabular-nums">
            {stats.pendingReview} pending confirmation
          </p>
        </div>

        <div className="rounded-xl border border-[#e3d9c3] bg-white p-4">
          <p className="text-xs font-medium text-[#5a7165]">Total Bookings</p>
          <p className="mt-1 font-display text-3xl font-bold text-[#143f34] tabular-nums">
            {stats.totalBookings}
          </p>
          <p className="mt-1 text-[11px] text-[#5a7165] tabular-nums">
            {stats.monthCount} scheduled this month
          </p>
        </div>

        <div className="rounded-xl border border-[#e3d9c3] bg-white p-4">
          <p className="text-xs font-medium text-[#5a7165]">Published Reviews</p>
          <p className="mt-1 font-display text-3xl font-bold text-[#143f34] tabular-nums">
            {stats.publishedCount}
          </p>
          <p className="mt-1 text-[11px] text-[#5a7165] tabular-nums">
            Avg {stats.avgRating} / 5 · {stats.totalReviews} total
          </p>
        </div>
      </div>

      {/* Analytics Row: Booking Trend Chart + Top Concerns */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Booking Trend Bar Chart */}
        <section className="rounded-2xl border border-[#e3d9c3] bg-white p-5 xl:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#efe9da] pb-3">
            <div>
              <h2 className="font-display text-lg font-bold text-[#143f34]">
                Appointment Trend
              </h2>
              <p className="text-xs text-[#5a7165] tabular-nums">
                {activeHoverItem
                  ? `${activeHoverItem.dayLabel} ${activeHoverItem.dateLabel}: ${activeHoverItem.count} appointment${activeHoverItem.count === 1 ? '' : 's'}`
                  : `${trendSeries.totalInRange} non-cancelled appointments in last ${trendRange} days`}
              </p>
            </div>

            <div className="inline-flex rounded-lg border border-[#dfd5be] bg-[#f7f3e8] p-0.5">
              {([7, 14] as const).map((days) => (
                <button
                  key={days}
                  type="button"
                  onClick={() => setTrendRange(days)}
                  className={`min-h-[30px] rounded-md px-3 text-xs font-semibold tabular-nums transition-colors ${
                    trendRange === days
                      ? 'bg-[#155340] text-white'
                      : 'text-[#4c6256] hover:text-[#143f34]'
                  }`}
                >
                  {days} Days
                </button>
              ))}
            </div>
          </div>

          <div
            className="mt-5 flex h-[190px] items-end gap-1.5 sm:gap-2.5"
            role="img"
            aria-label={`Bar chart showing appointment counts over the last ${trendRange} days`}
          >
            {trendSeries.series.map((bar) => {
              const heightPct =
                bar.count > 0 ? Math.max(12, Math.round((bar.count / trendSeries.maxCount) * 100)) : 4;
              const isHovered = hoveredDate === bar.iso;
              return (
                <button
                  key={bar.iso}
                  type="button"
                  onMouseEnter={() => setHoveredDate(bar.iso)}
                  onMouseLeave={() => setHoveredDate(null)}
                  onFocus={() => setHoveredDate(bar.iso)}
                  onBlur={() => setHoveredDate(null)}
                  className="group flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5 focus-visible:outline-none"
                >
                  <span
                    className={`text-[11px] font-bold tabular-nums transition-opacity ${
                      bar.count > 0 || isHovered
                        ? bar.isToday
                          ? 'text-[#a95512]'
                          : 'text-[#143f34]'
                        : 'text-[#9aa8a0]'
                    }`}
                  >
                    {bar.count}
                  </span>
                  <div className="flex w-full flex-1 items-end justify-center">
                    <span
                      className={`block w-full max-w-[38px] rounded-t-md transition-colors ${
                        bar.count === 0
                          ? 'bg-[#ebe4d4]'
                          : bar.isToday
                            ? 'bg-[#a95512]'
                            : isHovered
                              ? 'bg-[#103e32]'
                              : 'bg-[#155340]'
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <span
                    className={`w-full truncate text-center text-[10px] leading-tight tabular-nums ${
                      bar.isToday ? 'font-bold text-[#a95512]' : 'text-[#5a7165]'
                    }`}
                  >
                    {trendRange === 7 ? bar.dayLabel : bar.dateLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Top Concerns + Consultation Mode Split */}
        <section className="flex flex-col justify-between gap-5 rounded-2xl border border-[#e3d9c3] bg-white p-5 xl:col-span-5">
          <div>
            <div className="border-b border-[#efe9da] pb-3">
              <h2 className="font-display text-lg font-bold text-[#143f34]">
                Top Consultation Topics
              </h2>
              <p className="text-xs text-[#5a7165]">
                Most requested health concerns across bookings
              </p>
            </div>

            {topTopics.length === 0 ? (
              <p className="py-8 text-center text-xs text-[#5a7165]">
                No booking topics recorded yet.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {topTopics.map((item) => (
                  <div key={item.topic} className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="truncate font-medium text-[#143f34]">{item.topic}</span>
                      <span className="shrink-0 font-bold text-[#155340] tabular-nums">
                        {item.count}
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#efe9da]">
                      <div
                        className="h-full rounded-full bg-[#155340]"
                        style={{ width: `${item.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="border-t border-[#efe9da] pt-4">
            <p className="text-xs font-bold text-[#143f34]">Consultation Mode Split</p>
            <div className="mt-2.5 flex h-2.5 w-full overflow-hidden rounded-full bg-[#efe9da]">
              {appointments.length > 0 &&
                modeSplit.map((m) => (
                  <div
                    key={m.label}
                    style={{ width: `${m.pct}%`, backgroundColor: m.color }}
                    title={`${m.label}: ${m.count} (${m.pct}%)`}
                  />
                ))}
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-[#4f675b] tabular-nums">
              {modeSplit.map((m) => (
                <span key={m.label}>
                  <strong className="text-[#143f34]">{m.label}</strong> {m.count} ({appointments.length ? m.pct : 0}%)
                </span>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Operations Row: Today's OPD Queue + Recent Activity */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12 xl:items-start">
        {/* Today's OPD Queue */}
        <section className="rounded-2xl border border-[#e3d9c3] bg-white p-5 xl:col-span-7">
          <div className="flex items-center justify-between gap-2 border-b border-[#efe9da] pb-3">
            <div>
              <h2 className="font-display text-lg font-bold text-[#143f34]">
                Today&apos;s OPD Queue
              </h2>
              <p className="text-xs text-[#5a7165] tabular-nums">
                {todayQueue.length} active appointment{todayQueue.length === 1 ? '' : 's'} for {formatDisplayDate(today)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('operations', 'bookings')}
              className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-semibold text-[#155340] hover:underline"
            >
              All Bookings
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          {todayQueue.length === 0 ? (
            <div className="py-10 text-center">
              <Calendar className="mx-auto h-8 w-8 text-[#9aa8a0]" aria-hidden="true" />
              <p className="mt-2 text-sm font-semibold text-[#143f34]">
                No appointments scheduled for today.
              </p>
              <p className="mt-1 text-xs text-[#5a7165]">
                Check upcoming bookings or share the clinic link with patients.
              </p>
            </div>
          ) : (
            <div className="mt-2 overflow-x-auto">
              <table className="w-full min-w-[520px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#e5dac2] text-[#5a7165]">
                    <th className="py-2.5 pr-3 font-semibold">Time / Ref</th>
                    <th className="py-2.5 pr-3 font-semibold">Patient</th>
                    <th className="py-2.5 pr-3 font-semibold">Topic</th>
                    <th className="py-2.5 pr-3 font-semibold">Status</th>
                    <th className="py-2.5 text-right font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f2ece0]">
                  {todayQueue.map((apt) => (
                    <tr key={apt.id} className="hover:bg-[#faf7ef]/70">
                      <td className="py-2.5 pr-3 tabular-nums">
                        <p className="font-bold text-[#143f34]">
                          {apt.slot ? format12Hour(apt.slot) : 'Walk-in'}
                        </p>
                        <p className="text-[11px] text-[#5a7165]">{apt.refCode}</p>
                      </td>
                      <td className="py-2.5 pr-3">
                        <p className="font-semibold text-[#143f34]">{apt.name}</p>
                        <p className="text-[11px] text-[#5a7165] tabular-nums">
                          {getModeLabel(apt.mode, 'en')}
                        </p>
                      </td>
                      <td className="py-2.5 pr-3 text-[#355348]">
                        <span className="line-clamp-1">{apt.topic || 'General Consultation'}</span>
                      </td>
                      <td className="py-2.5 pr-3">
                        <span
                          className={`text-[11px] font-semibold capitalize ${
                            apt.status === 'completed'
                              ? 'text-[#155340]'
                              : apt.status === 'pending'
                                ? 'text-[#a95512]'
                                : 'text-[#2c5243]'
                          }`}
                        >
                          {apt.status}
                        </span>
                      </td>
                      <td className="py-2.5 text-right">
                        {apt.status !== 'completed' ? (
                          <button
                            type="button"
                            disabled={busyAptId === apt.id}
                            onClick={() => onQuickComplete(apt)}
                            className="inline-flex min-h-[30px] items-center gap-1 rounded-md border border-[#b8dac3] bg-[#edf8f0] px-2.5 text-[11px] font-semibold text-[#155340] hover:bg-[#ddf1e3] disabled:opacity-50"
                          >
                            <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                            Done
                          </button>
                        ) : (
                          <span className="text-[11px] text-[#5a7165]">Completed</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Recent Admin Activity Snapshot */}
        <section className="rounded-2xl border border-[#e3d9c3] bg-white p-5 xl:col-span-5">
          <div className="flex items-center justify-between gap-2 border-b border-[#efe9da] pb-3">
            <div>
              <h2 className="font-display text-lg font-bold text-[#143f34]">
                Recent Activity
              </h2>
              <p className="text-xs text-[#5a7165]">
                Latest staff changes across the portal
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('security', 'activity-log')}
              className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-semibold text-[#155340] hover:underline"
            >
              Full Log
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          {recentLogs.length === 0 ? (
            <div className="py-10 text-center">
              <History className="mx-auto h-8 w-8 text-[#9aa8a0]" aria-hidden="true" />
              <p className="mt-2 text-sm font-semibold text-[#143f34]">
                No activity recorded yet.
              </p>
              <p className="mt-1 text-xs text-[#5a7165]">
                Updates to bookings, reviews, website content, and themes will appear here automatically.
              </p>
            </div>
          ) : (
            <ul className="mt-2 divide-y divide-[#f2ece0]">
              {recentLogs.map((entry) => (
                <li key={entry.id} className="py-3 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-semibold text-[#143f34]">
                      {entry.targetLabel}
                    </span>
                    <span className="shrink-0 text-[11px] text-[#5a7165] tabular-nums">
                      {formatISTShortTime(entry.createdAt)}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[#435b50]">{entry.summary}</p>
                  <p className="mt-0.5 text-[11px] text-[#6d8075]">
                    {entry.actorEmail} · {entry.category}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
};
