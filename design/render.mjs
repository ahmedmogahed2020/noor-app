import { launch } from '../scripts/pw.mjs';
import * as S from './screens.mjs';
import { writeFileSync, mkdirSync } from 'node:fs';
const out = new URL('./out/', import.meta.url).pathname; mkdirSync(out, { recursive: true });
const b = await launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
for (const [k, html] of Object.entries(S)) { if (typeof html !== 'string') continue; await p.setContent(html); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(150); await p.screenshot({ path: `${out}${k}.png` }); }
await b.close(); console.log('done');
