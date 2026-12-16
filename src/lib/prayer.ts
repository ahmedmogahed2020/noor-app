/** منطق مواقيت الصلاة: تحليل استجابة AlAdhan وحساب الصلاة القادمة */
import { dateKeyInZone } from './arabic';

export type PrayerKey = 'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';
export type SalahKey = Exclude<PrayerKey, 'sunrise'>;

export const PRAYER_KEYS: PrayerKey[] = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];
export const SALAH_KEYS: SalahKey[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

export const PRAYER_NAMES: Record<PrayerKey, string> = {
  fajr: 'الفجر',
  sunrise: 'الشروق',
  dhuhr: 'الظهر',
  asr: 'العصر',
  maghrib: 'المغرب',
  isha: 'العشاء',
};

const API_KEYS: Record<PrayerKey, string> = {
  fajr: 'Fajr',
  sunrise: 'Sunrise',
  dhuhr: 'Dhuhr',
  asr: 'Asr',
  maghrib: 'Maghrib',
  isha: 'Isha',
};

export interface DayTimings {
  /** YYYY-MM-DD بتوقيت الموقع */
  date: string;
  /** أوقات ISO 8601 متضمنة فرق التوقيت (تراعي التوقيت الصيفي) */
  times: Record<PrayerKey, string>;
  hijri?: { day: number; month: number; year: number };
}

interface AladhanDay {
  timings: Record<string, string>;
  date: {
    gregorian: { date: string };
    hijri?: { day: string; month: { number: number }; year: string };
  };
  meta?: { timezone?: string };
}

/** الحصول على فرق التوقيت لمنطقة زمنية في لحظة معينة بصيغة +02:00 */
export function zoneOffset(timeZone: string, at: Date): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
  }).formatToParts(at);
  const g = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  const asUTC = Date.UTC(g('year'), g('month') - 1, g('day'), g('hour'), g('minute'), g('second'));
  const diffMin = Math.round((asUTC - at.getTime()) / 60000);
  const sign = diffMin >= 0 ? '+' : '-';
  const abs = Math.abs(diffMin);
  return `${sign}${String(Math.floor(abs / 60)).padStart(2, '0')}:${String(abs % 60).padStart(2, '0')}`;
}

/** يحوّل قيمة وقت من AlAdhan إلى ISO كامل. يدعم صيغة ISO وصيغة "05:10 (EET)". */
export function normalizeTime(raw: string, dateKey: string, timeZone?: string): string {
  const token = raw.trim().split(' ')[0];
  if (token.includes('T')) return token;
  const [h, m] = token.split(':');
  const local = `${dateKey}T${h.padStart(2, '0')}:${m.padStart(2, '0')}:00`;
  const offset = timeZone ? zoneOffset(timeZone, new Date(`${local}Z`)) : '+00:00';
  return `${local}${offset}`;
}

export function parseAladhanDay(entry: AladhanDay, timeZone?: string): DayTimings {
  const [dd, mm, yyyy] = entry.date.gregorian.date.split('-');
  const date = `${yyyy}-${mm}-${dd}`;
  const times = {} as Record<PrayerKey, string>;
  for (const k of PRAYER_KEYS) {
    const raw = entry.timings[API_KEYS[k]];
    if (!raw) throw new Error(`missing ${k}`);
    times[k] = normalizeTime(raw, date, timeZone ?? entry.meta?.timezone);
  }
  const h = entry.date.hijri;
  return {
    date,
    times,
    hijri: h ? { day: Number(h.day), month: h.month.number, year: Number(h.year) } : undefined,
  };
}

/** "HH:MM" بتوقيت الموقع مباشرةً من نص ISO */
export function localHM(iso: string): string {
  return iso.slice(11, 16);
}

export interface PrayerInstant {
  key: PrayerKey;
  date: string;
  at: number;
}

/** كل الأوقات القادمة مرتبة زمنيًا */
export function upcoming(days: Record<string, DayTimings>, now: number, keys: PrayerKey[] = SALAH_KEYS): PrayerInstant[] {
  const out: PrayerInstant[] = [];
  for (const d of Object.values(days)) {
    for (const k of keys) {
      const at = Date.parse(d.times[k]);
      if (at > now) out.push({ key: k, date: d.date, at });
    }
  }
  return out.sort((a, b) => a.at - b.at);
}

export function nextPrayer(days: Record<string, DayTimings>, now: number): PrayerInstant | undefined {
  return upcoming(days, now)[0];
}

/** آخر صلاة دخل وقتها (لحساب نسبة التقدم نحو الصلاة القادمة) */
export function previousPrayer(days: Record<string, DayTimings>, now: number): PrayerInstant | undefined {
  let best: PrayerInstant | undefined;
  for (const d of Object.values(days)) {
    for (const k of SALAH_KEYS) {
      const at = Date.parse(d.times[k]);
      if (at <= now && (!best || at > best.at)) best = { key: k, date: d.date, at };
    }
  }
  return best;
}

export function todayKey(timeZone?: string, now = new Date()): string {
  return dateKeyInZone(now, timeZone);
}

/** يحذف الأيام الأقدم من أمس */
export function pruneDays(days: Record<string, DayTimings>, keepFrom: string): Record<string, DayTimings> {
  return Object.fromEntries(Object.entries(days).filter(([k]) => k >= keepFrom));
}

export function addDaysKey(key: string, n: number): string {
  const d = new Date(`${key}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
