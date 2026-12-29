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

/** Returns today's date in YYYY-MM-DD formatted in Asia/Kolkata (IST). */
export function getTodayIST(now = new Date()): string {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(now);
  } catch {
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
}

export function diffDaysISO(fromISO: string, toISO: string): number {
  const [y1, m1, d1] = fromISO.split('-').map(Number);
  const [y2, m2, d2] = toISO.split('-').map(Number);
  const t1 = Date.UTC(y1, (m1 || 1) - 1, d1 || 1);
  const t2 = Date.UTC(y2, (m2 || 1) - 1, d2 || 1);
  return Math.round((t2 - t1) / 86400000);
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

  const startDate =
    typeof src.startDate === 'string' && ISO_DATE_RE.test(src.startDate)
      ? src.startDate
      : '';
  const endDateRaw =
    typeof src.endDate === 'string' && ISO_DATE_RE.test(src.endDate)
      ? src.endDate
      : startDate;
  if (!startDate || !endDateRaw) return null;

  const [safeStart, safeEnd] =
    endDateRaw < startDate ? [endDateRaw, startDate] : [startDate, endDateRaw];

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
  return out.sort((a, b) => a.startDate.localeCompare(b.startDate));
}

export interface ResolvedFestivalState {
  themeId: FestivalThemeId;
  festivalElements: boolean;
  matchedRule: FestivalScheduleRule | null;
  source: 'schedule' | 'manual';
  bannerOverride: string | null;
}

/**
 * Resolves the effective festival theme for a given YYYY-MM-DD date (defaults to today in IST).
 * When overlapping rules match, picks the shortest/most specific date window first.
 */
export function resolveActiveFestival(
  config: Pick<
    ClinicConfig,
    'festivalTheme' | 'festivalElements' | 'festivalSchedulerEnabled' | 'festivalSchedules'
  >,
  dateISO = getTodayIST()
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

  const rules = sanitizeFestivalSchedules(config.festivalSchedules);
  const matching = rules.filter(
    (r) => r.enabled && r.startDate <= dateISO && dateISO <= r.endDate
  );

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
    const durA = Math.max(0, diffDaysISO(a.startDate, a.endDate));
    const durB = Math.max(0, diffDaysISO(b.startDate, b.endDate));
    if (durA !== durB) return durA - durB;
    return b.startDate.localeCompare(a.startDate);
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

export function getScheduleStatusInfo(
  rule: FestivalScheduleRule,
  todayISO = getTodayIST()
): { status: ScheduleRuleStatus; label: string } {
  if (!rule.enabled) {
    return { status: 'disabled', label: 'Paused' };
  }
  if (todayISO < rule.startDate) {
    const days = diffDaysISO(todayISO, rule.startDate);
    return {
      status: 'upcoming',
      label: days === 1 ? 'Starts tomorrow' : `Starts in ${days} days`,
    };
  }
  if (todayISO > rule.endDate) {
    return { status: 'expired', label: 'Completed' };
  }
  const remaining = diffDaysISO(todayISO, rule.endDate);
  return {
    status: 'active',
    label: remaining === 0 ? 'Active · ends today' : `Active · ${remaining + 1} days left`,
  };
}

export interface FestivalPresetTemplate {
  key: string;
  label: string;
  themeId: Exclude<FestivalThemeId, 'default' | 'custom'>;
  month: number; // 1-12
  day: number;
  endMonth: number;
  endDay: number;
  bannerText: string;
}

export const INDIAN_FESTIVAL_PRESETS: FestivalPresetTemplate[] = [
  {
    key: 'uttarayan',
    label: 'Uttarayan',
    themeId: 'uttarayan',
    month: 1,
    day: 12,
    endMonth: 1,
    endDay: 16,
    bannerText: 'મકરસંક્રાંતિ અને ઉત્તરાયણની હાર્દિક શુભેચ્છાઓ! આરોગ્યમય અને આનંદમય દિવસની કામના.',
  },
  {
    key: 'holi',
    label: 'Holi & Dhuleti',
    themeId: 'holi',
    month: 3,
    day: 1,
    endMonth: 3,
    endDay: 5,
    bannerText: 'હોળી-ધૂળેટીના રંગબેરંગી પર્વની શુભેચ્છાઓ! પ્રાકૃતિક રંગોથી સુરક્ષિત ઉજવણી કરો.',
  },
  {
    key: 'rakshabandhan',
    label: 'Rakshabandhan',
    themeId: 'rakshabandhan',
    month: 8,
    day: 18,
    endMonth: 8,
    endDay: 22,
    bannerText: 'રક્ષાબંધનના પવિત્ર પર્વની સૌ પરિવારજનોને હાર્દિક શુભેચ્છાઓ.',
  },
  {
    key: 'janmashtami',
    label: 'Janmashtami',
    themeId: 'janmashtami',
    month: 8,
    day: 25,
    endMonth: 8,
    endDay: 29,
    bannerText: 'જય શ્રી કૃષ્ણ! જન્માષ્ટમીના પાવન પર્વની આપ સૌને શુભેચ્છાઓ.',
  },
  {
    key: 'navratri',
    label: 'Navratri',
    themeId: 'navratri',
    month: 10,
    day: 10,
    endMonth: 10,
    endDay: 19,
    bannerText: 'નવરાત્રિની હાર્દિક શુભેચ્છાઓ! ઊર્જા, ભક્તિ અને ઉત્તમ સ્વાસ્થ્ય સાથે પર્વ ઉજવો.',
  },
  {
    key: 'diwali',
    label: 'Diwali & New Year',
    themeId: 'diwali',
    month: 10,
    day: 29,
    endMonth: 11,
    endDay: 5,
    bannerText: 'દીપાવલી અને નૂતન વર્ષની આપ સૌને સુખ, શાંતિ અને ઉત્તમ આરોગ્યની શુભેચ્છાઓ!',
  },
  {
    key: 'christmas',
    label: 'Christmas',
    themeId: 'christmas',
    month: 12,
    day: 22,
    endMonth: 12,
    endDay: 26,
    bannerText: 'Merry Christmas! Wishing you warmth, peace, and good health from Sunshine Ayurveda.',
  },
  {
    key: 'new-year',
    label: 'New Year',
    themeId: 'new-year',
    month: 12,
    day: 30,
    endMonth: 1,
    endDay: 3,
    bannerText: 'નવા વર્ષની હાર્દિક શુભેચ્છાઓ! આવતું વર્ષ સૌ માટે તંદુરસ્તી લાવે.',
  },
];

export function buildPresetScheduleRule(
  preset: FestivalPresetTemplate,
  todayISO = getTodayIST()
): FestivalScheduleRule {
  const year = Number(todayISO.slice(0, 4)) || new Date().getFullYear();
  const makeDate = (y: number, m: number, d: number) =>
    `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

  let startYear = year;
  let endYear = preset.endMonth < preset.month ? year + 1 : year;
  let startDate = makeDate(startYear, preset.month, preset.day);
  let endDate = makeDate(endYear, preset.endMonth, preset.endDay);

  if (endDate < todayISO) {
    startYear += 1;
    endYear += 1;
    startDate = makeDate(startYear, preset.month, preset.day);
    endDate = makeDate(endYear, preset.endMonth, preset.endDay);
  }

  return {
    id: `fs-${preset.key}-${startYear}-${Math.random().toString(36).slice(2, 5)}`,
    label: `${preset.label} ${startYear}`,
    themeId: preset.themeId,
    startDate,
    endDate,
    enabled: true,
    showElements: true,
    bannerText: preset.bannerText,
  };
}
