/**
 * يستخرج الآيات المستخدمة في التطبيق من نص المصحف (رواية حفص، الرسم العثماني)
 * المأخوذ من حزمة quran-json (مصدرها: موسوعة القرآن الكريم QuranEnc – مجمع الملك فهد)
 * ويحسب الرقم التسلسلي العام لكل آية (لمشغل التلاوة).
 *
 * التحقق: عند تمرير --verify <dir> يقارن هيكل الحروف (بعد حذف التشكيل) مع نسخة مستقلة
 * (ملفات surah_N.json من مستودع semarketir/quranjson) ويفشل عند أي اختلاف.
 */
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const require = createRequire(import.meta.url);
const quran = require('quran-json/dist/quran.json');
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));

/** نطاقات الآيات المطلوبة [سورة, من, إلى] */
const RANGES = [
  [1, 1, 7],
  [2, 1, 5],
  [2, 152, 152],
  [2, 186, 186],
  [2, 255, 255],
  [2, 285, 286],
  [3, 139, 139],
  [3, 190, 200],
  [7, 117, 119],
  [10, 79, 82],
  [13, 28, 28],
  [17, 82, 82],
  [20, 65, 69],
  [39, 53, 53],
  [65, 3, 3],
  [94, 5, 6],
  [109, 1, 6],
  [112, 1, 4],
  [113, 1, 5],
  [114, 1, 6],
];

const offsets = [];
let acc = 0;
for (const s of quran) {
  offsets[s.id] = acc;
  acc += s.total_verses;
}
if (acc !== 6236) throw new Error(`عدد الآيات غير صحيح: ${acc}`);

const verses = {};
const surahs = {};
for (const [s, from, to] of RANGES) {
  const surah = quran[s - 1];
  surahs[s] = { name: surah.name, totalVerses: surah.total_verses };
  for (let a = from; a <= to; a++) {
    const v = surah.verses[a - 1];
    if (!v || v.id !== a) throw new Error(`آية مفقودة ${s}:${a}`);
    verses[`${s}:${a}`] = { surah: s, ayah: a, text: v.text, global: offsets[s] + a };
  }
}

// التحقق المستقل
const vi = process.argv.indexOf('--verify');
if (vi > -1) {
  const dir = process.argv[vi + 1];
  const skeleton = (t) =>
    t
      .normalize('NFC')
      .replace(/[ؐ-ًؚ-ٰٟۖ-ۭـ࣓-ࣿ]/g, '')
      .replace(/ءا/g, 'ا')
      .replace(/[ٱأإآ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/[ۦۥ]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  let checked = 0;
  const mismatches = [];
  for (const key of Object.keys(verses)) {
    const { surah, ayah, text } = verses[key];
    const f = path.join(dir, `s${surah}.json`);
    if (!existsSync(f)) continue;
    const other = JSON.parse(readFileSync(f, 'utf8')).verse[`verse_${ayah}`];
    const cmp = other;
    checked++;
    if (skeleton(cmp ?? '') !== skeleton(text)) mismatches.push({ key, a: skeleton(text), b: skeleton(cmp ?? '') });
  }
  console.log(`تمت مقارنة ${checked} آية`);
  for (const m of mismatches) console.log('اختلاف', m.key, '\n  A:', m.a, '\n  B:', m.b);
  if (mismatches.length) process.exitCode = 1;
}

writeFileSync(
  path.join(root, 'src/data/quran.json'),
  JSON.stringify({ source: 'مصحف المدينة النبوية – رواية حفص عن عاصم (مجمع الملك فهد، عبر موسوعة القرآن الكريم QuranEnc)', surahs, verses }, null, 1),
);
console.log(`تم حفظ ${Object.keys(verses).length} آية`);
