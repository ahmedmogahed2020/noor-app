import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { localDateKey } from '../lib/arabic';

/** تقدّم المستخدم: يُحفظ تلقائيًا ويُصفّر مع بداية كل يوم جديد */
export interface ProgressState {
  date: string;
  /** counts[categoryId][dhikrId] = عدد المرات المنجزة */
  counts: Record<string, Record<string, number>>;
  /** آخر ذكر وصل إليه المستخدم في كل قسم */
  position: Record<string, number>;
  /** مفاتيح آيات وأدعية الرقية المقروءة */
  ruqyahRead: Record<string, true>;
  /** سجل الأيام التي أُتمّت فيها الأقسام: history[date] = [categoryIds] */
  history: Record<string, string[]>;
  ensureToday: () => void;
  increment: (cat: string, id: string, max: number) => number;
  setCount: (cat: string, id: string, n: number) => void;
  resetCategory: (cat: string) => void;
  setPosition: (cat: string, i: number) => void;
  markCompleted: (cat: string) => void;
  toggleRuqyah: (key: string) => void;
  setRuqyah: (keys: string[], read: boolean) => void;
  resetRuqyah: () => void;
  resetAll: () => void;
}

const fresh = () => ({ date: localDateKey(), counts: {}, position: {}, ruqyahRead: {} });

export const useProgress = create<ProgressState>()(
  persist(
    (set, get) => ({
      ...fresh(),
      history: {},
      ensureToday: () => {
        if (get().date !== localDateKey()) set({ ...fresh() });
      },
      increment: (cat, id, max) => {
        get().ensureToday();
        const current = get().counts[cat]?.[id] ?? 0;
        const next = Math.min(max, current + 1);
        set((s) => ({ counts: { ...s.counts, [cat]: { ...s.counts[cat], [id]: next } } }));
        return next;
      },
      setCount: (cat, id, n) => set((s) => ({ counts: { ...s.counts, [cat]: { ...s.counts[cat], [id]: n } } })),
      resetCategory: (cat) =>
        set((s) => {
          const counts = { ...s.counts };
          delete counts[cat];
          return { counts, position: { ...s.position, [cat]: 0 } };
        }),
      setPosition: (cat, i) => set((s) => ({ position: { ...s.position, [cat]: i } })),
      markCompleted: (cat) =>
        set((s) => {
          const day = localDateKey();
          const list = s.history[day] ?? [];
          if (list.includes(cat)) return {};
          const keys = Object.keys(s.history).sort().slice(-60);
          const trimmed = Object.fromEntries(keys.map((k) => [k, s.history[k]]));
          return { history: { ...trimmed, [day]: [...list, cat] } };
        }),
      toggleRuqyah: (key) =>
        set((s) => {
          const r = { ...s.ruqyahRead };
          if (r[key]) delete r[key];
          else r[key] = true;
          return { ruqyahRead: r };
        }),
      setRuqyah: (keys, read) =>
        set((s) => {
          const r = { ...s.ruqyahRead };
          for (const k of keys) {
            if (read) r[k] = true;
            else delete r[k];
          }
          return { ruqyahRead: r };
        }),
      resetRuqyah: () => set({ ruqyahRead: {} }),
      resetAll: () => set({ ...fresh(), history: {} }),
    }),
    { name: 'noor.progress', version: 1 },
  ),
);
