import { Fragment } from 'react';
import { BASMALA, surahName, type Verse } from '../data/quran';
import { toArabicDigits } from '../lib/arabic';

/** يعرض آيات بالرسم العثماني مع أرقام الآيات، وعناوين السور عند تعددها */
export function QuranText({ verses, basmala, highlightKey, keyPrefix = '' }: { verses: Verse[]; basmala?: boolean; highlightKey?: string; keyPrefix?: string }) {
  const groups: Verse[][] = [];
  for (const v of verses) {
    const last = groups[groups.length - 1];
    if (last && last[0].surah === v.surah) last.push(v);
    else groups.push([v]);
  }
  const multi = groups.length > 1;
  return (
    <div className="text-quran text-fg" dir="rtl" lang="ar">
      {groups.map((g) => (
        <Fragment key={g[0].surah}>
          {multi && <div className="mb-1 mt-3 text-center font-sans text-xs font-semibold text-gold">سورة {surahName(g[0].surah)}</div>}
          {basmala && g[0].surah !== 1 && g[0].ayah === 1 && <p className="mb-1 text-center text-gold">{BASMALA}</p>}
          <p className="text-justify" style={{ textAlignLast: 'center' }}>
            {g.map((v) => (
              <span
                key={v.ayah}
                className={highlightKey === `${keyPrefix}${v.surah}:${v.ayah}` ? 'rounded-lg bg-gold-soft' : undefined}
              >
                {v.text}
                <span className="ayah-mark">﴿{toArabicDigits(v.ayah)}﴾</span>{' '}
              </span>
            ))}
          </p>
        </Fragment>
      ))}
    </div>
  );
}
