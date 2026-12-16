import { motion } from 'framer-motion';

/** نجمة ثمانية (تحلّ محل نقطة النون في الشعار) */
function Star8({ fill }: { fill: string }) {
  return (
    <svg viewBox="-10 -10 20 20" className="h-full w-full" aria-hidden="true">
      <g fill={fill}>
        <rect x="-6" y="-6" width="12" height="12" />
        <rect x="-6" y="-6" width="12" height="12" transform="rotate(45)" />
      </g>
    </svg>
  );
}

/** شعار نُور: حرف «ن» بالخط العربي بلون كحلي على مربع ذهبي، والنقطة نجمة ثمانية */
export function LogoMark({ size = 44, animate = false }: { size?: number; animate?: boolean }) {
  return (
    <motion.div
      className="relative shrink-0 overflow-hidden"
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.22,
        background: 'radial-gradient(circle at 30% 20%, #F6E2AE 0%, #E2C27C 45%, #C49B4C 100%)',
        boxShadow: animate ? '0 0 60px rgba(214,181,109,.35)' : undefined,
      }}
      initial={animate ? { scale: 0.6, opacity: 0, rotate: -8 } : false}
      animate={{ scale: 1, opacity: 1, rotate: 0 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      aria-hidden="true"
    >
      <span
        className="absolute inset-x-0 text-center font-dhikr font-bold"
        style={{ top: -size * 0.015, fontSize: size * 0.95, lineHeight: 1, color: '#0A1220' }}
      >
        ں
      </span>
      <motion.span
        className="absolute"
        style={{ width: size * 0.15, height: size * 0.15, left: size * 0.43, top: size * 0.125 }}
        initial={animate ? { scale: 0, rotate: -90 } : false}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ delay: animate ? 0.55 : 0, type: 'spring', stiffness: 260, damping: 12 }}
      >
        <Star8 fill="#0A1220" />
      </motion.span>
    </motion.div>
  );
}

export function Wordmark({ className = '' }: { className?: string }) {
  return (
    <span className={`font-dhikr font-bold gold-gradient-text ${className}`} style={{ lineHeight: 1.2 }}>
      نُور
    </span>
  );
}
