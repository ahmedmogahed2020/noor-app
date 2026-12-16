import data from './quran.json';

export interface Verse {
  surah: number;
  ayah: number;
  text: string;
  /** الرقم التسلسلي للآية في المصحف (١ – ٦٢٣٦) ويُستخدم لمشغل التلاوة */
  global: number;
}

const verses = data.verses as Record<string, Verse>;
const surahs = data.surahs as Record<string, { name: string; totalVerses: number }>;

export const QURAN_TEXT_SOURCE = data.source;
export const BASMALA = verses['1:1'].text;

export function verse(surah: number, ayah: number): Verse {
  const v = verses[`${surah}:${ayah}`];
  if (!v) throw new Error(`Missing verse ${surah}:${ayah}`);
  return v;
}

export function verseRange(surah: number, from: number, to: number): Verse[] {
  const out: Verse[] = [];
  for (let a = from; a <= to; a++) out.push(verse(surah, a));
  return out;
}

export function surahName(surah: number): string {
  return surahs[String(surah)]?.name ?? '';
}
