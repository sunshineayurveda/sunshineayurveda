import React, { useMemo, useState } from 'react';
import { Calendar, Download, Printer, X } from 'lucide-react';
import { CLINIC_ASSETS } from '../data/clinicData';
import type { AppointmentRecord, ClinicConfig } from '../types';
import { exportBookingsToCsv, formatISTDateTime } from '../utils/adminExport';
import { format12Hour, formatDisplayDate, getModeLabel, getTodayISO } from '../utils/clinicHelpers';

interface PrintOpdSheetProps {
  appointments: AppointmentRecord[];
  config: ClinicConfig;
  initialDate?: string;
  onClose: () => void;
}

export const PrintOpdSheet: React.FC<PrintOpdSheetProps> = ({
  appointments,
  config,
  initialDate,
  onClose,
}) => {
  const [selectedDate, setSelectedDate] = useState<string>(initialDate || getTodayISO());
  const [includeCancelled, setIncludeCancelled] = useState(false);
  const [doctorFilter, setDoctorFilter] = useState<string>('all');

  const doctorOptions = useMemo(() => {
    const names = new Set<string>();
    appointments.forEach((a) => {
      if (a.doctorName) names.add(a.doctorName);
    });
    return Array.from(names).sort();
  }, [appointments]);

  const sheetRows = useMemo(() => {
    return appointments
      .filter((a) => {
        if (selectedDate && a.date !== selectedDate) return false;
        if (!includeCancelled && a.status === 'cancelled') return false;
        if (doctorFilter !== 'all' && a.doctorName !== doctorFilter) return false;
        return true;
      })
      .sort((a, b) => {
        const slotA = a.slot || '99:99';
        const slotB = b.slot || '99:99';
        if (slotA !== slotB) return slotA.localeCompare(slotB);
        return a.createdAt - b.createdAt;
      });
  }, [appointments, selectedDate, includeCancelled, doctorFilter]);

  const handlePrint = () => {
    window.print();
  };

  const summary = useMemo(() => {
    const clinicCount = sheetRows.filter((r) => r.mode === 'clinic').length;
    const onlineCount = sheetRows.filter((r) => r.mode === 'online').length;
    const callCount = sheetRows.filter((r) => r.mode === 'call').length;
    const completedCount = sheetRows.filter((r) => r.status === 'completed').length;
    return { clinicCount, onlineCount, callCount, completedCount };
  }, [sheetRows]);

  return (
    <div
      className="print-opd-overlay fixed inset-0 z-50 flex flex-col bg-[#103e32]/55 backdrop-blur-[1px] sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Printable Daily OPD Sheet"
    >
      {/* Screen-only toolbar */}
      <div className="print-hidden mx-auto flex w-full max-w-[1100px] flex-wrap items-center justify-between gap-3 rounded-t-none border-b border-[#dfd5be] bg-[#faf7ef] px-4 py-3 sm:rounded-t-2xl sm:border sm:border-b-0">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <Printer className="h-4 w-4 text-[#155340]" aria-hidden="true" />
            <span className="font-display text-base font-bold text-[#143f34]">
              Daily OPD Sheet
            </span>
          </div>
          <label className="flex items-center gap-1.5 text-xs font-medium text-[#355348]">
            <Calendar className="h-3.5 w-3.5 text-[#5a7165]" aria-hidden="true" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="min-h-[34px] rounded-lg border border-[#cfc6b2] bg-white px-2.5 text-xs font-semibold text-[#143f34] tabular-nums"
            />
          </label>
          <select
            value={doctorFilter}
            onChange={(e) => setDoctorFilter(e.target.value)}
            aria-label="Filter OPD sheet by doctor"
            className="min-h-[34px] rounded-lg border border-[#cfc6b2] bg-white px-2.5 text-xs font-semibold text-[#143f34]"
          >
            <option value="all">All Doctors</option>
            {doctorOptions.map((doc) => (
              <option key={doc} value={doc}>
                {doc}
              </option>
            ))}
          </select>
          <label className="flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[#355348]">
            <input
              type="checkbox"
              checked={includeCancelled}
              onChange={(e) => setIncludeCancelled(e.target.checked)}
              className="h-3.5 w-3.5 accent-[#155340]"
            />
            Show cancelled
          </label>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={sheetRows.length === 0}
            onClick={() => exportBookingsToCsv(sheetRows, `opd-${selectedDate || 'list'}`)}
            className="inline-flex min-h-[36px] whitespace-nowrap items-center gap-1.5 rounded-lg border border-[#cfc6b2] bg-white px-3 text-xs font-semibold text-[#143f34] hover:bg-[#f4efe2] disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            CSV
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex min-h-[36px] whitespace-nowrap items-center gap-1.5 rounded-lg bg-[#155340] px-4 text-xs font-semibold text-white hover:bg-[#103e32]"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            Print A4 Sheet
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close print preview"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#d6ccb4] bg-white text-[#4f675b] hover:bg-[#f4efe2]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Printable A4 Sheet Area */}
      <div className="print-opd-scroll flex-1 overflow-y-auto bg-[#e8e1d0] p-3 sm:mx-auto sm:w-full sm:max-w-[1100px] sm:rounded-b-2xl sm:border sm:border-t-0 sm:border-[#dfd5be] sm:p-6">
        <article className="print-opd-paper mx-auto min-h-[210mm] w-full max-w-[210mm] rounded-lg border border-[#d8ceb8] bg-white p-6 text-[#143f34] shadow-sm sm:p-8">
          {/* Clinic Letterhead */}
          <header className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-[#143f34] pb-4">
            <div className="flex items-center gap-3">
              <img
                src={CLINIC_ASSETS.logoLight}
                alt={config.clinicName}
                className="h-14 w-14 object-contain"
              />
              <div>
                <h1 className="font-display text-2xl font-bold leading-tight text-[#143f34]">
                  {config.clinicName}
                </h1>
                <p className="mt-0.5 max-w-md text-[11px] leading-snug text-[#4f675b]">
                  {config.addressEn}
                </p>
                <p className="mt-0.5 text-[11px] font-semibold text-[#155340] tabular-nums">
                  Ph: +91 {config.primaryPhone} / +91 {config.secondaryPhone}
                </p>
              </div>
            </div>

            <div className="text-right text-xs">
              <p className="font-bold text-[#143f34]">Daily OPD Patient List</p>
              <p className="mt-0.5 font-semibold text-[#a95512] tabular-nums">
                Date: {selectedDate ? formatDisplayDate(selectedDate) : 'All Dates'}
              </p>
              <p className="mt-0.5 text-[11px] text-[#5a7165] tabular-nums">
                Morning {format12Hour(config.morningStart)}–{format12Hour(config.morningEnd)}
              </p>
              <p className="text-[11px] text-[#5a7165] tabular-nums">
                Evening {format12Hour(config.eveningStart)}–{format12Hour(config.eveningEnd)}
              </p>
            </div>
          </header>

          {/* Compact Summary Metadata Row */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#e5dac2] pb-2.5 text-[11px] text-[#355348] tabular-nums">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span>
                Total: <strong className="text-[#143f34]">{sheetRows.length}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>In-Clinic: {summary.clinicCount}</span>
              <span aria-hidden="true">·</span>
              <span>Online: {summary.onlineCount}</span>
              <span aria-hidden="true">·</span>
              <span>Callback: {summary.callCount}</span>
              <span aria-hidden="true">·</span>
              <span>Completed: {summary.completedCount}</span>
            </div>
            <span className="text-[#5a7165]">
              {doctorFilter === 'all' ? 'All Doctors' : doctorFilter}
            </span>
          </div>

          {/* Printable Table */}
          {sheetRows.length === 0 ? (
            <div className="py-16 text-center text-sm text-[#5a7165]">
              No appointments scheduled for {selectedDate ? formatDisplayDate(selectedDate) : 'this selection'}.
            </div>
          ) : (
            <table className="mt-4 w-full border-collapse text-left text-[11.5px]">
              <thead>
                <tr className="border-b border-[#143f34] bg-[#f4efe2] text-[#143f34]">
                  <th className="w-8 border border-[#d6ccb4] px-2 py-2 text-center font-bold">#</th>
                  <th className="w-24 border border-[#d6ccb4] px-2 py-2 font-bold">Time / Ref</th>
                  <th className="border border-[#d6ccb4] px-2.5 py-2 font-bold">Patient &amp; Mobile</th>
                  <th className="border border-[#d6ccb4] px-2.5 py-2 font-bold">Concern / Details</th>
                  <th className="w-24 border border-[#d6ccb4] px-2 py-2 font-bold">Mode / Status</th>
                  <th className="w-40 border border-[#d6ccb4] px-2.5 py-2 font-bold">Reception / Rx Notes</th>
                </tr>
              </thead>
              <tbody>
                {sheetRows.map((apt, idx) => (
                  <tr key={apt.id} className="break-inside-avoid align-top">
                    <td className="border border-[#d6ccb4] px-2 py-2.5 text-center font-semibold tabular-nums">
                      {idx + 1}
                    </td>
                    <td className="border border-[#d6ccb4] px-2 py-2.5 tabular-nums">
                      <p className="font-bold text-[#143f34]">
                        {apt.slot ? format12Hour(apt.slot) : 'Walk-in'}
                      </p>
                      <p className="text-[10px] text-[#5a7165]">{apt.refCode}</p>
                    </td>
                    <td className="border border-[#d6ccb4] px-2.5 py-2.5">
                      <p className="font-bold text-[#143f34]">{apt.name}</p>
                      <p className="text-[10.5px] text-[#355348] tabular-nums">+91 {apt.phone}</p>
                    </td>
                    <td className="border border-[#d6ccb4] px-2.5 py-2.5 text-[10.5px] leading-snug text-[#355348]">
                      <p className="font-semibold text-[#143f34]">{apt.topic || 'General Consultation'}</p>
                      <p className="mt-0.5 text-[#5a7165]">
                        {[
                          apt.doctorName ? apt.doctorName : null,
                          apt.hasReports ? 'Reports: Yes' : null,
                          apt.doshaResult ? `Dosha: ${apt.doshaResult}` : null,
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                      {apt.notes && (
                        <p className="mt-0.5 italic text-[#4f675b]">“{apt.notes}”</p>
                      )}
                    </td>
                    <td className="border border-[#d6ccb4] px-2 py-2.5 text-[10.5px]">
                      <p className="font-medium text-[#143f34]">{getModeLabel(apt.mode, 'en')}</p>
                      <p className="mt-0.5 capitalize text-[#5a7165]">{apt.status}</p>
                    </td>
                    <td className="border border-[#d6ccb4] px-2.5 py-2.5">
                      <div className="min-h-[34px]" aria-hidden="true" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {/* Footer */}
          <footer className="mt-8 flex items-end justify-between border-t border-[#d6ccb4] pt-3 text-[10.5px] text-[#5a7165]">
            <p className="tabular-nums">
              Printed on {formatISTDateTime(Date.now())}
            </p>
            <div className="w-44 border-t border-[#143f34]/40 pt-1 text-center font-medium text-[#143f34]">
              Reception / Doctor Sign
            </div>
          </footer>
        </article>
      </div>
    </div>
  );
};
