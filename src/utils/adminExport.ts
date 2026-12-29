import type { ActivityLogEntry, AppointmentRecord } from '../types';
import { format12Hour, formatDisplayDate, getModeLabel } from './clinicHelpers';

function escapeCsvCell(raw: string | number | boolean | undefined | null): string {
  const str = String(raw ?? '');
  // Neutralize spreadsheet formula injection for untrusted text fields
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  if (/[",\r\n]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

function triggerCsvDownload(csvBody: string, filename: string): void {
  // Prepend UTF-8 BOM so Gujarati and Hindi characters render properly in Excel
  const blob = new Blob([`\uFEFF${csvBody}`], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function formatISTDateTime(millis: number): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(new Date(millis));
  } catch {
    return new Date(millis).toLocaleString();
  }
}

export function formatISTShortTime(millis: number): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(new Date(millis));
  } catch {
    return new Date(millis).toLocaleString();
  }
}

export function exportBookingsToCsv(
  appointments: AppointmentRecord[],
  filenamePrefix = 'sunshine-ayurveda-bookings'
): void {
  const headers = [
    'Ref Code',
    'Date',
    'Time Slot',
    'Patient Name',
    'Mobile',
    'Doctor',
    'Topic',
    'Mode',
    'Status',
    'Previous Reports',
    'Dosha Result',
    'Notes',
    'Booked On (IST)',
  ];

  const rows = appointments.map((apt) => [
    apt.refCode,
    formatDisplayDate(apt.date),
    apt.slot ? format12Hour(apt.slot) : '-',
    apt.name,
    `+91 ${apt.phone}`,
    apt.doctorName || '-',
    apt.topic || '-',
    getModeLabel(apt.mode, 'en'),
    apt.status,
    apt.hasReports ? 'Yes' : 'No',
    apt.doshaResult || '-',
    apt.notes || '',
    formatISTDateTime(apt.createdAt),
  ]);

  const lines = [headers, ...rows].map((row) =>
    row.map((cell) => escapeCsvCell(cell)).join(',')
  );
  const stamp = new Date().toISOString().slice(0, 10);
  triggerCsvDownload(lines.join('\r\n'), `${filenamePrefix}-${stamp}.csv`);
}

export function exportActivityLogsToCsv(logs: ActivityLogEntry[]): void {
  const headers = ['Date & Time (IST)', 'Admin Email', 'Category', 'Action', 'Target', 'Summary'];
  const rows = logs.map((entry) => [
    formatISTDateTime(entry.createdAt),
    entry.actorEmail,
    entry.category,
    entry.action,
    entry.targetLabel,
    entry.summary,
  ]);
  const lines = [headers, ...rows].map((row) =>
    row.map((cell) => escapeCsvCell(cell)).join(',')
  );
  const stamp = new Date().toISOString().slice(0, 10);
  triggerCsvDownload(lines.join('\r\n'), `sunshine-ayurveda-activity-log-${stamp}.csv`);
}
