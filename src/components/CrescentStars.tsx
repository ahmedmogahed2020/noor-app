import { motion, useReducedMotion } from 'framer-motion';
import { useMemo } from 'react';

/** هلال ونجوم بحركة هادئة (خلفية زخرفية) */
export function CrescentStars({ className = '' }: { className?: string }) {
  const reduce = useReducedMotion();
  const stars = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => ({
        x: (i * 37) % 100,
        y: (i * 53) % 70,
        r: i % 3 === 0 ? 1.6 : 1,
        d: 2.5 + (i % 5) * 0.7,
        delay: (i % 7) * 0.4,
      })),
    [],
  );
  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`} aria-hidden="true">
      <svg className="absolute inset-0 h-full w-full" preserveAspectRatio="none">
        {stars.map((s, i) => (
          <motion.circle
            key={i}
            cx={`${s.x}%`}
            cy={`${s.y}%`}
            r={s.r}
            fill="var(--gold)"
            initial={{ opacity: 0.15 }}
            animate={reduce ? { opacity: 0.4 } : { opacity: [0.15, 0.8, 0.15] }}
            transition={{ duration: s.d, repeat: Infinity, delay: s.delay, ease: 'easeInOut' }}
          />
        ))}
      </svg>
      <motion.svg
        viewBox="0 0 64 64"
        className="absolute -top-3 left-4 h-24 w-24 opacity-90"
        animate={reduce ? undefined : { y: [0, -5, 0], rotate: [0, 3, 0] }}
        transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
      >
        <defs>
          <radialGradient id="moon-glow">
            <stop offset="0%" stopColor="var(--gold)" stopOpacity="0.35" />
            <stop offset="100%" stopColor="var(--gold)" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="32" cy="32" r="30" fill="url(#moon-glow)" />
        <path d="M38 14a18 18 0 1 0 12 31.4A15 15 0 1 1 38 14z" fill="var(--gold)" />
      </motion.svg>
    </div>
  );
}
