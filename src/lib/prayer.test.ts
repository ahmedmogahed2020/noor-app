import { describe, expect, it } from 'vitest';
import { addDaysKey, localHM, nextPrayer, normalizeTime, parseAladhanDay, previousPrayer, pruneDays, zoneOffset } from './prayer';

const entry = (date: string, iso = true) => {
  const [d, m, y] = date.split('-');
  const t = (hm: string) => (iso ? `${y}-${m}-${d}T${hm}:00+02:00` : `${hm} (EET)`);
  return {
    timings: { Fajr: t('05:10'), Sunrise: t('06:40'), Dhuhr: t('11:50'), Asr: t('14:40'), Maghrib: t('17:00'), Isha: t('18:20') },
    date: { gregorian: { date }, hijri: { day: '25', month: { number: 6 }, year: '1448' } },
    meta: { timezone: 'Africa/Cairo' },
  };
};

describe('prayer parsing', () => {
  it('parses ISO response', () => {
    const d = parseAladhanDay(entry('16-12-2026'));
    expect(d.date).toBe('2026-12-16');
    expect(d.times.fajr).toBe('2026-12-16T05:10:00+02:00');
    expect(localHM(d.times.maghrib)).toBe('17:00');
    expect(d.hijri).toEqual({ day: 25, month: 6, year: 1448 });
  });
  it('parses legacy HH:MM response using the zone offset', () => {
    const d = parseAladhanDay(entry('16-12-2026', false), 'Africa/Cairo');
    expect(d.times.fajr).toBe('2026-12-16T05:10:00+02:00');
  });
  it('respects daylight saving time', () => {
    // مصر تطبق التوقيت الصيفي (+03:00) في يوليو
    expect(zoneOffset('Africa/Cairo', new Date('2026-07-15T12:00:00Z'))).toBe('+03:00');
    expect(zoneOffset('Africa/Cairo', new Date('2026-12-15T12:00:00Z'))).toBe('+02:00');
    expect(normalizeTime('04:20 (EEST)', '2026-07-15', 'Africa/Cairo')).toBe('2026-07-15T04:20:00+03:00');
  });
  it('finds next and previous prayers across days', () => {
    const days = {
      '2026-12-16': parseAladhanDay(entry('16-12-2026')),
      '2026-12-17': parseAladhanDay(entry('17-12-2026')),
    };
    const at = (s: string) => Date.parse(s);
    expect(nextPrayer(days, at('2026-12-16T12:00:00+02:00'))?.key).toBe('asr');
    // الشروق ليس صلاة: بعد الفجر تكون القادمة الظهر
    expect(nextPrayer(days, at('2026-12-16T06:00:00+02:00'))?.key).toBe('dhuhr');
    const n = nextPrayer(days, at('2026-12-16T19:00:00+02:00'));
    expect(n?.key).toBe('fajr');
    expect(n?.date).toBe('2026-12-17');
    expect(previousPrayer(days, at('2026-12-16T19:00:00+02:00'))?.key).toBe('isha');
  });
  it('prunes and shifts date keys', () => {
    expect(addDaysKey('2026-12-31', 1)).toBe('2027-01-01');
    expect(Object.keys(pruneDays({ '2026-12-14': {} as never, '2026-12-16': {} as never }, '2026-12-15'))).toEqual(['2026-12-16']);
  });
});
