import { getCategory } from '../data/adhkar';
import { useProgress } from '../store/progress';

export function useCategoryProgress(catId: string) {
  const counts = useProgress((s) => s.counts[catId]);
  const cat = getCategory(catId);
  if (!cat) return { done: 0, total: 0, ratio: 0 };
  const total = cat.items.length;
  const done = cat.items.filter((i) => (counts?.[i.id] ?? 0) >= i.count).length;
  return { done, total, ratio: total ? done / total : 0 };
}
