/**
 * نظام التنبيهات
 * ------------------------------------------------------------------
 * Android: تنبيهات محلية مجدولة عبر @capacitor/local-notifications
 *   - تُجدول تنبيهات ١٤ يومًا قادمة من المواقيت المحفوظة، ويُعاد الجدولة عند
 *     فتح التطبيق أو تغيير الإعدادات أو تحديث المواقيت.
 *   - allowWhileIdle لضمان عملها في وضع توفير الطاقة (Doze).
 *   - Android 12+: التنبيهات الدقيقة تتطلب صلاحية SCHEDULE_EXACT_ALARM
 *     (يمكن للمستخدم تفعيلها من الإعدادات عبر changeExactNotificationSetting).
 *   - قنوات منفصلة لكل صوت (صوت القناة في Android لا يتغير بعد إنشائها).
 *
 * الويب/PWA: لا يمكن جدولة تنبيهات موثوقة والتطبيق مغلق؛ لذلك نعرض التنبيهات
 * أثناء فتح التطبيق فقط ونوضح ذلك للمستخدم.
 */
import { LocalNotifications, type LocalNotificationSchema } from '@capacitor/local-notifications';
import { minutesWord } from '../lib/arabic';
import { PRAYER_NAMES, SALAH_KEYS, type DayTimings, type SalahKey } from '../lib/prayer';
import { usePrayer } from '../store/prayer';
import { SOUNDS, useSettings, type NotificationSettings, type SoundId } from '../store/settings';
import { asset, isNative } from './platform';

export type PermissionStatus = 'granted' | 'denied' | 'prompt' | 'unsupported';

const DAYS_AHEAD = 14;

interface Planned {
  id: number;
  at: number;
  title: string;
  body: string;
  route: string;
}

const CHANNEL_PREFIX = 'noor_alerts_';
const channelId = (s: SoundId) => `${CHANNEL_PREFIX}${s}`;

// ---------------------------------------------------------------- التخطيط (منطق مشترك)

/** معرف رقمي ثابت لكل تنبيه: YYMMDD * 10 + رقم */
function notifId(dateKey: string, slot: number): number {
  return Number(dateKey.slice(2).replace(/-/g, '')) * 10 + slot;
}

function prayerTexts(k: SalahKey, offset: number) {
  const name = PRAYER_NAMES[k];
  if (offset > 0)
    return { title: `اقترب موعد صلاة ${name}`, body: `يتبقّى ${minutesWord(offset)} على أذان ${name}` };
  return { title: `حان الآن موعد صلاة ${name}`, body: 'حيّ على الصلاة، حيّ على الفلاح' };
}

function atLocalTime(dayOffset: number, hm: string, now: Date): Date {
  const [h, m] = hm.split(':').map(Number);
  const d = new Date(now);
  d.setDate(d.getDate() + dayOffset);
  d.setHours(h, m, 0, 0);
  return d;
}

export function planNotifications(
  cfg: NotificationSettings,
  days: Record<string, DayTimings>,
  now = new Date(),
  daysAhead = DAYS_AHEAD,
): Planned[] {
  const out: Planned[] = [];
  const nowMs = now.getTime();
  const horizon = nowMs + daysAhead * 86_400_000;

  for (const day of Object.values(days)) {
    SALAH_KEYS.forEach((k, i) => {
      const a = cfg.prayers[k];
      if (!a.enabled) return;
      const at = Date.parse(day.times[k]) - a.offset * 60_000;
      if (at <= nowMs + 5000 || at > horizon) return;
      out.push({ id: notifId(day.date, i + 1), at, ...prayerTexts(k, a.offset), route: '/prayer' });
    });
  }

  for (let d = 0; d <= daysAhead; d++) {
    const base = atLocalTime(d, '12:00', now);
    const key = `${base.getFullYear()}-${String(base.getMonth() + 1).padStart(2, '0')}-${String(base.getDate()).padStart(2, '0')}`;
    if (cfg.morning.enabled) {
      const at = atLocalTime(d, cfg.morning.time, now).getTime();
      if (at > nowMs + 5000 && at <= horizon)
        out.push({ id: notifId(key, 7), at, title: 'أذكار الصباح', body: 'ابدأ يومك بذكر الله، أذكار الصباح بانتظارك', route: '/adhkar/morning' });
    }
    if (cfg.evening.enabled) {
      const at = atLocalTime(d, cfg.evening.time, now).getTime();
      if (at > nowMs + 5000 && at <= horizon)
        out.push({ id: notifId(key, 8), at, title: 'أذكار المساء', body: 'حان وقت أذكار المساء، حصّن نفسك بذكر الله', route: '/adhkar/evening' });
    }
  }
  return out.sort((a, b) => a.at - b.at);
}

// ---------------------------------------------------------------- الصلاحيات

export async function getPermission(): Promise<PermissionStatus> {
  if (isNative()) {
    const p = await LocalNotifications.checkPermissions();
    return p.display === 'granted' ? 'granted' : p.display === 'denied' ? 'denied' : 'prompt';
  }
  if (!('Notification' in window)) return 'unsupported';
  return Notification.permission === 'default' ? 'prompt' : (Notification.permission as PermissionStatus);
}

export async function requestPermission(): Promise<PermissionStatus> {
  if (isNative()) {
    const p = await LocalNotifications.requestPermissions();
    return p.display === 'granted' ? 'granted' : 'denied';
  }
  if (!('Notification' in window)) return 'unsupported';
  const r = await Notification.requestPermission();
  return r === 'default' ? 'prompt' : (r as PermissionStatus);
}

/** Android 12+: هل التنبيهات الدقيقة مسموحة؟ */
export async function getExactAlarmStatus(): Promise<'granted' | 'denied' | 'unknown'> {
  if (!isNative()) return 'unknown';
  try {
    const r = await LocalNotifications.checkExactNotificationSetting();
    return r.exact_alarm === 'granted' ? 'granted' : 'denied';
  } catch {
    return 'unknown';
  }
}

export async function openExactAlarmSettings(): Promise<void> {
  if (!isNative()) return;
  try {
    await LocalNotifications.changeExactNotificationSetting();
  } catch {
    /* غير متاح على هذا الإصدار */
  }
}

// ---------------------------------------------------------------- Android

let channelsReady = false;
async function ensureChannels() {
  if (channelsReady) return;
  for (const s of SOUNDS) {
    await LocalNotifications.createChannel({
      id: channelId(s.id),
      name: `تنبيهات نُور – ${s.name}`,
      description: 'تنبيهات مواقيت الصلاة والأذكار',
      importance: s.id === 'silent' ? 3 : 5,
      visibility: 1,
      vibration: true,
      lights: true,
      lightColor: '#D6B56D',
      sound: s.file,
    });
  }
  channelsReady = true;
}

async function syncNative(cfg: NotificationSettings, days: Record<string, DayTimings>) {
  const pending = await LocalNotifications.getPending();
  if (pending.notifications.length)
    await LocalNotifications.cancel({ notifications: pending.notifications.map((n) => ({ id: n.id })) });

  if ((await getPermission()) !== 'granted') return 0;
  await ensureChannels();

  const sound = SOUNDS.find((s) => s.id === cfg.sound);
  const plan = planNotifications(cfg, days);
  const notifications: LocalNotificationSchema[] = plan.map((p) => ({
    id: p.id,
    title: p.title,
    body: p.body,
    largeBody: p.body,
    channelId: channelId(cfg.sound),
    sound: sound?.file,
    smallIcon: 'ic_stat_noor',
    iconColor: '#D6B56D',
    schedule: { at: new Date(p.at), allowWhileIdle: true },
    extra: { route: p.route },
  }));
  // Android يسمح بحد أقصى ~٥٠٠ منبه للتطبيق؛ نحن أقل بكثير (١٤ يومًا × ٧)
  if (notifications.length) await LocalNotifications.schedule({ notifications });
  return notifications.length;
}

// ---------------------------------------------------------------- الويب (أثناء فتح التطبيق)

let webTimers: number[] = [];
let webAudio: HTMLAudioElement | null = null;

async function showWebNotification(p: Planned, soundFile?: string) {
  try {
    const opts: NotificationOptions = {
      body: p.body,
      icon: asset('icons/icon-192.png'),
      badge: asset('icons/icon-192.png'),
      lang: 'ar',
      dir: 'rtl',
      tag: String(p.id),
      data: { route: p.route },
    };
    const reg = 'serviceWorker' in navigator ? await navigator.serviceWorker.getRegistration() : undefined;
    if (reg) await reg.showNotification(p.title, opts);
    else new Notification(p.title, opts);
    if (soundFile) {
      webAudio ??= new Audio();
      webAudio.src = asset(`sounds/${soundFile}`);
      void webAudio.play().catch(() => undefined);
    }
  } catch {
    /* تجاهل */
  }
}

function syncWeb(cfg: NotificationSettings, days: Record<string, DayTimings>) {
  webTimers.forEach((t) => clearTimeout(t));
  webTimers = [];
  if (!('Notification' in window) || Notification.permission !== 'granted') return 0;
  const sound = SOUNDS.find((s) => s.id === cfg.sound);
  const now = Date.now();
  const plan = planNotifications(cfg, days, new Date(now), 1).filter((p) => p.at - now < 24 * 3600 * 1000);
  for (const p of plan) webTimers.push(window.setTimeout(() => void showWebNotification(p, sound?.file), p.at - now));
  return plan.length;
}

// ---------------------------------------------------------------- الواجهة العامة

let syncTimer: number | undefined;

/** إعادة جدولة كل التنبيهات بناءً على الإعدادات والمواقيت الحالية */
export async function syncNotifications(): Promise<number> {
  const cfg = useSettings.getState().notifications;
  const days = usePrayer.getState().days;
  try {
    return isNative() ? await syncNative(cfg, days) : syncWeb(cfg, days);
  } catch (e) {
    console.warn('notification sync failed', e);
    return 0;
  }
}

export function scheduleSync(delay = 600) {
  window.clearTimeout(syncTimer);
  syncTimer = window.setTimeout(() => void syncNotifications(), delay);
}

/** إرسال تنبيه تجريبي بعد ٥ ثوانٍ */
export async function sendTestNotification(): Promise<boolean> {
  const cfg = useSettings.getState().notifications;
  const sound = SOUNDS.find((s) => s.id === cfg.sound);
  const p: Planned = {
    id: 999_999,
    at: Date.now() + 5000,
    title: 'تنبيه تجريبي من نُور',
    body: 'التنبيهات تعمل بشكل صحيح بإذن الله',
    route: '/settings',
  };
  if (isNative()) {
    if ((await getPermission()) !== 'granted') return false;
    await ensureChannels();
    await LocalNotifications.schedule({
      notifications: [
        {
          id: p.id,
          title: p.title,
          body: p.body,
          channelId: channelId(cfg.sound),
          sound: sound?.file,
          smallIcon: 'ic_stat_noor',
          iconColor: '#D6B56D',
          schedule: { at: new Date(p.at), allowWhileIdle: true },
          extra: { route: p.route },
        },
      ],
    });
    return true;
  }
  if (!('Notification' in window) || Notification.permission !== 'granted') return false;
  window.setTimeout(() => void showWebNotification(p, sound?.file), 5000);
  return true;
}

/** فتح الصفحة المناسبة عند الضغط على التنبيه */
export function listenForNotificationTaps(navigate: (route: string) => void) {
  if (isNative()) {
    void LocalNotifications.addListener('localNotificationActionPerformed', (e) => {
      const route = (e.notification.extra as { route?: string } | undefined)?.route;
      if (route) navigate(route);
    });
  } else if ('serviceWorker' in navigator) {
    navigator.serviceWorker.addEventListener('message', (e: MessageEvent<{ route?: string }>) => {
      if (e.data?.route) navigate(e.data.route);
    });
  }
}
