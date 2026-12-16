import { preview } from 'vite'; import { launch } from './pw.mjs'; import { execFileSync } from 'node:child_process'; import { readdirSync, renameSync, mkdirSync, rmSync } from 'node:fs';
const out = 'design/out/'; const vid = out + 'vid/'; rmSync(vid, { recursive: true, force: true }); mkdirSync(vid);
const sv = await preview({ root: '.', preview: { port: 4322 }, logLevel: 'silent' });
const fixture = (url) => { const u = new URL(url); const [, , , y, m] = u.pathname.split('/'); const n = new Date(y, m, 0).getDate(); const p = (x) => String(x).padStart(2, '0');
  return { code: 200, data: Array.from({ length: n }, (_, i) => { const d = i + 1, iso = (hm) => `${y}-${p(m)}-${p(d)}T${hm}:00+02:00`;
    return { timings: { Fajr: iso('05:12'), Sunrise: iso('06:42'), Dhuhr: iso('11:52'), Asr: iso('14:41'), Maghrib: iso('17:01'), Isha: iso('18:22') }, date: { gregorian: { date: `${p(d)}-${p(m)}-${y}` }, hijri: { day: String(((d + 9) % 30) + 1), month: { number: 6 }, year: '1448' } }, meta: { timezone: 'Africa/Cairo' } }; }) }; };
const b = await launch();
const shots = [['dawn', '05:50'], ['day', '10:15'], ['afternoon', '15:40'], ['night', '21:30']];
for (const [name, hm] of shots) {
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, timezoneId: 'Africa/Cairo' });
  await c.route(/aladhan/, (r) => r.fulfill({ json: fixture(r.request().url()) }));
  const p = await c.newPage(); await p.clock.setFixedTime(new Date(`2026-12-16T${hm}:00+02:00`));
  await p.addInitScript(() => sessionStorage.setItem('noor.splash', '1'));
  await p.goto('http://localhost:4322/'); await p.waitForTimeout(2600);
  await p.screenshot({ path: `${out}phase-${name}.png`, clip: { x: 0, y: 0, width: 390, height: 520 } }); await c.close();
}
// تسجيل فيديو حقيقي لافتتاح التطبيق
const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, timezoneId: 'Africa/Cairo', recordVideo: { dir: vid, size: { width: 780, height: 1688 } } });
await c.route(/aladhan/, (r) => r.fulfill({ json: fixture(r.request().url()) }));
const p = await c.newPage(); await p.clock.setFixedTime(new Date('2026-12-16T16:20:00+02:00'));
await p.goto('http://localhost:4322/'); await p.waitForTimeout(6500);
await p.getByTestId ? null : null; await c.close();
const f = readdirSync(vid)[0];
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', vid + f, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '22', '-movflags', '+faststart', out + 'NOOR-app-launch-real.mp4']);
rmSync(vid, { recursive: true, force: true });
await b.close(); sv.httpServer.close(); console.log('ok');
