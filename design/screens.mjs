import { readFileSync } from 'node:fs';
import { page, status, star8, logo, skyline, girih, nav } from './kit.mjs';
const q = JSON.parse(readFileSync(new URL('../src/data/quran.json', import.meta.url)));
const basmala = q.verses['1:1'].text;
const ikhlas = [1, 2, 3, 4].map((a) => `${q.verses['112:' + a].text} <span class="am">﴿${'١٢٣٤'[a - 1]}﴾</span>`).join(' ');

/* ============ A: سماء المواقيت ============ */
const arcPts = [['الفجر', 0.06], ['الظهر', 0.38], ['العصر', 0.6], ['المغرب', 0.82], ['العشاء', 0.95]];
const arcPos = (t) => { const a = Math.PI * (1 - t); return [195 + 165 * Math.cos(a), 250 - 150 * Math.sin(a)]; };
const sun = arcPos(0.52);
export const A_home = page(`
<div class="sky">
  ${status('#F7F4EC')}
  <div style="display:flex;align-items:center;gap:10px;padding:6px 22px">${logo(34)}<div><div style="font:700 15px Plex;color:#F7F4EC">مساء الخير</div><div style="font:400 11.5px Plex;color:#BFC8D6">الأربعاء ٢٥ جمادى الآخرة ١٤٤٨ هـ</div></div></div>
  <svg width="390" height="270" style="position:absolute;top:96px;left:0">
    <defs><radialGradient id="sun"><stop offset="0" stop-color="#FFF3CF"/><stop offset=".35" stop-color="#F2D28A"/><stop offset="1" stop-color="#F2D28A" stop-opacity="0"/></radialGradient>
    <linearGradient id="arcg" x1="1" x2="0"><stop offset="0" stop-color="#D6B56D"/><stop offset=".52" stop-color="#F6E2AE"/><stop offset=".53" stop-color="#ffffff" stop-opacity=".25"/><stop offset="1" stop-color="#ffffff" stop-opacity=".18"/></linearGradient></defs>
    <path d="M30 250 A165 150 0 0 1 360 250" fill="none" stroke="url(#arcg)" stroke-width="2.2" stroke-dasharray="2 5" stroke-linecap="round"/>
    ${arcPts.map(([n, t]) => { const [x, y] = arcPos(t); const past = t < 0.52; return `<circle cx="${390 - x}" cy="${y}" r="5" fill="${past ? '#F6E2AE' : '#0A1220'}" stroke="#F6E2AE" stroke-width="1.5"/><text x="${390 - x}" y="${y - 12}" text-anchor="middle" font-family="Plex" font-weight="600" font-size="11" fill="${past ? '#F6E2AE' : '#DCE3EE'}">${n}</text>`; }).join('')}
    <circle cx="${390 - sun[0]}" cy="${sun[1]}" r="46" fill="url(#sun)"/><circle cx="${390 - sun[0]}" cy="${sun[1]}" r="11" fill="#FFF6DD"/>
  </svg>
  <div style="position:absolute;top:270px;left:0;right:0;text-align:center;color:#F7F4EC">
    <div style="font:600 13px Plex;color:#F2D28A;letter-spacing:.5px">الصلاة القادمة · العصر ٢:٤١ م</div>
    <div style="font:700 46px Plex;direction:ltr;margin-top:2px;text-shadow:0 4px 24px rgba(242,210,138,.35)">٠٢:٣٨:٥١</div>
  </div>
  <div style="position:absolute;top:345px;left:0;right:0">${skyline('#0A1220')}</div>
</div>
<div style="position:absolute;top:462px;left:0;right:0;padding:0 18px">
  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><span style="font:700 15px Plex;color:#F7F4EC">رحلتك اليوم</span><span style="font:600 12px Plex;color:#D6B56D">٣ من ٥ مكتملة</span></div>
  <div style="display:flex;gap:10px">
    ${[['أذكار الصباح', 1, '☀'], ['أذكار المساء', 0.35, '☾'], ['الرقية', 0.6, '◈']].map(([t, v, i]) => `<div class="glass" style="flex:1;padding:14px 12px;border-radius:22px">
      <div style="width:42px;height:42px;border-radius:50%;background:conic-gradient(#E2C27C ${v * 360}deg,rgba(255,255,255,.08) 0);display:grid;place-items:center"><div style="width:34px;height:34px;border-radius:50%;background:#132036;display:grid;place-items:center;color:#F2D28A">${i}</div></div>
      <div style="font:700 13px Plex;color:#F7F4EC;margin-top:10px">${t}</div><div style="font:400 11px Plex;color:#9CA8B8;margin-top:2px">${v === 1 ? 'مكتملة ✓' : String(Math.round(v * 100)).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]) + '٪'}</div></div>`).join('')}
  </div>
  <div class="glass" style="margin-top:12px;border-radius:22px;padding:14px 16px">
    <div style="font:600 11.5px Plex;color:#D6B56D">ذكر اليوم</div>
    <div style="font:400 19px/1.9 Amiri;color:#F7F4EC;margin-top:4px">سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ</div>
  </div>
</div>
${nav({ bg: 'rgba(19,32,54,.92)', fg: '#F7F4EC', muted: '#8C98A9', accent: '#E2C27C', activeBg: 'rgba(214,181,109,.12)', raised: true })}
`, `body{background:#0A1220}
.sky{position:absolute;inset:0 0 auto 0;height:465px;background:linear-gradient(180deg,#0E1A30 0%,#1D2E4E 45%,#5A4E5C 78%,#B88A58 100%)}
.glass{background:rgba(255,255,255,.055);border:1px solid rgba(255,255,255,.09);backdrop-filter:blur(12px)}`);

export const A_dhikr = page(`
${status('#F7F4EC')}
<div style="display:flex;align-items:center;justify-content:space-between;padding:4px 20px"><div class="glass" style="width:40px;height:40px;border-radius:14px;display:grid;place-items:center;color:#F7F4EC">›</div><div style="text-align:center"><div style="font:700 17px Plex;color:#F7F4EC">أذكار المساء</div><div style="font:400 11px Plex;color:#9CA8B8">٤ من ١٦</div></div><div style="width:40px"></div></div>
<div style="display:flex;gap:4px;padding:12px 20px">${Array.from({ length: 16 }, (_, i) => `<div style="flex:1;height:4px;border-radius:4px;background:${i < 3 ? '#E2C27C' : i === 3 ? 'linear-gradient(90deg,#E2C27C 66%,rgba(255,255,255,.12) 0)' : 'rgba(255,255,255,.12)'}"></div>`).join('')}</div>
<div class="glass" style="margin:8px 18px;border-radius:28px;padding:20px 18px;text-align:center">
  <div style="font:700 13px Plex;color:#E2C27C">سورة الإخلاص · ٣ مرات</div>
  <div style="font:22px/2.2 AmiriQ;color:#E2C27C;margin-top:6px">${basmala}</div>
  <div style="font:24px/2.3 AmiriQ;color:#F7F4EC">${ikhlas}</div>
  <div style="font:400 11.5px/1.8 Plex;color:#9CA8B8;margin-top:10px;border-top:1px solid rgba(255,255,255,.08);padding-top:10px">أبو داود (٥٠٨٢) والترمذي (٣٥٧٥) · صحيح</div>
</div>
<div style="position:absolute;top:560px;left:0;right:0;display:flex;justify-content:center">
  <div style="position:relative;width:190px;height:190px">
    <div style="position:absolute;inset:-30px;border-radius:50%;background:radial-gradient(circle,rgba(242,210,138,.28),transparent 65%)"></div>
    <div style="position:absolute;inset:-14px;border-radius:50%;border:1px solid rgba(242,210,138,.25)"></div>
    <div style="position:absolute;inset:0;border-radius:50%;background:conic-gradient(from 0deg,#F6E2AE 0 240deg,rgba(255,255,255,.08) 0)"></div>
    <div style="position:absolute;inset:9px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#22345A,#101B2D);display:grid;place-items:center;box-shadow:inset 0 2px 14px rgba(255,255,255,.08)">
      <div style="text-align:center"><div style="font:700 62px/1 Plex;color:#F7F4EC">٢</div><div style="font:400 12px Plex;color:#9CA8B8;margin-top:6px">اضغط للتسبيح</div></div>
    </div>
  </div>
</div>
<div style="position:absolute;bottom:28px;left:0;right:0;display:flex;justify-content:space-between;padding:0 40px;color:#9CA8B8;font:600 13px Plex"><span>‹ السابق</span><span>↺ إعادة</span><span>التالي ›</span></div>
`, `body{background:radial-gradient(120% 70% at 50% 100%,#2A2440 0%,#121D33 45%,#0A1220 100%)}
.glass{background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.09)}
.am{color:#E2C27C;font-size:.8em}`);

/* ============ B: زخرفة ومخطوط ============ */
const rosette = (filled, total, size) => {
  const segs = Array.from({ length: total }, (_, i) => {
    const a = (i / total) * 360;
    return `<path d="M0 -${size * 0.46} L${size * 0.07} -${size * 0.3} L0 -${size * 0.22} L-${size * 0.07} -${size * 0.3}Z" transform="rotate(${a})" fill="${i < filled ? '#A47F2F' : 'none'}" stroke="#A47F2F" stroke-width="1.2" opacity="${i < filled ? 1 : 0.45}"/>`;
  }).join('');
  return `<svg width="${size}" height="${size}" viewBox="-${size / 2} -${size / 2} ${size} ${size}">${segs}</svg>`;
};
const frame = (w, h) => `<svg width="${w}" height="${h}" style="position:absolute;inset:0" viewBox="0 0 ${w} ${h}" fill="none" stroke="#A47F2F">
  <rect x="6" y="6" width="${w - 12}" height="${h - 12}" rx="14" stroke-width="1.6"/><rect x="12" y="12" width="${w - 24}" height="${h - 24}" rx="10" stroke-width=".7" stroke-dasharray="3 3"/>
  ${[[18, 18], [w - 18, 18], [18, h - 18], [w - 18, h - 18]].map(([x, y]) => `<g transform="translate(${x} ${y})"><rect x="-7" y="-7" width="14" height="14" fill="#F7F1E3"/><rect x="-7" y="-7" width="14" height="14" fill="#F7F1E3" transform="rotate(45)"/><circle r="2.5" fill="#A47F2F"/></g>`).join('')}</svg>`;

export const B_home = page(`
<div style="position:absolute;inset:0 0 auto 0;height:300px;background:#101B2D;background-image:${girih('#E2C27C', 0.16)};border-radius:0 0 36px 36px"></div>
<div style="position:relative">${status('#F7F1E3')}</div>
<div style="position:relative;display:flex;justify-content:space-between;align-items:center;padding:6px 22px;color:#F7F1E3">
  <div><div style="font:700 26px Amiri;color:#E2C27C">نُور</div><div style="font:400 11.5px Plex;color:#B9C2CF">٢٥ جمادى الآخرة ١٤٤٨ هـ</div></div>${logo(40)}</div>
<div style="position:absolute;top:118px;left:50%;transform:translateX(-50%);width:250px;height:250px">
  <svg width="250" height="250" viewBox="-125 -125 250 250" style="position:absolute;inset:0"><g fill="#F7F1E3" stroke="#A47F2F" stroke-width="2"><rect x="-88" y="-88" width="176" height="176" rx="6"/><rect x="-88" y="-88" width="176" height="176" rx="6" transform="rotate(45)"/></g><circle r="96" fill="none" stroke="#A47F2F" stroke-width=".8" stroke-dasharray="2 4"/></svg>
  <div style="position:absolute;inset:0;display:grid;place-items:center;text-align:center">
    <div><div style="font:600 12px Plex;color:#7A6A4A">الصلاة القادمة</div><div style="font:700 34px Amiri;color:#101B2D;line-height:1.3">العصر</div><div style="font:700 26px Plex;color:#A47F2F;direction:ltr">٠٢:٣٨:٥١</div><div style="font:400 12px Plex;color:#5B6676">٢:٤١ م · القاهرة</div></div></div>
</div>
<div style="position:absolute;top:385px;left:18px;right:18px;display:flex;justify-content:space-between">
  ${[['الفجر', '٥:١٢'], ['الظهر', '١١:٥٢'], ['العصر', '٢:٤١'], ['المغرب', '٥:٠١'], ['العشاء', '٦:٢٢']].map(([n, t], i) => `<div style="text-align:center;width:62px;padding:8px 0;border-radius:14px;${i === 2 ? 'background:#101B2D;color:#F2D28A' : 'color:#101B2D'}"><div style="font:600 11.5px Plex;opacity:.75">${n}</div><div style="font:700 14px Plex">${t}</div></div>`).join('')}
</div>
<div style="position:absolute;top:462px;left:18px;right:18px">
  ${[['أذكار الصباح', 'مكتملة', 1], ['أذكار المساء', '٤ من ١٦', 0.25], ['الرقية الشرعية', '١٢ من ٥٤', 0.22]].map(([t, s, v]) => `<div style="display:flex;align-items:center;gap:12px;padding:12px 14px;margin-bottom:9px;background:#FFFDF7;border:1px solid rgba(164,127,47,.25);border-radius:18px">
    <div style="width:40px;height:40px;display:grid;place-items:center">${rosette(Math.round(v * 8), 8, 40)}</div>
    <div style="flex:1"><div style="font:700 14.5px Plex;color:#101B2D">${t}</div><div style="font:400 11.5px Plex;color:#7A6A4A">${s}</div></div><span style="color:#A47F2F;font-size:18px">‹</span></div>`).join('')}
</div>
${nav({ bg: '#101B2D', fg: '#F7F1E3', muted: '#8C98A9', accent: '#E2C27C', activeBg: 'rgba(214,181,109,.14)' })}
`, `body{background:#F7F1E3}`);

export const B_dhikr = page(`
${status('#101B2D')}
<div style="display:flex;align-items:center;justify-content:space-between;padding:4px 20px"><div style="width:40px;height:40px;border-radius:14px;display:grid;place-items:center;border:1px solid rgba(164,127,47,.4);color:#101B2D">›</div>
<div style="text-align:center"><div style="font:700 22px Amiri;color:#101B2D">أذكار المساء</div><div style="font:400 11px Plex;color:#7A6A4A">الذكر الرابع من ستة عشر</div></div><div style="width:40px"></div></div>
<div style="position:relative;margin:14px 16px 0;height:410px;background:#FFFDF7;border-radius:20px">
  ${frame(358, 410)}
  <div style="position:absolute;top:22px;left:50%;transform:translateX(-50%);background:#101B2D;color:#F2D28A;font:700 13px Plex;padding:6px 22px;border-radius:999px">سورة الإخلاص</div>
  <div style="position:absolute;inset:66px 30px 20px;text-align:center">
    <div style="font:21px/2.2 AmiriQ;color:#A47F2F">${basmala}</div>
    <div style="font:24px/2.35 AmiriQ;color:#101B2D">${ikhlas}</div>
    <div style="font:400 11px/1.7 Plex;color:#7A6A4A;margin-top:12px">ثلاث مرات صباحًا ومساءً «تكفيك من كل شيء»<br/>أبو داود (٥٠٨٢) · صحيح</div>
  </div>
</div>
<div style="position:absolute;top:610px;left:0;right:0;display:flex;justify-content:center">
  <div style="position:relative;width:170px;height:170px">${rosette(5, 8, 170)}
    <div style="position:absolute;inset:44px;border-radius:50%;background:#101B2D;display:grid;place-items:center;box-shadow:0 10px 26px -8px rgba(16,27,45,.6)"><div style="text-align:center;color:#F2D28A"><div style="font:700 34px/1 Plex">٢</div><div style="font:400 10px Plex;color:#B9C2CF;margin-top:3px">من ٣</div></div></div>
  </div>
</div>
`, `body{background:#F7F1E3;background-image:${girih('#A47F2F', 0.1)}}.am{color:#A47F2F;font-size:.8em}`);

/* ============ C: هادئ حديث (Bento) ============ */
export const C_home = page(`
${status('#101B2D')}
<div style="padding:8px 20px 0;display:flex;justify-content:space-between;align-items:flex-start">
  <div><div style="font:400 13px Plex;color:#5B6676">الأربعاء، ١٦ ديسمبر</div><div style="font:700 30px/1.25 Plex;color:#101B2D;margin-top:2px">مساء الخير<br/><span style="color:#A47F2F">أهلًا بك في نُور</span></div></div>${logo(44)}</div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;padding:18px 18px 0">
  <div style="grid-column:span 2;background:#101B2D;border-radius:28px;padding:20px;color:#F7F4EC;position:relative;overflow:hidden">
    <div style="position:absolute;left:-30px;top:-30px;width:170px;height:170px;border-radius:50%;background:radial-gradient(circle,rgba(226,194,124,.35),transparent 70%)"></div>
    <div style="font:600 12.5px Plex;color:#B9C2CF">العصر بعد</div>
    <div style="font:700 56px/1.05 Plex;letter-spacing:-1px;direction:ltr;text-align:right">٢:٣٨<span style="font-size:26px;color:#E2C27C">:٥١</span></div>
    <div style="display:flex;gap:6px;margin-top:14px">${['الفجر', 'الظهر', 'العصر', 'المغرب', 'العشاء'].map((n, i) => `<div style="flex:1;height:6px;border-radius:6px;background:${i < 2 ? '#E2C27C' : i === 2 ? 'linear-gradient(270deg,#E2C27C 40%,rgba(255,255,255,.15) 0)' : 'rgba(255,255,255,.15)'}"></div>`).join('')}</div>
    <div style="display:flex;justify-content:space-between;font:400 10.5px Plex;color:#9CA8B8;margin-top:6px"><span>الفجر</span><span>الظهر</span><span style="color:#E2C27C">العصر</span><span>المغرب</span><span>العشاء</span></div>
  </div>
  <div style="background:#E9DFC7;border-radius:26px;padding:16px;height:150px;display:flex;flex-direction:column;justify-content:space-between">
    <div style="font-size:26px">☀</div><div><div style="font:700 16px Plex;color:#101B2D">الصباح</div><div style="font:400 12px Plex;color:#5B6676">مكتملة ✓</div></div></div>
  <div style="background:#FFFFFF;border-radius:26px;padding:16px;height:150px;display:flex;flex-direction:column;justify-content:space-between;border:1px solid rgba(16,27,45,.06)">
    <div style="width:46px;height:46px;border-radius:50%;background:conic-gradient(#A47F2F 90deg,#EEE7D6 0);display:grid;place-items:center"><div style="width:36px;height:36px;border-radius:50%;background:#fff;display:grid;place-items:center;font-size:16px">☾</div></div>
    <div><div style="font:700 16px Plex;color:#101B2D">المساء</div><div style="font:400 12px Plex;color:#5B6676">٤ من ١٦</div></div></div>
  <div style="grid-column:span 2;background:#FFFFFF;border-radius:26px;padding:16px 18px;border:1px solid rgba(16,27,45,.06)">
    <div style="font:600 11.5px Plex;color:#A47F2F">رسالة اليوم</div>
    <div style="font:22px/2 AmiriQ;color:#101B2D;text-align:center">﴿${q.verses['13:28'].text.split(' ').slice(-5).join(' ')}﴾</div>
    <div style="font:400 11px Plex;color:#5B6676;text-align:center">[الرعد: ٢٨]</div></div>
</div>
${nav({ bg: '#101B2D', fg: '#F7F4EC', muted: '#8C98A9', accent: '#E2C27C', activeBg: 'rgba(214,181,109,.14)' })}
`, `body{background:#F4EFE3}`);

const beads = (count, done) => {
  let s = '';
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1); const a = Math.PI * (0.1 + 0.8 * t);
    const x = 195 + 200 * Math.cos(a); const y = -40 + 230 * Math.sin(a);
    const cur = i === done; const isDone = i < done;
    s += `<circle cx="${x}" cy="${y}" r="${cur ? 21 : 15}" fill="${isDone ? 'url(#bd)' : cur ? 'url(#bc)' : 'url(#bn)'}" ${cur ? 'filter="url(#gl)"' : ''}/>`;
  }
  return `<svg width="390" height="230" viewBox="0 0 390 230"><defs>
    <radialGradient id="bd" cx=".35" cy=".3"><stop offset="0" stop-color="#F6E2AE"/><stop offset="1" stop-color="#A47F2F"/></radialGradient>
    <radialGradient id="bc" cx=".35" cy=".3"><stop offset="0" stop-color="#FFF6DD"/><stop offset="1" stop-color="#D6B56D"/></radialGradient>
    <radialGradient id="bn" cx=".35" cy=".3"><stop offset="0" stop-color="#2A3B5C"/><stop offset="1" stop-color="#101B2D"/></radialGradient>
    <filter id="gl"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
    <path d="M${195 + 200 * Math.cos(Math.PI * 0.1)} ${-40 + 230 * Math.sin(Math.PI * 0.1)} A200 230 0 0 1 ${195 + 200 * Math.cos(Math.PI * 0.9)} ${-40 + 230 * Math.sin(Math.PI * 0.9)}" fill="none" stroke="#A47F2F" stroke-opacity=".5" stroke-width="1.5"/>${s}</svg>`;
};
export const C_dhikr = page(`
${status('#101B2D')}
<div style="display:flex;justify-content:space-between;align-items:center;padding:4px 20px"><span style="font:600 14px Plex;color:#5B6676">‹ رجوع</span><span style="font:700 15px Plex;color:#101B2D">أذكار بعد الصلاة</span><span style="font:600 13px Plex;color:#A47F2F">٥ / ١٤</span></div>
<div style="padding:34px 28px 0;text-align:center">
  <div style="display:inline-block;font:600 12px Plex;color:#A47F2F;background:rgba(164,127,47,.1);padding:5px 14px;border-radius:999px">٣٣ مرة</div>
  <div style="font:700 50px/1.6 Amiri;color:#101B2D;margin-top:22px">سُبْحَانَ اللَّهِ</div>
  <div style="font:400 12px/1.8 Plex;color:#5B6676;margin-top:6px">أخرجه مسلم (٥٩٧) من حديث أبي هريرة رضي الله عنه · صحيح</div>
</div>
<div style="position:absolute;top:330px;left:0;right:0;text-align:center">
  <div style="font:700 96px/1 Plex;color:#101B2D;letter-spacing:-2px">١٢</div>
  <div style="font:400 13px Plex;color:#5B6676;margin-top:8px">من ٣٣ · اسحب الحبّة أو اضغط في أي مكان</div>
</div>
<div style="position:absolute;top:500px;left:0;right:0">${beads(15, 7)}</div>
<div style="position:absolute;bottom:34px;left:24px;right:24px;display:flex;gap:10px">
  <div style="flex:1;text-align:center;padding:14px;border-radius:18px;background:#fff;font:600 13px Plex;color:#101B2D;border:1px solid rgba(16,27,45,.08)">↺ إعادة</div>
  <div style="flex:2;text-align:center;padding:14px;border-radius:18px;background:#101B2D;font:600 13px Plex;color:#F2D28A">الذكر التالي ←</div></div>
`, `body{background:#F4EFE3}`);
