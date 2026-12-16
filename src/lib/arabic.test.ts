import { describe, expect, it } from 'vitest';
import { formatCountdown, formatDurationWords, formatTime12, hijriPartsOffline, timesWord, toArabicDigits } from './arabic';

describe('arabic helpers', () => {
  it('converts digits', () => {
    expect(toArabicDigits(2026)).toBe('٢٠٢٦');
    expect(toArabicDigits('12:05')).toBe('١٢:٠٥');
  });
  it('formats 12h time', () => {
    expect(formatTime12('04:32')).toBe('٤:٣٢ ص');
    expect(formatTime12('16:05')).toBe('٤:٠٥ م');
    expect(formatTime12('00:10')).toBe('١٢:١٠ ص');
    expect(formatTime12('12:00')).toBe('١٢:٠٠ م');
  });
  it('formats countdown', () => {
    expect(formatCountdown(3_725_000)).toBe('٠١:٠٢:٠٥');
    expect(formatCountdown(-5)).toBe('٠٠:٠٠:٠٠');
  });
  it('uses correct Arabic count forms', () => {
    expect(timesWord(1)).toBe('مرة واحدة');
    expect(timesWord(2)).toBe('مرتان');
    expect(timesWord(3)).toBe('٣ مرات');
    expect(timesWord(33)).toBe('٣٣ مرة');
    expect(timesWord(100)).toBe('١٠٠ مرة');
    expect(formatDurationWords(2 * 3600_000 + 15 * 60_000)).toBe('ساعتان و١٥ دقيقة');
  });
  it('computes hijri date offline (Umm al-Qura)', () => {
    // ١ رمضان ١٤٤٧ هـ يوافق ١٨ فبراير ٢٠٢٦ في تقويم أم القرى
    const h = hijriPartsOffline(new Date('2026-02-18T12:00:00Z'));
    expect(h).toEqual({ day: 1, month: 9, year: 1447 });
  });
});
