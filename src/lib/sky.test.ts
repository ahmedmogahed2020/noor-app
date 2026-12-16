import { describe, expect, it } from 'vitest';
import { arcPoint, skyState } from './sky';
import type { DayTimings } from './prayer';

const d = '2026-12-16';
const day: DayTimings = {
  date: d,
  times: {
    fajr: `${d}T05:00:00+02:00`, sunrise: `${d}T06:30:00+02:00`, dhuhr: `${d}T12:00:00+02:00`,
    asr: `${d}T15:00:00+02:00`, maghrib: `${d}T17:00:00+02:00`, isha: `${d}T19:00:00+02:00`,
  },
};
const at = (hm: string) => Date.parse(`${d}T${hm}:00+02:00`);

describe('sky state', () => {
  it('detects phases', () => {
    expect(skyState(day, at('03:00')).phase).toBe('night');
    expect(skyState(day, at('05:30')).phase).toBe('dawn');
    expect(skyState(day, at('10:00')).phase).toBe('day');
    expect(skyState(day, at('16:00')).phase).toBe('afternoon');
    expect(skyState(day, at('18:00')).phase).toBe('sunset');
    expect(skyState(day, at('20:00')).phase).toBe('night');
  });
  it('places the sun between prayers proportionally', () => {
    const s = skyState(day, at('12:00'));
    expect(s.sun).toBeCloseTo(s.marks.dhuhr, 5);
    expect(s.marks.fajr).toBeLessThan(s.marks.dhuhr);
    expect(s.marks.isha).toBeCloseTo(0.96, 5);
    expect(skyState(day, at('20:00')).sun).toBeNull();
  });
  it('arc starts on the right (RTL) and peaks in the middle', () => {
    expect(arcPoint(0)[0]).toBeGreaterThan(arcPoint(1)[0]);
    expect(arcPoint(0.5)[1]).toBeLessThan(arcPoint(0)[1]);
  });
});
