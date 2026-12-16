import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { DEFAULT_CITY, type City } from '../data/cities';
import type { DayTimings } from '../lib/prayer';

export type LocationSource = 'city' | 'gps' | 'manual';

export interface PrayerLocation {
  source: LocationSource;
  name: string;
  country?: string;
  cityId?: string;
  lat: number;
  lng: number;
}

export type FetchStatus = 'idle' | 'loading' | 'error';

export interface PrayerState {
  location: PrayerLocation;
  method: number;
  school: 0 | 1;
  days: Record<string, DayTimings>;
  timezone?: string;
  lastUpdated?: number;
  /** مفتاح الإعدادات التي حُسبت بها البيانات المحفوظة */
  dataKey?: string;
  status: FetchStatus;
  error?: string;
  setCity: (c: City) => void;
  setLocation: (l: PrayerLocation) => void;
  setMethod: (m: number) => void;
  setSchool: (s: 0 | 1) => void;
  setData: (p: { days: Record<string, DayTimings>; timezone?: string; dataKey: string }) => void;
  setStatus: (status: FetchStatus, error?: string) => void;
  reset: () => void;
}

const cityLocation = (c: City): PrayerLocation => ({
  source: 'city',
  name: c.name,
  country: c.country,
  cityId: c.id,
  lat: c.lat,
  lng: c.lng,
});

const defaults = {
  location: cityLocation(DEFAULT_CITY),
  method: DEFAULT_CITY.method,
  school: 0 as const,
  days: {},
  timezone: 'Africa/Cairo',
  lastUpdated: undefined,
  dataKey: undefined,
  status: 'idle' as FetchStatus,
  error: undefined,
};

export const usePrayer = create<PrayerState>()(
  persist(
    (set) => ({
      ...defaults,
      setCity: (c) => set({ location: cityLocation(c), method: c.method }),
      setLocation: (location) => set({ location }),
      setMethod: (method) => set({ method }),
      setSchool: (school) => set({ school }),
      setData: ({ days, timezone, dataKey }) =>
        set({ days, timezone, dataKey, lastUpdated: Date.now(), status: 'idle', error: undefined }),
      setStatus: (status, error) => set({ status, error }),
      reset: () => set({ ...defaults }),
    }),
    {
      name: 'noor.prayer',
      version: 1,
      partialize: (s) => ({
        location: s.location,
        method: s.method,
        school: s.school,
        days: s.days,
        timezone: s.timezone,
        lastUpdated: s.lastUpdated,
        dataKey: s.dataKey,
      }),
    },
  ),
);

export const settingsKey = (s: Pick<PrayerState, 'location' | 'method' | 'school'>) =>
  `${s.location.lat.toFixed(4)},${s.location.lng.toFixed(4)}|${s.method}|${s.school}`;
