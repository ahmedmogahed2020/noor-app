import { motion } from 'framer-motion';
import { BookOpenText, MapPin, Moon, ShieldCheck, Sunrise, Sunset, WifiOff } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { Countdown } from '../components/Countdown';
import { LogoMark } from '../components/Logo';
import { itemVariants, Page } from '../components/Page';
import { SkyHero } from '../components/SkyHero';
import { dailyDhikr, dailyInspiration } from '../data/daily';
import { surahName } from '../data/quran';
import { allRuqyahDuaKeys, allRuqyahVerseKeys } from '../data/ruqyah';
import { useCategoryProgress } from '../hooks/useCategoryProgress';
import { usePrayerInfo } from '../hooks/usePrayerInfo';
import { formatGregorian, formatHijri, formatTime12, greeting, hijriPartsOffline, relativeTime, toArabicDigits } from '../lib/arabic';
import { localHM, PRAYER_NAMES, SALAH_KEYS } from '../lib/prayer';
import { usePrayer } from '../store/prayer';
import { useProgress } from '../store/progress';

function Hero() {
  const { days, today, next, now } = usePrayerInfo();
  const location = usePrayer((s) => s.location);
  const lastUpdated = usePrayer((s) => s.lastUpdated);
  const status = usePrayer((s) => s.status);
  const error = usePrayer((s) => s.error);
  const g = greeting(new Date(now));
  const hijri = today?.hijri ?? hijriPartsOffline(new Date(now));

  return (
    <SkyHero
      day={today}
      now={now}
      header={
        <div className="flex items-center gap-3">
          <LogoMark size={38} />
          <div className="min-w-0 flex-1">
            <h1 className="text-lg font-bold text-[#F7F4EC]">{g.title}</h1>
            <p className="truncate text-xs text-[#C3CBD8]">
              <span className="font-semibold text-[#F2D28A]">{formatHijri(hijri)}</span> · {formatGregorian(new Date(now))}
            </p>
          </div>
        </div>
      }
    >
      {next ? (
        <div className="text-[#F7F4EC] [filter:drop-shadow(0_4px_18px_rgba(242,210,138,.3))]">
          <div className="text-[0.8rem] font-semibold text-[#F2D28A]">
            الصلاة القادمة · {PRAYER_NAMES[next.key]} {formatTime12(localHM(days[next.date].times[next.key]))}
          </div>
          <Countdown ms={next.at - now} className="mt-1 text-[2.6rem] font-bold" />
          <div className="mt-1 flex items-center justify-center gap-3 text-[0.7rem] text-[#C3CBD8]">
            <span className="flex items-center gap-1">
              <MapPin size={11} /> {location.name}
            </span>
            {lastUpdated && (
              <span className="flex items-center gap-1">
                {status === 'error' && <WifiOff size={11} />} آخر تحديث {relativeTime(lastUpdated, now)}
              </span>
            )}
          </div>
        </div>
      ) : (
        <div className="px-6 text-sm text-[#DCE3EE]">{status === 'loading' ? 'جارٍ تحميل مواقيت الصلاة…' : (error ?? 'لا توجد مواقيت محفوظة بعد.')}</div>
      )}
    </SkyHero>
  );
}

function PrayerStrip() {
  const { today, next } = usePrayerInfo();
  if (!today) return null;
  return (
    <motion.section variants={itemVariants} className="mt-1 grid grid-cols-5 gap-2" aria-label="مواقيت اليوم">
      {SALAH_KEYS.map((k) => {
        const on = next?.key === k && next.date === today.date;
        return (
          <Link to="/prayer" key={k} className={`rounded-2xl px-1 py-2.5 text-center ${on ? 'bg-gold text-on-gold shadow-[0_8px_24px_-8px_var(--gold)]' : 'glass'}`}>
            <div className={`text-[0.72rem] font-semibold ${on ? '' : 'text-muted'}`}>{PRAYER_NAMES[k]}</div>
            <div className="mt-1 text-[0.8rem] font-bold">{formatTime12(localHM(today.times[k])).replace(/ [صم]$/, '')}</div>
          </Link>
        );
      })}
    </motion.section>
  );
}

function JourneyCard({ to, title, icon, ratio }: { to: string; title: string; icon: ReactNode; ratio: number }) {
  return (
    <motion.div variants={itemVariants} whileTap={{ scale: 0.96 }} className="w-[31%] min-w-[104px] shrink-0">
      <Link to={to} className="glass block h-full p-3.5">
        <div
          className="grid h-11 w-11 place-items-center rounded-full"
          style={{ background: `conic-gradient(var(--gold) ${ratio * 360}deg, var(--line-2) 0)` }}
        >
          <div className="grid h-[2.15rem] w-[2.15rem] place-items-center rounded-full bg-card-solid text-gold">{icon}</div>
        </div>
        <div className="mt-2.5 text-[0.82rem] font-bold leading-tight">{title}</div>
        <div className="mt-0.5 text-[0.7rem] text-muted">{ratio >= 1 ? 'مكتملة ✓' : ratio > 0 ? `${toArabicDigits(Math.round(ratio * 100))}٪` : 'ابدأ الآن'}</div>
      </Link>
    </motion.div>
  );
}

export default function Home() {
  const dhikr = dailyDhikr();
  const insp = dailyInspiration();
  const ruqyahRead = useProgress((s) => s.ruqyahRead);
  const ruqyahTotal = allRuqyahVerseKeys().length + allRuqyahDuaKeys().length;
  const morning = useCategoryProgress('morning').ratio;
  const evening = useCategoryProgress('evening').ratio;
  const sleep = useCategoryProgress('sleep').ratio;
  const ruqyah = Object.keys(ruqyahRead).length / ruqyahTotal;
  const doneCount = [morning, evening, sleep, ruqyah].filter((r) => r >= 1).length;

  return (
    <Page>
      <Hero />
      <PrayerStrip />

      <div className="mb-2.5 mt-6 flex items-center justify-between px-1">
        <h2 className="text-[0.95rem] font-bold">رحلتك اليوم</h2>
        <span className="text-xs font-semibold text-gold">{toArabicDigits(doneCount)} من {toArabicDigits(4)} مكتملة</span>
      </div>
      <div className="no-scrollbar -mx-4 flex gap-2.5 overflow-x-auto px-4 pb-1" aria-label="اختصارات">
        <JourneyCard to="/adhkar/morning" title="أذكار الصباح" icon={<Sunrise size={17} />} ratio={morning} />
        <JourneyCard to="/adhkar/evening" title="أذكار المساء" icon={<Sunset size={17} />} ratio={evening} />
        <JourneyCard to="/ruqyah" title="الرقية الشرعية" icon={<ShieldCheck size={17} />} ratio={ruqyah} />
        <JourneyCard to="/adhkar/sleep" title="أذكار النوم" icon={<Moon size={17} />} ratio={sleep} />
      </div>

      <motion.section variants={itemVariants} className="glass mt-4 p-5" aria-label="ذكر اليوم">
        <div className="flex items-center gap-2 text-xs font-semibold text-gold">
          <BookOpenText size={15} /> ذكر اليوم
        </div>
        <p className="mt-2 font-dhikr text-reading">{dhikr.text}</p>
        <p className="mt-1 text-xs text-muted">{dhikr.source}</p>
      </motion.section>

      <motion.section
        variants={itemVariants}
        className="relative mt-4 overflow-hidden rounded-[1.4rem] border border-line p-5"
        style={{ background: 'radial-gradient(120% 90% at 100% 0%, var(--gold-soft), transparent 60%), var(--glass)' }}
        aria-label="رسالة اليوم"
      >
        <div className="text-xs font-semibold text-gold">رسالة اليوم</div>
        {insp.verse ? <p className="text-quran mt-2 text-center">﴿{insp.verse.text}﴾</p> : <p className="mt-2 text-center font-dhikr text-reading">«{insp.text}»</p>}
        <p className="mt-1 text-center text-xs text-muted">{insp.verse ? `[سورة ${surahName(insp.verse.surah)}: ${toArabicDigits(insp.verse.ayah)}]` : insp.source}</p>
      </motion.section>
    </Page>
  );
}
