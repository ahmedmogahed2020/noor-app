import { motion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { useNavigate } from 'react-router';

export const pageVariants = {
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.32, ease: [0.22, 1, 0.36, 1] as const, staggerChildren: 0.05 } },
  exit: { opacity: 0, y: -8, transition: { duration: 0.18 } },
};

export const itemVariants = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] as const } },
};

interface Props {
  title?: string;
  subtitle?: string;
  back?: boolean | string;
  actions?: ReactNode;
  children: ReactNode;
}

export function Page({ title, subtitle, back, actions, children }: Props) {
  const navigate = useNavigate();
  return (
    <motion.main
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="safe-top safe-bottom mx-auto w-full max-w-lg px-4"
    >
      {title && (
        <motion.header variants={itemVariants} className="mb-4 flex items-center gap-3 pt-2">
          {back && (
            <button
              onClick={() => (typeof back === 'string' ? navigate(back) : navigate(-1))}
              className="card flex h-10 w-10 shrink-0 items-center justify-center !rounded-2xl"
              aria-label="رجوع"
            >
              <ChevronRight size={20} />
            </button>
          )}
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-2xl font-bold">{title}</h1>
            {subtitle && <p className="mt-0.5 text-sm text-muted">{subtitle}</p>}
          </div>
          {actions}
        </motion.header>
      )}
      {children}
    </motion.main>
  );
}
