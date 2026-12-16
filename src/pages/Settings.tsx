import { motion } from 'framer-motion';
import {
  AlarmClock,
  BatteryCharging,
  Bell,
  BellRing,
  BookOpen,
  Database,
  Headphones,
  Info,
  MapPin,
  Moon,
  Music2,
  Play,
  RotateCcw,
  Sun,
  Trash2,
  Type,
  Vibrate,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router';
import { ConfirmDialog, Row, SectionTitle, Segmented, Select, Toggle } from '../components/controls';
import { itemVariants, Page } from '../components/Page';
import { toast } from '../components/Toast';
import { methodName } from '../data/methods';
import { QURAN_TEXT_SOURCE } from '../data/quran';
import { formatTime12, minutesWord, toArabicDigits } from '../lib/arabic';
import { PRAYER_NAMES, SALAH_KEYS } from '../lib/prayer';
import { playSoundPreview } from '../services/feedback';
import {
  getExactAlarmStatus,
  getPermission,
  openExactAlarmSettings,
  requestPermission,
  sendTestNotification,
  syncNotifications,
  type PermissionStatus,
} from '../services/notifications';
import { isNative } from '../services/platform';
import { usePrayer } from '../store/prayer';
import { useProgress } from '../store/progress';
import { RECITERS, SOUNDS, useSettings } from '../store/settings';

const OFFSETS = [0, 5, 10, 15, 20, 30];

function Card({ children }: { children: React.ReactNode }) {
  return (
    <motion.div variants={itemVariants} className="card divide-y divide-[var(--line-2)] px-4">
      {children}
    </motion.div>
  );
}

function NotificationsSection() {
  const n = useSettings((s) => s.notifications);
  const { setPrayerAlert, setReminder, setSound } = useSettings.getState();
  const [perm, setPerm] = useState<PermissionStatus>('prompt');
  const [exact, setExact] = useState<'granted' | 'denied' | 'unknown'>('unknown');
  const native = isNative();

  const refreshStatus = useCallback(async () => {
    setPerm(await getPermission());
    setExact(await getExactAlarmStatus());
  }, []);

  useEffect(() => {
    void refreshStatus();
    const onVis = () => document.visibilityState === 'visible' && void refreshStatus();
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [refreshStatus]);

  const enable = async () => {
    const r = await requestPermission();
    setPerm(r);
    if (r === 'granted') {
      const count = await syncNotifications();
      toast(count ? `تم تفعيل التنبيهات وجدولة ${toArabicDigits(count)} تنبيهًا` : 'تم تفعيل التنبيهات');
    } else if (r === 'denied') toast('تم رفض الإذن. يمكنك تفعيله من إعدادات الجهاز.');
    else if (r === 'unsupported') toast('هذا المتصفح لا يدعم التنبيهات.');
  };

  const test = async () => {
    const ok = await sendTestNotification();
    toast(ok ? 'سيصلك تنبيه تجريبي خلال ٥ ثوانٍ' : 'فعّل إذن التنبيهات أولًا');
  };

  const permText: Record<PermissionStatus, string> = {
    granted: 'مفعّلة',
    denied: 'مرفوضة – فعّلها من إعدادات الجهاز',
    prompt: 'لم يُمنح الإذن بعد',
    unsupported: 'غير مدعومة في هذا المتصفح',
  };

  return (
    <>
      <SectionTitle>التنبيهات</SectionTitle>
      <Card>
        <Row title="إذن الإشعارات" hint={permText[perm]} icon={<BellRing size={18} />}>
          {perm !== 'granted' && perm !== 'unsupported' && (
            <button onClick={enable} className="rounded-xl bg-gold px-3 py-2 text-xs font-bold text-on-gold" data-testid="enable-notifications">
              تفعيل
            </button>
          )}
          {perm === 'granted' && (
            <button onClick={test} className="rounded-xl border border-line px-3 py-2 text-xs font-semibold">
              تجربة
            </button>
          )}
        </Row>
        {native && (
          <Row
            title="التنبيهات الدقيقة"
            hint={
              exact === 'granted'
                ? 'مفعّلة: ستصل التنبيهات في وقتها تمامًا.'
                : 'يتطلب أندرويد ١٢ فأحدث السماح بـ«المنبّهات والتذكيرات» لتصل التنبيهات في وقتها بالضبط.'
            }
            icon={<AlarmClock size={18} />}
          >
            {exact !== 'granted' && (
              <button onClick={() => void openExactAlarmSettings().then(refreshStatus)} className="rounded-xl border border-line px-3 py-2 text-xs font-semibold">
                السماح
              </button>
            )}
          </Row>
        )}
        {!native && (
          <Row
            title="ملاحظة"
            hint="في نسخة المتصفح تظهر التنبيهات أثناء فتح التطبيق فقط. للتنبيهات المجدولة حتى مع إغلاق التطبيق استخدم نسخة أندرويد."
            icon={<Info size={18} />}
          />
        )}
        {native && (
          <Row
            title="توفير البطارية"
            hint="إن تأخرت التنبيهات، استثنِ «نُور» من تحسين البطارية: الإعدادات ← التطبيقات ← نُور ← البطارية ← غير مقيّد."
            icon={<BatteryCharging size={18} />}
          />
        )}
      </Card>

      <SectionTitle>تنبيهات الصلوات</SectionTitle>
      <Card>
        {SALAH_KEYS.map((k) => {
          const a = n.prayers[k];
          return (
            <div key={k} className="py-3">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gold-soft text-gold">
                  <Bell size={17} />
                </div>
                <div className="flex-1">
                  <div className="font-medium">تنبيه {PRAYER_NAMES[k]}</div>
                  <div className="text-xs text-muted">{a.enabled ? (a.offset ? `قبل الأذان بـ${minutesWord(a.offset)}` : 'عند دخول الوقت') : 'متوقف'}</div>
                </div>
                <Toggle label={`تنبيه ${PRAYER_NAMES[k]}`} checked={a.enabled} onChange={(v) => setPrayerAlert(k, { enabled: v })} />
              </div>
              {a.enabled && (
                <div className="no-scrollbar mt-2.5 flex gap-1.5 overflow-x-auto pr-12">
                  {OFFSETS.map((o) => (
                    <button
                      key={o}
                      onClick={() => setPrayerAlert(k, { offset: o })}
                      className={`shrink-0 rounded-xl border px-2.5 py-1.5 text-xs ${a.offset === o ? 'border-gold bg-gold text-on-gold' : 'border-line text-muted'}`}
                    >
                      {o === 0 ? 'عند الأذان' : `قبل ${toArabicDigits(o)} د`}
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </Card>

      <SectionTitle>تذكير الأذكار</SectionTitle>
      <Card>
        {(['morning', 'evening'] as const).map((k) => {
          const r = n[k];
          const label = k === 'morning' ? 'أذكار الصباح' : 'أذكار المساء';
          return (
            <Row key={k} title={`تذكير ${label}`} hint={r.enabled ? `يوميًا الساعة ${formatTime12(r.time)}` : 'متوقف'} icon={k === 'morning' ? <Sun size={18} /> : <Moon size={18} />}>
              <input
                type="time"
                value={r.time}
                onChange={(e) => e.target.value && setReminder(k, { time: e.target.value })}
                disabled={!r.enabled}
                className="rounded-xl border border-line bg-card-2 px-2 py-1.5 text-sm disabled:opacity-40"
                aria-label={`وقت تذكير ${label}`}
              />
              <Toggle label={`تذكير ${label}`} checked={r.enabled} onChange={(v) => setReminder(k, { enabled: v })} />
            </Row>
          );
        })}
      </Card>

      <SectionTitle>صوت التنبيه</SectionTitle>
      <Card>
        {SOUNDS.map((s) => (
          <Row key={s.id} title={s.name} icon={<Music2 size={18} />}>
            {s.file && (
              <button onClick={() => playSoundPreview(s.file)} className="flex h-8 w-8 items-center justify-center rounded-xl text-gold" aria-label={`معاينة ${s.name}`}>
                <Play size={16} />
              </button>
            )}
            <button
              role="radio"
              aria-checked={n.sound === s.id}
              aria-label={s.name}
              onClick={() => setSound(s.id)}
              className={`flex h-6 w-6 items-center justify-center rounded-full border-2 ${n.sound === s.id ? 'border-gold' : 'border-line-2'}`}
            >
              {n.sound === s.id && <span className="h-3 w-3 rounded-full bg-gold" />}
            </button>
          </Row>
        ))}
      </Card>
    </>
  );
}

export default function Settings() {
  const s = useSettings();
  const prayer = usePrayer();
  const resetAllProgress = useProgress((p) => p.resetAll);
  const [confirm, setConfirm] = useState<'progress' | 'all' | null>(null);

  return (
    <Page title="الإعدادات" subtitle="خصّص تجربتك في نُور">
      <SectionTitle>المظهر</SectionTitle>
      <Card>
        <div className="py-3">
          <div className="mb-2 flex items-center gap-2 text-sm font-medium">
            {s.theme === 'dark' ? <Moon size={16} className="text-gold" /> : <Sun size={16} className="text-gold" />} وضع العرض
          </div>
          <Segmented
            name="theme"
            label="وضع العرض"
            value={s.theme}
            onChange={s.setTheme}
            options={[
              { value: 'dark', label: 'ليلي' },
              { value: 'light', label: 'نهاري' },
            ]}
          />
        </div>
        <div className="py-3">
          <div className="mb-2 flex items-center justify-between text-sm font-medium">
            <span className="flex items-center gap-2">
              <Type size={16} className="text-gold" /> حجم الخط
            </span>
            <span className="text-gold">{toArabicDigits(Math.round(s.fontScale * 100))}٪</span>
          </div>
          <input
            type="range"
            min={0.85}
            max={1.6}
            step={0.05}
            value={s.fontScale}
            onChange={(e) => s.setFontScale(Number(e.target.value))}
            className="w-full"
            aria-label="حجم الخط"
            dir="ltr"
          />
          <p className="mt-2 text-center font-dhikr text-reading">سُبْحَانَ اللَّهِ وَبِحَمْدِهِ</p>
        </div>
      </Card>

      <SectionTitle>الصلاة</SectionTitle>
      <Card>
        <Link to="/prayer">
          <Row title="الموقع وطريقة الحساب" hint={`${prayer.location.name} · ${methodName(prayer.method)}`} icon={<MapPin size={18} />} />
        </Link>
      </Card>

      <NotificationsSection />

      <SectionTitle>الصوت والتفاعل</SectionTitle>
      <Card>
        <div className="py-3">
          <div className="mb-2 flex items-center gap-2 text-sm font-medium">
            <Headphones size={16} className="text-gold" /> القارئ في مشغّل التلاوة
          </div>
          <Select label="القارئ" value={s.reciter} onChange={s.setReciter} options={RECITERS.map((r) => ({ value: r.id, label: r.name }))} />
        </div>
        <Row title="الاهتزاز عند الضغط على العداد" icon={<Vibrate size={18} />}>
          <Toggle label="الاهتزاز" checked={s.vibrate} onChange={s.setVibrate} />
        </Row>
        <Row title="صوت النقر في العداد" icon={<Music2 size={18} />}>
          <Toggle label="صوت النقر" checked={s.tapSound} onChange={s.setTapSound} />
        </Row>
        <Row title="الانتقال التلقائي للذكر التالي" hint="عند إكمال عدد مرات الذكر" icon={<BookOpen size={18} />}>
          <Toggle label="الانتقال التلقائي" checked={s.autoAdvance} onChange={s.setAutoAdvance} />
        </Row>
      </Card>

      <SectionTitle>البيانات</SectionTitle>
      <Card>
        <Row title="حفظ التقدم" hint="يُحفظ تقدّمك في الأذكار والرقية تلقائيًا على جهازك، ويبدأ عدّاد جديد مع كل يوم." icon={<Database size={18} />} />
        <button className="w-full text-right" onClick={() => setConfirm('progress')}>
          <Row title="إعادة ضبط التقدّم" hint="تصفير عدّادات الأذكار والرقية" icon={<RotateCcw size={18} />} />
        </button>
        <button className="w-full text-right" onClick={() => setConfirm('all')} data-testid="reset-all">
          <Row title="إعادة ضبط جميع البيانات" hint="استعادة الإعدادات الافتراضية وحذف المواقيت المحفوظة" icon={<Trash2 size={18} />} />
        </button>
      </Card>

      <SectionTitle>عن التطبيق</SectionTitle>
      <motion.div variants={itemVariants} className="card space-y-2 p-4 text-xs leading-relaxed text-muted">
        <p>
          <span className="font-semibold text-fg">نُور</span> – الإصدار {toArabicDigits('1.0.0')}
        </p>
        <p>نص القرآن الكريم: {QURAN_TEXT_SOURCE}.</p>
        <p>الأذكار: «حصن المسلم» مع مراجعة الألفاظ والتخريج على كتب السنة.</p>
        <p>مواقيت الصلاة: خدمة «الأذان» العالمية لحساب المواقيت. التلاوات: خوادم «القرآن السحابي».</p>
        <p>لا يجمع التطبيق أي بيانات شخصية؛ كل البيانات محفوظة على جهازك فقط.</p>
      </motion.div>

      <ConfirmDialog
        open={confirm !== null}
        danger
        title={confirm === 'all' ? 'إعادة ضبط جميع البيانات' : 'إعادة ضبط التقدّم'}
        message={
          confirm === 'all'
            ? 'سيتم حذف جميع الإعدادات والتقدّم والمواقيت المحفوظة والعودة للوضع الافتراضي. لا يمكن التراجع.'
            : 'سيتم تصفير عدّادات الأذكار والرقية. لا يمكن التراجع.'
        }
        confirmLabel="تأكيد"
        onConfirm={() => {
          resetAllProgress();
          if (confirm === 'all') {
            s.reset();
            prayer.reset();
          }
          setConfirm(null);
          toast('تمت إعادة الضبط');
        }}
        onCancel={() => setConfirm(null)}
      />
    </Page>
  );
}
