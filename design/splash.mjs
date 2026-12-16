/** رسوم افتتاح التطبيق: تُلتقط إطارًا إطارًا وتُحوَّل إلى فيديو وصورة متحركة */
import { readFileSync, mkdirSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fonts, star8 } from './kit.mjs';
import { launch } from '../scripts/pw.mjs';

const homeImg = 'data:image/png;base64,' + readFileSync(new URL('./out/A_home.png', import.meta.url)).toString('base64');
const stars = Array.from({ length: 40 }, (_, i) => {
  const x = (i * 97) % 390, y = (i * 61) % 844, d = (i % 7) * 0.12, s = i % 4 === 0 ? 3 : 2;
  return `<i style="left:${x}px;top:${y}px;width:${s}px;height:${s}px;animation-delay:${d}s"></i>`;
}).join('');
const rays = Array.from({ length: 16 }, (_, i) => `<b style="transform:rotate(${i * 22.5}deg)"></b>`).join('');
const S = 150; // حجم الشعار

const html = `<!doctype html><html dir="rtl"><head><style>${fonts}
@property --sweep { syntax:'<angle>'; inherits:false; initial-value:0deg; }
*{margin:0;padding:0;box-sizing:border-box}
body{width:390px;height:844px;overflow:hidden;background:#0A1220;font-family:Plex}
.bg{position:absolute;inset:0;background:radial-gradient(70% 45% at 50% 42%,#1B2C47 0%,#0A1220 70%);}
.stars i{position:absolute;border-radius:50%;background:#F2D28A;opacity:0;animation:tw 1.1s ease-in-out both}
@keyframes tw{0%{opacity:0;transform:scale(.3)}40%{opacity:.9}100%{opacity:.35;transform:scale(1)}}

.stage{position:absolute;left:50%;top:40%;width:${S}px;height:${S}px;transform:translate(-50%,-50%)}
.tile{position:absolute;inset:0;border-radius:${S * 0.22}px;background:radial-gradient(circle at 30% 20%,#F6E2AE,#E2C27C 45%,#C49B4C);transform:scale(0);animation:tile .55s cubic-bezier(.2,1.4,.4,1) 1.45s both}
@keyframes tile{to{transform:scale(1)}}
.glyph{position:absolute;inset-inline:0;top:${-S * 0.015}px;text-align:center;font:700 ${S * 0.95}px/1 Amiri;
  background:linear-gradient(180deg,#F6E2AE,#C9A55A);-webkit-background-clip:text;color:transparent;
  -webkit-mask:conic-gradient(from 30deg at 50% 58%,#000 var(--sweep),transparent calc(var(--sweep) + 1deg));
  animation:draw .9s cubic-bezier(.6,.05,.3,1) .35s both, toNavy .3s ease 1.55s both}
@keyframes draw{from{--sweep:0deg}to{--sweep:360deg}}
@keyframes toNavy{to{background:linear-gradient(#0A1220,#0A1220);-webkit-background-clip:text}}
.star{position:absolute;left:${S * 0.43}px;top:${S * 0.125}px;width:${S * 0.15}px;height:${S * 0.15}px;
  animation:drop .5s cubic-bezier(.5,0,.6,1.5) 1.05s both, spin 1.4s ease-out 1.05s both}
.star svg{display:block;filter:drop-shadow(0 0 10px #F6E2AE)}
@keyframes drop{from{translate:0 -260px;scale:.4;opacity:0}60%{opacity:1}to{translate:0 0;scale:1;opacity:1}}
@keyframes spin{from{rotate:-180deg}to{rotate:0deg}}
.trail{position:absolute;left:${S * 0.5 - 1}px;top:${-240 + S * 0.2}px;width:2px;height:240px;background:linear-gradient(180deg,transparent,#F6E2AE);transform-origin:bottom;transform:scaleY(0);animation:trail .7s ease-out 1.05s both}
@keyframes trail{0%{transform:scaleY(0);opacity:1}55%{transform:scaleY(1);opacity:.9}100%{transform:scaleY(0);opacity:0;transform-origin:bottom}}
.ring{position:absolute;inset:0;border-radius:50%;border:2px solid #F2D28A;opacity:0;animation:ring .9s ease-out 1.5s forwards}
.ring.r2{animation-delay:1.65s}
@keyframes ring{0%{transform:scale(.6);opacity:0}5%{opacity:.9}to{transform:scale(2.6);opacity:0}}
.rays{position:absolute;left:50%;top:50%;width:0;height:0;animation:rays 1.6s ease-out 1.45s both}
.rays b{position:absolute;left:-1.5px;top:-190px;width:3px;height:110px;border-radius:3px;background:linear-gradient(180deg,transparent,rgba(246,226,174,.75));transform-origin:1.5px 190px}
@keyframes rays{0%{opacity:0;rotate:-20deg;scale:.6}25%{opacity:1}100%{opacity:0;rotate:25deg;scale:1.15}}
.halo{position:absolute;inset:-90px;border-radius:50%;background:radial-gradient(circle,rgba(242,210,138,.35),transparent 65%);opacity:0;animation:halo 1.2s ease-out 1.45s both}
@keyframes halo{0%{opacity:0;scale:.5}40%{opacity:1}100%{opacity:.55;scale:1}}

.word{position:absolute;left:0;right:0;top:calc(40% + 105px);text-align:center;font:700 58px/1.3 Amiri;color:#E6C784;opacity:0;animation:up .6s ease-out 1.9s both}
.tag{position:absolute;left:0;right:0;top:calc(40% + 190px);text-align:center;font:400 15px Plex;color:#9CA8B8;letter-spacing:1px;opacity:0;animation:up .6s ease-out 2.1s both}
@keyframes up{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}

.zoom{position:absolute;inset:0;animation:zoom .65s cubic-bezier(.7,0,.3,1) 2.85s both}
@keyframes zoom{to{transform:scale(7);opacity:0}}
.home{position:absolute;inset:0;background:url(${homeImg}) center/cover;opacity:0;transform:scale(1.08);animation:home .55s ease-out 3.05s both}
@keyframes home{to{opacity:1;transform:none}}
</style></head><body>
<div class="zoom"><div class="bg"></div><div class="stars">${stars}</div>
  <div class="stage"><div class="halo"></div><div class="rays">${rays}</div><div class="ring"></div><div class="ring r2"></div>
    <div class="tile"></div><div class="glyph">ں</div><div class="trail"></div><div class="star">${star8('#F6E2AE', S * 0.15)}</div></div>
  <div class="word">نُور</div><div class="tag">أذكار · رقية · صلاة</div></div>
<div class="home"></div>
</body></html>`;

// النجمة تتحول إلى الكحلي بعد هبوطها على البلاطة الذهبية
const finalHtml = html.replace('</style>', `.star svg g{animation:navyStar .3s ease 1.55s both}@keyframes navyStar{to{fill:#0A1220}}.star svg{animation:noGlow .3s ease 1.6s both}@keyframes noGlow{to{filter:none}}</style>`);

const out = new URL('./out/', import.meta.url).pathname;
const frames = out + 'frames/'; rmSync(frames, { recursive: true, force: true }); mkdirSync(frames, { recursive: true });
const FPS = 30, DUR = 3.8;
const b = await launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
await p.setContent(finalHtml); await p.evaluate(() => document.fonts.ready);
await p.evaluate(() => document.getAnimations().forEach((a) => a.pause()));
for (let i = 0; i <= FPS * DUR; i++) {
  const t = (i / FPS) * 1000;
  await p.evaluate((t) => document.getAnimations().forEach((a) => (a.currentTime = t)), t);
  await p.screenshot({ path: `${frames}${String(i).padStart(4, '0')}.png` });
}
// لقطات القصة المصوّرة
for (const [n, t] of [['s1', 600], ['s2', 1250], ['s3', 1750], ['s4', 2600]]) {
  await p.evaluate((t) => document.getAnimations().forEach((a) => (a.currentTime = t)), t);
  await p.screenshot({ path: `${out}splash-${n}.png` });
}
await b.close();
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', `${frames}%04d.png`, '-vf', 'scale=780:-2', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', `${out}splash.mp4`]);
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', `${frames}%04d.png`, '-vf', 'fps=20,scale=360:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=128[p];[b][p]paletteuse=dither=bayer', `${out}splash.gif`]);
rmSync(frames, { recursive: true, force: true });
console.log('ok');
