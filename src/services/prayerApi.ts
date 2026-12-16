/**
 * جلب مواقيت الصلاة من AlAdhan API (https://aladhan.com/prayer-times-api)
 * - يُجلب الشهر الحالي والشهر التالي دفعة واحدة ويُحفظان محليًا للعمل دون إنترنت.
 * - iso8601=true يجعل الأوقات متضمنة فرق التوقيت المحلي (بما فيه التوقيت الصيفي).
 */
import { addDaysKey, parseAladhanDay, pruneDays, todayKey, type DayTimings } from '../lib/prayer';
import { settingsKey, usePrayer } from '../store/prayer';

const API = 'https://api.aladhan.com/v1';

export class PrayerFetchError extends Error {}

interface CalendarResponse {
  code: number;
  status: string;
  data: Array<Parameters<typeof parseAladhanDay>[0] & { meta: { timezone: string } }>;
}

async function fetchMonth(
  year: number,
  month: number,
  p: { lat: number; lng: number; method: number; school: number },
  signal?: AbortSignal,
) {
  const qs = new URLSearchParams({
    latitude: String(p.lat),
    longitude: String(p.lng),
    method: String(p.method),
    school: String(p.school),
    iso8601: 'true',
  });
  let res: Response;
  try {
    res = await fetch(`${API}/calendar/${year}/${month}?${qs}`, { signal });
  } catch {
    throw new PrayerFetchError('تعذّر الاتصال بالخادم. تحقق من اتصالك بالإنترنت.');
  }
  if (!res.ok) throw new PrayerFetchError('حدث خطأ أثناء جلب المواقيت، حاول مرة أخرى لاحقًا.');
  const json = (await res.json()) as CalendarResponse;
  if (json.code !== 200 || !Array.isArray(json.data)) throw new PrayerFetchError('استجابة غير متوقعة من خادم المواقيت.');
  const timezone = json.data[0]?.meta?.timezone;
  const days: Record<string, DayTimings> = {};
  for (const entry of json.data) {
    const d = parseAladhanDay(entry, timezone);
    days[d.date] = d;
  }
  return { days, timezone };
}

let inflight: Promise<void> | null = null;

/** يحدّث المواقيت إن لزم (أو دائمًا عند force) */
export function refreshPrayerTimes(force = false): Promise<void> {
  if (inflight) return inflight;
  const s = usePrayer.getState();
  const key = settingsKey(s);
  const today = todayKey(s.timezone);
  const stale =
    force ||
    s.dataKey !== key ||
    !s.days[today] ||
    !s.days[addDaysKey(today, 7)] ||
    !s.lastUpdated ||
    Date.now() - s.lastUpdated > 24 * 3600 * 1000;
  if (!stale) return Promise.resolve();

  inflight = (async () => {
    s.setStatus('loading');
    try {
      const now = new Date();
      const y = now.getFullYear();
      const m = now.getMonth() + 1;
      const next = m === 12 ? { y: y + 1, m: 1 } : { y, m: m + 1 };
      const params = { lat: s.location.lat, lng: s.location.lng, method: s.method, school: s.school };
      const [a, b] = await Promise.all([fetchMonth(y, m, params), fetchMonth(next.y, next.m, params)]);
      const tz = a.timezone ?? b.timezone ?? s.timezone;
      // إذا تغيّرت الإعدادات أثناء الجلب نتجاهل النتيجة
      if (settingsKey(usePrayer.getState()) !== key) return;
      const merged = pruneDays({ ...a.days, ...b.days }, addDaysKey(todayKey(tz), -1));
      usePrayer.getState().setData({ days: merged, timezone: tz, dataKey: key });
    } catch (e) {
      const msg = e instanceof PrayerFetchError ? e.message : 'حدث خطأ غير متوقع أثناء تحديث المواقيت.';
      usePrayer.getState().setStatus('error', msg);
    } finally {
      inflight = null;
    }
  })();
  return inflight;
}
