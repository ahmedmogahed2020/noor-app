/** أدوات التعريب: الأرقام العربية، التواريخ، الأوقات، صيغ العدد */

const AR_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

export function toArabicDigits(input: number | string): string {
  return String(input).replace(/[0-9]/g, (d) => AR_DIGITS[Number(d)]);
}

export const pad2 = (n: number) => String(n).padStart(2, '0');

/** "16:05" → "٤:٠٥ م" */
export function formatTime12(hm: string): string {
  const [h, m] = hm.split(':').map(Number);
  const suffix = h < 12 ? 'ص' : 'م';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${toArabicDigits(h12)}:${toArabicDigits(pad2(m))} ${suffix}`;
}

/** مدة بالمللي ثانية → "٠٢:١٤:٠٥" */
export function formatCountdown(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return toArabicDigits(`${pad2(h)}:${pad2(m)}:${pad2(s)}`);
}

/** مدة مختصرة بالكلمات: "ساعتان و١٥ دقيقة" */
export function formatDurationWords(ms: number): string {
  const totalMin = Math.max(0, Math.round(ms / 60000));
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  const hours = h === 0 ? '' : h === 1 ? 'ساعة' : h === 2 ? 'ساعتان' : `${toArabicDigits(h)} ${h <= 10 ? 'ساعات' : 'ساعة'}`;
  const mins = m === 0 ? '' : minutesWord(m);
  if (hours && mins) return `${hours} و${mins}`;
  return hours || mins || 'أقل من دقيقة';
}

export function minutesWord(m: number): string {
  if (m === 1) return 'دقيقة واحدة';
  if (m === 2) return 'دقيقتان';
  if (m >= 3 && m <= 10) return `${toArabicDigits(m)} دقائق`;
  return `${toArabicDigits(m)} دقيقة`;
}

/** صيغة عدد المرات: مرة واحدة، مرتان، ٣ مرات، ٣٣ مرة */
export function timesWord(n: number): string {
  if (n === 1) return 'مرة واحدة';
  if (n === 2) return 'مرتان';
  if (n >= 3 && n <= 10) return `${toArabicDigits(n)} مرات`;
  return `${toArabicDigits(n)} مرة`;
}

const gregorianFmt = new Intl.DateTimeFormat('ar-EG-u-nu-arab', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

export function formatGregorian(d: Date): string {
  return gregorianFmt.format(d);
}

const HIJRI_MONTHS = [
  'مُحَرَّم',
  'صَفَر',
  'ربيع الأول',
  'ربيع الآخر',
  'جمادى الأولى',
  'جمادى الآخرة',
  'رجب',
  'شعبان',
  'رمضان',
  'شوال',
  'ذو القعدة',
  'ذو الحجة',
];

export interface HijriParts {
  day: number;
  month: number; // 1..12
  year: number;
}

/** حساب التاريخ الهجري محليًا (تقويم أم القرى) – يعمل دون إنترنت */
export function hijriPartsOffline(d: Date): HijriParts {
  const parts = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', {
    day: 'numeric',
    month: 'numeric',
    year: 'numeric',
  }).formatToParts(d);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? 0);
  return { day: get('day'), month: get('month'), year: get('year') };
}

export function formatHijri(h: HijriParts): string {
  return `${toArabicDigits(h.day)} ${HIJRI_MONTHS[h.month - 1] ?? ''} ${toArabicDigits(h.year)} هـ`;
}

/** تحية حسب الوقت */
export function greeting(d = new Date()): { title: string; subtitle: string } {
  const h = d.getHours();
  if (h >= 3 && h < 11) return { title: 'صباح الخير', subtitle: 'ابدأ يومك بذكر الله' };
  if (h >= 11 && h < 15) return { title: 'طاب يومك', subtitle: 'لا تنسَ ذكر الله في زحمة النهار' };
  if (h >= 15 && h < 19) return { title: 'مساء الخير', subtitle: 'وقت أذكار المساء والطمأنينة' };
  return { title: 'ليلة مباركة', subtitle: 'اختم يومك بأذكار النوم' };
}

/** "2026-12-16" بتوقيت منطقة زمنية معينة */
export function dateKeyInZone(d: Date, timeZone?: string): string {
  try {
    return new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
  } catch {
    return new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
  }
}

export function localDateKey(d = new Date()): string {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

/** "منذ ٥ دقائق" */
export function relativeTime(from: number, now = Date.now()): string {
  const diff = Math.max(0, now - from);
  const min = Math.floor(diff / 60000);
  if (min < 1) return 'الآن';
  if (min < 60) return `منذ ${minutesWord(min)}`;
  const h = Math.floor(min / 60);
  if (h < 24) return `منذ ${h === 1 ? 'ساعة' : h === 2 ? 'ساعتين' : `${toArabicDigits(h)} ${h <= 10 ? 'ساعات' : 'ساعة'}`}`;
  const days = Math.floor(h / 24);
  return `منذ ${days === 1 ? 'يوم' : days === 2 ? 'يومين' : `${toArabicDigits(days)} ${days <= 10 ? 'أيام' : 'يومًا'}`}`;
}
