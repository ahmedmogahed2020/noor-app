import { motion } from 'framer-motion';
import { Clock3, House, Settings2, ShieldCheck, Sparkles } from 'lucide-react';
import { NavLink, useLocation } from 'react-router';

const ITEMS = [
  { to: '/', label: 'الرئيسية', icon: House },
  { to: '/adhkar', label: 'الأذكار', icon: Sparkles },
  { to: '/ruqyah', label: 'الرقية', icon: ShieldCheck },
  { to: '/prayer', label: 'الصلاة', icon: Clock3 },
  { to: '/settings', label: 'الإعدادات', icon: Settings2 },
];

export function BottomNav() {
  const { pathname } = useLocation();
  const active = (to: string) => (to === '/' ? pathname === '/' : pathname.startsWith(to));
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 px-3"
      style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 0.6rem)' }}
      aria-label="التنقل الرئيسي"
    >
      <div
        className="mx-auto flex max-w-lg items-stretch justify-between border border-line px-1.5 py-1.5"
        style={{ borderRadius: '1.6rem', background: 'color-mix(in srgb, var(--card-solid) 94%, transparent)', boxShadow: 'var(--shadow)', backdropFilter: 'blur(16px)' }}
      >
        {ITEMS.map(({ to, label, icon: Icon }) => {
          const on = active(to);
          return (
            <NavLink
              key={to}
              to={to}
              className="relative flex flex-1 flex-col items-center gap-0.5 rounded-2xl py-2 text-[0.7rem] font-medium"
              aria-current={on ? 'page' : undefined}
            >
              {on && (
                <motion.span
                  layoutId="nav-pill"
                  className="absolute inset-0 rounded-2xl bg-gold-soft"
                  style={{ border: '1px solid var(--line)' }}
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                />
              )}
              <motion.span
                className="relative"
                animate={{ y: on ? -1 : 0, scale: on ? 1.08 : 1 }}
                transition={{ type: 'spring', stiffness: 400, damping: 25 }}
              >
                <Icon size={21} strokeWidth={on ? 2.2 : 1.8} className={on ? 'text-gold' : 'text-muted'} />
              </motion.span>
              <span className={`relative ${on ? 'text-gold' : 'text-muted'}`}>{label}</span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
