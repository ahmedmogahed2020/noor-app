import { describe, expect, it, vi } from 'vitest';

vi.mock('@capacitor/local-notifications', () => ({ LocalNotifications: {} }));
vi.mock('./platform', () => ({ isNative: () => false, asset: (p: string) => p }));

const { planNotifications } = await import('./notifications');
const { DEFAULT_NOTIFICATIONS } = await import('../store/settings');

const day = (date: string) => ({
  date,
  times: {
    fajr: `${date}T05:10:00+02:00`,
    sunrise: `${date}T06:40:00+02:00`,
    dhuhr: `${date}T11:50:00+02:00`,
    asr: `${date}T14:40:00+02:00`,
    maghrib: `${date}T17:00:00+02:00`,
    isha: `${date}T18:20:00+02:00`,
  },
});

describe('notification planning', () => {
  const days = { '2026-12-16': day('2026-12-16'), '2026-12-17': day('2026-12-17') };
  const now = new Date('2026-12-16T12:00:00+02:00');

  it('plans only future prayers with Arabic titles', () => {
    const plan = planNotifications(DEFAULT_NOTIFICATIONS, days, now, 2).filter((p) => p.route === '/prayer');
    expect(plan.map((p) => p.title)).toEqual([
      'حان الآن موعد صلاة العصر',
      'حان الآن موعد صلاة المغرب',
      'حان الآن موعد صلاة العشاء',
      'حان الآن موعد صلاة الفجر',
      'حان الآن موعد صلاة الظهر',
      'حان الآن موعد صلاة العصر',
      'حان الآن موعد صلاة المغرب',
      'حان الآن موعد صلاة العشاء',
    ]);
    expect(new Set(plan.map((p) => p.id)).size).toBe(plan.length);
  });

  it('honours offsets and disabled prayers', () => {
    const cfg = structuredClone(DEFAULT_NOTIFICATIONS);
    cfg.prayers.asr = { enabled: true, offset: 15 };
    cfg.prayers.maghrib.enabled = false;
    const plan = planNotifications(cfg, days, now, 1).filter((p) => p.route === '/prayer');
    expect(plan[0].at).toBe(Date.parse('2026-12-16T14:25:00+02:00'));
    expect(plan[0].body).toBe('يتبقّى ١٥ دقيقة على أذان العصر');
    expect(plan.some((p) => p.title.includes('المغرب'))).toBe(false);
  });

  it('schedules daily adhkar reminders', () => {
    const plan = planNotifications(DEFAULT_NOTIFICATIONS, {}, now, 3);
    expect(plan.filter((p) => p.route === '/adhkar/morning')).toHaveLength(3);
    expect(plan.filter((p) => p.route === '/adhkar/evening').length).toBeGreaterThanOrEqual(3);
  });
});
