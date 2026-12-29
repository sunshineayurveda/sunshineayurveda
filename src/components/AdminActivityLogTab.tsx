import React, { useMemo, useState } from 'react';
import { Download, History, Search } from 'lucide-react';
import type { ActivityLogCategory, ActivityLogEntry } from '../types';
import { exportActivityLogsToCsv, formatISTDateTime } from '../utils/adminExport';

interface AdminActivityLogTabProps {
  logs: ActivityLogEntry[];
}

const CATEGORY_OPTIONS: { id: 'all' | ActivityLogCategory; label: string }[] = [
  { id: 'all', label: 'All Activity' },
  { id: 'bookings', label: 'Bookings' },
  { id: 'reviews', label: 'Reviews' },
  { id: 'content', label: 'Content' },
  { id: 'settings', label: 'Settings & Theme' },
  { id: 'security', label: 'Security' },
];

export const AdminActivityLogTab: React.FC<AdminActivityLogTabProps> = ({ logs }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | ActivityLogCategory>('all');

  const filteredLogs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return logs.filter((entry) => {
      if (categoryFilter !== 'all' && entry.category !== categoryFilter) return false;
      if (!q) return true;
      return [
        entry.actorEmail,
        entry.action,
        entry.category,
        entry.targetLabel,
        entry.summary,
      ]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [logs, searchQuery, categoryFilter]);

  return (
    <div className="w-full space-y-5">
      <div className="flex flex-col gap-3 border-b border-[#e5dac2] pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#143f34]">
            Activity Log
          </h1>
          <p className="mt-0.5 text-xs text-[#5a7165]">
            Immutable audit record of clinic bookings, reviews, website content, settings, and access changes.
          </p>
        </div>

        <button
          type="button"
          disabled={filteredLogs.length === 0}
          onClick={() => exportActivityLogsToCsv(filteredLogs)}
          className="inline-flex min-h-[38px] whitespace-nowrap shrink-0 items-center gap-1.5 rounded-lg border border-[#cfc6b2] bg-white px-3.5 text-xs font-semibold text-[#143f34] hover:bg-[#f4efe2] disabled:opacity-50"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          Export Log CSV
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#e3d9c3] bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64786c]" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search admin email, target, or summary..."
            className="min-h-[40px] w-full rounded-xl border border-[#d2ddd5] bg-[#fbfdf9] pl-10 pr-4 text-sm text-[#143f34] focus:border-[#155340] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {CATEGORY_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setCategoryFilter(opt.id)}
              className={`min-h-[34px] whitespace-nowrap rounded-lg border px-3 text-xs font-semibold transition-colors ${
                categoryFilter === opt.id
                  ? 'border-[#155340] bg-[#155340] text-white'
                  : 'border-[#d2ddd5] bg-[#fbfdf9] text-[#355348] hover:border-[#155340]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Audit Table */}
      <section className="overflow-hidden rounded-2xl border border-[#e3d9c3] bg-white">
        {filteredLogs.length === 0 ? (
          <div className="p-12 text-center">
            <History className="mx-auto h-9 w-9 text-[#9aa8a0]" aria-hidden="true" />
            <p className="mt-3 text-sm font-semibold text-[#143f34]">
              {logs.length === 0 ? 'No activity recorded yet.' : 'No entries match your filter.'}
            </p>
            <p className="mt-1 text-xs text-[#5a7165]">
              {logs.length === 0
                ? 'Every booking update, review change, content save, and admin change is logged here automatically.'
                : 'Try clearing the search query or selecting All Activity.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[740px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#e5dac2] bg-[#faf7ef] text-[#4f675b]">
                  <th className="w-44 px-4 py-3 font-semibold">Date &amp; Time (IST)</th>
                  <th className="w-28 px-4 py-3 font-semibold">Section</th>
                  <th className="w-48 px-4 py-3 font-semibold">Item / Target</th>
                  <th className="px-4 py-3 font-semibold">Change Summary</th>
                  <th className="w-56 px-4 py-3 font-semibold">Performed By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f2ece0]">
                {filteredLogs.map((entry) => (
                  <tr key={entry.id} className="hover:bg-[#faf7ef]/60">
                    <td className="px-4 py-3 text-[11.5px] font-medium text-[#355348] tabular-nums whitespace-nowrap">
                      {formatISTDateTime(entry.createdAt)}
                    </td>
                    <td className="px-4 py-3 capitalize font-semibold text-[#155340]">
                      {entry.category}
                    </td>
                    <td className="px-4 py-3 font-semibold text-[#143f34]">
                      {entry.targetLabel}
                    </td>
                    <td className="px-4 py-3 text-[#435b50]">
                      {entry.summary}
                    </td>
                    <td className="px-4 py-3 text-[#4f675b] truncate">
                      {entry.actorEmail}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
