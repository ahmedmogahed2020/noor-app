import { motion } from 'framer-motion';

/** شعار نُور: هلال ذهبي ونجمة */
export function LogoMark({ size = 44, animate = false }: { size?: number; animate?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="noor-gold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F0D79B" />
          <stop offset="100%" stopColor="#C9A55A" />
        </linearGradient>
      </defs>
      <motion.path
        d="M40 8a24 24 0 1 0 16 41.9A20 20 0 1 1 40 8z"
        fill="url(#noor-gold)"
        initial={animate ? { pathLength: 0, opacity: 0, rotate: -20 } : false}
        animate={{ pathLength: 1, opacity: 1, rotate: 0 }}
        transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
        style={{ originX: '50%', originY: '50%' }}
      />
      <motion.path
        d="M46 20l1.8 4.6 4.9.3-3.8 3.1 1.2 4.8L46 30.1l-4.1 2.7 1.2-4.8-3.8-3.1 4.9-.3z"
        fill="url(#noor-gold)"
        initial={animate ? { scale: 0, opacity: 0 } : false}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: animate ? 0.7 : 0, type: 'spring', stiffness: 260, damping: 14 }}
        style={{ originX: '46px', originY: '26px' }}
      />
    </svg>
  );
}

export function Wordmark({ className = '' }: { className?: string }) {
  return (
    <span className={`font-dhikr font-bold gold-gradient-text ${className}`} style={{ lineHeight: 1.2 }}>
      نُور
    </span>
  );
}
