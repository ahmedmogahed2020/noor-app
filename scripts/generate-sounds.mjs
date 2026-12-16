/**
 * يولّد أصوات التنبيه (WAV) برمجيًا – أصوات أصلية بلا حقوق نشر.
 * المخرجات: public/sounds/*.wav و android/app/src/main/res/raw/*.wav (إن وُجد مجلد android)
 */
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const RATE = 22050;

function wav(samples) {
  const data = Buffer.alloc(samples.length * 2);
  samples.forEach((s, i) => data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, s)) * 32767), i * 2));
  const h = Buffer.alloc(44);
  h.write('RIFF', 0);
  h.writeUInt32LE(36 + data.length, 4);
  h.write('WAVE', 8);
  h.write('fmt ', 12);
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20);
  h.writeUInt16LE(1, 22);
  h.writeUInt32LE(RATE, 24);
  h.writeUInt32LE(RATE * 2, 28);
  h.writeUInt16LE(2, 32);
  h.writeUInt16LE(16, 34);
  h.write('data', 36);
  h.writeUInt32LE(data.length, 40);
  return Buffer.concat([h, data]);
}

/** نغمات متتابعة: [تردد, بداية(ث), مدة(ث), شدة] مع توافقيات وتلاشٍ أسي */
function render(total, notes, harmonics = [1, 0.4, 0.15], decay = 3) {
  const out = new Float32Array(Math.round(total * RATE));
  for (const [f, start, dur, amp] of notes) {
    const s0 = Math.round(start * RATE);
    const n = Math.round(dur * RATE);
    for (let i = 0; i < n && s0 + i < out.length; i++) {
      const t = i / RATE;
      const attack = Math.min(1, t / 0.012);
      const env = attack * Math.exp(-decay * t);
      let v = 0;
      harmonics.forEach((h, k) => (v += h * Math.sin(2 * Math.PI * f * (k + 1) * t)));
      out[s0 + i] += amp * env * v;
    }
  }
  let peak = 0;
  for (const v of out) peak = Math.max(peak, Math.abs(v));
  return Array.from(out, (v) => (v / (peak || 1)) * 0.85);
}

const sounds = {
  // نغمة هادئة: ثلاث نغمات صاعدة (سلّم خماسي)
  noor_chime: render(2.6, [
    [659.25, 0, 2.2, 1],
    [783.99, 0.28, 2.0, 0.9],
    [987.77, 0.56, 2.0, 0.8],
  ]),
  // جرس خفيف: نغمتان بتوافقيات غير متناسقة
  noor_bell: render(2.8, [
    [880, 0, 2.6, 1],
    [1318.5, 0.5, 2.2, 0.7],
  ], [1, 0.5, 0.25, 0.12], 2.2),
  // تنبيه ناعم: نغمة منخفضة دافئة
  noor_soft: render(2.0, [
    [523.25, 0, 1.8, 1],
    [659.25, 0.35, 1.6, 0.7],
  ], [1, 0.2], 2.6),
  // نقرة العداد
  noor_tap: render(0.12, [[1200, 0, 0.1, 1]], [1], 40),
};

const targets = [path.join(root, 'public/sounds')];
const raw = path.join(root, 'android/app/src/main/res/raw');
if (existsSync(path.join(root, 'android'))) targets.push(raw);
for (const dir of targets) {
  mkdirSync(dir, { recursive: true });
  for (const [name, samples] of Object.entries(sounds)) writeFileSync(path.join(dir, `${name}.wav`), wav(samples));
}
console.log('تم توليد الأصوات في:', targets.join(' ، '));
