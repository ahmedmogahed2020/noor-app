import { AnimatePresence, motion } from 'framer-motion';
import { BookMarked, Check, ChevronLeft, ChevronRight, RotateCcw, Sparkles } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router';
import { ConfirmDialog } from '../components/controls';
import { itemVariants, Page } from '../components/Page';
import { QuranText } from '../components/QuranText';
import { getCategory } from '../data/adhkar';
import type { Dhikr } from '../data/types';
import { timesWord, toArabicDigits } from '../lib/arabic';
import { tapFeedback } from '../services/feedback';
import { useProgress } from '../store/progress';
import { useSettings } from '../store/settings';

function Burst() {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      {Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2;
        return (
          <motion.span
            key={i}
            className="absolute left-1/2 top-1/2 h-1.5 w-1.5 rounded-full bg-gold"
            initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
            animate={{ x: Math.cos(a) * 70, y: Math.sin(a) * 70, opacity: 0, scale: 0.4 }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
          />
        );
      })}
    </div>
  );
}

function DhikrBody({ d }: { d: Dhikr }) {
  return (
    <>
      {d.title && <div className="mb-2 text-center text-sm font-bold text-gold">{d.title}</div>}
      {d.instruction && <p className="mb-3 rounded-2xl bg-gold-soft px-3 py-2 text-center text-sm leading-relaxed">{d.instruction}</p>}
      {d.verses ? (
        <QuranText verses={d.verses} basmala={d.basmala} />
      ) : (
        <p className="text-center font-dhikr text-reading">{d.text}</p>
      )}
    </>
  );
}

export default function AdhkarSession() {
  const { id = '' } = useParams();
  const cat = getCategory(id);
  const counts = useProgress((s) => s.counts[id]);
  const savedPos = useProgress((s) => s.position[id] ?? 0);
  const { increment, setPosition, resetCategory, setCount, markCompleted, ensureToday } = useProgress.getState();
  const autoAdvance = useSettings((s) => s.autoAdvance);
  const [index, setIndex] = useState(() => Math.min(savedPos, (cat?.items.length ?? 1) - 1));
  const [dir, setDir] = useState(1);
  const [burstKey, setBurstKey] = useState(0);
  const [confirmReset, setConfirmReset] = useState(false);
  const advanceTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    ensureToday();
  }, [ensureToday]);

  useEffect(() => () => window.clearTimeout(advanceTimer.current), []);

  if (!cat) return <Navigate to="/adhkar" replace />;

  const items = cat.items;
  const item = items[index];
  const count = counts?.[item.id] ?? 0;
  const done = count >= item.count;
  const completedItems = items.filter((i) => (counts?.[i.id] ?? 0) >= i.count).length;
  const allDone = completedItems === items.length;

  const go = (i: number) => {
    if (i < 0 || i >= items.length) return;
    window.clearTimeout(advanceTimer.current);
    setDir(i > index ? 1 : -1);
    setIndex(i);
    setPosition(cat.id, i);
  };

  const tap = () => {
    if (done) {
      if (index < items.length - 1) go(index + 1);
      return;
    }
    const next = increment(cat.id, item.id, item.count);
    if (next >= item.count) {
      tapFeedback(true);
      setBurstKey((k) => k + 1);
      const nowDone = items.filter((i) => (i.id === item.id ? next : (counts?.[i.id] ?? 0)) >= i.count).length;
      if (nowDone === items.length) {
        markCompleted(cat.id);
        window.setTimeout(() => window.scrollTo({ top: 0, behavior: 'smooth' }), 500);
      }
      else if (autoAdvance && index < items.length - 1) {
        const target = index + 1;
        advanceTimer.current = window.setTimeout(() => go(target), 750);
      }
    } else tapFeedback();
  };

  return (
    <Page
      title={cat.title}
      subtitle={`${toArabicDigits(completedItems)} من ${toArabicDigits(items.length)} · ${cat.subtitle}`}
      back="/adhkar"
      actions={
        <button onClick={() => setConfirmReset(true)} className="card flex h-10 w-10 items-center justify-center !rounded-2xl" aria-label="إعادة القسم من البداية">
          <RotateCcw size={18} />
        </button>
      }
    >
      <motion.div variants={itemVariants}>
        <div className="flex gap-1" dir="rtl" role="progressbar" aria-valuenow={completedItems} aria-valuemin={0} aria-valuemax={items.length} aria-label="تقدّم القسم">
          {items.map((it, i) => {
            const c = Math.min(1, (counts?.[it.id] ?? 0) / it.count);
            return (
              <span key={it.id} className="h-1 flex-1 overflow-hidden rounded-full bg-line-2">
                <motion.span className="block h-full rounded-full bg-gold" initial={false} animate={{ width: `${c * 100}%` }} transition={{ duration: 0.35 }} style={{ opacity: i === index ? 1 : 0.85 }} />
              </span>
            );
          })}
        </div>
      </motion.div>

      <AnimatePresence>
        {allDone && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, height: 0 }}
            animate={{ opacity: 1, scale: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="mt-4 flex items-center gap-3 rounded-3xl border border-gold bg-gold-soft p-4" role="status">
              <motion.div initial={{ rotate: -30, scale: 0 }} animate={{ rotate: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 12 }}>
                <Sparkles className="text-gold" />
              </motion.div>
              <div className="flex-1">
                <div className="font-bold">أتممت {cat.title}</div>
                <div className="text-xs text-muted">تقبّل الله منك، وجعلها في ميزان حسناتك</div>
              </div>
              <Link to="/adhkar" className="rounded-xl bg-gold px-3 py-2 text-xs font-bold text-on-gold">
                الأقسام
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* شريط التنقل بين الأذكار */}
      <div className="no-scrollbar -mx-4 mt-4 flex gap-1.5 overflow-x-auto px-4 pb-1" role="tablist" aria-label="قائمة الأذكار">
        {items.map((it, i) => {
          const c = counts?.[it.id] ?? 0;
          const complete = c >= it.count;
          return (
            <button
              key={it.id}
              role="tab"
              aria-selected={i === index}
              aria-label={`الذكر ${toArabicDigits(i + 1)}${complete ? ' (مكتمل)' : ''}`}
              onClick={() => go(i)}
              className={`flex h-8 min-w-8 shrink-0 items-center justify-center rounded-xl border px-2 text-xs font-bold transition-colors ${
                i === index ? 'border-gold bg-gold text-on-gold' : complete ? 'border-line bg-gold-soft text-gold' : 'border-line text-muted'
              }`}
            >
              {complete && i !== index ? <Check size={14} /> : toArabicDigits(i + 1)}
            </button>
          );
        })}
      </div>

      {/* بطاقة الذكر */}
      <div className="relative mt-3">
        <AnimatePresence mode="popLayout" initial={false} custom={dir}>
          <motion.article
            key={item.id}
            custom={dir}
            variants={{
              enter: (d: number) => ({ opacity: 0, x: d > 0 ? -40 : 40 }),
              center: { opacity: 1, x: 0 },
              exit: (d: number) => ({ opacity: 0, x: d > 0 ? 40 : -40 }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className={`card p-5 transition-colors ${done ? '!border-gold' : ''}`}
            onClick={tap}
            data-testid="dhikr-card"
          >
            <div className="mb-3 flex items-center justify-between text-xs text-muted">
              <span>
                {toArabicDigits(index + 1)} / {toArabicDigits(items.length)}
              </span>
              <span className="rounded-full bg-gold-soft px-2.5 py-1 font-semibold text-gold">{timesWord(item.count)}</span>
            </div>
            <DhikrBody d={item} />
            {item.virtue && <p className="mt-4 border-t border-line pt-3 text-center text-sm leading-relaxed text-muted">{item.virtue}</p>}
            <div className="mt-3 flex gap-2 rounded-2xl bg-card-2 p-3 text-xs leading-relaxed text-muted" onClick={(e) => e.stopPropagation()}>
              <BookMarked size={14} className="mt-0.5 shrink-0 text-gold" />
              <div>
                <span className="font-semibold text-fg">التخريج: </span>
                {item.source}
                {item.grade && <span className="mr-1 rounded-md bg-gold-soft px-1.5 py-0.5 font-semibold text-gold">{item.grade}</span>}
              </div>
            </div>
          </motion.article>
        </AnimatePresence>
      </div>

      {/* العداد */}
      <div className="mt-9 flex items-center justify-center gap-7">
        <button onClick={() => go(index - 1)} disabled={index === 0} className="card flex h-12 w-12 items-center justify-center !rounded-2xl disabled:opacity-35" aria-label="الذكر السابق">
          <ChevronRight size={22} />
        </button>

        <motion.button
          onClick={tap}
          whileTap={{ scale: 0.92 }}
          className="relative rounded-full"
          aria-label={`عدّاد الذكر: ${toArabicDigits(count)} من ${toArabicDigits(item.count)}`}
          data-testid="counter"
        >
          {/* الكرة المضيئة: تشعّ نبضة مع كل تسبيحة */}
          <span className="pointer-events-none absolute -inset-8 rounded-full" style={{ background: 'radial-gradient(circle, rgba(242,210,138,.26), transparent 65%)' }} />
          <AnimatePresence>
            {count > 0 && (
              <motion.span
                key={`pulse-${count}`}
                className="pointer-events-none absolute inset-0 rounded-full border-2 border-[#F2D28A]"
                initial={{ scale: 1, opacity: 0.8 }}
                animate={{ scale: 1.45, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.7, ease: 'easeOut' }}
              />
            )}
          </AnimatePresence>
          <span className="pointer-events-none absolute -inset-3 rounded-full border border-[rgba(242,210,138,.22)]" />
          <span
            className="relative block h-[168px] w-[168px] rounded-full p-[8px] transition-[background] duration-300"
            style={{ background: `conic-gradient(#F6E2AE ${(count / item.count) * 360}deg, var(--line-2) 0)` }}
          >
            <span
              className={`flex h-full w-full flex-col items-center justify-center rounded-full transition-colors duration-300 ${done ? 'text-on-gold' : 'text-fg'}`}
              style={{
                background: done ? 'radial-gradient(circle at 35% 30%, #F6E2AE, #C49B4C)' : 'radial-gradient(circle at 35% 30%, #22345A, #101B2D)',
                boxShadow: 'inset 0 2px 14px rgba(255,255,255,.08)',
                color: done ? '#0A1220' : '#F7F4EC',
              }}
            >
              <AnimatePresence mode="popLayout" initial={false}>
                {done ? (
                  <motion.span key="done" initial={{ scale: 0, rotate: -45 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 400, damping: 15 }}>
                    <Check size={52} strokeWidth={3} />
                  </motion.span>
                ) : (
                  <motion.span
                    key={count}
                    className="text-[3.4rem] font-bold leading-none"
                    initial={{ y: 14, opacity: 0, scale: 0.8 }}
                    animate={{ y: 0, opacity: 1, scale: 1 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 26 }}
                    data-testid="count-value"
                  >
                    {toArabicDigits(count)}
                  </motion.span>
                )}
              </AnimatePresence>
              {!done && <span className="mt-1.5 text-[0.7rem] text-[#9CA8B8]">{count === 0 ? 'اضغط للتسبيح' : `من ${toArabicDigits(item.count)}`}</span>}
            </span>
          </span>
          <AnimatePresence>{burstKey > 0 && done && <Burst key={burstKey} />}</AnimatePresence>
        </motion.button>

        <button
          onClick={() => go(index + 1)}
          disabled={index === items.length - 1}
          className="card flex h-12 w-12 items-center justify-center !rounded-2xl disabled:opacity-35"
          aria-label="الذكر التالي"
        >
          <ChevronLeft size={22} />
        </button>
      </div>

      <div className="mt-4 flex justify-center">
        <button
          onClick={() => setCount(cat.id, item.id, 0)}
          disabled={count === 0}
          className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs text-muted disabled:opacity-40"
        >
          <RotateCcw size={14} /> إعادة عدّاد هذا الذكر
        </button>
      </div>

      <ConfirmDialog
        open={confirmReset}
        title="إعادة القسم"
        message={`سيُعاد ضبط عدّادات ${cat.title} كلها إلى الصفر. هل تريد المتابعة؟`}
        confirmLabel="إعادة الضبط"
        onConfirm={() => {
          resetCategory(cat.id);
          setIndex(0);
          setConfirmReset(false);
        }}
        onCancel={() => setConfirmReset(false)}
      />
    </Page>
  );
}
