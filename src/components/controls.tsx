import { AnimatePresence, motion } from 'framer-motion';
import type { ReactNode } from 'react';

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${checked ? 'bg-gold' : 'bg-line-2'}`}
      style={{ border: '1px solid var(--line)' }}
    >
      <motion.span
        className="absolute top-0.5 h-5.5 w-5.5 rounded-full bg-white shadow"
        style={{ width: 22, height: 22 }}
        initial={false}
        animate={{ right: checked ? 2 : 24 }}
        transition={{ type: 'spring', stiffness: 500, damping: 32 }}
      />
    </button>
  );
}

export function Segmented<T extends string | number>({
  value,
  options,
  onChange,
  name,
  label,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
  /** معرّف داخلي للحركة */
  name: string;
  /** وصف للقارئ الصوتي */
  label: string;
}) {
  return (
    <div className="flex rounded-2xl bg-line-2 p-1" role="radiogroup" aria-label={label}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={String(o.value)}
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.value)}
            className={`relative flex-1 rounded-xl px-3 py-2 text-sm font-medium ${on ? 'text-on-gold' : 'text-muted'}`}
          >
            {on && (
              <motion.span
                layoutId={`seg-${name}`}
                className="absolute inset-0 rounded-xl bg-gold"
                transition={{ type: 'spring', stiffness: 420, damping: 34 }}
              />
            )}
            <span className="relative">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export function Select<T extends string | number>({
  value,
  onChange,
  options,
  label,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string }[];
  label: string;
}) {
  return (
    <select
      aria-label={label}
      value={String(value)}
      onChange={(e) => {
        const raw = e.target.value;
        const match = options.find((o) => String(o.value) === raw);
        if (match) onChange(match.value);
      }}
      className="w-full appearance-none rounded-2xl border border-line bg-card-2 px-4 py-3 text-sm text-fg outline-none"
      style={{
        backgroundImage:
          "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%23D6B56D' stroke-width='2.5'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'left 1rem center',
      }}
    >
      {options.map((o) => (
        <option key={String(o.value)} value={String(o.value)}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

export function Row({ title, hint, children, icon }: { title: string; hint?: ReactNode; children?: ReactNode; icon?: ReactNode }) {
  return (
    <div className="flex items-center gap-3 py-3">
      {icon && <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gold-soft text-gold">{icon}</div>}
      <div className="min-w-0 flex-1">
        <div className="text-[0.95rem] font-medium">{title}</div>
        {hint && <div className="mt-0.5 text-xs leading-relaxed text-muted">{hint}</div>}
      </div>
      {children}
    </div>
  );
}

export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50 flex items-end justify-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <button className="absolute inset-0 bg-black/55" onClick={onClose} aria-label="إغلاق" />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            className="relative max-h-[85dvh] w-full max-w-lg overflow-hidden rounded-t-[1.75rem] border border-line bg-card-solid"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 380, damping: 38 }}
          >
            <div className="mx-auto mt-2.5 h-1.5 w-12 rounded-full bg-line-2" />
            <h2 className="px-5 pb-2 pt-3 text-lg font-bold">{title}</h2>
            <div className="no-scrollbar max-h-[72dvh] overflow-y-auto px-5" style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 1.25rem)' }}>
              {children}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel,
  onConfirm,
  onCancel,
  danger,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  danger?: boolean;
}) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50 flex items-center justify-center p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <button className="absolute inset-0 bg-black/55" onClick={onCancel} aria-label="إلغاء" />
          <motion.div
            role="alertdialog"
            aria-modal="true"
            aria-label={title}
            className="relative w-full max-w-sm rounded-3xl border border-line bg-card-solid p-6"
            initial={{ scale: 0.92, y: 10 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0 }}
          >
            <h2 className="text-lg font-bold">{title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">{message}</p>
            <div className="mt-5 flex gap-2">
              <button
                onClick={onConfirm}
                className={`flex-1 rounded-2xl py-3 text-sm font-bold ${danger ? 'bg-red-500/90 text-white' : 'bg-gold text-on-gold'}`}
              >
                {confirmLabel}
              </button>
              <button onClick={onCancel} className="flex-1 rounded-2xl border border-line py-3 text-sm font-medium">
                إلغاء
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return <h2 className="mb-2 mt-6 px-1 text-sm font-semibold text-gold">{children}</h2>;
}
