import { nextPrayer, previousPrayer, todayKey } from '../lib/prayer';
import { usePrayer } from '../store/prayer';
import { useNow } from './useNow';

export function usePrayerInfo() {
  const days = usePrayer((s) => s.days);
  const timezone = usePrayer((s) => s.timezone);
  const now = useNow(1000);
  const today = days[todayKey(timezone, new Date(now))];
  const next = nextPrayer(days, now);
  const prev = previousPrayer(days, now);
  const progress = next && prev ? (now - prev.at) / (next.at - prev.at) : 0;
  return { days, today, next, prev, now, progress, timezone };
}
