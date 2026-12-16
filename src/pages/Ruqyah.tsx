import { motion } from 'framer-motion';
import { BookMarked, Check, CheckCheck, Info, Pause, Play, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { ConfirmDialog } from '../components/controls';
import { itemVariants, Page } from '../components/Page';
import { ProgressBar } from '../components/ProgressRing';
import { BASMALA, surahName } from '../data/quran';
import { allRuqyahDuaKeys, allRuqyahVerseKeys, RUQYAH_NOTE, RUQYAH_SECTIONS, type RuqyahDua, type RuqyahPassage } from '../data/ruqyah';
import { timesWord, toArabicDigits } from '../lib/arabic';
import { playQueue, stopPlayer, usePlayer } from '../services/audio';
import { useProgress } from '../store/progress';

function CheckMark({ on }: { on: boolean }) {
  return (
    <motion.span
      className={`mt-2 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${on ? 'border-gold bg-gold text-on-gold' : 'border-line-2 text-transparent'}`}
      animate={{ scale: on ? [1, 1.2, 1] : 1 }}
      transition={{ duration: 0.3 }}
      aria-hidden="true"
    >
      <Check size={14} strokeWidth={3} />
    </motion.span>
  );
}

function Passage({ p }: { p: RuqyahPassage }) {
  const read = useProgress((s) => s.ruqyahRead);
  const { toggleRuqyah, setRuqyah } = useProgress.getState();
  const { groupId, currentKey, playing } = usePlayer();
  const keys = p.verses.map((v) => `${p.id}:${v.surah}:${v.ayah}`);
  const allRead = keys.every((k) => read[k]);
  const isPlaying = groupId === p.id;

  const play = (start = 0) => playQueue(p.id, p.verses.map((v) => ({ key: `${p.id}:${v.surah}:${v.ayah}`, global: v.global })), start);

  return (
    <motion.article variants={itemVariants} className="card p-4" data-testid={`passage-${p.id}`}>
      <div className="flex items-center gap-2">
        <div className="min-w-0 flex-1">
          <h3 className="text-lg font-bold">{p.title}</h3>
          <div className="text-xs text-muted">
            سورة {surahName(p.verses[0].surah)} · {p.verses.length === 1 ? `الآية ${toArabicDigits(p.verses[0].ayah)}` : `الآيات ${toArabicDigits(p.verses[0].ayah)}–${toArabicDigits(p.verses[p.verses.length - 1].ayah)}`}
          </div>
        </div>
        <button
          onClick={() => (isPlaying ? stopPlayer() : play())}
          className="flex h-10 items-center gap-1.5 rounded-xl bg-gold-soft px-3 text-xs font-semibold text-gold"
          aria-label={isPlaying ? `إيقاف تلاوة ${p.title}` : `الاستماع إلى ${p.title}`}
        >
          {isPlaying && playing ? <Pause size={15} /> : <Play size={15} />} {isPlaying ? 'إيقاف' : 'استماع'}
        </button>
        <button
          onClick={() => setRuqyah(keys, !allRead)}
          className={`flex h-10 w-10 items-center justify-center rounded-xl ${allRead ? 'bg-gold text-on-gold' : 'bg-gold-soft text-gold'}`}
          aria-label={allRead ? 'إلغاء تحديد الكل' : 'تحديد الكل كمقروء'}
        >
          <CheckCheck size={17} />
        </button>
      </div>

      {p.basmala && <p className="text-quran mt-3 text-center text-gold">{BASMALA}</p>}
      <div className="mt-2 space-y-1">
        {p.verses.map((v, i) => {
          const k = keys[i];
          const on = Boolean(read[k]);
          const current = currentKey === k;
          return (
            <div key={k} className={`flex items-start gap-1 rounded-2xl transition-colors ${current ? 'bg-gold-soft' : ''}`}>
              <button
                onClick={() => toggleRuqyah(k)}
                className={`flex flex-1 items-start gap-3 px-2 py-1.5 text-right ${on && !current ? 'opacity-70' : ''}`}
                aria-pressed={on}
                aria-label={`الآية ${toArabicDigits(v.ayah)}${on ? ' (مقروءة)' : ''}`}
              >
                <CheckMark on={on} />
                <span className="text-quran flex-1">
                  {v.text}
                  <span className="ayah-mark">﴿{toArabicDigits(v.ayah)}﴾</span>
                </span>
              </button>
              <button
                onClick={() => play(i)}
                className="mt-2 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted"
                aria-label={`استماع إلى الآية ${toArabicDigits(v.ayah)}`}
              >
                <Play size={14} />
              </button>
            </div>
          );
        })}
      </div>
      <p className="mt-3 flex gap-2 rounded-2xl bg-card-2 p-3 text-xs leading-relaxed text-muted">
        <BookMarked size={14} className="mt-0.5 shrink-0 text-gold" />
        <span>{p.evidence}</span>
      </p>
    </motion.article>
  );
}

function Dua({ d }: { d: RuqyahDua }) {
  const key = `dua:${d.id}`;
  const on = useProgress((s) => Boolean(s.ruqyahRead[key]));
  const toggle = useProgress((s) => s.toggleRuqyah);
  return (
    <motion.article variants={itemVariants} className={`card p-4 ${on ? '!border-gold' : ''}`}>
      {d.instruction && <p className="mb-2 text-sm text-muted">{d.instruction}</p>}
      <p className="font-dhikr text-reading">{d.text}</p>
      <div className="mt-3 flex items-center gap-2">
        {d.count && <span className="rounded-full bg-gold-soft px-2.5 py-1 text-xs font-semibold text-gold">{timesWord(d.count)}</span>}
        <span className="rounded-full bg-gold-soft px-2.5 py-1 text-xs font-semibold text-gold">{d.grade}</span>
        <button
          onClick={() => toggle(key)}
          className={`mr-auto flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold ${on ? 'bg-gold text-on-gold' : 'border border-line'}`}
          aria-pressed={on}
        >
          <Check size={14} /> {on ? 'تمت القراءة' : 'تحديد كمقروء'}
        </button>
      </div>
      <p className="mt-3 flex gap-2 rounded-2xl bg-card-2 p-3 text-xs leading-relaxed text-muted">
        <BookMarked size={14} className="mt-0.5 shrink-0 text-gold" />
        <span>{d.source}</span>
      </p>
    </motion.article>
  );
}

export default function Ruqyah() {
  const read = useProgress((s) => s.ruqyahRead);
  const resetRuqyah = useProgress((s) => s.resetRuqyah);
  const [confirm, setConfirm] = useState(false);
  const total = allRuqyahVerseKeys().length + allRuqyahDuaKeys().length;
  const done = Object.keys(read).length;

  return (
    <Page
      title="الرقية الشرعية"
      subtitle="من القرآن الكريم والسنة الصحيحة"
      actions={
        <button onClick={() => setConfirm(true)} className="card flex h-10 w-10 items-center justify-center !rounded-2xl" aria-label="إعادة ضبط القراءة">
          <RotateCcw size={18} />
        </button>
      }
    >
      <motion.div variants={itemVariants} className="card p-4">
        <div className="flex items-center justify-between text-sm">
          <span className="font-semibold">تقدّم القراءة</span>
          <span className="text-gold" data-testid="ruqyah-progress">
            {toArabicDigits(done)} / {toArabicDigits(total)}
          </span>
        </div>
        <div className="mt-3">
          <ProgressBar value={done / total} />
        </div>
        <p className="mt-3 flex gap-2 text-xs leading-relaxed text-muted">
          <Info size={14} className="mt-0.5 shrink-0 text-gold" />
          <span>{RUQYAH_NOTE} اضغط على الآية لتحديدها كمقروءة، واضغط «استماع» لسماع التلاوة (تحتاج اتصالًا بالإنترنت).</span>
        </p>
      </motion.div>

      {RUQYAH_SECTIONS.map((s) => (
        <section key={s.id} className="mt-6" aria-labelledby={`sec-${s.id}`}>
          <motion.div variants={itemVariants} className="mb-3 px-1">
            <h2 id={`sec-${s.id}`} className="text-lg font-bold text-gold">
              {s.title}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-muted">{s.description}</p>
            {s.quote && (
              <p className="text-quran mt-1 text-center text-base">
                ﴿{s.quote.text}﴾ <span className="font-sans text-xs text-muted">[الإسراء: {toArabicDigits(s.quote.ayah)}]</span>
              </p>
            )}
          </motion.div>
          <div className="space-y-3">
            {s.passages?.map((p) => <Passage key={p.id} p={p} />)}
            {s.duas?.map((d) => <Dua key={d.id} d={d} />)}
          </div>
        </section>
      ))}

      <ConfirmDialog
        open={confirm}
        title="إعادة ضبط الرقية"
        message="سيتم إلغاء تحديد جميع الآيات والأدعية المقروءة."
        confirmLabel="إعادة الضبط"
        onConfirm={() => {
          resetRuqyah();
          setConfirm(false);
        }}
        onCancel={() => setConfirm(false)}
      />
    </Page>
  );
}
