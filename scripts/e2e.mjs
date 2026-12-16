/**
 * اختبار شامل للواجهة (End-to-End) على نسخة البناء الفعلية:
 *   npm run build && npm run test:e2e
 * - يحاكي شاشة موبايل، ويحاكي استجابة AlAdhan API (بيانات بصيغتها الحقيقية).
 * - يختبر كل الصفحات والأزرار والعدادات وحفظ التقدم وتغيير الموقع والعمل دون إنترنت.
 * - يتحقق من عدم ظهور أي نص إنجليزي في الواجهة.
 * - يحفظ لقطات شاشة في docs/screenshots.
 */
import { preview } from 'vite';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch } from './pw.mjs';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const shots = path.join(root, 'docs/screenshots');
mkdirSync(shots, { recursive: true });

const results = [];
let page;
let failed = 0;
async function step(name, fn) {
  try {
    await fn();
    results.push(`✔ ${name}`);
  } catch (e) {
    failed++;
    await page?.screenshot({ path: path.join(process.env.E2E_FAIL_DIR ?? shots, `fail-${failed}.png`) }).catch(() => undefined);
    results.push(`✘ ${name}\n    ${String(e?.message ?? e).split('\n')[0]}`);
  }
}
function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

/** استجابة بصيغة AlAdhan /v1/calendar مع iso8601=true (توقيت القاهرة) */
const apiRequests = [];
function aladhanFixture(url) {
  const u = new URL(url);
  apiRequests.push(u);
  const [, , , year, month] = u.pathname.split('/');
  const y = Number(year);
  const m = Number(month);
  const daysIn = new Date(y, m, 0).getDate();
  const lat = Number(u.searchParams.get('latitude'));
  const shift = Math.round((lat - 30) * 2); // اختلاف بسيط حسب المدينة للتحقق من التغيير
  const pad = (n) => String(n).padStart(2, '0');
  const data = [];
  for (let d = 1; d <= daysIn; d++) {
    const date = `${pad(d)}-${pad(m)}-${y}`;
    const iso = (h, min) => {
      const t = h * 60 + min + shift;
      return `${y}-${pad(m)}-${pad(d)}T${pad(Math.floor(t / 60))}:${pad(t % 60)}:00+02:00`;
    };
    data.push({
      timings: {
        Fajr: iso(5, 12), Sunrise: iso(6, 42), Dhuhr: iso(11, 52), Asr: iso(14, 41), Sunset: iso(17, 1),
        Maghrib: iso(17, 1), Isha: iso(18, 22), Imsak: iso(5, 2), Midnight: iso(23, 52), Firstthird: iso(21, 1), Lastthird: iso(2, 42),
      },
      date: {
        readable: `${pad(d)} Dec ${y}`,
        timestamp: '0',
        gregorian: { date, format: 'DD-MM-YYYY', day: pad(d), month: { number: m, en: 'December' }, year: String(y) },
        hijri: { date: '', format: 'DD-MM-YYYY', day: String(((d + 24) % 30) + 1), month: { number: 6, en: 'Jumādá al-ākhirah', ar: 'جُمادى الآخرة' }, year: '1448' },
      },
      meta: { latitude: lat, longitude: Number(u.searchParams.get('longitude')), timezone: 'Africa/Cairo', method: { id: Number(u.searchParams.get('method')) } },
    });
  }
  return { code: 200, status: 'OK', data };
}

const server = await preview({ root, preview: { port: 4317, strictPort: true }, logLevel: 'silent' });
const base = 'http://localhost:4317/';
const browser = await launch();
const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
  locale: 'ar-EG',
  timezoneId: 'Africa/Cairo',
  geolocation: { latitude: 31.2001, longitude: 29.9187 },
  permissions: ['geolocation', 'notifications'],
  serviceWorkers: 'allow',
});
let apiOnline = true;
await context.route(/api\.aladhan\.com/, (route) =>
  apiOnline ? route.fulfill({ json: aladhanFixture(route.request().url()) }) : route.abort('internetdisconnected'),
);
const audioRequests = [];
await context.route(/cdn\.islamic\.network/, (route) => audioRequests.push(route.request().url()) && route.fulfill({ status: 200, contentType: 'audio/mpeg', body: Buffer.alloc(0) }));

page = await context.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
page.on('console', (m) => m.type() === 'error' && !/audio|media|Failed to load resource/i.test(m.text()) && errors.push(`console: ${m.text()}`));

const latinCheck = async (where) => {
  const txt = await page.evaluate(() => {
    const els = [...document.querySelectorAll('body *')].filter((e) => e.children.length === 0 || e.childNodes.length);
    const visible = document.body.innerText;
    const attrs = els.map((e) => [e.getAttribute('aria-label'), e.getAttribute('placeholder'), e.getAttribute('title')].filter(Boolean).join(' ')).join(' ');
    return visible + ' ' + attrs;
  });
  const m = txt.match(/[A-Za-z]{2,}[^\n]{0,30}/);
  assert(!m, `${where}: نص إنجليزي ظاهر: «${m?.[0]}»`);
};
const shot = (name) => page.screenshot({ path: path.join(shots, `${name}.png`) });
const go = async (hash) => {
  await page.goto(`${base}#${hash}`);
  await page.waitForTimeout(450);
};

await step('فتح التطبيق وظهور شاشة البداية ثم الرئيسية', async () => {
  await page.goto(base);
  await page.getByRole('status', { name: 'جارٍ فتح تطبيق نُور' }).waitFor({ timeout: 3000 });
  await page.waitForSelector('[aria-label="جارٍ فتح تطبيق نُور"]', { state: 'detached', timeout: 5000 });
  await page.getByText('الصلاة القادمة').first().waitFor();
});

await step('الرئيسية: المواقيت والعداد والتاريخ الهجري والميلادي', async () => {
  await page.getByText(/الصلاة القادمة ·/).waitFor({ timeout: 8000 });
  const html = await page.content();
  assert(/هـ/.test(html), 'التاريخ الهجري غير ظاهر');
  assert(/ديسمبر|يناير|فبراير|مارس|أبريل|مايو|يونيو|يوليو|أغسطس|سبتمبر|أكتوبر|نوفمبر/.test(html), 'التاريخ الميلادي غير ظاهر');
  for (const n of ['الفجر', 'الظهر', 'العصر', 'المغرب', 'العشاء']) await page.getByText(n).first().waitFor();
  assert(apiRequests.some((u) => u.searchParams.get('method') === '5' && u.searchParams.get('latitude') === '30.0444'), 'الطلب الافتراضي ليس للقاهرة/الطريقة المصرية');
  const t1 = await page.locator('[dir=ltr].tabular-nums').first().innerText();
  await page.waitForTimeout(1300);
  const t2 = await page.locator('[dir=ltr].tabular-nums').first().innerText();
  assert(t1 !== t2, 'العداد التنازلي لا يتحرك');
  await page.getByText('ذكر اليوم').waitFor();
  await page.getByText('رسالة اليوم').waitFor();
  await latinCheck('الرئيسية');
  await shot('01-home');
});

await step('الرئيسية: الاختصارات تعمل', async () => {
  await page.getByRole('link', { name: /أذكار المساء/ }).click();
  await page.waitForURL(/#\/adhkar\/evening/);
  await go('/');
});

await step('الأذكار: الأقسام الخمسة', async () => {
  await page.getByRole('link', { name: 'الأذكار' }).click();
  await page.waitForURL(/#\/adhkar$/);
  for (const t of ['أذكار الصباح', 'أذكار المساء', 'أذكار بعد الصلاة', 'أذكار النوم', 'أذكار الاستيقاظ']) await page.getByText(t, { exact: true }).waitFor();
  await latinCheck('الأذكار');
  await shot('02-adhkar');
});

await step('الأذكار: العداد التفاعلي والانتقال التلقائي وإعادة العداد', async () => {
  await page.getByTestId('cat-morning').click();
  await page.waitForURL(/#\/adhkar\/morning/);
  await page.getByText('التخريج:').first().waitFor();
  // الذكر الأول: آية الكرسي (مرة واحدة) → يكتمل ويتقدم تلقائيًا
  await page.getByTestId('counter').click();
  await page.waitForTimeout(1100);
  assert((await page.getByText('٢ / ١٧').count()) > 0, 'لم يتم الانتقال التلقائي للذكر الثاني');
  // الإخلاص ٣ مرات
  await page.getByTestId('counter').click();
  await page.waitForTimeout(250);
  assert((await page.getByTestId('count-value').innerText()) === '١', 'العداد لم يزد');
  await page.getByTestId('dhikr-card').click(); // الضغط على البطاقة يزيد العداد أيضًا
  await page.waitForTimeout(250);
  assert((await page.getByTestId('count-value').innerText()) === '٢', 'الضغط على البطاقة لم يزد العداد');
  await shot('03-dhikr-counter');
  await page.getByText('إعادة عدّاد هذا الذكر').click();
  await page.waitForTimeout(250);
  assert((await page.getByTestId('count-value').innerText()) === '٠', 'زر إعادة العداد لا يعمل');
  await page.getByTestId('counter').click();
  await page.waitForTimeout(200);
  await latinCheck('جلسة الأذكار');
});

await step('الأذكار: أزرار السابق/التالي', async () => {
  await page.getByRole('button', { name: 'الذكر التالي' }).click();
  await page.waitForTimeout(400);
  assert((await page.getByText('٣ / ١٧').count()) > 0, 'زر التالي لا يعمل');
  await page.getByRole('button', { name: 'الذكر السابق' }).click();
  await page.waitForTimeout(400);
  assert((await page.getByText('٢ / ١٧').count()) > 0, 'زر السابق لا يعمل');
});

await step('حفظ التقدم تلقائيًا بعد إعادة التحميل', async () => {
  await page.reload();
  await page.waitForTimeout(800);
  assert((await page.getByText('٢ / ١٧').count()) > 0, 'لم يُحفظ موضع الذكر');
  assert((await page.getByTestId('count-value').innerText()) === '١', 'لم يُحفظ العدد');
  assert((await page.getByRole('tab', { name: 'الذكر ١ (مكتمل)' }).count()) === 1, 'لم يُحفظ اكتمال الذكر الأول');
});

await step('إكمال قسم كامل وظهور رسالة الإتمام', async () => {
  await go('/adhkar/waking');
  for (let i = 0; i < 4; i++) {
    await page.getByTestId('counter').click();
    await page.waitForTimeout(1400);
  }
  await page.getByText('أتممت أذكار الاستيقاظ').waitFor({ timeout: 3000 });
  await shot('04-adhkar-complete');
  await page.getByRole('button', { name: 'إعادة القسم من البداية' }).click();
  await page.getByRole('button', { name: 'إعادة الضبط' }).click();
  await page.waitForTimeout(400);
  assert((await page.getByText('أتممت أذكار الاستيقاظ').count()) === 0, 'إعادة ضبط القسم لا تعمل');
});

await step('الرقية: الأقسام وتحديد الآيات والمشغّل الصوتي', async () => {
  await page.getByRole('link', { name: 'الرقية' }).click();
  await page.waitForURL(/#\/ruqyah/);
  for (const t of ['سورة الفاتحة', 'آية الكرسي', 'خواتيم سورة البقرة', 'سورة الإخلاص', 'سورة الفلق', 'سورة الناس', 'أدعية الرقية من السنة']) await page.getByText(t, { exact: true }).first().waitFor();
  const before = await page.getByTestId('ruqyah-progress').innerText();
  await page.getByRole('button', { name: 'الآية ١' }).first().click();
  await page.waitForTimeout(300);
  const after = await page.getByTestId('ruqyah-progress').innerText();
  assert(before !== after && after.startsWith('١ /'), `تحديد الآية لا يعمل (${before} → ${after})`);
  await page.getByTestId('passage-kursi').getByRole('button', { name: 'تحديد الكل كمقروء' }).click();
  await page.waitForTimeout(300);
  assert((await page.getByTestId('ruqyah-progress').innerText()).startsWith('٢ /'), 'تحديد الكل لا يعمل');
  await page.getByRole('button', { name: 'الاستماع إلى سورة الفاتحة' }).click();
  await page.getByRole('region', { name: 'مشغّل التلاوة' }).waitFor({ timeout: 3000 });
  await page.waitForTimeout(500);
  assert(audioRequests.some((u) => u.endsWith('/quran/audio/128/ar.alafasy/1.mp3')), `رابط التلاوة غير صحيح: ${audioRequests[0]}`);
  const audioSrc = audioRequests[0];
  await page.getByRole('button', { name: 'إيقاف التلاوة' }).first().click().catch(() => undefined);
  await latinCheck('الرقية');
  await page.reload();
  await page.waitForTimeout(700);
  assert((await page.getByTestId('ruqyah-progress').innerText()).startsWith('٢ /'), 'لم يُحفظ تقدم الرقية');
  await shot('05-ruqyah');
  results.push(`    (رابط التلاوة: ${audioSrc})`);
});

await step('الصلاة: جدول المواقيت الستة والتنقل بين الأيام', async () => {
  await page.getByRole('link', { name: 'الصلاة' }).click();
  await page.waitForURL(/#\/prayer/);
  for (const k of ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha']) await page.getByTestId(`time-${k}`).waitFor();
  const fajr = await page.getByTestId('time-fajr').innerText();
  assert(/٥:١٢\s*ص/.test(fajr), `وقت الفجر غير صحيح: ${fajr}`);
  await page.getByRole('button', { name: 'اليوم التالي' }).click();
  await page.getByText('غدًا').waitFor();
  await page.getByRole('button', { name: 'اليوم السابق' }).click();
  await latinCheck('الصلاة');
  await shot('06-prayer');
});

await step('الصلاة: تشغيل/إيقاف تنبيه صلاة من الجدول', async () => {
  await page.getByRole('button', { name: 'إيقاف تنبيه العصر' }).click();
  await page.getByRole('button', { name: 'تفعيل تنبيه العصر' }).waitFor();
  await page.getByRole('button', { name: 'تفعيل تنبيه العصر' }).click();
});

await step('الصلاة: اختيار مدينة يدويًا يحدّث المواقيت', async () => {
  const n = apiRequests.length;
  await page.getByTestId('choose-city').click();
  await page.getByRole('textbox', { name: 'بحث عن مدينة' }).fill('اسكندريه');
  await page.getByRole('button', { name: 'الإسكندرية', exact: true }).click();
  await page.waitForTimeout(700);
  assert(apiRequests.slice(n).some((u) => u.searchParams.get('latitude') === '31.2001'), 'لم يُطلب تحديث المواقيت للمدينة الجديدة');
  const fajr = await page.getByTestId('time-fajr').innerText();
  assert(/٥:١٤\s*ص/.test(fajr), `المواقيت لم تتغير بعد تغيير المدينة: ${fajr}`);
  await page.getByText('الإسكندرية، مصر').first().waitFor();
});

await step('الصلاة: تحديد الموقع تلقائيًا (GPS)', async () => {
  const n = apiRequests.length;
  await page.getByTestId('gps').click();
  await page.getByText('موقعي الحالي').first().waitFor();
  await page.waitForTimeout(600);
  assert(apiRequests.slice(n).length >= 1, 'لم تُحدَّث المواقيت بعد تحديد الموقع');
});

await step('الصلاة: تغيير طريقة الحساب ومذهب العصر', async () => {
  const n = apiRequests.length;
  await page.getByRole('combobox', { name: 'طريقة الحساب' }).selectOption('4');
  await page.waitForTimeout(500);
  assert(apiRequests.slice(n).some((u) => u.searchParams.get('method') === '4'), 'طريقة الحساب لم تُرسل');
  await page.getByRole('radio', { name: 'الحنفي' }).click();
  await page.waitForTimeout(500);
  assert(apiRequests.some((u) => u.searchParams.get('school') === '1'), 'مذهب العصر لم يُرسل');
  await page.getByRole('combobox', { name: 'طريقة الحساب' }).selectOption('5');
  await page.getByRole('radio', { name: 'الجمهور' }).click();
});

await step('الصلاة: عرض آخر بيانات محفوظة عند فشل الاتصال', async () => {
  apiOnline = false;
  await page.getByTestId('refresh').click();
  await page.getByRole('alert').waitFor({ timeout: 4000 });
  assert(/آخر مواقيت محفوظة/.test(await page.getByRole('alert').innerText()), 'رسالة البيانات المحفوظة غير ظاهرة');
  await page.getByTestId('time-fajr').waitFor();
  apiOnline = true;
});

await step('الإعدادات: الوضع النهاري/الليلي وحجم الخط', async () => {
  await page.getByRole('link', { name: 'الإعدادات' }).click();
  await page.waitForURL(/#\/settings/);
  await latinCheck('الإعدادات');
  await shot('07-settings');
  await page.getByRole('radio', { name: 'نهاري' }).click();
  assert((await page.evaluate(() => document.documentElement.dataset.theme)) === 'light', 'الوضع النهاري لا يعمل');
  await page.getByRole('slider', { name: 'حجم الخط' }).fill('1.3');
  const scale = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--reading-scale'));
  assert(scale.trim() === '1.3', `حجم الخط لم يتغير (${scale})`);
  await page.getByRole('slider', { name: 'حجم الخط' }).fill('1');
  await go('/');
  await shot('08-home-light');
  await go('/adhkar/evening');
  await shot('09-dhikr-light');
  await go('/settings');
  await page.getByRole('radio', { name: 'ليلي' }).click();
});

await step('الإعدادات: التنبيهات (إذن، تشغيل/إيقاف، توقيت، صوت)', async () => {
  const enable = page.getByTestId('enable-notifications');
  if (await enable.count()) await enable.click();
  await page.getByText('مفعّلة').first().waitFor({ timeout: 3000 });
  await page.getByRole('switch', { name: 'تنبيه الفجر' }).click();
  assert((await page.getByRole('switch', { name: 'تنبيه الفجر' }).getAttribute('aria-checked')) === 'false', 'إيقاف التنبيه لا يعمل');
  await page.getByRole('switch', { name: 'تنبيه الفجر' }).click();
  await page.getByRole('button', { name: 'قبل ١٠ د' }).first().click();
  await page.getByText('قبل الأذان بـ١٠ دقائق').waitFor();
  await page.getByRole('textbox', { name: 'وقت تذكير أذكار الصباح' }).fill('06:15').catch(async () => {
    await page.locator('input[aria-label="وقت تذكير أذكار الصباح"]').fill('06:15');
  });
  await page.getByText('يوميًا الساعة ٦:١٥ ص').waitFor();
  await page.getByRole('radio', { name: 'جرس خفيف' }).click();
  assert((await page.getByRole('radio', { name: 'جرس خفيف' }).getAttribute('aria-checked')) === 'true', 'اختيار الصوت لا يعمل');
  await page.getByRole('combobox', { name: 'القارئ' }).selectOption('ar.husary');
  await page.reload();
  await page.waitForTimeout(600);
  assert((await page.getByRole('radio', { name: 'جرس خفيف' }).getAttribute('aria-checked')) === 'true', 'لم تُحفظ الإعدادات');
  assert((await page.getByRole('combobox', { name: 'القارئ' }).inputValue()) === 'ar.husary', 'لم يُحفظ القارئ');
});

await step('العمل دون إنترنت (Service Worker)', async () => {
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.waitForTimeout(1500);
  await context.setOffline(true);
  await page.goto(`${base}#/adhkar/sleep`);
  await page.getByText('أذكار النوم').first().waitFor({ timeout: 5000 });
  await page.getByText('التخريج:').first().waitFor();
  await go('/ruqyah');
  await page.getByText('سورة الفاتحة').first().waitFor();
  await go('/prayer');
  await page.getByTestId('time-fajr').waitFor();
  await go('/settings');
  await page.getByText('وضع العرض').waitFor();
  await shot('10-offline-settings');
  await context.setOffline(false);
});

await step('إعادة ضبط جميع البيانات', async () => {
  await go('/settings');
  await page.getByTestId('reset-all').click();
  await page.getByRole('button', { name: 'تأكيد' }).click();
  await page.waitForTimeout(500);
  const s = await page.evaluate(() => JSON.parse(localStorage.getItem('noor.settings')).state.notifications.sound);
  assert(s === 'chime', 'لم تُستعد الإعدادات الافتراضية');
});

await step('التوافق مع شاشات الموبايل الصغيرة والكبيرة (بلا تمرير أفقي)', async () => {
  for (const [w, h] of [[320, 640], [360, 780], [430, 932], [768, 1024]]) {
    await page.setViewportSize({ width: w, height: h });
    for (const r of ['/', '/adhkar/morning', '/ruqyah', '/prayer', '/settings']) {
      await go(r);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      assert(overflow <= 1, `تمرير أفقي ${overflow}px في ${r} على عرض ${w}`);
    }
  }
  await page.setViewportSize({ width: 320, height: 640 });
  await go('/');
  await shot('11-home-320');
});

await step('لا أخطاء JavaScript في المتصفح', async () => {
  assert(errors.length === 0, errors.slice(0, 3).join(' | '));
});

await browser.close();
await new Promise((r) => server.httpServer.close(r));

console.log(results.join('\n'));
console.log(`\n${failed ? `✘ فشل ${failed}` : '✔ نجحت كل الاختبارات'} (${results.filter((r) => r.startsWith('✔')).length} ناجح)`);
process.exit(failed ? 1 : 0);
