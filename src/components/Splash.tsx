import { motion } from 'framer-motion';
import { LogoMark } from './Logo';

export function Splash() {
  return (
    <motion.div
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-midnight"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.5, ease: 'easeOut' } }}
      role="status"
      aria-label="جارٍ فتح تطبيق نُور"
    >
      <motion.div
        className="absolute h-72 w-72 rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(214,181,109,.22), transparent 65%)' }}
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1.15, opacity: 1 }}
        transition={{ duration: 1.4, ease: 'easeOut' }}
      />
      <LogoMark size={104} animate />
      <motion.h1
        className="mt-5 font-dhikr text-6xl font-bold"
        style={{ color: '#E6C784' }}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.45, duration: 0.6 }}
      >
        نُور
      </motion.h1>
      <motion.p
        className="mt-3 text-sm tracking-wide"
        style={{ color: '#9CA8B8' }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.85, duration: 0.6 }}
      >
        أذكار · رقية · صلاة
      </motion.p>
    </motion.div>
  );
}
