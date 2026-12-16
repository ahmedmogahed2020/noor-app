import { useMemo } from 'react';

/** رسوم افتتاح التطبيق: «ن» تُكتب بالحبر الذهبي، نجمة تسقط فتصير نقطتها، ثم انفجار ضوئي ودخول للتطبيق */
export const SPLASH_MS = 3400;

function Star8({ className }: { className?: string }) {
  return (
    <svg viewBox="-10 -10 20 20" className={className} aria-hidden="true">
      <g>
        <rect x="-6" y="-6" width="12" height="12" />
        <rect x="-6" y="-6" width="12" height="12" transform="rotate(45)" />
      </g>
    </svg>
  );
}

export function Splash() {
  const stars = useMemo(
    () =>
      Array.from({ length: 36 }, (_, i) => ({
        left: `${(i * 97) % 100}%`,
        top: `${(i * 61) % 100}%`,
        size: i % 4 === 0 ? 3 : 2,
        delay: `${(i % 7) * 0.12}s`,
      })),
    [],
  );
  return (
    <div className="sp-root" role="status" aria-label="جارٍ فتح تطبيق نُور">
      <div className="sp-zoom">
        <div className="sp-bg" />
        {stars.map((s, i) => (
          <i key={i} className="sp-twinkle" style={{ left: s.left, top: s.top, width: s.size, height: s.size, animationDelay: s.delay }} />
        ))}
        <div className="sp-stage">
          <div className="sp-halo" />
          <div className="sp-rays">
            {Array.from({ length: 16 }, (_, i) => (
              <b key={i} style={{ transform: `rotate(${i * 22.5}deg)` }} />
            ))}
          </div>
          <div className="sp-ring" />
          <div className="sp-ring sp-r2" />
          <div className="sp-tile" />
          <div className="sp-glyph">ں</div>
          <div className="sp-trail" />
          <div className="sp-star">
            <Star8 className="sp-star-svg" />
          </div>
        </div>
        <div className="sp-word">نُور</div>
        <div className="sp-tag">أذكار · رقية · صلاة</div>
      </div>
    </div>
  );
}
