/** تشغيل Chromium عبر Playwright مع مسار احتياطي للمتصفح المثبت مسبقًا */
import { chromium } from 'playwright';
import { existsSync } from 'node:fs';

export async function launch() {
  try {
    return await chromium.launch();
  } catch (e) {
    const candidates = [process.env.CHROMIUM_PATH, '/opt/pw-browsers/chromium'].filter(Boolean);
    for (const p of candidates) {
      if (!existsSync(p)) continue;
      try {
        return await chromium.launch({ executablePath: p, args: ['--no-sandbox'] });
      } catch {
        /* try next */
      }
    }
    throw e;
  }
}
