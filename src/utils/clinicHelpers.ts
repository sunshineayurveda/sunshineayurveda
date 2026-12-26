import type { AppointmentRecord, ClinicConfig, ConsultationMode, Lang } from '../types';

export interface ClinicStatusResult {
  isOpen: boolean;
  label: Record<Lang, string>;
  nextInfo: Record<Lang, string>;
  currentTimeIST: string;
}

function parseMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + (m || 0);
}

export function getClinicLiveStatus(config: ClinicConfig, now = new Date()): ClinicStatusResult {
  const istString = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(now);

  const [h, m] = istString.split(':').map(Number);
  const currentMins = h * 60 + m;

  const mStart = parseMinutes(config.morningStart);
  const mEnd = parseMinutes(config.morningEnd);
  const eStart = parseMinutes(config.eveningStart);
  const eEnd = parseMinutes(config.eveningEnd);

  const inMorning = currentMins >= mStart && currentMins < mEnd;
  const inEvening = currentMins >= eStart && currentMins < eEnd;

  if (inMorning) {
    return {
      isOpen: true,
      currentTimeIST: istString,
      label: { gu: 'હવે ખુલ્લું છે', en: 'Open Now', hi: 'अभी खुला है' },
      nextInfo: {
        gu: `સવારની OPD · ${config.morningEnd} વાગ્યા સુધી`,
        en: `Morning OPD · Until ${format12Hour(config.morningEnd)}`,
        hi: `सुबह की OPD · ${format12Hour(config.morningEnd)} तक`,
      },
    };
  }

  if (inEvening) {
    return {
      isOpen: true,
      currentTimeIST: istString,
      label: { gu: 'હવે ખુલ્લું છે', en: 'Open Now', hi: 'अभी खुला है' },
      nextInfo: {
        gu: `સાંજની OPD · ${format12Hour(config.eveningEnd)} વાગ્યા સુધી`,
        en: `Evening OPD · Until ${format12Hour(config.eveningEnd)}`,
        hi: `शाम की OPD · ${format12Hour(config.eveningEnd)} तक`,
      },
    };
  }

  if (currentMins < mStart) {
    return {
      isOpen: false,
      currentTimeIST: istString,
      label: { gu: 'હાલ બંધ છે', en: 'Currently Closed', hi: 'अभी बंद है' },
      nextInfo: {
        gu: `આજે સવારે ${format12Hour(config.morningStart)} વાગ્યે ખુલશે`,
        en: `Opens today at ${format12Hour(config.morningStart)}`,
        hi: `आज सुबह ${format12Hour(config.morningStart)} बजे खुलेगा`,
      },
    };
  }

  if (currentMins < eStart) {
    return {
      isOpen: false,
      currentTimeIST: istString,
      label: { gu: 'બપોરનો વિરામ', en: 'Afternoon Break', hi: 'दोपहर का विराम' },
      nextInfo: {
        gu: `આજે બપોરે ${format12Hour(config.eveningStart)} વાગ્યે ખુલશે`,
        en: `Reopens today at ${format12Hour(config.eveningStart)}`,
        hi: `आज दोपहर ${format12Hour(config.eveningStart)} बजे पुनः खुलेगा`,
      },
    };
  }

  return {
    isOpen: false,
    currentTimeIST: istString,
    label: { gu: 'આજની OPD પૂર્ણ', en: 'Closed for Today', hi: 'आज की OPD समाप्त' },
    nextInfo: {
      gu: `આવતીકાલે સવારે ${format12Hour(config.morningStart)} વાગ્યે ખુલશે`,
      en: `Opens tomorrow at ${format12Hour(config.morningStart)}`,
      hi: `कल सुबह ${format12Hour(config.morningStart)} बजे खुलेगा`,
    },
  };
}

export function format12Hour(hhmm: string): string {
  const [hRaw, mRaw] = hhmm.split(':').map(Number);
  const period = hRaw >= 12 ? 'PM' : 'AM';
  const h12 = hRaw % 12 === 0 ? 12 : hRaw % 12;
  return `${h12}:${String(mRaw || 0).padStart(2, '0')} ${period}`;
}

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function generateRefCode(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  const d = new Date();
  return `SA-${String(d.getDate()).padStart(2, '0')}${String(d.getMonth() + 1).padStart(2, '0')}-${num}`;
}

export function getModeLabel(mode: ConsultationMode, lang: Lang): string {
  const map: Record<ConsultationMode, Record<Lang, string>> = {
    clinic: { gu: 'ક્લિનિકમાં મુલાકાત', en: 'In-Clinic Visit', hi: 'क्लिनिक में परामर्श' },
    online: { gu: 'ઑનલાઇન કન્સલ્ટેશન', en: 'Online Consultation', hi: 'ऑनलाइन परामर्श' },
    call: { gu: 'મને કૉલ કરો', en: 'Request Callback', hi: 'मुझे कॉल करें' },
  };
  return map[mode][lang];
}

export function buildWhatsAppBookingUrl(record: AppointmentRecord, lang: Lang): string {
  const lines = [
    lang === 'en'
      ? `Namaste, I would like to request an appointment at Sunshine Ayurveda Clinic.`
      : lang === 'hi'
        ? `नमस्ते, मैं सनशाइन आयुर्वेद क्लिनिक में अपॉइंटमेंट बुक करना चाहता/चाहती हूँ।`
        : `નમસ્તે, સનશાઇન આયુર્વેદા ક્લિનિકમાં મુલાકાત માટે સમય જોઈએ છે.`,
    `Ref: ${record.refCode}`,
    `Name: ${record.name}`,
    `Mobile: ${record.phone}`,
    record.doctorName ? `Doctor: ${record.doctorName}` : '',
    record.topic ? `Topic: ${record.topic}` : '',
    `Mode: ${getModeLabel(record.mode, lang)}`,
    record.date ? `Date: ${record.date}` : '',
    record.slot ? `Time Slot: ${format12Hour(record.slot)}` : '',
    record.hasReports ? 'Previous Reports: Yes' : '',
    record.doshaResult ? `Dosha Self-Check: ${record.doshaResult}` : '',
    record.notes ? `Notes: ${record.notes}` : '',
  ].filter(Boolean);

  return `https://wa.me/91${record.whatsappTarget}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function openWhatsAppUrl(url: string): void {
  const link = document.createElement('a');
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function formatDisplayDate(isoDate: string): string {
  if (!isoDate || !isoDate.includes('-')) return isoDate;
  const [y, m, d] = isoDate.split('-');
  return `${d}/${m}/${y}`;
}

export function downloadCalendarInvite(record: AppointmentRecord, address: string): void {
  const dateCompact = record.date.replace(/-/g, '');
  const [h, m] = (record.slot || '10:00').split(':').map(Number);
  const startStr = `${dateCompact}T${String(h).padStart(2, '0')}${String(m).padStart(2, '0')}00`;
  const endDate = new Date(`${record.date}T${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:00`);
  endDate.setMinutes(endDate.getMinutes() + 30);
  const endStr = `${dateCompact}T${String(endDate.getHours()).padStart(2, '0')}${String(endDate.getMinutes()).padStart(2, '0')}00`;

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Sunshine Ayurveda Clinic//Appointment//EN',
    'BEGIN:VEVENT',
    `UID:${record.refCode}@sunshineayurvedaclinic.local`,
    `DTSTART;TZID=Asia/Kolkata:${startStr}`,
    `DTEND;TZID=Asia/Kolkata:${endStr}`,
    `SUMMARY:Sunshine Ayurveda Appointment (${record.refCode})`,
    `DESCRIPTION:Patient: ${record.name}\\nDoctor: ${record.doctorName || 'Any Available Doctor'}\\nTopic: ${record.topic || 'General Consultation'}\\nFee: ₹100 (Free Nadi Parikshan)`,
    `LOCATION:${address}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `sunshine-ayurveda-${record.refCode}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export interface BmiResult {
  bmi: number;
  categoryKey: 'under' | 'ideal' | 'over' | 'obese';
  color: string;
}

/** Uses Asian-Indian BMI cutoffs (18.5 - 22.9 normal, 23 - 24.9 overweight, >=25 obese) */
export function calculateIndianBmi(heightCm: number, weightKg: number): BmiResult | null {
  if (!heightCm || !weightKg || heightCm < 80 || heightCm > 240 || weightKg < 15 || weightKg > 250) {
    return null;
  }
  const hM = heightCm / 100;
  const bmi = Number((weightKg / (hM * hM)).toFixed(1));
  if (bmi < 18.5) return { bmi, categoryKey: 'under', color: '#3b6ea5' };
  if (bmi < 23) return { bmi, categoryKey: 'ideal', color: '#155340' };
  if (bmi < 25) return { bmi, categoryKey: 'over', color: '#b86814' };
  return { bmi, categoryKey: 'obese', color: '#a23b26' };
}

export function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function saveToStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}
