/**
 * يولّد أيقونات التطبيق من SVG:
 * - public/icons: أيقونات PWA (عادية + maskable + Apple)
 * - android/app/src/main/res: أيقونات المشغّل، أيقونة الإشعار، شاشة البداية
 */
import { mkdirSync, existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch } from './pw.mjs';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));

/*
 * التصميم: حرف «ن» بالخط العربي (خط أميري) – نون بلا نقطة «ں» ونجمة ثمانية مكان النقطة.
 * كحلي على خلفية ذهبية.
 */
const amiri = readFileSync(path.join(root, 'node_modules/@fontsource/amiri/files/amiri-arabic-700-normal.woff2')).toString('base64');
const fontFace = `@font-face{font-family:A;src:url(data:font/woff2;base64,${amiri}) format('woff2');font-weight:700}`;

const NAVY = '#0A1220';
const GOLD_BG = 'radial-gradient(circle at 30% 20%, #F6E2AE 0%, #E2C27C 45%, #C49B4C 100%)';
const NAVY_BG = 'radial-gradient(circle at 70% 20%, #1B2C47 0%, #101B2D 60%, #0A1220 100%)';
const GOLD_TEXT = 'linear-gradient(180deg,#F0D79B,#C9A55A)';

/** نجمة ثمانية (مكان نقطة النون) */
const star = (fill) =>
  `<svg viewBox="-10 -10 20 20" style="width:100%;height:100%"><g fill="${fill}"><rect x="-6" y="-6" width="12" height="12"/><rect x="-6" y="-6" width="12" height="12" transform="rotate(45)"/></g></svg>`;

/**
 * يرسم الحرف داخل مربع size.
 * scale: حجم الحرف نسبةً للأيقونة، bg: خلفية CSS أو null، shape: square|rounded|circle
 */
const glyph = ({ scale = 1, bg = GOLD_BG, shape = 'rounded', color = NAVY, gradientText = false }) => (w, h) => {
  const s = Math.min(w, h) * scale;
  const radius = shape === 'circle' ? '50%' : shape === 'rounded' ? `${Math.min(w, h) * 0.22}px` : '0';
  const textStyle = gradientText
    ? `background:${GOLD_TEXT};-webkit-background-clip:text;color:transparent`
    : `color:${color}`;
  const starFill = gradientText ? '#E6C784' : color;
  return `<!doctype html><html><head><style>${fontFace}
    html,body{margin:0;background:transparent}
    .box{width:${w}px;height:${h}px;position:relative;overflow:hidden;border-radius:${radius};${bg ? `background:${bg}` : ''}}
    .c{position:absolute;left:50%;top:50%;width:${s}px;height:${s}px;transform:translate(-50%,-50%)}
    .n{position:absolute;left:0;right:0;top:${-s * 0.015}px;text-align:center;font:700 ${s * 0.95}px/1 A;${textStyle}}
    .st{position:absolute;width:${s * 0.15}px;height:${s * 0.15}px;left:${s * 0.43}px;top:${s * 0.125}px}
  </style></head><body><div class="box"><div class="c"><div class="n">ں</div><div class="st">${star(starFill)}</div></div></div></body></html>`;
};

const fullIcon = (scale, shape) => glyph({ scale, shape });
const foreground = (scale) => glyph({ scale, bg: null });
const statusIcon = glyph({ scale: 1.05, bg: null, color: '#FFFFFF' });
const splash = glyph({ scale: 0.32, bg: '#0A1220', shape: 'square', gradientText: true });
void NAVY_BG;

const jobs = [];
const add = (file, render, w, h = w) => jobs.push({ file: path.join(root, file), html: render(w, h), w, h });

add('public/icons/icon-192.png', fullIcon(1, 'rounded'), 192);
add('public/icons/icon-512.png', fullIcon(1, 'rounded'), 512);
add('public/icons/maskable-512.png', fullIcon(0.72, 'square'), 512);
add('public/icons/apple-touch-icon.png', fullIcon(0.9, 'square'), 180);

const res = path.join(root, 'android/app/src/main/res');
if (existsSync(res)) {
  const launcher = { mdpi: 48, hdpi: 72, xhdpi: 96, xxhdpi: 144, xxxhdpi: 192 };
  const fg = { mdpi: 108, hdpi: 162, xhdpi: 216, xxhdpi: 324, xxxhdpi: 432 };
  const stat = { mdpi: 24, hdpi: 36, xhdpi: 48, xxhdpi: 72, xxxhdpi: 96 };
  for (const [d, s] of Object.entries(launcher)) {
    add(`android/app/src/main/res/mipmap-${d}/ic_launcher.png`, fullIcon(0.95, 'rounded'), s);
    add(`android/app/src/main/res/mipmap-${d}/ic_launcher_round.png`, fullIcon(0.85, 'circle'), s);
    add(`android/app/src/main/res/mipmap-${d}/ic_launcher_foreground.png`, foreground(0.62), fg[d]);
    add(`android/app/src/main/res/drawable-${d}/ic_stat_noor.png`, statusIcon, stat[d]);
  }
  // شاشات البداية الموجودة في القالب
  for (const dir of readdirSync(res).filter((d) => d.startsWith('drawable'))) {
    const p = path.join(res, dir, 'splash.png');
    if (!existsSync(p)) continue;
    const land = dir.includes('land');
    const sizes = { mdpi: [320, 480], hdpi: [480, 800], xhdpi: [720, 1280], xxhdpi: [960, 1600], xxxhdpi: [1280, 1920] };
    const key = Object.keys(sizes).sort((a, b) => b.length - a.length).find((k) => dir.endsWith(`-${k}`)) ?? 'xxhdpi';
    let [w, h] = dir === 'drawable' ? [480, 800] : sizes[key];
    if (land) [w, h] = [h, w];
    add(path.relative(root, p), splash, w, h);
  }
}

const browser = await launch();
const page = await browser.newPage();
for (const j of jobs) {
  mkdirSync(path.dirname(j.file), { recursive: true });
  await page.setViewportSize({ width: j.w, height: j.h });
  await page.setContent(j.html);
  await page.evaluate(() => document.fonts.ready);
  await page.locator('.box').screenshot({ path: j.file, omitBackground: true });
}
await browser.close();
console.log(`تم توليد ${jobs.length} أيقونة`);
