import { motion } from 'framer-motion';
import { Bell, BellOff, ChevronLeft, ChevronRight, Crosshair, Loader2, MapPin, PenLine, RefreshCw, Search, WifiOff } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Row, Segmented, Select, Sheet } from '../components/controls';
import { Countdown } from '../components/Countdown';
import { itemVariants, Page } from '../components/Page';
import { ProgressRing } from '../components/ProgressRing';
import { toast } from '../components/Toast';
import { CITIES, COUNTRIES, type City } from '../data/cities';
import { ASR_SCHOOLS, CALC_METHODS } from '../data/methods';
import { usePrayerInfo } from '../hooks/usePrayerInfo';
import { formatGregorian, formatHijri, formatTime12, hijriPartsOffline, relativeTime, toArabicDigits } from '../lib/arabic';
import { addDaysKey, localHM, PRAYER_KEYS, PRAYER_NAMES, todayKey, type SalahKey } from '../lib/prayer';
import { getCurrentLocation } from '../services/geo';
import { refreshPrayerTimes } from '../services/prayerApi';
import { usePrayer } from '../store/prayer';
import { useSettings } from '../store/settings';

function CitySheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState('');
  const setCity = usePrayer((s) => s.setCity);
  const current = usePrayer((s) => s.location.cityId);
  const norm = (t: string) => t.replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
  const filtered = useMemo(() => CITIES.filter((c) => !q || norm(c.name + c.country).includes(norm(q.trim()))), [q]);

  const pick = (c: City) => {
    setCity(c);
    onClose();
    toast(`تم اختيار ${c.name}`);
    void refreshPrayerTimes(true);
  };

  return (
    <Sheet open={open} onClose={onClose} title="اختيار المدينة">
      <label className="sticky top-0 z-10 mb-3 flex items-center gap-2 rounded-2xl border border-line bg-card-2 px-3">
        <Search size={16} className="text-muted" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="ابحث عن مدينة أو دولة" className="w-full bg-transparent py-3 text-sm outline-none" aria-label="بحث عن مدينة" />
      </label>
      {COUNTRIES.map((country) => {
        const list = filtered.filter((c) => c.country === country);
        if (!list.length) return null;
        return (
          <div key={country} className="mb-3">
            <div className="mb-1.5 text-xs font-semibold text-gold">{country}</div>
            <div className="flex flex-wrap gap-2">
              {list.map((c) => (
                <button
                  key={c.id}
                  onClick={() => pick(c)}
                  className={`rounded-xl border px-3 py-2 text-sm ${current === c.id ? 'border-gold bg-gold text-on-gold' : 'border-line'}`}
                >
                  {c.name}
                </button>
              ))}
            </div>
          </div>
        );
      })}
      {!filtered.length && <p className="py-6 text-center text-sm text-muted">لا توجد نتائج. جرّب «موقعي الحالي» أو أدخل الإحداثيات يدويًا.</p>}
    </Sheet>
  );
}

function ManualSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const loc = usePrayer((s) => s.location);
  const setLocation = usePrayer((s) => s.setLocation);
  const [name, setName] = useState('');
  const [lat, setLat] = useState('');
  const [lng, setLng] = useState('');
  const [err, setErr] = useState('');

  const toLatin = (t: string) => t.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/٫/g, '.');

  const save = () => {
    const la = Number(toLatin(lat));
    const ln = Number(toLatin(lng));
    if (!lat || !lng || Number.isNaN(la) || Number.isNaN(ln) || Math.abs(la) > 90 || Math.abs(ln) > 180) {
      setErr('أدخل خط عرض بين -٩٠ و٩٠ وخط طول بين -١٨٠ و١٨٠.');
      return;
    }
    setLocation({ source: 'manual', name: name.trim() || 'موقع مخصّص', lat: la, lng: ln });
    setErr('');
    onClose();
    toast('تم حفظ الموقع');
    void refreshPrayerTimes(true);
  };

  const field = 'w-full rounded-2xl border border-line bg-card-2 px-4 py-3 text-sm outline-none';
  return (
    <Sheet open={open} onClose={onClose} title="إدخال الموقع يدويًا">
      <div className="space-y-3">
        <input className={field} placeholder={`اسم المكان (مثل: ${loc.name})`} value={name} onChange={(e) => setName(e.target.value)} aria-label="اسم المكان" />
        <div className="grid grid-cols-2 gap-3">
          <input className={field} inputMode="decimal" placeholder="خط العرض" value={lat} onChange={(e) => setLat(e.target.value)} aria-label="خط العرض" dir="ltr" />
          <input className={field} inputMode="decimal" placeholder="خط الطول" value={lng} onChange={(e) => setLng(e.target.value)} aria-label="خط الطول" dir="ltr" />
        </div>
        {err && <p className="text-xs text-red-400">{err}</p>}
        <button onClick={save} className="w-full rounded-2xl bg-gold py-3 text-sm font-bold text-on-gold">
          حفظ الموقع
        </button>
      </div>
    </Sheet>
  );
}

export default function Prayer() {
  const { days, next, now, progress, timezone } = usePrayerInfo();
  const { location, method, school, status, error, lastUpdated, setMethod, setSchool, setLocation } = usePrayer();
  const alerts = useSettings((s) => s.notifications.prayers);
  const setPrayerAlert = useSettings((s) => s.setPrayerAlert);
  const [citySheet, setCitySheet] = useState(false);
  const [manualSheet, setManualSheet] = useState(false);
  const [locating, setLocating] = useState(false);
  const [offset, setOffset] = useState(0);

  const baseKey = todayKey(timezone, new Date(now));
  const dayKey = addDaysKey(baseKey, offset);
  const day = days[dayKey];
  const hasNextDay = Boolean(days[addDaysKey(dayKey, 1)]);
  const nextDate = new Date(`${dayKey}T12:00:00`);

  const locate = async () => {
    setLocating(true);
    try {
      const { lat, lng } = await getCurrentLocation();
      setLocation({ source: 'gps', name: 'موقعي الحالي', lat, lng });
      toast('تم تحديد موقعك بنجاح');
      await refreshPrayerTimes(true);
    } catch (e) {
      toast((e as Error).message);
    } finally {
      setLocating(false);
    }
  };

  const refresh = async () => {
    await refreshPrayerTimes(true);
    const s = usePrayer.getState();
    toast(s.status === 'error' ? (s.error ?? 'تعذّر التحديث') : 'تم تحديث المواقيت');
  };

  return (
    <Page title="مواقيت الصلاة" subtitle={`${location.name}${location.country ? `، ${location.country}` : ''}`}>
      {/* العداد */}
      <motion.section variants={itemVariants} className="card flex items-center gap-5 p-5" aria-label="الصلاة القادمة">
        <ProgressRing value={progress} size={108} stroke={6}>
          <div className="text-center">
            <div className="text-[0.65rem] text-muted">القادمة</div>
            <div className="text-xl font-bold text-gold">{next ? PRAYER_NAMES[next.key] : '—'}</div>
          </div>
        </ProgressRing>
        <div className="min-w-0 flex-1">
          {next ? (
            <>
              <div className="text-xs text-muted">يتبقّى على أذان {PRAYER_NAMES[next.key]}</div>
              <Countdown ms={next.at - now} className="mt-1 text-3xl font-bold" />
              <div className="mt-1 text-sm text-muted">{formatTime12(localHM(days[next.date].times[next.key]))}</div>
            </>
          ) : (
            <div className="text-sm text-muted">{status === 'loading' ? 'جارٍ تحميل المواقيت…' : (error ?? 'لا توجد مواقيت محفوظة.')}</div>
          )}
        </div>
      </motion.section>

      {status === 'error' && (
        <motion.div variants={itemVariants} className="mt-3 flex items-start gap-2 rounded-2xl border border-line bg-gold-soft p-3 text-xs leading-relaxed" role="alert">
          <WifiOff size={15} className="mt-0.5 shrink-0 text-gold" />
          <span>
            {error} {lastUpdated ? `تُعرض آخر مواقيت محفوظة (${relativeTime(lastUpdated, now)}).` : ''}
          </span>
        </motion.div>
      )}

      {/* جدول اليوم */}
      <motion.section variants={itemVariants} className="card mt-4 p-4" aria-label="جدول المواقيت">
        <div className="mb-2 flex items-center justify-between">
          <button onClick={() => setOffset((o) => o - 1)} disabled={offset <= 0} className="flex h-9 w-9 items-center justify-center rounded-xl disabled:opacity-30" aria-label="اليوم السابق">
            <ChevronRight size={20} />
          </button>
          <div className="text-center">
            <div className="text-sm font-bold">{offset === 0 ? 'اليوم' : offset === 1 ? 'غدًا' : formatGregorian(nextDate).split('،')[0]}</div>
            <div className="text-[0.7rem] text-muted">
              {formatGregorian(nextDate)} · {formatHijri(day?.hijri ?? hijriPartsOffline(nextDate))}
            </div>
          </div>
          <button onClick={() => setOffset((o) => o + 1)} disabled={!hasNextDay} className="flex h-9 w-9 items-center justify-center rounded-xl disabled:opacity-30" aria-label="اليوم التالي">
            <ChevronLeft size={20} />
          </button>
        </div>
        {day ? (
          <ul className="divide-y divide-[var(--line-2)]">
            {PRAYER_KEYS.map((k) => {
              const at = Date.parse(day.times[k]);
              const isNext = next?.key === k && next.date === day.date;
              const past = at < now;
              const salah = k !== 'sunrise' ? (k as SalahKey) : null;
              const alert = salah ? alerts[salah] : null;
              return (
                <li key={k} className={`flex items-center gap-3 py-3 ${past && !isNext ? 'opacity-55' : ''}`} data-testid={`time-${k}`}>
                  <span className={`h-2 w-2 rounded-full ${isNext ? 'bg-gold' : 'bg-line-2'}`} />
                  <span className={`flex-1 text-base ${isNext ? 'font-bold text-gold' : 'font-medium'}`}>{PRAYER_NAMES[k]}</span>
                  <span className={`text-base tabular-nums ${isNext ? 'font-bold text-gold' : ''}`}>{formatTime12(localHM(day.times[k]))}</span>
                  {salah && alert ? (
                    <button
                      onClick={() => {
                        setPrayerAlert(salah, { enabled: !alert.enabled });
                        toast(alert.enabled ? `تم إيقاف تنبيه ${PRAYER_NAMES[k]}` : `تم تفعيل تنبيه ${PRAYER_NAMES[k]}`);
                      }}
                      className={`flex h-8 w-8 items-center justify-center rounded-xl ${alert.enabled ? 'text-gold' : 'text-muted'}`}
                      aria-label={`${alert.enabled ? 'إيقاف' : 'تفعيل'} تنبيه ${PRAYER_NAMES[k]}`}
                      aria-pressed={alert.enabled}
                    >
                      {alert.enabled ? <Bell size={17} /> : <BellOff size={17} />}
                    </button>
                  ) : (
                    <span className="w-8" />
                  )}
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="py-6 text-center text-sm text-muted">{status === 'loading' ? 'جارٍ التحميل…' : 'لا توجد بيانات لهذا اليوم، اتصل بالإنترنت لتحديث المواقيت.'}</p>
        )}
        <div className="mt-2 flex items-center justify-between border-t border-line pt-3 text-xs text-muted">
          <span>{lastUpdated ? `آخر تحديث: ${relativeTime(lastUpdated, now)}` : 'لم يتم التحديث بعد'}</span>
          <button onClick={refresh} disabled={status === 'loading'} className="flex items-center gap-1.5 rounded-xl bg-gold-soft px-3 py-1.5 font-semibold text-gold" data-testid="refresh">
            {status === 'loading' ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />} تحديث
          </button>
        </div>
      </motion.section>

      {/* الموقع */}
      <motion.section variants={itemVariants} className="card mt-4 p-4" aria-label="الموقع">
        <Row
          title={location.name}
          hint={`${location.country ? `${location.country} · ` : ''}${toArabicDigits(location.lat.toFixed(2))}°، ${toArabicDigits(location.lng.toFixed(2))}°`}
          icon={<MapPin size={18} />}
        />
        <div className="mt-1 grid grid-cols-3 gap-2">
          <button onClick={locate} disabled={locating} className="flex flex-col items-center gap-1 rounded-2xl border border-line py-3 text-xs font-medium" data-testid="gps">
            {locating ? <Loader2 size={18} className="animate-spin text-gold" /> : <Crosshair size={18} className="text-gold" />}
            موقعي الحالي
          </button>
          <button onClick={() => setCitySheet(true)} className="flex flex-col items-center gap-1 rounded-2xl border border-line py-3 text-xs font-medium" data-testid="choose-city">
            <MapPin size={18} className="text-gold" />
            اختيار مدينة
          </button>
          <button onClick={() => setManualSheet(true)} className="flex flex-col items-center gap-1 rounded-2xl border border-line py-3 text-xs font-medium">
            <PenLine size={18} className="text-gold" />
            إحداثيات
          </button>
        </div>
      </motion.section>

      {/* طريقة الحساب */}
      <motion.section variants={itemVariants} className="card mt-4 space-y-4 p-4" aria-label="طريقة الحساب">
        <div>
          <div className="mb-2 text-sm font-medium">طريقة الحساب</div>
          <Select
            label="طريقة الحساب"
            value={method}
            options={CALC_METHODS.map((m) => ({ value: m.id, label: m.name }))}
            onChange={(m) => {
              setMethod(m);
              void refreshPrayerTimes(true);
            }}
          />
        </div>
        <div>
          <div className="mb-2 text-sm font-medium">حساب وقت العصر</div>
          <Segmented
            name="asr"
            label="حساب وقت العصر"
            value={school}
            options={ASR_SCHOOLS.map((s) => ({ value: s.id, label: s.id === 0 ? 'الجمهور' : 'الحنفي' }))}
            onChange={(v) => {
              setSchool(v as 0 | 1);
              void refreshPrayerTimes(true);
            }}
          />
        </div>
        <p className="text-xs leading-relaxed text-muted">
          تُحسب المواقيت عبر خدمة «الأذان» العالمية لحساب المواقيت وفق التوقيت المحلي للموقع مع مراعاة التوقيت الصيفي، وتُحفظ لمدة شهرين تقريبًا لتعمل دون إنترنت، وتُحدَّث تلقائيًا يوميًا.
        </p>
      </motion.section>

      <CitySheet open={citySheet} onClose={() => setCitySheet(false)} />
      <ManualSheet open={manualSheet} onClose={() => setManualSheet(false)} />
    </Page>
  );
}
