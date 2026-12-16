import { AnimatePresence, motion } from 'framer-motion';
import { Loader2, Pause, Play, Square, X } from 'lucide-react';
import { clearPlayerError, stopPlayer, togglePause, usePlayer } from '../services/audio';
import { RECITERS, useSettings } from '../store/settings';
import { surahName } from '../data/quran';
import { toArabicDigits } from '../lib/arabic';

/** شريط المشغّل الصوتي العائم */
export function AudioBar() {
  const { queue, index, playing, loading, error, currentKey } = usePlayer();
  const reciter = useSettings((s) => s.reciter);
  const active = Boolean(currentKey) || Boolean(error);
  const [, surah, ayah] = (currentKey ?? '').split(':');
  return (
    <AnimatePresence>
      {active && (
        <motion.div
          className="fixed inset-x-0 z-40 px-4"
          style={{ bottom: 'calc(env(safe-area-inset-bottom) + 5.6rem)' }}
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 30, opacity: 0 }}
        >
          <div className="card mx-auto flex max-w-lg items-center gap-3 px-4 py-3" role="region" aria-label="مشغّل التلاوة">
            {error ? (
              <>
                <div className="flex-1 text-sm">{error}</div>
                <button onClick={clearPlayerError} aria-label="إغلاق" className="text-muted">
                  <X size={18} />
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={togglePause}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-gold text-on-gold"
                  aria-label={playing ? 'إيقاف مؤقت' : 'تشغيل'}
                >
                  {loading ? <Loader2 size={18} className="animate-spin" /> : playing ? <Pause size={18} /> : <Play size={18} />}
                </button>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-semibold">
                    سورة {surahName(Number(surah))} – الآية {toArabicDigits(ayah ?? '')}
                  </div>
                  <div className="truncate text-xs text-muted">
                    {RECITERS.find((r) => r.id === reciter)?.name} · {toArabicDigits(index + 1)} / {toArabicDigits(queue.length)}
                  </div>
                </div>
                <button onClick={stopPlayer} aria-label="إيقاف التلاوة" className="text-muted">
                  <Square size={18} />
                </button>
              </>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
