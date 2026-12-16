import { describe, expect, it } from 'vitest';
import { ADHKAR } from './adhkar';
import { CITIES } from './cities';
import { DAILY_DHIKR, INSPIRATIONS } from './daily';
import { CALC_METHODS } from './methods';
import { RUQYAH_SECTIONS } from './ruqyah';

const LATIN = /[A-Za-z]/;

describe('adhkar database', () => {
  const all = ADHKAR.flatMap((c) => c.items);
  it('has the five categories', () => {
    expect(ADHKAR.map((c) => c.id)).toEqual(['morning', 'evening', 'after-prayer', 'sleep', 'waking']);
  });
  it('every dhikr has text, a valid count and a source', () => {
    for (const d of all) {
      expect(d.text || d.verses?.length, d.id).toBeTruthy();
      expect(Number.isInteger(d.count) && d.count > 0, d.id).toBe(true);
      expect(d.source.length, d.id).toBeGreaterThan(10);
      expect(d.grade, d.id).toMatch(/^(صحيح|حسن)$/);
    }
  });
  it('ids are unique', () => {
    expect(new Set(all.map((d) => d.id)).size).toBe(all.length);
  });
  it('contains no Latin characters in user-facing text', () => {
    for (const c of ADHKAR) {
      expect(LATIN.test(c.title + c.subtitle)).toBe(false);
      for (const d of c.items)
        expect(LATIN.test([d.text, d.title, d.instruction, d.source, d.virtue, d.grade].join('')), d.id).toBe(false);
    }
  });
  it('uses correct well-known counts', () => {
    const find = (id: string) => all.find((d) => d.id === id)!;
    expect(find('m-subhan-100').count).toBe(100);
    expect(find('m-bismillah').count).toBe(3);
    expect(find('p-subhanallah-33').count).toBe(33);
    expect(find('s-allahuakbar-34').count).toBe(34);
    expect(find('m-ikhlas').count).toBe(3);
  });
});

describe('ruqyah', () => {
  it('includes required passages with verified verses', () => {
    const ids = RUQYAH_SECTIONS.flatMap((s) => s.passages ?? []).map((p) => p.id);
    for (const id of ['fatiha', 'kursi', 'baqarah-end', 'ikhlas', 'falaq', 'nas']) expect(ids).toContain(id);
    const fatiha = RUQYAH_SECTIONS[0].passages![0];
    expect(fatiha.verses).toHaveLength(7);
    expect(fatiha.verses[0].global).toBe(1);
    const kursi = RUQYAH_SECTIONS[0].passages!.find((p) => p.id === 'kursi')!;
    expect(kursi.verses[0].global).toBe(262);
    const nas = RUQYAH_SECTIONS[0].passages!.find((p) => p.id === 'nas')!;
    expect(nas.verses.at(-1)!.global).toBe(6236);
  });
  it('every dua has a source and grade, without Latin text', () => {
    for (const d of RUQYAH_SECTIONS.flatMap((s) => s.duas ?? [])) {
      expect(d.source.length).toBeGreaterThan(10);
      expect(d.grade).toBeTruthy();
      expect(LATIN.test(d.text + d.source + (d.instruction ?? ''))).toBe(false);
    }
  });
});

describe('misc data', () => {
  it('daily content and lists are Arabic only', () => {
    for (const d of DAILY_DHIKR) expect(LATIN.test(d.text + d.source)).toBe(false);
    for (const i of INSPIRATIONS) expect(LATIN.test((i.text ?? i.verse!.text) + i.source)).toBe(false);
    for (const c of CITIES) expect(LATIN.test(c.name + c.country)).toBe(false);
    for (const m of CALC_METHODS) expect(LATIN.test(m.name)).toBe(false);
  });
  it('Egypt (Cairo) is the default with the Egyptian method', () => {
    expect(CITIES[0]).toMatchObject({ id: 'cairo', method: 5 });
  });
});
