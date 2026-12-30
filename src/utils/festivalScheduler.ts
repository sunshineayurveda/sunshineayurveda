import type {
  ClinicConfig,
  FestivalScheduleRule,
  FestivalThemeId,
} from '../types';

export const SCHEDULABLE_THEME_IDS: Exclude<FestivalThemeId, 'default'>[] = [
  'uttarayan',
  'holi',
  'rakshabandhan',
  'janmashtami',
  'navratri',
  'diwali',
  'christmas',
  'new-year',
  'custom',
];

const ISO_DATE_RE = /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/;
const ISO_DATETIME_RE = /^[0-9]{4}-[0-9]{2}-[0-9]{2}T([01][0-9]|2[0-3]):[0-5][0-9]$/;

export function isValidScheduleDateTime(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    (ISO_DATETIME_RE.test(value) || ISO_DATE_RE.test(value))
  );
}

/** Returns current date & time in YYYY-MM-DDTHH:mm formatted in Asia/Kolkata (IST). */
export function getNowDateTimeIST(now = new Date()): string {
  try {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(now);

    const getPart = (type: Intl.DateTimeFormatPartTypes) =>
      parts.find((p) => p.type === type)?.value || '00';

    const year = getPart('year');
    const month = getPart('month');
    const day = getPart('day');
    const rawHour = getPart('hour');
    const hour = rawHour === '24' ? '00' : rawHour;
    const minute = getPart('minute');
    return `${year}-${month}-${day}T${hour}:${minute}`;
  } catch {
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    return `${y}-${m}-${d}T${hh}:${mm}`;
  }
}

/** Returns today's date in YYYY-MM-DD formatted in Asia/Kolkata (IST). */
export function getTodayIST(now = new Date()): string {
  return getNowDateTimeIST(now).slice(0, 10);
}

/** Normalizes YYYY-MM-DD or YYYY-MM-DDTHH:mm into comparable YYYY-MM-DDTHH:mm. */
export function normalizeScheduleDateTime(
  value: string,
  boundary: 'start' | 'end' = 'start'
): string {
  if (ISO_DATETIME_RE.test(value)) return value;
  if (ISO_DATE_RE.test(value)) {
    return boundary === 'start' ? `${value}T00:00` : `${value}T23:59`;
  }
  return '';
}

export function parseScheduleDateTimeMs(
  value: string,
  boundary: 'start' | 'end' = 'start'
): number {
  const norm = normalizeScheduleDateTime(value, boundary);
  if (!norm) return 0;
  const [datePart, timePart] = norm.split('T');
  const [y, m, d] = datePart.split('-').map(Number);
  const [hh, mm] = timePart.split(':').map(Number);
  // IST is UTC+05:30; consistent offset works for all duration & comparison math
  return Date.UTC(y, (m || 1) - 1, d || 1, hh || 0, mm || 0) - 330 * 60 * 1000;
}

export function formatScheduleDateTime(
  value: string,
  boundary: 'start' | 'end' = 'start'
): string {
  const norm = normalizeScheduleDateTime(value, boundary);
  if (!norm) return value;
  const [datePart, timePart] = norm.split('T');
  const [y, m, d] = datePart.split('-');
  const [hRaw, mRaw] = timePart.split(':').map(Number);
  const period = hRaw >= 12 ? 'PM' : 'AM';
  const h12 = hRaw % 12 === 0 ? 12 : hRaw % 12;
  return `${d}/${m}/${y} · ${h12}:${String(mRaw || 0).padStart(2, '0')} ${period}`;
}

export function sanitizeFestivalScheduleRule(raw: unknown): FestivalScheduleRule | null {
  if (!raw || typeof raw !== 'object') return null;
  const src = raw as Partial<FestivalScheduleRule>;
  const themeId =
    typeof src.themeId === 'string' &&
    SCHEDULABLE_THEME_IDS.includes(src.themeId as Exclude<FestivalThemeId, 'default'>)
      ? (src.themeId as Exclude<FestivalThemeId, 'default'>)
      : null;
  if (!themeId) return null;

  const startRaw = isValidScheduleDateTime(src.startDate) ? src.startDate : '';
  const endRaw = isValidScheduleDateTime(src.endDate) ? src.endDate : startRaw;
  if (!startRaw || !endRaw) return null;

  const normStart = normalizeScheduleDateTime(startRaw, 'start');
  const normEnd = normalizeScheduleDateTime(endRaw, 'end');
  const [safeStart, safeEnd] =
    normEnd < normStart ? [endRaw, startRaw] : [startRaw, endRaw];

  const idClean =
    (typeof src.id === 'string' ? src.id : `fs-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`)
      .replace(/[^a-zA-Z0-9_-]/g, '')
      .slice(0, 64) || `fs-${Date.now()}`;

  const label =
    (typeof src.label === 'string' ? src.label.trim() : '').slice(0, 60) ||
    themeId.charAt(0).toUpperCase() + themeId.slice(1);

  return {
    id: idClean,
    label,
    themeId,
    startDate: safeStart,
    endDate: safeEnd,
    enabled: src.enabled !== false,
    showElements: src.showElements !== false,
    bannerText: (typeof src.bannerText === 'string' ? src.bannerText.trim() : '').slice(0, 240),
  };
}

export function sanitizeFestivalSchedules(raw: unknown): FestivalScheduleRule[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: FestivalScheduleRule[] = [];
  for (const item of raw) {
    if (out.length >= 20) break;
    const clean = sanitizeFestivalScheduleRule(item);
    if (!clean || seen.has(clean.id)) continue;
    seen.add(clean.id);
    out.push(clean);
  }
  return out.sort((a, b) =>
    normalizeScheduleDateTime(a.startDate, 'start').localeCompare(
      normalizeScheduleDateTime(b.startDate, 'start')
    )
  );
}

export interface ResolvedFestivalState {
  themeId: FestivalThemeId;
  festivalElements: boolean;
  matchedRule: FestivalScheduleRule | null;
  source: 'schedule' | 'manual';
  bannerOverride: string | null;
}

/**
 * Resolves the effective festival theme for a given IST date-time (YYYY-MM-DDTHH:mm).
 * When overlapping rules match, picks the shortest/most specific window first.
 */
export function resolveActiveFestival(
  config: Pick<
    ClinicConfig,
    'festivalTheme' | 'festivalElements' | 'festivalSchedulerEnabled' | 'festivalSchedules'
  >,
  nowIST = getNowDateTimeIST()
): ResolvedFestivalState {
  const manualTheme: FestivalThemeId = config.festivalTheme || 'default';
  const manualElements = config.festivalElements ?? true;

  if (config.festivalSchedulerEnabled === false) {
    return {
      themeId: manualTheme,
      festivalElements: manualElements,
      matchedRule: null,
      source: 'manual',
      bannerOverride: null,
    };
  }

  const compareAt = ISO_DATE_RE.test(nowIST) ? `${nowIST}T12:00` : nowIST;
  const rules = sanitizeFestivalSchedules(config.festivalSchedules);
  const matching = rules.filter((r) => {
    if (!r.enabled) return false;
    const startNorm = normalizeScheduleDateTime(r.startDate, 'start');
    const endNorm = normalizeScheduleDateTime(r.endDate, 'end');
    return startNorm <= compareAt && compareAt <= endNorm;
  });

  if (matching.length === 0) {
    return {
      themeId: manualTheme,
      festivalElements: manualElements,
      matchedRule: null,
      source: 'manual',
      bannerOverride: null,
    };
  }

  const picked = [...matching].sort((a, b) => {
    const durA = Math.max(
      0,
      parseScheduleDateTimeMs(a.endDate, 'end') -
        parseScheduleDateTimeMs(a.startDate, 'start')
    );
    const durB = Math.max(
      0,
      parseScheduleDateTimeMs(b.endDate, 'end') -
        parseScheduleDateTimeMs(b.startDate, 'start')
    );
    if (durA !== durB) return durA - durB;
    return normalizeScheduleDateTime(b.startDate, 'start').localeCompare(
      normalizeScheduleDateTime(a.startDate, 'start')
    );
  })[0];

  return {
    themeId: picked.themeId,
    festivalElements: picked.showElements,
    matchedRule: picked,
    source: 'schedule',
    bannerOverride: picked.bannerText ? picked.bannerText : null,
  };
}

export type ScheduleRuleStatus = 'active' | 'upcoming' | 'expired' | 'disabled';

function formatRelativeDuration(totalMins: number): string {
  if (totalMins <= 1) return '1 min';
  if (totalMins < 60) return `${totalMins} mins`;
  const hours = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  if (hours < 24) {
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  }
  const days = Math.ceil(totalMins / (60 * 24));
  return days === 1 ? '1 day' : `${days} days`;
}

export function getScheduleStatusInfo(
  rule: FestivalScheduleRule,
  nowIST = getNowDateTimeIST()
): { status: ScheduleRuleStatus; label: string } {
  if (!rule.enabled) {
    return { status: 'disabled', label: 'Paused' };
  }
  const nowMs = parseScheduleDateTimeMs(nowIST, 'start');
  const startMs = parseScheduleDateTimeMs(rule.startDate, 'start');
  const endMs = parseScheduleDateTimeMs(rule.endDate, 'end');

  if (nowMs < startMs) {
    const minsUntil = Math.max(1, Math.round((startMs - nowMs) / 60000));
    return {
      status: 'upcoming',
      label: `Starts in ${formatRelativeDuration(minsUntil)}`,
    };
  }
  if (nowMs > endMs) {
    return { status: 'expired', label: 'Completed' };
  }
  const minsLeft = Math.max(0, Math.round((endMs - nowMs) / 60000));
  return {
    status: 'active',
    label:
      minsLeft === 0
        ? 'Active · ends now'
        : `Active · ${formatRelativeDuration(minsLeft)} left`,
  };
}
