import { AnimatePresence, motion } from 'framer-motion';
import { formatCountdown } from '../lib/arabic';

/** عداد تنازلي بحركة هادئة لكل رقم */
export function Countdown({ ms, className = '' }: { ms: number; className?: string }) {
  const full = formatCountdown(ms);
  // إخفاء الساعات عندما تكون صفرًا: «٥٣:٥٧» بدل «٠٠:٥٣:٥٧»
  const chars = (full.startsWith('٠٠:') ? full.slice(3) : full).split('');
  return (
    <span className={`inline-flex tabular-nums ${className}`} dir="ltr" aria-live="off">
      {chars.map((c, i) =>
        c === ':' ? (
          <span key={`sep-${i}`} className="mx-0.5 opacity-60">
            :
          </span>
        ) : (
          <span key={i} className="relative inline-block overflow-hidden" style={{ width: '0.62em', height: '1.25em' }}>
            <AnimatePresence initial={false} mode="popLayout">
              <motion.span
                key={c}
                className="absolute inset-0 text-center"
                initial={{ y: '-100%', opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: '100%', opacity: 0 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              >
                {c}
              </motion.span>
            </AnimatePresence>
          </span>
        ),
      )}
    </span>
  );
}
