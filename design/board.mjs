import { readFileSync } from 'node:fs';
import { fonts } from './kit.mjs';
import { launch } from '../scripts/pw.mjs';
const img = (n) => 'data:image/png;base64,' + readFileSync(new URL(`./out/${n}.png`, import.meta.url)).toString('base64');
const col = (k, letter, title, idea, pts) => `<div class="col"><div class="hd"><span class="l">${letter}</span><div><h2>${title}</h2><p>${idea}</p></div></div>
<div class="ph"><img src="${img(k + '_home')}"><img src="${img(k + '_dhikr')}"></div><ul>${pts.map((x) => `<li>${x}</li>`).join('')}</ul></div>`;
const html = `<!doctype html><html dir="rtl"><head><style>${fonts}*{margin:0;box-sizing:border-box}
body{width:2460px;background:#0A1220;font-family:Plex;color:#F7F4EC;padding:50px 50px 40px}
h1{font:700 46px Plex;color:#E6C784}.sub{font:400 21px Plex;color:#9CA8B8;margin-top:8px}
.row{display:flex;gap:40px;margin-top:40px}.col{flex:1;background:#101B2D;border:1px solid rgba(214,181,109,.18);border-radius:34px;padding:28px}
.hd{display:flex;gap:16px;align-items:center}.l{width:58px;height:58px;border-radius:18px;background:linear-gradient(#F6E2AE,#C49B4C);color:#0A1220;font:700 30px Plex;display:grid;place-items:center;flex:none}
h2{font:700 28px Plex}.hd p{font:400 17px Plex;color:#9CA8B8;margin-top:2px}
.ph{display:flex;gap:16px;margin-top:22px}.ph img{width:50%;border-radius:30px;border:6px solid #1E2A40}
ul{margin-top:20px;padding-right:22px;font:400 18px/1.9 Plex;color:#DCE3EE}li::marker{color:#E2C27C}</style></head><body>
<h1>نُور · ٣ اتجاهات للتصميم</h1><div class="sub">كل اتجاه: الشاشة الرئيسية + شاشة عدّاد الذكر</div>
<div class="row">
${col('A', 'أ', 'سماء المواقيت', 'غامر وحيّ – الوقت نفسه هو التصميم', ['قوس سماوي: الشمس تتحرك فعليًا بين الصلوات الخمس حسب الوقت', 'السماء تغيّر لونها: فجر، ظهيرة، غروب، ليل', 'أفق مساجد، وبطاقات زجاجية شفافة', 'عدّاد على شكل كرة مضيئة تشعّ مع كل ضغطة', 'زر تسبيح عائم في منتصف شريط التنقل'])}
${col('B', 'ب', 'زخرفة ومخطوط', 'فخامة تراثية – كأنك تقرأ من مصحف مزخرف', ['ألوان الرقّ (الورق القديم) والحبر الكحلي والذهبي', 'المواقيت داخل نجمة ثمانية مزخرفة', 'الذكر داخل إطار مزخرف بزوايا وردية', 'العدّاد وردة ثمانية: تمتلئ بتلة مع كل ضغطة', 'نقوش هندسية (جِرِه) خفيفة في الخلفية'])}
${col('C', 'ج', 'هادئ وعصري', 'بسيط وواضح جدًا – أرقام كبيرة وبطاقات منظمة', ['تخطيط شبكي (بنتو) سهل القراءة بلمحة', 'أرقام ضخمة للعدّ التنازلي، وشريط تقدّم اليوم', 'شاشة الذكر: الذكر بخط كبير جدًا وبدون تشتيت', 'سُبحة حقيقية: حبّات تنزلق مع كل تسبيحة', 'الأنسب للاستخدام السريع وكبار السن'])}
</div></body></html>`;
const b = await launch(); const p = await b.newPage({ viewport: { width: 2460, height: 1000 } });
await p.setContent(html); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
await p.screenshot({ path: new URL('./out/NOOR-design-directions.png', import.meta.url).pathname, fullPage: true }); await b.close(); console.log('ok');
