/** حالة السماء في الواجهة: المرحلة اللونية وموضع الشمس على قوس الصلوات */
import { SALAH_KEYS, type DayTimings, type SalahKey } from './prayer';

export type SkyPhase = 'night' | 'dawn' | 'day' | 'afternoon' | 'sunset';

export interface SkyState {
  phase: SkyPhase;
  /** موضع الشمس على القوس (٠ = الفجر، ١ = العشاء)؛ null ليلًا */
  sun: number | null;
  /** مواضع الصلوات الخمس على القوس */
  marks: Record<SalahKey, number>;
}

const EVEN: Record<SalahKey, number> = { fajr: 0.04, dhuhr: 0.36, asr: 0.6, maghrib: 0.82, isha: 0.96 };

export function skyState(day: DayTimings | undefined, now: number): SkyState {
  if (!day) return { phase: 'night', sun: null, marks: EVEN };
  const T = (k: keyof DayTimings['times']) => Date.parse(day.times[k]);
  const f = T('fajr');
  const i = T('isha');
  const span = i - f;
  // مواضع متناسبة مع الزمن، مع هامش بسيط عند الطرفين
  const pos = (ms: number) => 0.04 + 0.92 * Math.min(1, Math.max(0, (ms - f) / span));
  const marks = Object.fromEntries(SALAH_KEYS.map((k) => [k, pos(T(k))])) as Record<SalahKey, number>;
  let phase: SkyPhase;
  if (now < f || now >= i) phase = 'night';
  else if (now < T('sunrise')) phase = 'dawn';
  else if (now < T('asr')) phase = 'day';
  else if (now < T('maghrib')) phase = 'afternoon';
  else phase = 'sunset';
  return { phase, sun: phase === 'night' ? null : pos(now), marks };
}

/** تدرجات السماء لكل مرحلة (من الأعلى إلى الأفق) – داكنة دائمًا لوضوح النص الفاتح */
export const SKY_GRADIENTS: Record<SkyPhase, string> = {
  night: 'linear-gradient(180deg,#060B16 0%,#0B1526 45%,#132341 80%,#1B2C47 100%)',
  dawn: 'linear-gradient(180deg,#0C1730 0%,#26305A 45%,#6B4E72 78%,#C98A6A 100%)',
  day: 'linear-gradient(180deg,#0F2140 0%,#1F3C66 45%,#3E628C 78%,#9DA6A0 100%)',
  afternoon: 'linear-gradient(180deg,#0E1A30 0%,#1D2E4E 45%,#5A4E5C 78%,#B88A58 100%)',
  sunset: 'linear-gradient(180deg,#0B1428 0%,#2E2A4C 45%,#7E4A50 78%,#D0823F 100%)',
};

/** نقطة على القوس (إحداثيات في مربع ٣٩٠×٢٢٠، الفجر يمينًا) */
export function arcPoint(t: number, w = 390, h = 220): [number, number] {
  const a = Math.PI * t; // ٠ يمينًا → π يسارًا
  const cx = w / 2;
  const rx = w / 2 - 28;
  const ry = h - 40;
  return [cx + rx * Math.cos(a), h - 10 - ry * Math.sin(a)];
}
