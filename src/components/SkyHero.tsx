import { motion, useReducedMotion } from 'framer-motion';
import { useMemo, type ReactNode } from 'react';
import { toArabicDigits } from '../lib/arabic';
import { PRAYER_NAMES, SALAH_KEYS, type DayTimings } from '../lib/prayer';
import { arcPoint, SKY_GRADIENTS, skyState, type SkyPhase } from '../lib/sky';

const W = 390;
const H = 220;

function Stars({ visible }: { visible: boolean }) {
  const reduce = useReducedMotion();
  const stars = useMemo(
    () => Array.from({ length: 26 }, (_, i) => ({ x: (i * 53) % 100, y: (i * 37) % 62, r: i % 4 === 0 ? 1.4 : 0.9, d: 2 + (i % 5) * 0.6 })),
    [],
  );
  return (
    <svg className="absolute inset-0 h-full w-full transition-opacity duration-[1500ms]" style={{ opacity: visible ? 1 : 0.15 }} aria-hidden="true">
      {stars.map((s, i) => (
        <motion.circle
          key={i}
          cx={`${s.x}%`}
          cy={`${s.y}%`}
          r={s.r}
          fill="#F6E2AE"
          animate={reduce ? undefined : { opacity: [0.2, 0.9, 0.2] }}
          transition={{ duration: s.d, repeat: Infinity, delay: (i % 6) * 0.35 }}
        />
      ))}
    </svg>
  );
}

/** أفق مساجد – بلون خلفية الصفحة ليذوب فيها */
export function Skyline() {
  return (
    <svg viewBox="0 0 390 120" preserveAspectRatio="none" className="block h-[84px] w-full" aria-hidden="true">
      <path
        fill="var(--bg)"
        d="M0 120V92h22V64h5v-9l3-7 3 7v9h5v28h20a34 34 0 0 1 68 0h14V74a22 22 0 0 1 44 0v18h18V40h5v-10l4-10 4 10v10h5v52h22a46 46 0 0 1 92 0h12V60h5v-8l3-7 3 7v8h5v32h21v28z"
      />
    </svg>
  );
}

function arcPath(from: number, to: number) {
  const pts: string[] = [];
  const n = Math.max(2, Math.round((to - from) * 60));
  for (let i = 0; i <= n; i++) {
    const [x, y] = arcPoint(from + ((to - from) * i) / n, W, H);
    pts.push(`${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return pts.join(' ');
}

/**
 * سماء المواقيت: لون السماء حسب الوقت، والشمس تتحرك على قوس يمر بالصلوات الخمس.
 * children: المحتوى فوق الأفق (العنوان والعدّاد).
 */
export function SkyHero({ day, now, header, children, compact = false }: { day?: DayTimings; now: number; header?: ReactNode; children?: ReactNode; compact?: boolean }) {
  const reduce = useReducedMotion();
  const s = skyState(day, now);
  const phases = Object.keys(SKY_GRADIENTS) as SkyPhase[];
  const sun = s.sun !== null ? arcPoint(s.sun, W, H) : null;

  return (
    <section
      className="relative -mx-4 overflow-hidden"
      style={{ marginTop: 'calc(-1 * max(env(safe-area-inset-top), 0.75rem))', paddingTop: 'max(env(safe-area-inset-top), 0.75rem)' }}
      aria-label="سماء المواقيت"
      data-phase={s.phase}
    >
      {phases.map((p) => (
        <div
          key={p}
          className="absolute inset-0 transition-opacity duration-[1500ms]"
          style={{ background: SKY_GRADIENTS[p], opacity: p === s.phase ? 1 : 0 }}
        />
      ))}
      <Stars visible={s.phase === 'night' || s.phase === 'dawn' || s.phase === 'sunset'} />

      <div className="relative px-5 pt-2">{header}</div>

      <div className={`relative mx-auto w-full max-w-lg ${compact ? 'mt-0' : 'mt-1'}`}>
        <svg viewBox={`0 0 ${W} ${H}`} className="block w-full" aria-hidden="true">
          <defs>
            <radialGradient id="sky-sun">
              <stop offset="0" stopColor="#FFF3CF" />
              <stop offset=".35" stopColor="#F2D28A" stopOpacity=".9" />
              <stop offset="1" stopColor="#F2D28A" stopOpacity="0" />
            </radialGradient>
          </defs>
          <path d={arcPath(0, 1)} fill="none" stroke="#FFFFFF" strokeOpacity=".22" strokeWidth="2" strokeDasharray="2 6" strokeLinecap="round" />
          {s.sun !== null && (
            <motion.path
              d={arcPath(0, s.sun)}
              fill="none"
              stroke="#F2D28A"
              strokeWidth="2.2"
              strokeLinecap="round"
              initial={reduce ? false : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
            />
          )}
          {SALAH_KEYS.map((k) => {
            const [x, y] = arcPoint(s.marks[k], W, H);
            const passed = s.sun !== null && s.marks[k] <= s.sun + 1e-6;
            return (
              <g key={k}>
                <circle cx={x} cy={y} r="5" fill={passed ? '#F6E2AE' : '#0A1220'} stroke="#F6E2AE" strokeWidth="1.5" />
                <text x={x} y={y - 13} textAnchor="middle" fontSize="11.5" fontWeight="600" fill={passed ? '#F6E2AE' : '#DCE3EE'} fontFamily="IBM Plex Sans Arabic">
                  {PRAYER_NAMES[k]}
                </text>
              </g>
            );
          })}
          {sun ? (
            <motion.g initial={reduce ? false : { opacity: 0, scale: 0.4 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.55, duration: 0.5 }} style={{ transformOrigin: `${sun[0]}px ${sun[1]}px` }}>
              <motion.circle
                cx={sun[0]}
                cy={sun[1]}
                r="44"
                fill="url(#sky-sun)"
                animate={reduce ? undefined : { r: [40, 48, 40] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
              />
              <circle cx={sun[0]} cy={sun[1]} r="10.5" fill="#FFF6DD" />
            </motion.g>
          ) : (
            <motion.g animate={reduce ? undefined : { y: [0, -4, 0] }} transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}>
              <circle cx={W / 2} cy={58} r="40" fill="url(#sky-sun)" opacity=".5" />
              <path d={`M${W / 2 + 6} 38a20 20 0 1 0 14 34.6A16.6 16.6 0 1 1 ${W / 2 + 6} 38z`} fill="#F2D28A" />
            </motion.g>
          )}
        </svg>
        <div className="absolute inset-x-0 text-center" style={{ top: '52%' }}>
          {children}
        </div>
      </div>
      <div className="relative -mt-6">
        <Skyline />
      </div>
      <span className="sr-only">{s.sun !== null ? `انقضى ${toArabicDigits(Math.round(((s.sun - 0.04) / 0.92) * 100))}٪ من الوقت بين الفجر والعشاء` : 'الليل'}</span>
    </section>
  );
}
