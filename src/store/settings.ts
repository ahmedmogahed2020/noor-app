import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { SalahKey } from '../lib/prayer';

export type ThemeMode = 'dark' | 'light';
export type SoundId = 'default' | 'chime' | 'bell' | 'soft' | 'silent';
export type ReciterId = 'ar.alafasy' | 'ar.abdulbasitmurattal' | 'ar.husary' | 'ar.minshawi';

export interface PrayerAlert {
  enabled: boolean;
  /** عدد الدقائق قبل دخول الوقت (٠ = عند دخول الوقت) */
  offset: number;
}

export interface TimedReminder {
  enabled: boolean;
  /** "HH:MM" */
  time: string;
}

export interface NotificationSettings {
  prayers: Record<SalahKey, PrayerAlert>;
  morning: TimedReminder;
  evening: TimedReminder;
  sound: SoundId;
}

export interface SettingsState {
  theme: ThemeMode;
  fontScale: number;
  reciter: ReciterId;
  vibrate: boolean;
  tapSound: boolean;
  autoAdvance: boolean;
  notifications: NotificationSettings;
  setTheme: (t: ThemeMode) => void;
  setFontScale: (n: number) => void;
  setReciter: (r: ReciterId) => void;
  setVibrate: (v: boolean) => void;
  setTapSound: (v: boolean) => void;
  setAutoAdvance: (v: boolean) => void;
  setPrayerAlert: (k: SalahKey, patch: Partial<PrayerAlert>) => void;
  setReminder: (k: 'morning' | 'evening', patch: Partial<TimedReminder>) => void;
  setSound: (s: SoundId) => void;
  reset: () => void;
}

export const DEFAULT_NOTIFICATIONS: NotificationSettings = {
  prayers: {
    fajr: { enabled: true, offset: 0 },
    dhuhr: { enabled: true, offset: 0 },
    asr: { enabled: true, offset: 0 },
    maghrib: { enabled: true, offset: 0 },
    isha: { enabled: true, offset: 0 },
  },
  morning: { enabled: true, time: '07:00' },
  evening: { enabled: true, time: '17:00' },
  sound: 'chime',
};

const defaults = {
  theme: 'dark' as ThemeMode,
  fontScale: 1,
  reciter: 'ar.alafasy' as ReciterId,
  vibrate: true,
  tapSound: false,
  autoAdvance: true,
  notifications: DEFAULT_NOTIFICATIONS,
};

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      ...defaults,
      setTheme: (theme) => set({ theme }),
      setFontScale: (fontScale) => set({ fontScale: Math.min(1.6, Math.max(0.85, fontScale)) }),
      setReciter: (reciter) => set({ reciter }),
      setVibrate: (vibrate) => set({ vibrate }),
      setTapSound: (tapSound) => set({ tapSound }),
      setAutoAdvance: (autoAdvance) => set({ autoAdvance }),
      setPrayerAlert: (k, patch) =>
        set((s) => ({
          notifications: {
            ...s.notifications,
            prayers: { ...s.notifications.prayers, [k]: { ...s.notifications.prayers[k], ...patch } },
          },
        })),
      setReminder: (k, patch) =>
        set((s) => ({ notifications: { ...s.notifications, [k]: { ...s.notifications[k], ...patch } } })),
      setSound: (sound) => set((s) => ({ notifications: { ...s.notifications, sound } })),
      reset: () => set({ ...defaults }),
    }),
    { name: 'noor.settings', version: 1 },
  ),
);

export const SOUNDS: { id: SoundId; name: string; file?: string }[] = [
  { id: 'chime', name: 'نغمة هادئة', file: 'noor_chime.wav' },
  { id: 'bell', name: 'جرس خفيف', file: 'noor_bell.wav' },
  { id: 'soft', name: 'تنبيه ناعم', file: 'noor_soft.wav' },
  { id: 'default', name: 'نغمة الجهاز الافتراضية' },
  { id: 'silent', name: 'صامت (اهتزاز فقط)' },
];

export const RECITERS: { id: ReciterId; name: string }[] = [
  { id: 'ar.alafasy', name: 'مشاري راشد العفاسي' },
  { id: 'ar.abdulbasitmurattal', name: 'عبد الباسط عبد الصمد (مرتّل)' },
  { id: 'ar.husary', name: 'محمود خليل الحصري' },
  { id: 'ar.minshawi', name: 'محمد صدّيق المنشاوي' },
];
