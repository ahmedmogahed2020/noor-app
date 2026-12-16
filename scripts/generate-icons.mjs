/**
 * يولّد أيقونات التطبيق من SVG:
 * - public/icons: أيقونات PWA (عادية + maskable + Apple)
 * - android/app/src/main/res: أيقونات المشغّل، أيقونة الإشعار، شاشة البداية
 */
import { mkdirSync, existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch } from './pw.mjs';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));

const crescent = (fill) => `
  <path d="M38 12a20 20 0 1 0 13.4 34.9A16.7 16.7 0 1 1 38 12z" fill="${fill}"/>
  <path d="M43 22l1.5 3.8 4 .3-3.1 2.6 1 4-3.4-2.2-3.4 2.2 1-4-3.1-2.6 4-.3z" fill="${fill}"/>`;

const defs = `<defs>
  <linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F0D79B"/><stop offset="1" stop-color="#C9A55A"/></linearGradient>
  <radialGradient id="bg" cx="70%" cy="20%" r="90%"><stop offset="0" stop-color="#1B2C47"/><stop offset=".6" stop-color="#101B2D"/><stop offset="1" stop-color="#0A1220"/></radialGradient>
</defs>`;

/** أيقونة كاملة: خلفية + هلال. scale = نسبة حجم الهلال */
const fullIcon = (scale, rounded) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${defs}
  <rect width="64" height="64" ${rounded ? 'rx="14"' : ''} fill="url(#bg)"/>
  <g transform="translate(32 32) scale(${scale}) translate(-32 -32)">${crescent('url(#g)')}</g></svg>`;

/** طبقة أمامية فقط (Adaptive icon foreground) */
const foreground = (scale) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${defs}
  <g transform="translate(32 32) scale(${scale}) translate(-32 -32)">${crescent('url(#g)')}</g></svg>`;

/** أيقونة الإشعار: أبيض على شفاف */
const statusIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <g transform="translate(32 32) scale(1.25) translate(-32 -32)">${crescent('#FFFFFF')}</g></svg>`;

const splashSvg = (w, h) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${defs}
  <rect width="${w}" height="${h}" fill="#0A1220"/>
  <g transform="translate(${w / 2} ${h / 2}) scale(${Math.min(w, h) / 64 * 0.35}) translate(-32 -32)">${crescent('url(#g)')}</g></svg>`;

const jobs = [];
const add = (file, svg, w, h = w) => jobs.push({ file: path.join(root, file), svg, w, h });

add('public/icons/icon-192.png', fullIcon(1, true), 192);
add('public/icons/icon-512.png', fullIcon(1, true), 512);
add('public/icons/maskable-512.png', fullIcon(0.72, false), 512);
add('public/icons/apple-touch-icon.png', fullIcon(0.9, false), 180);

const res = path.join(root, 'android/app/src/main/res');
if (existsSync(res)) {
  const launcher = { mdpi: 48, hdpi: 72, xhdpi: 96, xxhdpi: 144, xxxhdpi: 192 };
  const fg = { mdpi: 108, hdpi: 162, xhdpi: 216, xxhdpi: 324, xxxhdpi: 432 };
  const stat = { mdpi: 24, hdpi: 36, xhdpi: 48, xxhdpi: 72, xxxhdpi: 96 };
  for (const [d, s] of Object.entries(launcher)) {
    add(`android/app/src/main/res/mipmap-${d}/ic_launcher.png`, fullIcon(0.95, true), s);
    add(`android/app/src/main/res/mipmap-${d}/ic_launcher_round.png`, fullIcon(0.85, false).replace('<rect', '<circle cx="32" cy="32" r="32"').replace('width="64" height="64"  fill', 'fill'), s);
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
    add(path.relative(root, p), splashSvg(w, h), w, h);
  }
}

const browser = await launch();
const page = await browser.newPage();
for (const j of jobs) {
  mkdirSync(path.dirname(j.file), { recursive: true });
  await page.setViewportSize({ width: j.w, height: j.h });
  await page.setContent(`<html><body style="margin:0;background:transparent">${j.svg.replace('<svg ', `<svg width="${j.w}" height="${j.h}" `)}</body></html>`);
  await page.locator('svg').screenshot({ path: j.file, omitBackground: true });
}
await browser.close();
console.log(`تم توليد ${jobs.length} أيقونة`);
