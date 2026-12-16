import { AnimatePresence, motion } from 'framer-motion';
import { create } from 'zustand';

interface ToastState {
  message?: string;
  id: number;
}

const useToast = create<ToastState>(() => ({ id: 0 }));
let timer: number | undefined;

export function toast(message: string) {
  window.clearTimeout(timer);
  useToast.setState((s) => ({ message, id: s.id + 1 }));
  timer = window.setTimeout(() => useToast.setState({ message: undefined }), 2800);
}

export function ToastHost() {
  const { message, id } = useToast();
  return (
    <div className="pointer-events-none fixed inset-x-0 z-[60] flex justify-center px-6" style={{ bottom: 'calc(env(safe-area-inset-bottom) + 6.5rem)' }}>
      <AnimatePresence>
        {message && (
          <motion.div
            key={id}
            role="status"
            className="rounded-2xl border border-line bg-card-solid px-4 py-3 text-center text-sm shadow-lg"
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8 }}
          >
            {message}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
