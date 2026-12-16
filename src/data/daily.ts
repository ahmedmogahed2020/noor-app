/** ذكر اليوم: أحاديث صحيحة قصيرة في فضل الذكر، تتغير يوميًا */
import { verse, surahName, type Verse } from './quran';

export interface DailyDhikr {
  text: string;
  source: string;
}

export const DAILY_DHIKR: DailyDhikr[] = [
  {
    text: 'كَلِمَتَانِ خَفِيفَتَانِ عَلَى اللِّسَانِ، ثَقِيلَتَانِ فِي الْمِيزَانِ، حَبِيبَتَانِ إِلَى الرَّحْمَنِ: سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ',
    source: 'البخاري (٦٤٠٦) ومسلم (٢٦٩٤)',
  },
  {
    text: 'أَحَبُّ الْكَلَامِ إِلَى اللَّهِ أَرْبَعٌ: سُبْحَانَ اللَّهِ، وَالْحَمْدُ لِلَّهِ، وَلَا إِلَهَ إِلَّا اللَّهُ، وَاللَّهُ أَكْبَرُ، لَا يَضُرُّكَ بِأَيِّهِنَّ بَدَأْتَ',
    source: 'مسلم (٢١٣٧)',
  },
  {
    text: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ؛ فَإِنَّهَا كَنْزٌ مِنْ كُنُوزِ الْجَنَّةِ',
    source: 'البخاري (٤٢٠٥) ومسلم (٢٧٠٤)',
  },
  {
    text: 'مَنْ صَلَّى عَلَيَّ وَاحِدَةً صَلَّى اللَّهُ عَلَيْهِ عَشْرًا',
    source: 'مسلم (٤٠٨)',
  },
  {
    text: 'أَفْضَلُ الذِّكْرِ لَا إِلَهَ إِلَّا اللَّهُ، وَأَفْضَلُ الدُّعَاءِ الْحَمْدُ لِلَّهِ',
    source: 'الترمذي (٣٣٨٣) وقال: حسن غريب، وحسّنه الألباني',
  },
  {
    text: 'مَثَلُ الَّذِي يَذْكُرُ رَبَّهُ وَالَّذِي لَا يَذْكُرُ رَبَّهُ مَثَلُ الْحَيِّ وَالْمَيِّتِ',
    source: 'البخاري (٦٤٠٧)',
  },
  {
    text: 'لَا يَزَالُ لِسَانُكَ رَطْبًا مِنْ ذِكْرِ اللَّهِ',
    source: 'الترمذي (٣٣٧٥) وقال: حسن غريب، وصححه الألباني',
  },
];

export interface Inspiration {
  verse?: Verse;
  text?: string;
  source: string;
}

/** بطاقة تحفيزية: آيات كريمة وحديث صحيح */
export const INSPIRATIONS: Inspiration[] = [
  { verse: verse(13, 28), source: `${surahName(13)}: ٢٨` },
  { verse: verse(2, 152), source: `${surahName(2)}: ١٥٢` },
  { verse: verse(94, 6), source: `${surahName(94)}: ٦` },
  { verse: verse(2, 186), source: `${surahName(2)}: ١٨٦` },
  { verse: verse(39, 53), source: `${surahName(39)}: ٥٣` },
  { verse: verse(3, 139), source: `${surahName(3)}: ١٣٩` },
  { verse: verse(65, 3), source: `${surahName(65)}: ٣` },
  {
    text: 'أَحَبُّ الْأَعْمَالِ إِلَى اللَّهِ أَدْوَمُهَا وَإِنْ قَلَّ',
    source: 'البخاري (٦٤٦٤) ومسلم (٧٨٣)',
  },
];

export function dayIndex(date = new Date()): number {
  const start = Date.UTC(date.getFullYear(), 0, 0);
  const now = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  return Math.floor((now - start) / 86_400_000);
}

export const dailyDhikr = (d = new Date()) => DAILY_DHIKR[dayIndex(d) % DAILY_DHIKR.length];
export const dailyInspiration = (d = new Date()) => INSPIRATIONS[(dayIndex(d) * 3 + 1) % INSPIRATIONS.length];
