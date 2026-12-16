// أدوات مشتركة لنماذج التصميم: الخطوط والإطار وبعض الرسومات
import { readFileSync } from 'node:fs';
const f = (p) => readFileSync(new URL(`../node_modules/@fontsource/${p}`, import.meta.url)).toString('base64');
export const fonts = `
@font-face{font-family:Plex;font-weight:400;src:url(data:font/woff2;base64,${f('ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-arabic-400-normal.woff2')})}
@font-face{font-family:Plex;font-weight:600;src:url(data:font/woff2;base64,${f('ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-arabic-600-normal.woff2')})}
@font-face{font-family:Plex;font-weight:700;src:url(data:font/woff2;base64,${f('ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-arabic-700-normal.woff2')})}
@font-face{font-family:Amiri;font-weight:400;src:url(data:font/woff2;base64,${f('amiri/files/amiri-arabic-400-normal.woff2')})}
@font-face{font-family:Amiri;font-weight:700;src:url(data:font/woff2;base64,${f('amiri/files/amiri-arabic-700-normal.woff2')})}
@font-face{font-family:AmiriQ;src:url(data:font/woff2;base64,${f('amiri-quran/files/amiri-quran-arabic-400-normal.woff2')})}
`;
export const page = (body, css = '') => `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><style>${fonts}
*{box-sizing:border-box;margin:0;padding:0}
body{width:390px;height:844px;overflow:hidden;font-family:Plex;-webkit-font-smoothing:antialiased}
.statusbar{height:44px;display:flex;justify-content:space-between;align-items:center;padding:0 26px;font:600 14px Plex;direction:ltr}
${css}</style></head><body>${body}</body></html>`;
export const status = (color) => `<div class="statusbar" style="color:${color}"><span>٩:٤١</span><span style="letter-spacing:2px">▮▮▮ ◔</span></div>`;
export const star8 = (fill, size) => `<svg width="${size}" height="${size}" viewBox="-10 -10 20 20"><g fill="${fill}"><rect x="-6" y="-6" width="12" height="12"/><rect x="-6" y="-6" width="12" height="12" transform="rotate(45)"/></g></svg>`;
export const logo = (size) => `<div style="width:${size}px;height:${size}px;border-radius:${size * 0.22}px;position:relative;overflow:hidden;background:radial-gradient(circle at 30% 20%,#F6E2AE,#E2C27C 45%,#C49B4C)">
  <span style="position:absolute;inset-inline:0;top:${-size * 0.015}px;text-align:center;font:700 ${size * 0.95}px/1 Amiri;color:#0A1220">ں</span>
  <span style="position:absolute;left:${size * 0.43}px;top:${size * 0.125}px;width:${size * 0.15}px;height:${size * 0.15}px">${star8('#0A1220', size * 0.15)}</span></div>`;
export const skyline = (fill) => `<svg viewBox="0 0 390 120" width="100%" height="120" preserveAspectRatio="none" style="display:block"><path fill="${fill}" d="M0 120V92h22V64h5v-9l3-7 3 7v9h5v28h20a34 34 0 0 1 68 0h14V74a22 22 0 0 1 44 0v18h18V40h5v-10l4-10 4 10v10h5v52h22a46 46 0 0 1 92 0h12V60h5v-8l3-7 3 7v8h5v32h21v28z"/><circle cx="92" cy="54" r="2" fill="${fill}"/><circle cx="268" cy="44" r="2.4" fill="${fill}"/></svg>`;
export const girih = (stroke, op = 0.08) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'><g fill='none' stroke='${stroke}' stroke-opacity='${op}' stroke-width='1'><rect x='16' y='16' width='24' height='24'/><rect x='16' y='16' width='24' height='24' transform='rotate(45 28 28)'/><path d='M0 28h8M48 28h8M28 0v8M28 48v8'/></g></svg>`)}")`;
export const nav = ({ bg, fg, muted, accent, activeBg, active = 0, raised = false }) => {
  const items = ['الرئيسية', 'الأذكار', 'الرقية', 'الصلاة', 'الإعدادات'];
  const icons = ['⌂', '✦', '◈', '◷', '⚙'];
  return `<div style="position:absolute;bottom:18px;left:14px;right:14px;height:70px;border-radius:26px;background:${bg};display:flex;align-items:center;justify-content:space-around;box-shadow:0 12px 30px -10px rgba(0,0,0,.5)">
  ${items.map((t, i) => raised && i === 2 ? `<div style="width:62px;height:62px;margin-top:-34px;border-radius:50%;background:${accent};display:flex;align-items:center;justify-content:center;box-shadow:0 8px 24px -6px ${accent}">${star8('#0A1220', 26)}</div>` : `<div style="text-align:center;padding:6px 10px;border-radius:16px;${i === active ? `background:${activeBg};color:${accent}` : `color:${muted}`}"><div style="font-size:19px;line-height:1">${icons[i]}</div><div style="font:600 10.5px Plex;margin-top:4px">${t}</div></div>`).join('')}</div>`;
};
