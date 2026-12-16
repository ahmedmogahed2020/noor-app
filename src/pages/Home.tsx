import { motion } from 'framer-motion';
import { BookOpenText, MapPin, Moon, ShieldCheck, Sunrise, Sunset, WifiOff } from 'lucide-react';
import { Link } from 'react-router';
import { Countdown } from '../components/Countdown';
import { CrescentStars } from '../components/CrescentStars';
import { LogoMark, Wordmark } from '../components/Logo';
import { itemVariants, Page } from '../components/Page';
import { ProgressBar, ProgressRing } from '../components/ProgressRing';
import { dailyDhikr, dailyInspiration } from '../data/daily';
import { surahName } from '../data/quran';
import { RUQYAH_SECTIONS } from '../data/ruqyah';
import { useCategoryProgress } from '../hooks/useCategoryProgress';
import { usePrayerInfo } from '../hooks/usePrayerInfo';
import { formatGregorian, formatHijri, formatTime12, greeting, hijriPartsOffline, relativeTime, toArabicDigits } from '../lib/arabic';
import { localHM, PRAYER_NAMES, SALAH_KEYS } from '../lib/prayer';
import { usePrayer } from '../store/prayer';
import { useProgress } from '../store/progress';

function HeroCard() {
  const { days, today, next, now, progress } = usePrayerInfo();
  const location = usePrayer((s) => s.location);
  const lastUpdated = usePrayer((s) => s.lastUpdated);
  const status = usePrayer((s) => s.status);
  const error = usePrayer((s) => s.error);
  const g = greeting(new Date(now));
  const hijri = today?.hijri ?? hijriPartsOffline(new Date(now));

  return (
    <motion.section variants={itemVariants} className="card relative overflow-hidden p-5" aria-label="الصلاة القادمة">
      <CrescentStars />
      <div className="relative">
        <div className="flex items-center gap-2.5">
          <LogoMark size={34} />
          <Wordmark className="text-3xl" />
        </div>
        <h1 className="mt-4 text-2xl font-bold">{g.title}</h1>
        <p className="mt-1 text-sm text-muted">{g.subtitle}</p>
        <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted">
          <span className="font-semibold text-gold">{formatHijri(hijri)}</span>
          <span aria-hidden="true">•</span>
          <span>{formatGregorian(new Date(now))}</span>
        </div>

        <div className="mt-5 rounded-2xl border border-line bg-gold-soft p-4">
          {next ? (
            <>
              <div className="flex items-end justify-between gap-3">
                <div>
                  <div className="text-xs text-muted">الصلاة القادمة</div>
                  <div className="mt-1 text-2xl font-bold text-gold">{PRAYER_NAMES[next.key]}</div>
                  <div className="mt-0.5 text-sm text-muted">{formatTime12(localHM(days[next.date].times[next.key]))}</div>
                </div>
                <div className="text-left">
                  <div className="text-xs text-muted">متبقٍ</div>
                  <Countdown ms={next.at - now} className="mt-1 text-2xl font-bold" />
                </div>
              </div>
              <div className="mt-4">
                <ProgressBar value={progress} />
              </div>
            </>
          ) : (
            <div className="py-2 text-center text-sm text-muted">
              {status === 'loading' ? 'جارٍ تحميل مواقيت الصلاة…' : (error ?? 'لا توجد مواقيت محفوظة بعد.')}
            </div>
          )}
          <div className="mt-3 flex items-center justify-between text-[0.7rem] text-muted">
            <span className="flex items-center gap-1">
              <MapPin size={12} /> {location.name}
            </span>
            {lastUpdated && (
              <span className="flex items-center gap-1">
                {status === 'error' && <WifiOff size={12} />}
                آخر تحديث {relativeTime(lastUpdated, now)}
              </span>
            )}
          </div>
        </div>
      </div>
    </motion.section>
  );
}

function PrayerStrip() {
  const { today, next } = usePrayerInfo();
  if (!today) return null;
  return (
    <motion.section variants={itemVariants} className="mt-3 grid grid-cols-5 gap-2" aria-label="مواقيت اليوم">
      {SALAH_KEYS.map((k) => {
        const on = next?.key === k && next.date === today.date;
        return (
          <Link
            to="/prayer"
            key={k}
            className={`rounded-2xl border px-1 py-2.5 text-center transition-colors ${on ? 'border-gold bg-gold text-on-gold' : 'border-line bg-card'}`}
          >
            <div className={`text-[0.72rem] font-semibold ${on ? '' : 'text-muted'}`}>{PRAYER_NAMES[k]}</div>
            <div className="mt-1 text-[0.78rem] font-bold">{formatTime12(localHM(today.times[k])).replace(/ [صم]$/, '')}</div>
          </Link>
        );
      })}
    </motion.section>
  );
}

function Shortcut({ to, title, icon, catId, ratio: fixedRatio }: { to: string; title: string; icon: React.ReactNode; catId?: string; ratio?: number }) {
  const p = useCategoryProgress(catId ?? '');
  const ratio = fixedRatio ?? p.ratio;
  return (
    <motion.div variants={itemVariants} whileTap={{ scale: 0.97 }}>
      <Link to={to} className="card flex items-center gap-3 p-3.5">
        <ProgressRing value={ratio} size={46} stroke={3.5}>
          <span className="text-gold">{icon}</span>
        </ProgressRing>
        <div className="min-w-0">
          <div className="truncate text-sm font-bold">{title}</div>
          <div className="mt-0.5 text-[0.7rem] text-muted">
            {ratio >= 1 ? 'مكتملة اليوم ✓' : ratio > 0 ? `أُنجز ${toArabicDigits(Math.round(ratio * 100))}٪` : 'ابدأ الآن'}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

export default function Home() {
  const dhikr = dailyDhikr();
  const insp = dailyInspiration();
  const ruqyahRead = useProgress((s) => s.ruqyahRead);
  const ruqyahTotal = RUQYAH_SECTIONS.reduce((n, s) => n + (s.passages?.reduce((a, p) => a + p.verses.length, 0) ?? 0) + (s.duas?.length ?? 0), 0);
  const ruqyahRatio = Object.keys(ruqyahRead).length / ruqyahTotal;

  return (
    <Page>
      <HeroCard />
      <PrayerStrip />

      <h2 className="mb-2 mt-6 px-1 text-sm font-semibold text-gold">اختصارات</h2>
      <div className="grid grid-cols-2 gap-3">
        <Shortcut to="/adhkar/morning" title="أذكار الصباح" icon={<Sunrise size={18} />} catId="morning" />
        <Shortcut to="/adhkar/evening" title="أذكار المساء" icon={<Sunset size={18} />} catId="evening" />
        <Shortcut to="/adhkar/sleep" title="أذكار النوم" icon={<Moon size={18} />} catId="sleep" />
        <Shortcut to="/ruqyah" title="الرقية الشرعية" icon={<ShieldCheck size={18} />} ratio={ruqyahRatio} />
      </div>

      <motion.section variants={itemVariants} className="card mt-4 p-5" aria-label="ذكر اليوم">
        <div className="flex items-center gap-2 text-xs font-semibold text-gold">
          <BookOpenText size={15} /> ذكر اليوم
        </div>
        <p className="mt-3 font-dhikr text-reading">{dhikr.text}</p>
        <p className="mt-2 text-xs text-muted">{dhikr.source}</p>
      </motion.section>

      <motion.section
        variants={itemVariants}
        className="relative mt-4 overflow-hidden rounded-3xl border border-line p-5"
        style={{ background: 'linear-gradient(135deg, var(--gold-soft), transparent 70%), var(--card)' }}
        aria-label="رسالة اليوم"
      >
        <div className="text-xs font-semibold text-gold">رسالة اليوم</div>
        {insp.verse ? (
          <p className="text-quran mt-2 text-center">
            ﴿{insp.verse.text}﴾
          </p>
        ) : (
          <p className="mt-2 text-center font-dhikr text-reading">«{insp.text}»</p>
        )}
        <p className="mt-1 text-center text-xs text-muted">{insp.verse ? `[سورة ${surahName(insp.verse.surah)}: ${toArabicDigits(insp.verse.ayah)}]` : insp.source}</p>
      </motion.section>
    </Page>
  );
}
